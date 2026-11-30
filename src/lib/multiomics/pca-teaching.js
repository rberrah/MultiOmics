// Synthetic two-feature teaching example, not the research PCA implementation.
export const PCA_ROWS = Object.freeze([[-3,-1],[-2,-2],[-1,0],[1,1],[2,1],[3,2]].map(r=>Object.freeze(r)));
/** @param {number} scale @param {boolean} standardize @param {number} degrees */
export function pcaTeaching(scale=1, standardize=false, degrees=0){
  if(!Number.isFinite(scale)||scale<1||scale>5||!Number.isFinite(degrees)||Math.abs(degrees)>90)throw new RangeError('Teaching domain');
  const raw=PCA_ROWS.map(([x,y])=>[x,scale*y]);
  const n=raw.length;
  const mean=[0,1].map(j=>raw.reduce((s,r)=>s+r[j],0)/n);
  const sd=[0,1].map(j=>Math.sqrt(raw.reduce((s,r)=>s+(r[j]-mean[j])**2,0)/(n-1)));
  const points=raw.map(r=>r.map((v,j)=>(v-mean[j])/(standardize?sd[j]:1)));
  /** @param {number} i @param {number} j */
  const cov=(i,j)=>points.reduce((s,r)=>s+r[i]*r[j],0)/(n-1);
  const a=cov(0,0),b=cov(0,1),c=cov(1,1);
  const angle=Math.atan2(2*b,a-c)/2;
  const theta=angle+degrees*Math.PI/180;
  const pc=[Math.cos(angle),Math.sin(angle)];
  const axis=[Math.cos(theta),Math.sin(theta)];
  const gap=Math.hypot(a-c,2*b);
  const eigen=[(a+c+gap)/2,(a+c-gap)/2];
  const scores=points.map(r=>r[0]*axis[0]+r[1]*axis[1]);
  const projected=scores.map(s=>axis.map(v=>s*v));
  const retained=scores.reduce((s,v)=>s+v*v,0)/(n-1);
  const lost=points.reduce((s,r,i)=>s+(r[0]-projected[i][0])**2+(r[1]-projected[i][1])**2,0)/(n-1);
  return {raw,mean,sd,points,covariance:[a,b,c],pc,axis,eigen,scores,projected,retained,lost,fraction:retained/(a+c),optimal:eigen[0]/(a+c)};
}
