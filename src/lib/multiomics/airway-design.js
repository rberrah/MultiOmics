// Teaching design reconstructed from the eight Airway sample metadata positions.
// No gene expression, dispersions, DESeq2 fit, or inferential claims.
export const airwayDesignPlans=Object.freeze(['unpaired','paired','interaction']);
/** @param {unknown} plan */
export function isAirwayPlan(plan){return typeof plan==='string'&&airwayDesignPlans.includes(plan);}
/** @param {number[][]} matrix */
export function rankOfDesign(matrix){
  const a=matrix.map(r=>r.slice()), n=a.length, p=a[0]?.length??0;
  let rank=0;
  for(let col=0;col<p&&rank<n;col++){
    const pivot=a.findIndex((r,i)=>i>=rank&&Math.abs(r[col])>1e-10);
    if(pivot<0)continue;
    [a[rank],a[pivot]]=[a[pivot],a[rank]];
    const denom=a[rank][col];
    for(let i=rank+1;i<n;i++){const factor=a[i][col]/denom;for(let j=col;j<p;j++)a[i][j]-=factor*a[rank][j];}
    rank++;
  }
  return rank;
}
/** @param {string} plan */
export function airwayDesign(plan){
  if(!isAirwayPlan(plan))throw new RangeError('unknown design');
  const columns=plan==='unpaired'?['I','D']:plan==='paired'?['I','2','3','4','D']:['I','2','3','4','D','2D','3D','4D'];
  const rows=[1,2,3,4].flatMap(line=>[0,1].map(treatment=>{
    const block=[2,3,4].map(v=>Number(v===line));
    const cells=plan==='unpaired'?[1,treatment]:[1,...block,treatment,...(plan==='interaction'?block.map(v=>v*treatment):[])];
    return {line,treatment,cells};
  }));
  const rank=rankOfDesign(rows.map(r=>r.cells));
  return {columns,rows,rank,df:rows.length-rank};
}
/** @param {unknown} raw */
export function parseResidualDf(raw){
  if(typeof raw!=='string'||!/^\d+$/.test(raw.trim()))return null;
  const n=Number(raw);
  return Number.isInteger(n)&&n>=0&&n<=8?n:null;
}
/** @param {unknown} raw */
export function restoreDesignAttempt(raw){
  // Storage is local only. Discard invalid or old shapes.
  const x=/** @type {{plan?:unknown,df?:unknown}} */(raw);
  return x&&isAirwayPlan(x.plan)&&typeof x.df==='number'&&Number.isInteger(x.df)&&x.df>=0&&x.df<=8?{plan:/** @type {string} */(x.plan),df:x.df}:null;
}
