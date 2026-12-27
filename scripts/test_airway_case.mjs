import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {defaults,restore,advance,summarize,pairingExperiment,swapAssignment,matches,initialMapping,identityMapping,validMapping,correctQcChoice,changeHypothesis,chooseQc} from '../src/lib/multiomics/airway-case.js';
const d=JSON.parse(readFileSync(new URL('../src/lib/multiomics/public-game-evidence/airway-volcano.json',import.meta.url),'utf8'));
for(let q=0;q<3;q++)for(let e=0;e<4;e++){
 const s=summarize(d,q,e);assert.equal(s.count,d.counts[q][e]);assert.equal(s.markerPass,true);assert.equal(s.sensitivity[q].count,s.count);assert.ok(s.sensitivity.every((x,i,a)=>i===0||x.count>=a[i-1].count));assert.ok(Math.abs(s.fold-6.1909)<.01);
}
let s=advance({...defaults(),hypothesis:'drug'});assert.equal(s.step,1);assert.equal(advance(s).step,1);s=advance({...s,aligned:true,mapping:identityMapping(),verified:true,inspected:true,qcChoice:'all-positive'});assert.equal(s.step,2);assert.equal(advance({...s,method:'unpaired'}).step,2);s=advance({...s,method:'paired',q:0,effect:2});assert.equal(s.step,3);s=advance({...s,locked:true,prediction:'fewer'});assert.equal(s.step,4);assert.equal(advance(s).step,4);s=advance({...s,followup:'drug'});assert.deepEqual([s.step,s.q,s.effect],[5,0,2]);assert.equal(restore({step:5,hypothesis:'drug',mapping:initialMapping(),method:'paired'}).step,1);assert.equal(restore({step:5,mapping:identityMapping(),verified:true,inspected:true,hypothesis:'drug',qcChoice:'all-positive',method:'unpaired'}).step,2);assert.equal(restore(null,true).step,3);assert.equal(restore({step:999,q:99,effect:-1,locked:true,prediction:'fewer'},true).step,5);
console.log('Airway case gates and all 12 reference thresholds passed');

const pairs=JSON.parse(readFileSync(new URL('../src/lib/multiomics/public-game-evidence/measurements.json',import.meta.url),'utf8')).airwayPairs;
const wrong=pairingExperiment(pairs,false),right=pairingExperiment(pairs,true);
assert.ok(Math.abs(wrong.mean-right.mean)<1e-12);
assert.notEqual(wrong.sd,right.sd);
assert.notEqual(right.pairedSE,right.independentSE);
assert.equal(advance(defaults()).step,0);
assert.equal(advance({...defaults(),step:3}).step,3);
assert.equal(restore({step:5,mapping:identityMapping(),verified:true,inspected:true,hypothesis:'drug',qcChoice:'all-positive',method:'paired'}).step,3);
console.log('Raw pairing counterexample and frozen result gate passed');

assert.deepEqual(swapAssignment(initialMapping(),0,0),identityMapping());
assert.equal(matches(swapAssignment(initialMapping(),0,2)),1);
assert.equal(matches(initialMapping()),2);
assert.equal(validMapping([0,0,2,3]),false);
assert.ok(Math.abs(pairingExperiment(pairs,[2,0,1,3]).mean-right.mean)<1e-12);
assert.equal(restore({step:5,mapping:[0,0,2,3],verified:true,hypothesis:'drug',locked:true,method:'paired',prediction:'fewer'}).step,1);
assert.equal(restore({step:5,mapping:identityMapping(),verified:false,hypothesis:'drug',inspected:true,method:'paired',locked:true,prediction:'fewer'}).step,1);
console.log('Manual assignment and provenance gates passed');

for(const hypothesis of ['drug','cell','technical'])for(const followup of ['', 'drug','cell','technical']){
 const s={...defaults(),step:4,hypothesis,qcChoice:({drug:'all-positive',cell:'vary',technical:'tracking'})[hypothesis],followup,mapping:identityMapping(),aligned:true,verified:true,inspected:true,method:'paired',locked:true,prediction:'fewer'};
 const expected=followup===hypothesis?5:4;
 assert.equal(advance(s).step,expected);
 assert.equal(restore({...s,step:5}).step,expected);
 assert.equal(restore(advance(s)).followup,followup);
}
assert.equal(advance({...defaults(true),step:4}).step,5);
console.log('Airway hypothesis-specific follow-up, recovery and legacy progress checks passed');

assert.equal(right.differences.filter(d=>d>0).length,4);
assert.ok(Math.max(...right.differences)-Math.min(...right.differences)>0);
for(const [hypothesis,wrongChoice,correctChoice] of [['drug','mixed','all-positive'],['cell','interaction','vary'],['technical','low-sd','tracking']]){
 const qc={...defaults(),step:1,hypothesis,mapping:identityMapping(),aligned:true,verified:true,inspected:true};
 assert.equal(advance(qc).step,1);
 const wrong=chooseQc(qc,wrongChoice);assert.equal(advance(wrong).step,1);assert.equal(restore(wrong).qcChoice,wrongChoice);
 const fixed=chooseQc(wrong,correctChoice);assert.equal(correctQcChoice(hypothesis,fixed.qcChoice),true);assert.equal(advance(fixed).step,2);
 assert.equal(restore(advance(fixed)).step,2);
 const report={...fixed,step:5,method:'paired',locked:true,prediction:'fewer',followup:hypothesis,conclusion:'old'};
 const changed=changeHypothesis(report,hypothesis==='drug'?'cell':'drug');
 assert.deepEqual([changed.qcChoice,changed.method,changed.locked,changed.followup,changed.conclusion],['','',false,'','']);
 assert.equal(restore({...report,qcChoice:''}).step,1);
 assert.equal(restore({...report,qcChoice:correctChoice,verified:false}).step,1);
}
console.log('Airway QC choice, wrong/correct recovery, legacy invalidation and three hypothesis gates passed');

import './test_airway_interaction.mjs';

import {airwayDesign,rankOfDesign,parseResidualDf,restoreDesignAttempt} from '../src/lib/multiomics/airway-design.js';
for(const [plan,rank,df] of [['unpaired',2,6],['paired',5,3],['interaction',8,0]]){
 const x=airwayDesign(plan);assert.equal(x.rows.length,8);assert.equal(x.rank,rank);assert.equal(x.df,df);
 assert.equal(x.columns.length,rank);assert.equal(x.rows.every(r=>r.cells.length===x.columns.length&&r.cells.every(v=>v===0||v===1)),true);
 assert.equal(x.rows.filter(r=>r.treatment===1).length,4);
}
assert.deepEqual(airwayDesign('interaction').rows[7].cells,[1,0,0,1,1,0,0,1]);
assert.equal(rankOfDesign([[1,1],[1,1]]),1);
assert.equal(rankOfDesign([[0,1],[1,0]]),2);
assert.throws(()=>airwayDesign('invalid'),RangeError);
assert.equal(parseResidualDf('3'),3);assert.equal(parseResidualDf(' 0 '),0);
for(const v of ['','3.5','9','-1','x','Infinity','1e0'])assert.equal(parseResidualDf(v),null);
assert.deepEqual(restoreDesignAttempt({plan:'interaction',df:0}),{plan:'interaction',df:0});
assert.equal(restoreDesignAttempt({plan:'invalid',df:3}),null);
assert.equal(restoreDesignAttempt({plan:'paired',df:'3'}),null);
console.log('Airway exact design rank, df, metadata rows and attempt guards passed');
