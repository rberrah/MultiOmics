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
/** Training-only comparison: position joins intentionally rotate actual measured predictor rows.
 * This is a fictional ordering error; no invented biological values and no heldout response accessed.
 * @param {number[][]} points @param {number[]} testIds @param {'id'|'position'} join
 */
export function nutriJoinAudit(points,testIds,join){
 const held=new Set(testIds),train=points.filter(p=>!held.has(p[0]));
 if(train.length!==30||!['id','position'].includes(join))throw new Error('Invalid teaching join');
 const rows=train.map((p,i)=>{const a=train[join==='position'?(i+1)%train.length:i];return {id:p[0],sourceId:a[0],x:a[1],y:p[2]}});
 const mx=mean(rows.map(p=>p.x)),my=mean(rows.map(p=>p.y));
 const xx=rows.reduce((s,p)=>s+(p.x-mx)**2,0),yy=rows.reduce((s,p)=>s+(p.y-my)**2,0),xy=rows.reduce((s,p)=>s+(p.x-mx)*(p.y-my),0);
 if(!(xx>0&&yy>0))throw new Error('Zero variance');
 return {rows,matches:rows.filter(p=>p.id===p.sourceId).length,correlation:xy/Math.sqrt(xx*yy),slope:xy/xx};
}
/** Predictor-only standardization audit: global preprocessing consumes test predictors, never test responses.
 * @param {number[][]} points @param {number[]} testIds @param {'animal'|'all'} scope
 */
export function nutriScaleAudit(points,testIds,scope){
 if(!['animal','all'].includes(scope))throw new Error('Invalid scope');
 const held=new Set(testIds),xs=points.filter(p=>scope==='all'||!held.has(p[0])).map(p=>p[1]);
 const center=mean(xs),sd=Math.sqrt(xs.reduce((s,x)=>s+(x-center)**2,0)/(xs.length-1));
 return {n:xs.length,center,sd};
}
/** @param {unknown} raw */
export function restoreNutri(raw){
 const x=raw&&typeof raw==='object'?/** @type {Record<string,unknown>} */(raw):{};
 const hypothesis=['added','none','confounded'].includes(String(x.hypothesis))?String(x.hypothesis):'';
 const join=x.join==='id'?'id':x.join==='position'?'position':'';
 const paired=join==='id',split=x.split==='animal'?'animal':x.split==='all'?'all':'';
 const prediction=['improve','same','worse'].includes(String(x.prediction))?String(x.prediction):'';
 const conclusion=typeof x.conclusion==='string'?x.conclusion.slice(0,4000):'';
 const omitPrediction=['stable','reversal'].includes(String(x.omitPrediction))?String(x.omitPrediction):'';
 const omitFirst=['stable','reversal'].includes(String(x.omitFirst))?String(x.omitFirst):'';
 const omitInterpretation=['local','external','exclude'].includes(String(x.omitInterpretation))?String(x.omitInterpretation):'';
 const omitInterpretationFirst=['local','external','exclude'].includes(String(x.omitInterpretationFirst))?String(x.omitInterpretationFirst):'';
 const omitInspectId=typeof x.omitInspectId==='number'&&Number.isInteger(x.omitInspectId)&&x.omitInspectId>=4&&x.omitInspectId<=40&&x.omitInspectId%4===0?x.omitInspectId:4;
 let step=typeof x.step==='number'&&Number.isInteger(x.step)?Math.max(0,Math.min(5,x.step)):0;
 if(!hypothesis)step=0;else if(!paired)step=Math.min(step,1);else if(split!=='animal')step=Math.min(step,2);else if(!prediction)step=Math.min(step,3);else if(omitPrediction!=='stable'||omitInterpretation!=='local')step=Math.min(step,4);
 return {paired,join,split,step,hypothesis,prediction,conclusion,omitPrediction,omitFirst,omitInterpretation,omitInterpretationFirst,omitInspectId};
}
/** @param {ReturnType<typeof restoreNutri>} s */
export function nutriNext(s){return s.step===0&&!s.hypothesis||s.step===1&&!s.paired||s.step===2&&s.split!=='animal'||s.step===3&&!s.prediction||s.step===4&&(s.omitPrediction!=='stable'||s.omitInterpretation!=='local')||s.step>=5?s:{...s,step:s.step+1}}
 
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

/** Fixed-holdout deletion sensitivity. Remove exactly one evaluation row from the
 * metric, not from training; never refit, retune, choose a preferred subset or call it a CI.
 * @param {ReturnType<typeof fitNutrimouse>['test']} rows
 */
export function nutriOmitAudit(rows){
 if(rows.length!==10||new Set(rows.map(p=>p.id)).size!==10)throw new Error('Expected ten unique holdout mice');
 const loss=nutriLossBreakdown(rows,'mae'),full=loss.delta;
 const points=loss.points.map(p=>({id:p.id,delta:mean(loss.points.filter(q=>q.id!==p.id).map(q=>q.delta))}));
 return {full,points,minimum:Math.min(...points.map(p=>p.delta)),maximum:Math.max(...points.map(p=>p.delta)),positive:points.filter(p=>p.delta>0).length,negative:points.filter(p=>p.delta<0).length,zero:points.filter(p=>p.delta===0).length};
}
/** Invalidate later reasoning while retaining the genuine first choice if corrected.
 * @param {ReturnType<typeof restoreNutri>} s
 * @param {'prediction'|'interpretation'} kind
 * @param {string} value
 */
export function chooseNutriOmission(s,kind,value){
 if(s.step!==4)return s;
 if(kind==='prediction'&&['stable','reversal'].includes(value)){
  if(s.omitPrediction===value)return s;
  return {...s,omitPrediction:value,omitFirst:s.omitFirst||value,omitInterpretation:'',conclusion:''};
 }
 if(kind==='interpretation'&&s.omitPrediction==='stable'&&['local','external','exclude'].includes(value)){
  if(s.omitInterpretation===value)return s;
  return {...s,omitInterpretation:value,omitInterpretationFirst:s.omitInterpretationFirst||value,conclusion:''};
 }
 return s;
}
