// Frozen paired contrast; fictional tracking sheet only, real raw counts.
export const identityMapping=()=>[0,1,2,3];
export const initialMapping=()=>[1,0,2,3];
/** @param {unknown} m @returns {m is number[]} */
export function validMapping(m){return Array.isArray(m)&&m.length===4&&m.every(x=>Number.isInteger(x)&&x>=0&&x<4)&&new Set(m).size===4;}
/** @param {number[]} m */
export function matches(m){return m.filter((x,i)=>x===i).length;}
/** @param {number[]} m @param {number} row @param {number} sample */
export function swapAssignment(m,row,sample){if(!validMapping(m)||!Number.isInteger(row)||row<0||row>=4||!m.includes(sample))throw new RangeError('Invalid assignment');const out=[...m];const other=out.indexOf(sample);[out[row],out[other]]=[out[other],out[row]];return out;}
export const defaults = (/** @type {boolean} */ review=false) => ({step:review?3:0, aligned:review, mapping:review?identityMapping():initialMapping(), verified:review, method:review?'paired':'', q:1, effect:0, inspected:false, hypothesis:'', qcChoice:'', prediction:'', locked:false, followup:'', conclusion:''});
// The interpretation choices are scoped to this fixed, documented four-pair extract.
const qcChoices={drug:['all-positive','mixed','normalized'],cell:['vary','identical','interaction'],technical:['tracking','low-sd','normalized']};
/** @param {string} hypothesis @param {string} choice */
export function validQcChoice(hypothesis,choice){
  return (qcChoices[/** @type {keyof typeof qcChoices} */(hypothesis)]??[]).includes(choice);
}
/** @param {string} hypothesis @param {string} choice */
export function correctQcChoice(hypothesis,choice){
  return validQcChoice(hypothesis,choice)&&qcChoices[/** @type {keyof typeof qcChoices} */(hypothesis)][0]===choice;
}
/** @param {ReturnType<typeof defaults>} s @param {string} hypothesis */
export function changeHypothesis(s,hypothesis){
  if(s.hypothesis===hypothesis)return s;
  return {...s,hypothesis,qcChoice:'',method:'',locked:false,prediction:'',followup:'',conclusion:''};
}
/** @param {ReturnType<typeof defaults>} s @param {string} choice */
export function chooseQc(s,choice){
  if(!s.verified||!s.aligned||!s.inspected||!validQcChoice(s.hypothesis,choice)||s.qcChoice===choice)return s;
  return {...s,qcChoice:choice,method:'',locked:false,prediction:'',followup:'',conclusion:''};
}
/** @param {unknown} raw @param {boolean} review */
export function restore(raw,review=false){
  const d=defaults(review);
  if(!raw || typeof raw!=='object')return d;
  const x=/** @type {Record<string,unknown>} */(raw);
  const mapping=review?identityMapping():validMapping(x.mapping)?[...x.mapping]:initialMapping();
  const aligned=matches(mapping)===4;
  const verified=review||(aligned&&x.verified===true);
  const method=review?'paired':x.method==='paired'?'paired':x.method==='unpaired'?'unpaired':'';
  const q=typeof x.q==='number'&&Number.isInteger(x.q)&&x.q>=0&&x.q<=2?x.q:1;
  const effect=typeof x.effect==='number'&&Number.isInteger(x.effect)&&x.effect>=0&&x.effect<=3?x.effect:0;
  let step=typeof x.step==='number'&&Number.isInteger(x.step)?Math.max(review?3:0,Math.min(5,x.step)):d.step;
  if(!review&&(!aligned||!verified||x.inspected!==true)&&step>1)step=1;
  if(method!=='paired'&&step>2)step=2;
  const locked=x.locked===true&&verified&&method==='paired'&&['fewer','more','refit'].includes(String(x.prediction));
  if(!locked&&step>3)step=3;
  const hypothesis=['drug','cell','technical'].includes(String(x.hypothesis))?String(x.hypothesis):'';
  if(!review&&!hypothesis)step=0;
  const qcChoice=validQcChoice(hypothesis,String(x.qcChoice))&&verified&&x.inspected===true?String(x.qcChoice):'';
  if(!review&&!correctQcChoice(hypothesis,qcChoice)&&step>1)step=1;
  const prediction=typeof x.prediction==='string'?x.prediction.slice(0,80):'';
  const followup=['drug','cell','technical'].includes(String(x.followup))?String(x.followup):'';
  if(!review&&step>4&&followup!==hypothesis)step=4;
  const conclusion=typeof x.conclusion==='string'?x.conclusion.slice(0,4000):'';
  const validQC=review||correctQcChoice(hypothesis,qcChoice);
  return {step,aligned,mapping,verified,method:validQC?method:'',q,effect,inspected:x.inspected===true,hypothesis,qcChoice,prediction:validQC?prediction:'',locked:validQC&&locked,followup:validQC?followup:'',conclusion:validQC?conclusion:''};
}
/** @param {ReturnType<typeof defaults>} s */
export function canAdvance(s){
  if(s.step===0)return !!s.hypothesis;
  if(s.step===1)return s.aligned&&s.verified&&s.inspected&&correctQcChoice(s.hypothesis,s.qcChoice);
  if(s.step===2)return s.aligned&&s.verified&&s.method==='paired'&&correctQcChoice(s.hypothesis,s.qcChoice);
  if(s.step===3)return s.locked;
  if(s.step===4)return !s.hypothesis||s.followup===s.hypothesis;
  return s.step<5;
}
/** @param {ReturnType<typeof defaults>} s */
export function advance(s){return canAdvance(s)?{...s,step:s.step+1}:s;}
/** @param {{q:number[],fx:number[],counts:number[][],marker:{log2FC:number,q:number}}} data @param {number} qi @param {number} ei */
export function summarize(data,qi,ei){
  const q=data.q[qi],effect=data.fx[ei];
  if(q===undefined||effect===undefined)throw new RangeError('Unsupported threshold');
  const count=data.counts[qi][ei];
  return {q,effect,count,markerPass:data.marker.q<=q&&Math.abs(data.marker.log2FC)>=effect,fold:2**data.marker.log2FC,sensitivity:data.q.map((threshold,i)=>({threshold,count:data.counts[i][ei]}))};
}

