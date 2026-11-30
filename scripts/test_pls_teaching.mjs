import assert from 'node:assert/strict';
import {plsTeaching} from '../src/lib/multiomics/pls-teaching.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
let count=0;
for(let s=1;s<=5;s++)for(let m=0;m<=10;m++)for(const std of [false,true])for(let a=-90;a<=90;a+=15){
 const r=plsTeaching(s,m/10,std,a);
 near(r.w[0]**2+r.w[1]**2,1);
 near(r.objective,r.maxCov*Math.cos(a*Math.PI/180));
 near(r.retained,r.v[0]*r.candidate[0]**2+r.v[1]*r.candidate[1]**2);
 assert.ok(Math.abs(r.objective)<=r.maxCov+1e-10);
 if(a===0)near(r.objective,r.maxCov);
 if(m===0){near(r.cov[0],0);near(r.w[1],1);}
 if(std){near(r.v[0],1);near(r.v[1],1);near(r.maxCov,plsTeaching(1,m/10,true,a).maxCov);}
 count++;
}
const r=plsTeaching(3,0,false,0);
near(r.pcaVar,50.4);near(r.maxCov,.8);near(r.pcaCov,0);
assert.throws(()=>plsTeaching(0,0,false,0));
console.log('PLS first-direction checks:',count,'states');
