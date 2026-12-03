// Frozen paired contrast: no browser refit and no simulated measured outcomes.
export const defaults = (/** @type {boolean} */ review=false) => ({step:review?3:0, aligned:review, method:review?'paired':'', q:1, effect:0, inspected:false, hypothesis:'', prediction:'', locked:false, conclusion:''});
/** @param {unknown} raw @param {boolean} review */
export function restore(raw,review=false){
  const d=defaults(review);
  if(!raw || typeof raw!=='object')return d;
  const x=/** @type {Record<string,unknown>} */(raw);
  const aligned=review||x.aligned===true;
  const method=review?'paired':x.method==='paired'?'paired':x.method==='unpaired'?'unpaired':'';
  const q=typeof x.q==='number'&&Number.isInteger(x.q)&&x.q>=0&&x.q<=2?x.q:1;
  const effect=typeof x.effect==='number'&&Number.isInteger(x.effect)&&x.effect>=0&&x.effect<=3?x.effect:0;
  let step=typeof x.step==='number'&&Number.isInteger(x.step)?Math.max(review?3:0,Math.min(5,x.step)):d.step;
  if(!aligned&&step>1)step=1;
  if(method!=='paired'&&step>2)step=2;
  const locked=x.locked===true;
  if(!locked&&step>3)step=3;
  const hypothesis=typeof x.hypothesis==='string'?x.hypothesis.slice(0,80):'';
  const prediction=typeof x.prediction==='string'?x.prediction.slice(0,80):'';
  const conclusion=typeof x.conclusion==='string'?x.conclusion.slice(0,4000):'';
  return {step,aligned,method,q,effect,inspected:x.inspected===true,hypothesis,prediction,locked,conclusion};
}
/** @param {ReturnType<typeof defaults>} s */
export function canAdvance(s){
  if(s.step===0)return !!s.hypothesis;
  if(s.step===1)return s.aligned&&s.inspected;
  if(s.step===2)return s.aligned&&s.method==='paired';
  if(s.step===3)return s.locked;
  return s.step<5;
}
/** @param {ReturnType<typeof defaults>} s */
export function advance(s){return canAdvance(s)?{...s,step:s.step+1}:s;}
/** @param {{q:number[],fx:number[],counts:number[][],marker:{log2FC:number,q:number}}} data @param {number} qi @param {number} ei */
export function summarize(data,qi,ei){
  const q=data.q[qi],effect=data.fx[ei];
  if(q===undefined||effect===undefined)throw new RangeError('Unsupported threshold');
  const count=data.counts[qi][ei];
  return {q,effect,count,markerPass:data.marker.q<=q&&Math.abs(data.marker.log2FC)>=effect,fold:2**data.marker.log2FC,sensitivity:data.q.map((threshold,i)=>({threshold,count:data.counts[i][ei]}))};
}

// Descriptive only: raw single-gene log counts, not normalized RNA-seq or a DESeq2 fit.
/** @param {(string|number)[][]} pairs @param {boolean} aligned */
export function pairingExperiment(pairs,aligned){
  const control=pairs.map(r=>Math.log2(Number(r[1])));
  const treated=pairs.map(r=>Math.log2(Number(r[2])));
  const indices=pairs.map((_,i)=>!aligned&&i<2?1-i:i);
  const mean=(/** @type {number[]} */ xs)=>xs.reduce((a,b)=>a+b,0)/xs.length;
  const sd=(/** @type {number[]} */ xs)=>Math.sqrt(xs.reduce((a,b)=>a+(b-mean(xs))**2,0)/(xs.length-1));
  const differences=indices.map((j,i)=>treated[j]-control[i]);
  return {differences,mean:mean(differences),sd:sd(differences),pairedSE:sd(differences)/Math.sqrt(pairs.length),independentSE:Math.sqrt((sd(control)**2+sd(treated)**2)/pairs.length)};
}
