import assert from 'node:assert/strict';
import {sparsePlsTeaching} from '../src/lib/multiomics/sparse-pls-teaching.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
let count=0;
for(let s=1;s<=5;s++)for(const std of [false,true])for(let k=0;k<=100;k++){
 const r=sparsePlsTeaching(s,std,k/100);
 assert.equal(r.cov[3],0);
 if(k===0)assert.equal(r.selected.length,3);
 near(Math.hypot(...r.weights),r.norm>0?1:0);
 near(r.objective,r.norm);
 near(r.retainedCov,r.scores.reduce((a,t,i)=>a+t*r.y[i],0)/7);
 for(let j=0;j<4;j++){assert.equal(r.weights[j]===0,Math.abs(r.cov[j])<=r.lambda);if(r.weights[j]!==0)assert.equal(Math.sign(r.weights[j]),Math.sign(r.cov[j]));}
 if(k===100)assert.equal(r.selected.length,0);
 if(std){const ref=sparsePlsTeaching(1,true,k/100);r.cov.forEach((v,j)=>near(v,ref.cov[j]));near(r.objective,ref.objective);}
 count++;
}
const r=sparsePlsTeaching(1,false,0);
near(r.cov[0],8/7);near(r.cov[1],.6*8/7);near(r.cov[2],-.2*8/7);
assert.equal(sparsePlsTeaching(1,true,.35).selected.join(','),'1,2');
assert.equal(sparsePlsTeaching(1,true,1).selected.length,0);
assert.throws(()=>sparsePlsTeaching(1,true,1.1));
console.log('Sparse first-direction checks:',count,'states');
