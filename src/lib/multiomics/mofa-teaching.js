// Gaussian synthetic factor reconstruction, not fitting or running MOFA2.
// Orthogonal balanced scores and residuals make per-view explained variance auditable.
const signs=Array.from({length:8},(_,i)=>[i&1?1:-1,i&2?1:-1,i&4?1:-1]);
/** @param {number} shared @param {number} privateWeight @param {number} noise @param {boolean} useShared @param {boolean} usePrivate */
export function mofaTeaching(shared=1,privateWeight=1,noise=.5,useShared=true,usePrivate=true){
 if(![shared,privateWeight,noise].every(v=>Number.isFinite(v)&&v>=0&&v<=2))throw new RangeError('Teaching domain');
 const z=signs.map(([a,b])=>[a,b]);
 const weights=[[[shared,privateWeight],[.5*shared,-privateWeight]],[[shared,0],[-.5*shared,0]]];
 const views=weights.map(w=>{
  const observed=z.map((row,i)=>w.map((v,j)=>row[0]*v[0]+row[1]*v[1]+noise*signs[i][2]*(j===0?1:-.5)));
  const fitted=z.map(row=>w.map(v=>(useShared?row[0]*v[0]:0)+(usePrivate?row[1]*v[1]:0)));
  const residual=observed.map((r,i)=>r.map((v,j)=>v-fitted[i][j]));
  /** @param {number[][]} x */
  const ss=x=>x.reduce((s,r)=>s+r.reduce((a,v)=>a+v*v,0),0);
  const total=ss(observed),sse=ss(residual);
  const sharedSS=z.length*w.reduce((s,r)=>s+r[0]**2,0),privateSS=z.length*w.reduce((s,r)=>s+r[1]**2,0);
  return {weights:w,observed,fitted,residual,total,sse,r2:total>0?1-sse/total:null,sharedFraction:total>0?sharedSS/total:null,privateFraction:total>0?privateSS/total:null};
 });
 return {z,views};
}
