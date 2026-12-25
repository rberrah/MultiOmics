import assert from 'node:assert/strict';
import test from 'node:test';
import {interactionWitness,interactionDesign,emptyInteraction,restoreInteraction,chooseInteraction,interactionReady,functionalWitness,emptyFunction,restoreFunction,chooseFunction,functionReady} from '../src/lib/multiomics/airway-case.js';
test('synthetic equal means do not establish equal line responses',()=>{
 const [a,b]=interactionWitness();
 assert.deepEqual(a.effects,[1,1]);assert.deepEqual(b.effects,[3,-1]);
 assert.equal(a.mean,1);assert.equal(b.mean,1);
 assert.equal(a.interaction,0);assert.equal(b.interaction,-4);
});
test('independent replication, not technical duplication, creates residual degrees of freedom',()=>{
 assert.deepEqual(interactionDesign('current'),{assays:8,independent:8,parameters:8,residualDf:0});
 assert.deepEqual(interactionDesign('technical'),{assays:16,independent:8,parameters:8,residualDf:0});
 assert.deepEqual(interactionDesign('biological'),{assays:16,independent:16,parameters:8,residualDf:8});
 assert.equal(interactionDesign('bad'),null);assert.equal(interactionDesign('__proto__'),null);assert.equal(interactionDesign('toString'),null);
});
test('prediction before plan, specific recovery, retained first choices and persistent result',()=>{
 let s=emptyInteraction();assert.equal(interactionReady(s),false);assert.equal(chooseInteraction(s,'plan','biological'),s);
 s=chooseInteraction(s,'prediction','different');assert.equal(s.firstPrediction,'different');
 s=chooseInteraction(s,'plan','current');assert.equal(s.firstPlan,'current');assert.equal(interactionReady(s),false);
 s=chooseInteraction(s,'prediction','same');assert.equal(s.firstPrediction,'different');assert.equal(interactionReady(s),false);
 s=chooseInteraction(s,'plan','technical');assert.equal(interactionReady(s),false);
 s=chooseInteraction(s,'plan','biological');assert.equal(interactionReady(s),true);assert.equal(s.firstPlan,'current');
 assert.deepEqual(restoreInteraction(JSON.parse(JSON.stringify(s))),s);
 assert.equal(interactionReady(restoreInteraction({prediction:'same',plan:'invalid'})),false);
 assert.deepEqual(restoreInteraction({prediction:'invalid',plan:'biological'}),emptyInteraction());
 assert.equal(chooseInteraction(s,'plan','invalid'),s);
});
test('legacy saves cannot bypass transfer and resets are empty',()=>{
 assert.deepEqual(restoreInteraction(null),emptyInteraction());
 assert.equal(interactionReady(emptyInteraction()),false);
 assert.equal(interactionReady(restoreInteraction({prediction:'same'})),false);
 assert.deepEqual(restoreInteraction({prediction:'same',firstPrediction:'invalid',plan:'biological',firstPlan:'invalid'}),{prediction:'same',firstPrediction:'same',plan:'biological',firstPlan:'biological'});
});

test('fictional controlled functional experiment: difference in treatment effects, not treated-only contrast',()=>{
 const w=functionalWitness();
 assert.deepEqual(w.rows.map(r=>r.effect),[-40,-10,-38]);
 assert.equal(w.attenuation,30);
 assert.equal(w.treatedOnly,50);
 assert.equal(w.rescueEffect,-38);
});
test('functional protocol, contrast and conditional interpretation are required in sequence',()=>{
 let s=emptyFunction();assert.equal(functionReady(s),false);
 assert.equal(chooseFunction(s,'contrast','interaction'),s);
 s=chooseFunction(s,'protocol','rna');assert.equal(functionReady(s),false);
 s=chooseFunction(s,'protocol','protein');assert.equal(functionReady(s),false);
 s=chooseFunction(s,'protocol','perturbation');
 s=chooseFunction(s,'contrast','treated-only');assert.equal(functionReady(s),false);
 assert.equal(chooseFunction(s,'interpretation','contributes'),s);
 s=chooseFunction(s,'contrast','reverse');assert.equal(functionReady(s),false);
 s=chooseFunction(s,'contrast','interaction');
 s=chooseFunction(s,'interpretation','sole');assert.equal(functionReady(s),false);
 s=chooseFunction(s,'interpretation','proof');assert.equal(functionReady(s),false);
 s=chooseFunction(s,'interpretation','contributes');assert.equal(functionReady(s),true);
 assert.equal(s.firstProtocol,'rna');assert.equal(s.firstContrast,'treated-only');assert.equal(s.firstInterpretation,'sole');
 assert.deepEqual(restoreFunction(JSON.parse(JSON.stringify(s))),s);
 const revised=chooseFunction(s,'protocol','protein');assert.equal(revised.contrast,'');assert.equal(revised.interpretation,'');assert.equal(functionReady(revised),false);assert.equal(revised.firstInterpretation,'sole');
 assert.equal(chooseFunction(s,'contrast','reverse').interpretation,'');
 assert.equal(functionReady(restoreFunction({protocol:'rna',contrast:'interaction',interpretation:'contributes'})),false);
 assert.equal(functionReady(restoreFunction(null)),false);
});