// Descriptive only: raw single-gene log counts, not normalized RNA-seq or a DESeq2 fit.
/** @param {(string|number)[][]} pairs @param {boolean|number[]} aligned */
export function pairingExperiment(pairs,aligned){
  const control=pairs.map(r=>Math.log2(Number(r[1])));
  const treated=pairs.map(r=>Math.log2(Number(r[2])));
  const indices=Array.isArray(aligned)?aligned:aligned?identityMapping():initialMapping();
  if(!validMapping(indices)||pairs.length!==4)throw new RangeError('Expected four distinct sample assignments');
  const mean=(/** @type {number[]} */ xs)=>xs.reduce((a,b)=>a+b,0)/xs.length;
  const sd=(/** @type {number[]} */ xs)=>Math.sqrt(xs.reduce((a,b)=>a+(b-mean(xs))**2,0)/(xs.length-1));
  const differences=indices.map((j,i)=>treated[j]-control[i]);
  return {differences,mean:mean(differences),sd:sd(differences),pairedSE:sd(differences)/Math.sqrt(pairs.length),independentSE:Math.sqrt((sd(control)**2+sd(treated)**2)/pairs.length)};
}

// Independent synthetic transfer, not an RNA-seq fit or a result from GSE52778.
// Values are teaching log2-expression units; the equal-weight mean is arithmetic.
export function interactionWitness(){
 const cases=[{id:'I',control:[4,8],treated:[5,9]},{id:'II',control:[4,8],treated:[7,7]}];
 return cases.map(({id,control,treated})=>{
  const effects=treated.map((v,i)=>v-control[i]);
  return {id,control,treated,effects,mean:(effects[0]+effects[1])/2,interaction:effects[1]-effects[0]};
 });
}
/** @param {string} plan */
export function interactionDesign(plan){
 // Four cell lines x two conditions, eight cell means in a full factorial model.
 // Independent cultures only; extra sequencing reads of the same cultures are not new replicates.
 const options={current:{assays:8,independent:8},technical:{assays:16,independent:8},biological:{assays:16,independent:16}};
 if(!Object.hasOwn(options,plan))return null;
 const selected=options[/** @type {keyof typeof options} */(plan)];
 if(!selected)return null;
 return {...selected,parameters:8,residualDf:selected.independent-8};
}
export function emptyInteraction(){return {prediction:'',firstPrediction:'',plan:'',firstPlan:''};}
/** @param {unknown} raw */
export function restoreInteraction(raw){
 const s=emptyInteraction();
 if(!raw||typeof raw!=='object')return s;
 const x=/** @type {Record<string,unknown>} */(raw);
 const prediction=typeof x.prediction==='string'&&['same','different','equal-effects'].includes(x.prediction)?x.prediction:'';
 if(!prediction)return s;
 const firstPrediction=typeof x.firstPrediction==='string'&&['same','different','equal-effects'].includes(x.firstPrediction)?x.firstPrediction:prediction;
 const plan=typeof x.plan==='string'&&interactionDesign(x.plan)?x.plan:'';
 const firstPlan=typeof x.firstPlan==='string'&&interactionDesign(x.firstPlan)?x.firstPlan:plan;
 return {prediction,firstPrediction,plan,firstPlan};
}
/** @param {ReturnType<typeof emptyInteraction>} s @param {string} key @param {string} value */
export function chooseInteraction(s,key,value){
 if(key==='prediction'&&['same','different','equal-effects'].includes(value))return {...s,prediction:value,firstPrediction:s.firstPrediction||value};
 if(key==='plan'&&s.prediction&&interactionDesign(value))return {...s,plan:value,firstPlan:s.firstPlan||value};
 return s;
}
/** @param {ReturnType<typeof emptyInteraction>} s */
export function interactionReady(s){return s.prediction==='same'&&s.plan==='biological';}

