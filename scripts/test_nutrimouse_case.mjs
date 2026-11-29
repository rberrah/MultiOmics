import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fitNutrimouse,restoreNutri,nutriNext} from '../src/lib/multiomics/nutrimouse-case.js';
const d=JSON.parse(readFileSync(new URL('../src/lib/multiomics/public-game-evidence/measurements.json',import.meta.url),'utf8'));
const ids=d.heldoutScores.map(p=>p[0]),m=fitNutrimouse(d.nutrimousePoints,ids);
const near=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
assert.equal(m.train.length,30);assert.equal(m.test.length,10);
assert.ok(m.train.every(p=>!ids.includes(p.id)));assert.ok(m.test.every(p=>ids.includes(p.id)));
near(m.mx,-.514);near(m.sd,.261634,1e-6);
for(const p of m.test){near(p.z,d.heldoutScores.find(a=>a[0]===p.id)[1],1e-6);near(p.pred,m.intercept+m.slope*p.x)}
const alt=fitNutrimouse(d.nutrimousePoints.map(p=>ids.includes(p[0])?[p[0],p[1]+100,p[2]+1000]:p),ids);
for(const k of ['mx','my','sd','slope','intercept'])near(m[k],alt[k]);
near(m.train.reduce((s,p)=>s+p.y-p.pred,0),0);near(m.train.reduce((s,p)=>s+p.x*(p.y-p.pred),0),0);
near(m.testMAE.baseline,0.6708000000000001);near(m.testMAE.model,0.5600541730474733);near(m.delta,-0.11074582695252677);near(m.omitRange[0],-0.148171361596948);near(m.omitRange[1],-0.08340772010424236);
let s=nutriNext(restoreNutri(null));assert.equal(s.step,1);assert.equal(nutriNext(s).step,1);s=nutriNext({...s,paired:true});assert.equal(s.step,2);assert.equal(nutriNext({...s,split:'all'}).step,2);s=nutriNext({...s,split:'animal'});assert.equal(s.step,3);assert.equal(restoreNutri({step:5,paired:true,split:'all'}).step,2);assert.equal(restoreNutri({step:5,paired:false,split:'animal'}).step,1);assert.equal(nutriNext(nutriNext(s)).step,5);
console.log('Nutrimouse fit and leakage checks passed');
