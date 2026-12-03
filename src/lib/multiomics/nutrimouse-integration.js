// Rounded native R replay readouts, verified in successful source runs on 2026-11-30.
// These are scenario lookups, not new fits or simulated biology.
export const nativeRuns={diablo:'46454092743',mofa:'46454093069'};
export const diabloArms=[
 {id:'paired',fr:'DIABLO apparié',en:'Paired DIABLO',ber:.05},
 {id:'rna',fr:'ARN seul',en:'RNA only',ber:.05},
 {id:'lipid',fr:'Lipides seuls',en:'Lipids only',ber:.05},
 {id:'broken',fr:'Appariement rompu',en:'Broken pairing',ber:.10},
 {id:'null',fr:'Étiquettes permutées (8)',en:'Permuted labels (8)',ber:.5563},
 {id:'diet',fr:'Régime seul',en:'Diet only',ber:.65}
];
export const mofaScenarios=[
 {id:'paired',fr:'Appariement correct',en:'Correct pairing',geno:.5313,diet:.6846},
 {id:'broken',fr:'Appariement lipidique rompu',en:'Broken lipid pairing',geno:.5568,diet:.5032},
 {id:'scaled',fr:'Apparié, variables réduites',en:'Paired, feature scaling',geno:.9359,diet:.6922}
];
/** @param {string} id */
export function compareDiablo(id){
 const candidate=diabloArms.find(a=>a.id===id);
 if(!candidate)throw new Error('Unknown frozen DIABLO arm');
 return {candidate,reference:diabloArms[0],delta:100*(candidate.ber-diabloArms[0].ber)};
}
/** @param {string} id */
export function compareMofa(id){
 const candidate=mofaScenarios.find(a=>a.id===id);
 if(!candidate)throw new Error('Unknown frozen MOFA scenario');
 const reference=mofaScenarios[0];
 return {candidate,reference,deltaGeno:candidate.geno-reference.geno,deltaDiet:candidate.diet-reference.diet};
}
/** @param {unknown} raw */
export function restoreIntegration(raw){
 const x=raw&&typeof raw==='object'?/** @type {Record<string,unknown>} */(raw):{};
 const diabloPrediction=['gain','tie','loss'].includes(String(x.diabloPrediction))?String(x.diabloPrediction):'';
 const mofaPrediction=['vanish','persist'].includes(String(x.mofaPrediction))?String(x.mofaPrediction):'';
 const diabloSeen=Array.isArray(x.diabloSeen)?[...new Set(x.diabloSeen.filter(v=>diabloArms.some(a=>a.id===v)))]:[];
 const mofaSeen=Array.isArray(x.mofaSeen)?[...new Set(x.mofaSeen.filter(v=>mofaScenarios.some(a=>a.id===v)))]:[];
 const dLocked=!!diabloPrediction&&x.dLocked===true,mLocked=dLocked&&!!mofaPrediction&&x.mLocked===true;
 let step=x.step===1||x.step===2?x.step:0;
 if(!dLocked||!['rna','lipid','broken'].every(v=>diabloSeen.includes(v)))step=0;
 else if(!mLocked||!['broken','scaled'].every(v=>mofaSeen.includes(v)))step=Math.min(step,1);
 return {step,diabloPrediction,mofaPrediction,dLocked,mLocked,diabloSeen,mofaSeen,conclusion:typeof x.conclusion==='string'?x.conclusion.slice(0,4000):''};
}