// Independent fictional validation of a candidate gene, not an Airway result.
// The arbitrary functional response index is additive; smaller values indicate a lower response.
export function functionalWitness(){
 const rows=[{id:'control',vehicle:100,treated:60,protein:2},{id:'knockdown',vehicle:120,treated:110,protein:1},{id:'rescue',vehicle:105,treated:67,protein:2}].map(r=>({...r,effect:r.treated-r.vehicle}));
 return {rows,attenuation:rows[1].effect-rows[0].effect,treatedOnly:rows[1].treated-rows[0].treated,rescueEffect:rows[2].effect};
}
const functionChoices={protocol:['rna','protein','perturbation'],contrast:['treated-only','reverse','interaction'],interpretation:['contributes','sole','proof']};
export function emptyFunction(){return {protocol:'',firstProtocol:'',contrast:'',firstContrast:'',interpretation:'',firstInterpretation:''};}
/** @param {unknown} raw */
export function restoreFunction(raw){
 const s=emptyFunction();
 if(!raw||typeof raw!=='object')return s;
 const x=/** @type {Record<string,unknown>} */(raw);
 for(const key of /** @type {const} */(['protocol','contrast','interpretation'])){
  const firstKey=/** @type {'firstProtocol'|'firstContrast'|'firstInterpretation'} */('first'+key[0].toUpperCase()+key.slice(1));
  const value=x[key],first=x[firstKey];
  s[firstKey]=typeof first==='string'&&functionChoices[key].includes(first)?first:'';
  s[key]=typeof value==='string'&&functionChoices[key].includes(value)?value:'';
  if(!s[firstKey])s[firstKey]=s[key];
 }
 if(s.protocol!=='perturbation'){s.contrast='';s.interpretation='';}
 else if(s.contrast!=='interaction')s.interpretation='';
 return s;
}
/** @param {ReturnType<typeof emptyFunction>} s @param {string} key @param {string} value */
export function chooseFunction(s,key,value){
 if(key==='protocol'&&functionChoices.protocol.includes(value))return {...s,protocol:value,firstProtocol:s.firstProtocol||value,contrast:value===s.protocol?s.contrast:'',interpretation:value===s.protocol?s.interpretation:''};
 if(key==='contrast'&&s.protocol==='perturbation'&&functionChoices.contrast.includes(value))return {...s,contrast:value,firstContrast:s.firstContrast||value,interpretation:value===s.contrast?s.interpretation:''};
 if(key==='interpretation'&&s.protocol==='perturbation'&&s.contrast==='interaction'&&functionChoices.interpretation.includes(value))return {...s,interpretation:value,firstInterpretation:s.firstInterpretation||value};
 return s;
}
/** @param {ReturnType<typeof emptyFunction>} s */
export function functionReady(s){return s.protocol==='perturbation'&&s.contrast==='interaction'&&s.interpretation==='contributes';}
