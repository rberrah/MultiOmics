import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {defaults,restore,advance,summarize,pairingExperiment} from '../src/lib/multiomics/airway-case.js';
const d=JSON.parse(readFileSync(new URL('../src/lib/multiomics/public-game-evidence/airway-volcano.json',import.meta.url),'utf8'));
for(let q=0;q<3;q++)for(let e=0;e<4;e++){
 const s=summarize(d,q,e);assert.equal(s.count,d.counts[q][e]);assert.equal(s.markerPass,true);assert.equal(s.sensitivity[q].count,s.count);assert.ok(s.sensitivity.every((x,i,a)=>i===0||x.count>=a[i-1].count));assert.ok(Math.abs(s.fold-6.1909)<.01);
}
let s=advance({...defaults(),hypothesis:'drug'});assert.equal(s.step,1);assert.equal(advance(s).step,1);s=advance({...s,aligned:true,inspected:true});assert.equal(s.step,2);assert.equal(advance({...s,method:'unpaired'}).step,2);s=advance({...s,method:'paired',q:0,effect:2});assert.equal(s.step,3);s=advance(advance({...s,locked:true}));assert.deepEqual([s.step,s.q,s.effect],[5,0,2]);assert.equal(restore({step:5,aligned:false,method:'paired'}).step,1);assert.equal(restore({step:5,aligned:true,method:'unpaired'}).step,2);assert.equal(restore(null,true).step,3);assert.equal(restore({step:999,q:99,effect:-1,locked:true},true).step,5);
console.log('Airway case gates and all 12 reference thresholds passed');

const pairs=JSON.parse(readFileSync(new URL('../src/lib/multiomics/public-game-evidence/measurements.json',import.meta.url),'utf8')).airwayPairs;
const wrong=pairingExperiment(pairs,false),right=pairingExperiment(pairs,true);
assert.ok(Math.abs(wrong.mean-right.mean)<1e-12);
assert.notEqual(wrong.sd,right.sd);
assert.notEqual(right.pairedSE,right.independentSE);
assert.equal(advance(defaults()).step,0);
assert.equal(advance({...defaults(),step:3}).step,3);
assert.equal(restore({step:5,aligned:true,method:'paired'}).step,3);
console.log('Raw pairing counterexample and frozen result gate passed');
