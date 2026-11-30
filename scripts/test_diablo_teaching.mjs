import assert from 'node:assert/strict';
import {diabloTeaching} from '../src/lib/multiomics/diablo-teaching.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
let count=0;
for(let d=0;d<=100;d++)for(const mispaired of [false,true]){
 const r=diabloTeaching(d/100,mispaired),ref=diabloTeaching(d/100,false);
 r.ca.forEach((v,j)=>near(v,ref.ca[j]));r.cb.forEach((v,j)=>near(v,ref.cb[j]));
 assert.equal(new Set(r.pairing).size,8);
 for(const p of r.pairs){
  near(p.objective,(1-d/100)*p.supervised+d/100*p.agreement);
  for(const sa of [1,-1])for(const sb of [1,-1]){
   const j=(1-d/100)*(sa*r.ca[p.j]+sb*r.cb[p.k])/2+d/100*sa*sb*r.cross[p.j][p.k];
   assert.ok(p.objective>=j-1e-10);
  }
  assert.ok(r.best.objective>=p.objective-1e-10);
 }
 near(r.cross[1][1],mispaired?0:1);
 near(r.ca[0],1/Math.sqrt(2.44));near(r.cb[0],1/Math.sqrt(2.44));
 near(r.ca[1],0);near(r.cb[1],0);
 if(d===0){assert.equal(r.best.j,0);assert.equal(r.best.k,0);}
 if(d===100&&!mispaired){assert.equal(r.best.j,1);assert.equal(r.best.k,1);near(r.best.supervised,0);}
 count++;
}
assert.throws(()=>diabloTeaching(1.1,false));
console.log('Restricted DIABLO teaching checks:',count,'states');
