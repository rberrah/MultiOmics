/** @typedef {{first?:string,current?:string,preFirst?:string,preCurrent?:string}} DietStored */
export const dietChoices=['independent','diet','reuse'];
export const preprocessingChoices=['all','train','test'];
/** @param {DietStored|null|undefined} value */
export function restoreDiet(value){
 const current=typeof value?.current==='string'&&dietChoices.includes(value.current)?value.current:'';
 const first=current?(typeof value?.first==='string'&&dietChoices.includes(value.first)?value.first:current):'';
 const preCurrent=current==='diet'&&typeof value?.preCurrent==='string'&&preprocessingChoices.includes(value.preCurrent)?value.preCurrent:'';
 const preFirst=preCurrent?(typeof value?.preFirst==='string'&&preprocessingChoices.includes(value.preFirst)?value.preFirst:preCurrent):'';
 return {first,current,preFirst,preCurrent};
}
/** @param {DietStored|null|undefined} state @param {string} choice */
export function chooseDiet(state,choice){
 const s=restoreDiet(state);if(!dietChoices.includes(choice))return s;
 return restoreDiet({...s,first:s.first||choice,current:choice,preFirst:choice===s.current?s.preFirst:'',preCurrent:choice===s.current?s.preCurrent:''});
}
/** @param {DietStored|null|undefined} state @param {string} choice */
export function choosePreprocessing(state,choice){
 const s=restoreDiet(state);if(s.current!=='diet'||!preprocessingChoices.includes(choice))return s;
 return restoreDiet({...s,preFirst:s.preFirst||choice,preCurrent:choice});
}
export function dietCounts(){const total=5*2*4,test=2*4;return {total,test,train:total-test};}
/** @param {string} choice */
export function preprocessingCount(choice){const c=dietCounts();return choice==='all'?c.total:choice==='train'?c.train:choice==='test'?c.test:null;}
/** @param {DietStored|null|undefined} s */
export function dietReady(s){const v=restoreDiet(s);return v.current==='diet'&&v.preCurrent==='train';}
