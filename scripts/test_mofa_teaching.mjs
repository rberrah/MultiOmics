import assert from 'node:assert/strict';
import {mofaTeaching} from '../src/lib/multiomics/mofa-teaching.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
let count=0;
for(let a=0;a<=4;a++)for(let b=0;b<=4;b++)for(let c=0;c<=4;c++)for(const f1 of [false,true])for(const f2 of [false,true]){
 const r=mofaTeaching(a/2,b/2,c/2,f1,f2);
 const other=mofaTeaching(a/2,b/2,c/2,f1,!f2);
 for(const [i,v] of r.views.entries()){
  near(v.total,8*(1.25*(a/2)**2+(i===0?2*(b/2)**2:0)+1.25*(c/2)**2));
  near(v.sse,8*((f1?0:1.25*(a/2)**2)+(i===0&&!f2?2*(b/2)**2:0)+1.25*(c/2)**2));
  v.observed.forEach((row,k)=>row.forEach((x,j)=>near(x,v.fitted[k][j]+v.residual[k][j])));
  if(v.total>0){near(v.r2,(f1?v.sharedFraction:0)+(f2?v.privateFraction:0));assert.ok(v.r2>=-1e-10&&v.r2<=1+1e-10);}
  else assert.equal(v.r2,null);
 }
 assert.equal(r.views[1].r2,other.views[1].r2);
 count++;
}
const r=mofaTeaching(1,1,.5,true,true);
near(r.views[0].r2,3.25/3.5625);near(r.views[1].r2,1.25/1.5625);
assert.throws(()=>mofaTeaching(3,1,1));
console.log('Fixed factor reconstruction checks:',count,'states');
