import {compareCounts, normalizationScenario, normalizationDecision} from './airway-normalization-teaching.mjs';
let n=0;
function check(ok){if(!ok)throw Error('Assertion '+(n+1));n++}
const choices=['stable','lower','higher'];
for(let i=0;i<3;i++){
 const s=normalizationScenario(i);
 check(s.direction===choices[i]);
 check(s.normalizedDifference===[0,-50,100][i]);
 for(const first of choices)for(const current of choices){
 const a=normalizationDecision(i,null,first);
 const b=normalizationDecision(i,a,current);
 check(b.first===first && b.current===current && b.correct===(current===choices[i]));
 }
}
for(const [c,f] of [[[1,2],[0,1]],[[1.5,2],[1,1]],[[1,2],[NaN,1]],[[1,2],[1,Number.MIN_VALUE]]]){
 let rejected=false;try{compareCounts(c,f)}catch(e){rejected=e instanceof RangeError}check(rejected);
}
console.log('PASS '+n+' assertions');
