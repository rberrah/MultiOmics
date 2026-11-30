// Synthetic centered two-feature example. First PLS1 direction only, not a fitted predictor.
const X1=[-3,-2,-1,1,2,3], X2=[1,-1,0,0,-1,1];
/** @param {number} scale @param {number} mix @param {boolean} standardized @param {number} offset */
export function plsTeaching(scale=1,mix=0,standardized=false,offset=45){
 if(!Number.isFinite(scale)||scale<1||scale>5||!Number.isFinite(mix)||mix<0||mix>1||!Number.isFinite(offset)||Math.abs(offset)>90)throw new RangeError('Teaching domain');
 const n=X1.length;
 const raw=X1.map((x,i)=>[scale*x,X2[i]]);
 const y=X2.map((x,i)=>x+mix*X1[i]/3);
 const sd=[0,1].map(j=>Math.sqrt(raw.reduce((s,r)=>s+r[j]**2,0)/(n-1)));
 const x=raw.map(r=>r.map((v,j)=>v/(standardized?sd[j]:1)));
 const cov=[0,1].map(j=>x.reduce((s,r,i)=>s+r[j]*y[i],0)/(n-1));
 const v=[0,1].map(j=>x.reduce((s,r)=>s+r[j]**2,0)/(n-1));
 const norm=Math.hypot(...cov), angle=Math.atan2(cov[1],cov[0]);
 const w=cov.map(c=>c/norm), theta=angle+offset*Math.PI/180, candidate=[Math.cos(theta),Math.sin(theta)];
 const score=x.map(r=>r[0]*candidate[0]+r[1]*candidate[1]);
 const retained=score.reduce((s,t)=>s+t*t,0)/(n-1);
 const objective=score.reduce((s,t,i)=>s+t*y[i],0)/(n-1);
 return {raw,x,y,sd,v,cov,w,candidate,score,retained,objective,maxCov:norm,pcaUnique:!standardized,pcaCov:cov[0],pcaVar:v[0]};
}
