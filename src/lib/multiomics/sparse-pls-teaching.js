// Synthetic orthogonal four-feature illustration of an L1-penalized first covariance direction.
// This is not the full mixOmics sPLS algorithm or a predictive fit.
/** @param {number} scale @param {boolean} standardized @param {number} penaltyFraction */
export function sparsePlsTeaching(scale=1,standardized=true,penaltyFraction=.35){
 if(!Number.isFinite(scale)||scale<1||scale>5||!Number.isFinite(penaltyFraction)||penaltyFraction<0||penaltyFraction>1)throw new RangeError('Teaching domain');
 const raw=Array.from({length:8},(_,i)=>{
  const a=i&1?1:-1,b=i&2?1:-1,c=i&4?1:-1;
  return [a,scale*b,c,4*a*b];
 });
 const y=raw.map((r,i)=>r[0]+.6*r[1]/scale-.2*r[2]+.4*((i&1?1:-1)*(i&4?1:-1)));
 const n=raw.length;
 const sd=[0,1,2,3].map(j=>Math.sqrt(raw.reduce((s,r)=>s+r[j]**2,0)/(n-1)));
 const x=raw.map(r=>r.map((v,j)=>v/(standardized?sd[j]:1)));
 // Cancel only floating-point roundoff bounded by the magnitude of the dot product.
 const cov=[0,1,2,3].map(j=>{
  const products=x.map((r,i)=>r[j]*y[i]);
  const sum=products.reduce((s,v)=>s+v,0);
  const tolerance=2*n*Number.EPSILON*products.reduce((s,v)=>s+Math.abs(v),0);
  return Math.abs(sum)<=tolerance?0:sum/(n-1);
 });
 const max=Math.max(...cov.map(Math.abs)),lambda=penaltyFraction*max;
 const shrunk=cov.map(v=>Math.sign(v)*Math.max(0,Math.abs(v)-lambda));
 const norm=Math.hypot(...shrunk);
 const weights=norm>0?shrunk.map(v=>v/norm):shrunk.map(()=>0);
 const scores=x.map(r=>r.reduce((s,v,j)=>s+v*weights[j],0));
 const retainedCov=cov.reduce((s,v,j)=>s+v*weights[j],0);
 const l1=weights.reduce((s,v)=>s+Math.abs(v),0);
 return {raw,x,y,sd,cov,lambda,shrunk,weights,scores,retainedCov,l1,objective:retainedCov-lambda*l1,selected:weights.map((v,j)=>v!==0?j+1:0).filter(Boolean),norm};
}
