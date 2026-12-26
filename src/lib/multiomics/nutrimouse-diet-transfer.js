export const dietChoices=['independent','diet','reuse'];
export function restoreDiet(value){const first=dietChoices.includes(value?.first)?value.first:'';const current=dietChoices.includes(value?.current)?value.current:'';return {first:current?(first||current):'',current};}
export function chooseDiet(state,choice){if(!dietChoices.includes(choice))return restoreDiet(state);return {first:state.first||choice,current:choice};}
export function dietCounts(){const total=5*2*4,test=2*4;return {total,test,train:total-test};}
