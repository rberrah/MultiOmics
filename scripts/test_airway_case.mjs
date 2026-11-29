import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {defaults,restore,advance,summarize} from '../src/lib/multiomics/airway-case.js';
const d=JSON.parse(readFileSync(new URL('../src/lib/multiomics/public-game-evidence/airway-volcano.json',import.meta.url),'utf8'));
for(let q=0;q<3;q++)for(let e=0;e<4;e++){
 const s=summarize(d,q,e);assert.equal(s.count,d.counts[q][e]);assert.equal(s.markerPass,true);assert.equal(s.sensitivity[q].count,s.count);assert.ok(s.sensitivity.every((x,i,a)=>i===0||x.count>=a[i-1].count));assert.ok(Math.abs(s.fold-6.1909)<.01);
}
let s=advance(defaults());assert.equal(s.step,1);assert.equal(advance(s).step,1);s=advance({...s,aligned:true});assert.equal(s.step,2);assert.equal(advance({...s,method:'unpaired'}).step,2);s=advance({...s,method:'paired',q:0,effect:2});assert.equal(s.step,3);s=advance(advance(s));assert.deepEqual([s.step,s.q,s.effect],[5,0,2]);assert.equal(restore({step:5,aligned:false,method:'paired'}).step,1);assert.equal(restore({step:5,aligned:true,method:'unpaired'}).step,2);assert.equal(restore(null,true).step,3);assert.equal(restore({step:999,q:99,effect:-1},true).step,5);
console.log('Airway case gates and all 12 reference thresholds passed');
