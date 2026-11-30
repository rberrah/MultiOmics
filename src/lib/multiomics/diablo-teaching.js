// Restricted synthetic supervised integration: one signed standardized feature per block.
// It illustrates the design trade-off; it is NOT the full mixOmics DIABLO optimization.
const latent=Array.from({length:8},(_,i)=>[i&1?1:-1,i&2?1:-1,i&4?1:-1]);
/** @param {number[][]} rows */
function standardized(rows){
 const n=rows.length;
 const mu=rows[0].map((_,j)=>rows.reduce((s,r)=>s+r[j],0)/n);
 const sd=mu.map((m,j)=>Math.sqrt(rows.reduce((s,r)=>s+(r[j]-m)**2,0)/(n-1)));
 return rows.map(r=>r.map((v,j)=>(v-mu[j])/sd[j]));
}
/** @param {number} design @param {boolean} mispaired */
export function diabloTeaching(design=.25,mispaired=false){
 if(!Number.isFinite(design)||design<0||design>1)throw new RangeError('Teaching domain');
 const a=standardized(latent.map(([y,b,c])=>[y+1.2*c,b]));
 const b0=standardized(latent.map(([y,b,c])=>[y+1.2*y*c,b]));
 const y=standardized(latent.map(r=>[r[0]])).map(r=>r[0]);
 // Swap latent b and c index bits within each outcome stratum. Deliberately wrong pairing.
 const pairing=latent.map((_,i)=>mispaired?(i&1)|((i&2)<<1)|((i&4)>>1):i);
 const b=pairing.map(i=>b0[i]);
 /** @param {number[]} u @param {number[]} v */
 const cov=(u,v)=>u.reduce((s,x,i)=>s+x*v[i],0)/(y.length-1);
 const ca=[0,1].map(j=>cov(a.map(r=>r[j]),y));
 const cb=[0,1].map(j=>cov(b.map(r=>r[j]),y));
 const cross=[0,1].map(j=>[0,1].map(k=>cov(a.map(r=>r[j]),b.map(r=>r[k]))));
 const pairs=[];
 for(let j=0;j<2;j++)for(let k=0;k<2;k++){
  const candidates=[];
  for(const sa of [1,-1])for(const sb of [1,-1]){
   const supervised=(sa*ca[j]+sb*cb[k])/2;
   const agreement=sa*sb*cross[j][k];
   candidates.push({j,k,sa,sb,supervised,agreement,objective:(1-design)*supervised+design*agreement});
  }
  candidates.sort((u,v)=>v.objective-u.objective);
  pairs.push(candidates[0]);
 }
 const best=[...pairs].sort((u,v)=>v.objective-u.objective)[0];
 return {a,b,y,ca,cb,cross,pairing,pairs,best};
}
