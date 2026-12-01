// Exploratory teaching replay using the two existing measured public features, not an original-study model.
const mean=(/** @type {number[]} */ a)=>a.reduce((s,v)=>s+v,0)/a.length;
/** @param {number[][]} points @param {number[]} testIds */
export function fitNutrimouse(points,testIds){
  if(points.length!==40||new Set(points.map(p=>p[0])).size!==40||points.some(p=>p.length!==3||p.some(v=>!Number.isFinite(v))))throw new Error('Invalid paired inventory');
  const held=new Set(testIds);
  if(held.size!==10||testIds.length!==10||testIds.some(id=>!points.some(p=>p[0]===id)))throw new Error('Invalid fixed split');
  const train=points.filter(p=>!held.has(p[0])),test=points.filter(p=>held.has(p[0]));
  const mx=mean(train.map(p=>p[1])),my=mean(train.map(p=>p[2]));
  const sorted=train.map(p=>p[2]).sort((a,b)=>a-b),median=(sorted[14]+sorted[15])/2;
  const sxx=train.reduce((s,p)=>s+(p[1]-mx)**2,0),sxy=train.reduce((s,p)=>s+(p[1]-mx)*(p[2]-my),0);
  if(!(sxx>0))throw new Error('Zero training variance');
  const slope=sxy/sxx,intercept=my-slope*mx,sd=Math.sqrt(sxx/(train.length-1));
  const predict=(/** @type {number[][]} */ rows)=>rows.map(([id,x,y])=>({id,x,y,z:(x-mx)/sd,baseline:my,median,pred:intercept+slope*x}));
  /** @param {ReturnType<typeof predict>} rows */
  const metrics=rows=>({baseline:mean(rows.map(p=>Math.abs(p.y-p.baseline))),model:mean(rows.map(p=>Math.abs(p.y-p.pred)))});
  const tr=predict(train),te=predict(test),a=metrics(tr),b=metrics(te);
  /** @param {ReturnType<typeof predict>} rows */
  const absolute=rows=>({baseline:mean(rows.map(p=>Math.abs(p.y-p.median))),model:mean(rows.map(p=>Math.abs(p.y-p.pred)))});
  /** @param {ReturnType<typeof predict>} rows */
  const squared=rows=>({baseline:Math.sqrt(mean(rows.map(p=>(p.y-p.baseline)**2))),model:Math.sqrt(mean(rows.map(p=>(p.y-p.pred)**2)))});
  const primaryTrain=absolute(tr),primaryTest=absolute(te),rmseTrain=squared(tr),rmseTest=squared(te);
  const primaryOmit=te.map((_,i)=>{const m=absolute(te.filter((_,j)=>i!==j));return m.model-m.baseline});
  const omit=te.map((p,i)=>{const m=metrics(te.filter((_,j)=>i!==j));return m.model-m.baseline});
  return {mx,my,median,primaryTrain,primaryTest,rmseTrain,rmseTest,primaryDelta:primaryTest.model-primaryTest.baseline,primaryOmitRange:[Math.min(...primaryOmit),Math.max(...primaryOmit)],sd,slope,intercept,train:tr,test:te,trainMAE:a,testMAE:b,delta:b.model-b.baseline,omitRange:[Math.min(...omit),Math.max(...omit)]};
}
/** @param {unknown} raw */
export function restoreNutri(raw){
 const x=raw&&typeof raw==='object'?/** @type {Record<string,unknown>} */(raw):{};
 const paired=x.paired===true,split=x.split==='animal'?'animal':x.split==='all'?'all':'';
 const step=typeof x.step==='number'&&Number.isInteger(x.step)?Math.max(0,Math.min(5,x.step)):0;
 return {paired,split,step:!paired?Math.min(step,1):split!=='animal'?Math.min(step,2):step};
}
/** @param {ReturnType<typeof restoreNutri>} s */
export function nutriNext(s){return s.step===1&&!s.paired||s.step===2&&s.split!=='animal'||s.step>=5?s:{...s,step:s.step+1}}

/** Explain why the two frozen, loss-matched comparisons can disagree.
 * For RMSE the plotted contributions are squared errors, whose average is MSE.
 * No individual contribution is a confidence interval; no model is refitted.
 * @param {ReturnType<typeof fitNutrimouse>['test']} rows
 * @param {'mae'|'rmse'} metric
 */
export function nutriLossBreakdown(rows,metric){
 if(!['mae','rmse'].includes(metric)||!rows.length||rows.some(p=>![p.id,p.y,p.pred,p.median,p.baseline].every(Number.isFinite)))throw new Error('Invalid heldout loss comparison');
 const points=rows.map(p=>{
  const reference=metric==='mae'?Math.abs(p.y-p.median):(p.y-p.baseline)**2;
  const model=metric==='mae'?Math.abs(p.y-p.pred):(p.y-p.pred)**2;
  return {id:p.id,reference,model,delta:model-reference};
 });
 const reference=mean(points.map(p=>p.reference)),model=mean(points.map(p=>p.model));
 const transform=(/** @type {number} */ x)=>metric==='rmse'?Math.sqrt(x):x;
 return {points,reference:transform(reference),model:transform(model),meanLossDelta:model-reference,delta:transform(model)-transform(reference),improved:points.filter(p=>p.delta<0).length,worse:points.filter(p=>p.delta>0).length,tied:points.filter(p=>p.delta===0).length,scale:Math.max(...points.map(p=>Math.abs(p.delta)),1e-12)};
}
