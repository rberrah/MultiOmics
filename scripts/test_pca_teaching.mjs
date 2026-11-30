import assert from 'node:assert/strict';
import {pcaTeaching} from '../src/lib/multiomics/pca-teaching.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
let count=0;
for(let scale=1;scale<=5;scale++)for(const standardize of [false,true])for(let angle=-90;angle<=90;angle+=5){
 const r=pcaTeaching(scale,standardize,angle),[a,b,c]=r.covariance;
 near(r.retained+r.lost,a+c);
 near(r.eigen[0]+r.eigen[1],a+c);
 near(r.eigen[0]*r.eigen[1],a*c-b*b);
 near(r.retained,a*r.axis[0]**2+2*b*r.axis[0]*r.axis[1]+c*r.axis[1]**2);
 near(r.pc[0]**2+r.pc[1]**2,1);
 assert.ok(r.fraction<=r.optimal+1e-10);
 if(angle===0)near(r.retained,r.eigen[0]);
 if(Math.abs(angle)===90)near(r.retained,r.eigen[1]);
 if(standardize){near(a,1);near(c,1);near(r.fraction,pcaTeaching(1,true,angle).fraction);}
 count++;
}
const r=pcaTeaching(1,false,0);
near(r.covariance[0],5.6);near(r.covariance[1],3.2);near(r.covariance[2],(11-1/6)/5);
assert.notEqual(pcaTeaching(1,false,0).optimal,pcaTeaching(5,false,0).optimal);
assert.throws(()=>pcaTeaching(0,false,0));
console.log('PCA teaching invariants passed:',count,'states');
