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
for(const k of ['mx','my','median','sd','slope','intercept'])near(m[k],alt[k]);
near(m.train.reduce((s,p)=>s+p.y-p.pred,0),0);near(m.train.reduce((s,p)=>s+p.x*(p.y-p.pred),0),0);
near(m.testMAE.baseline,0.6708000000000001);near(m.testMAE.model,0.5600541730474733);near(m.delta,-0.11074582695252677);near(m.omitRange[0],-0.148171361596948);near(m.omitRange[1],-0.08340772010424236);
near(m.median,.435);near(m.primaryTrain.baseline,.405);near(m.primaryTest.baseline,.497);near(m.primaryTest.model,.5600541730474733);near(m.primaryDelta,.0630541730474733);near(m.rmseTrain.baseline,.747986110982164);near(m.rmseTrain.model,.7126529687284263);near(m.rmseTest.baseline,.9067554490845061);near(m.rmseTest.model,.7846438430587871);near(m.primaryOmitRange[0],.010347156921570622);near(m.primaryOmitRange[1],.1405671678771543);
assert.ok(m.primaryDelta>0&&m.delta<0);assert.ok(m.rmseTest.model<m.rmseTest.baseline);
for(const c of [-10,-1,0,.1,.4,.435,.5,1,10])assert.ok(m.primaryTrain.baseline<=m.train.reduce((s,p)=>s+Math.abs(p.y-c),0)/30+1e-12);
let s=nutriNext(restoreNutri(null));assert.equal(s.step,1);assert.equal(nutriNext(s).step,1);s=nutriNext({...s,paired:true});assert.equal(s.step,2);assert.equal(nutriNext({...s,split:'all'}).step,2);s=nutriNext({...s,split:'animal'});assert.equal(s.step,3);assert.equal(restoreNutri({step:5,paired:true,split:'all'}).step,2);assert.equal(restoreNutri({step:5,paired:false,split:'animal'}).step,1);assert.equal(nutriNext(nutriNext(s)).step,5);
console.log('Nutrimouse fit and leakage checks passed');

import {nutriLossBreakdown} from '../src/lib/multiomics/nutrimouse-case.js';
const ae=nutriLossBreakdown(m.test,'mae'),se=nutriLossBreakdown(m.test,'rmse');
near(ae.reference,m.primaryTest.baseline);near(ae.model,m.primaryTest.model);near(ae.delta,m.primaryDelta);near(ae.meanLossDelta,m.primaryDelta);
near(se.reference,m.rmseTest.baseline);near(se.model,m.rmseTest.model);near(se.delta,m.rmseTest.model-m.rmseTest.baseline);
near(se.meanLossDelta,m.rmseTest.model**2-m.rmseTest.baseline**2);assert.ok(Math.abs(se.meanLossDelta-se.delta)>1e-6);
for(const v of [ae,se]){
 assert.equal(v.points.length,10);assert.equal(v.improved+v.worse+v.tied,10);
 for(const p of v.points){assert.ok(ids.includes(p.id));near(p.delta,p.model-p.reference);assert.ok(Math.abs(p.delta)<=v.scale);}
}
assert.ok(ae.delta>0&&se.delta<0);
assert.throws(()=>nutriLossBreakdown([], 'mae'));assert.throws(()=>nutriLossBreakdown(m.test,'invalid'));
console.log('Nutrimouse paired loss explanations match frozen endpoints');
