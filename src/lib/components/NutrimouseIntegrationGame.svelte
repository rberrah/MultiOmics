<script>
 import {onMount,tick} from 'svelte';
 import {language} from '#lib/stores/language.js';
 import {diabloArms,mofaScenarios,compareDiablo,compareMofa,restoreIntegration,nativeRuns} from '#lib/multiomics/nutrimouse-integration.js';
 $: t=$language==='en'?(/** @type {string} */ fr,/** @type {string} */ en)=>en:(/** @type {string} */ fr,/** @type {string} */ en)=>fr;
 let state=restoreIntegration(null),ready=false,dArm='paired',mArm='paired';
 /** @type {HTMLHeadingElement|undefined} */ let heading;
 $: d=compareDiablo(dArm);
 $: m=compareMofa(mArm);
 $: fmt=new Intl.NumberFormat($language==='en'?'en-US':'fr-FR',{maximumFractionDigits:2});
 $: dComplete=['rna','lipid','broken'].every(v=>state.diabloSeen.includes(v));
 $: mComplete=['broken','scaled'].every(v=>state.mofaSeen.includes(v));
 onMount(()=>{try{state=restoreIntegration(JSON.parse(localStorage.getItem('mo-nutri-integration-v1')||'null'))}catch{state=restoreIntegration(null)}ready=true});
 $: if(ready)save(state);
 /** @param {ReturnType<typeof restoreIntegration>} s */
 function save(s){try{localStorage.setItem('mo-nutri-integration-v1',JSON.stringify(s))}catch{}}
 /** @param {number} step */
 async function go(step){state={...state,step};await tick();heading?.focus({preventScroll:true});heading?.scrollIntoView({block:'start',behavior:'instant'});}
 /** @param {string} id */
 function chooseD(id){dArm=id;state={...state,diabloSeen:[...new Set([...state.diabloSeen,id])]};}
 /** @param {string} id */
 function chooseM(id){mArm=id;state={...state,mofaSeen:[...new Set([...state.mofaSeen,id])]};}
</script>
<section class="integration" data-testid="nutri-integration">
 <p class="eyebrow">{t('NUTRIMOUSE · INVESTIGATION MULTIVARIÉE · REJEUX R FIGÉS','NUTRIMOUSE · MULTIVARIATE INVESTIGATION · FROZEN R REPLAYS')}</p>
 <h3 tabindex="-1" bind:this={heading} data-testid="nutri-integration-stage">{state.step===0?t('1/3 · Intégrer pour mieux prédire ?','1/3 · Integrate to predict better?'):state.step===1?t('2/3 · Intégrer pour comprendre ?','2/3 · Integrate to understand?'):t('3/3 · Synthèse des preuves','3/3 · Evidence synthesis')}</h3>
 {#if state.step===0}
 <p>{t('Nouvelle question : peut-on reconnaître le génotype PPARα à partir de 120 signaux ARN et 21 mesures lipidiques ? Le critère est maintenant la BER, moyenne des erreurs par classe, plus faible = mieux. Ce n’est plus la régression C14.0.','New question: can we classify PPARα genotype from 120 RNA signals and 21 lipid measurements? The endpoint is now BER, mean class-specific error, lower is better. This is not the C14.0 regression.')}</p>
 <p>{t('Deux séparations, 10 animaux test par séparation ; mêmes animaux pour les modèles appariés et mono-omiques. Certains animaux sont réutilisés.','Two splits, 10 held-out mice each; same mice for paired and single-omic models. Some mice recur.')}</p>
 {#if !state.dLocked}
 <p>{t('Prédisez la BER de DIABLO face au meilleur modèle mono-omique.','Predict DIABLO BER relative to the best single-omic model.')}</p>
 <div class="choices">{#each [['gain','Plus faible','Lower'],['tie','Identique','Equal'],['loss','Plus élevée','Higher']] as v}<button data-testid={'nutri-d-predict-'+v[0]} aria-pressed={state.diabloPrediction===v[0]} onclick={()=>state={...state,diabloPrediction:v[0]}}>{t(v[1],v[2])}</button>{/each}</div>
 <button data-testid="nutri-d-lock" disabled={!state.diabloPrediction} onclick={()=>state={...state,dLocked:true}}>{t('Figer ma prédiction et ouvrir le rejeu','Lock prediction and open replay')}</button>
 {:else}
 <p class="brief">{t('Résultats R natifs précalculés : choisir un bras ouvre le résultat archivé, sans nouvel ajustement.','Precomputed native R results: selecting an arm opens its archived result, without refitting.')}</p>
 <div class="choices">{#each diabloArms as a}<button data-testid={'nutri-d-arm-'+a.id} aria-pressed={dArm===a.id} onclick={()=>chooseD(a.id)}>{t(a.fr,a.en)}{state.diabloSeen.includes(a.id)?' ✓':''}</button>{/each}</div>
 <dl class="readouts" aria-live="polite">
 <div><dt>DIABLO</dt><dd data-testid="nutri-d-reference">{fmt.format(d.reference.ber*100)} %</dd></div>
 <div><dt>{t(d.candidate.fr,d.candidate.en)}</dt><dd data-testid="nutri-d-ber">{fmt.format(d.candidate.ber*100)} %</dd></div>
 <div><dt>ΔBER ({t('bras − DIABLO','arm − DIABLO')})</dt><dd data-testid="nutri-d-delta">{fmt.format(d.delta)} pp</dd></div>
 </dl>
 {#if dComplete}<p data-testid="nutri-d-feedback">{state.diabloPrediction==='tie'?t('Votre prédiction correspond aux résultats.','Your prediction matches the results.'):t('Votre prédiction diffère des résultats.','Your prediction differs from the results.')} {t('ARN seul, lipides seuls et DIABLO apparié : 5 % chacun. L’appariement rompu atteint 10 %. Une bonne classification ne démontre pas une valeur ajoutée des deux couches.','RNA only, lipids only and paired DIABLO: 5% each. Broken pairing reaches 10%. Good classification does not establish added value of both layers.')}</p>{:else}<p>{t('Ouvrez les deux bras mono-omiques et le contrôle d’appariement avant de conclure.','Open both single-omic arms and the pairing control before concluding.')}</p>{/if}
 <details><summary>{t('Protocole et limites','Protocol and limitations')}</summary><p>{t('mixOmics, une composante, keepX = 10 par bloc, prétraitement sur apprentissage uniquement. Comparaison descriptive, deux séparations non indépendantes, huit permutations, gènes présélectionnés dans l’étude source. Pas de test de supériorité ni de validation externe.','mixOmics, one component, keepX = 10 per block, training-only preprocessing. Descriptive comparison, two non-independent splits, eight permutations, genes preselected in source study. No superiority test or external validation.')}</p><a href={'https://github.com/rberrah/MultiOmics/actions/runs/'+nativeRuns.diablo}>{t('Rejeu natif et ablations','Native replay and ablations')}</a></details>
 <button data-testid="nutri-integration-next" disabled={!dComplete} onclick={()=>void go(1)}>{t('Investiguer les facteurs','Investigate factors')}</button>
 {/if}
 {:else if state.step===1}
 <p>{t('MOFA2 apprend trois facteurs sans utiliser les étiquettes de génotype ou de régime. On mesure ensuite leur association aux métadonnées. Si les lipides sont attribués aux mauvais animaux, que deviennent ces associations ?','MOFA2 learns three factors without genotype or diet labels. Associations with metadata are measured afterwards. If lipid profiles are assigned to the wrong mice, what happens to these associations?')}</p>
 {#if !state.mLocked}
 <div class="choices"><button data-testid="nutri-m-predict-vanish" aria-pressed={state.mofaPrediction==='vanish'} onclick={()=>state={...state,mofaPrediction:'vanish'}}>{t('Elles disparaissent','They vanish')}</button><button data-testid="nutri-m-predict-persist" aria-pressed={state.mofaPrediction==='persist'} onclick={()=>state={...state,mofaPrediction:'persist'}}>{t('Elles peuvent persister','They may persist')}</button></div>
 <button data-testid="nutri-m-lock" disabled={!state.mofaPrediction} onclick={()=>state={...state,mLocked:true}}>{t('Figer ma prédiction et ouvrir le rejeu','Lock prediction and open replay')}</button>
 {:else}
 <p class="brief">{t('Rejeux natifs figés, pas de réajustement en direct. R² partiel maximal sur les trois facteurs, ajusté sur l’autre covariable.','Frozen native replays, not live refits. Maximum partial R² over three factors, adjusted for the other covariate.')}</p>
 <div class="choices">{#each mofaScenarios as s}<button data-testid={'nutri-m-arm-'+s.id} aria-pressed={mArm===s.id} onclick={()=>chooseM(s.id)}>{t(s.fr,s.en)}{state.mofaSeen.includes(s.id)?' ✓':''}</button>{/each}</div>
 <dl class="readouts" aria-live="polite">
 <div><dt>{t('Génotype | régime','Genotype | diet')}</dt><dd data-testid="nutri-m-geno">{fmt.format(100*m.candidate.geno)} %</dd></div>
 <div><dt>{t('Régime | génotype','Diet | genotype')}</dt><dd data-testid="nutri-m-diet">{fmt.format(100*m.candidate.diet)} %</dd></div>
 <div><dt>{t('Δ génotype vs apparié','Δ genotype vs paired')}</dt><dd>{fmt.format(100*m.deltaGeno)} pp</dd></div>
 <div><dt>{t('Δ régime vs apparié','Δ diet vs paired')}</dt><dd>{fmt.format(100*m.deltaDiet)} pp</dd></div>
 </dl>
 {#if mArm==='broken'}<p data-testid="nutri-m-feedback">{state.mofaPrediction==='persist'?t('Votre prédiction est compatible avec le rejeu.','Your prediction agrees with the replay.'):t('Contre-exemple à votre prédiction.','Counterexample to your prediction.')} {t('Les associations persistent malgré l’identité erronée : elles ne prouvent pas la validité de l’intégration.','Associations persist despite wrong identity: they do not prove valid integration.')}</p>{:else if mArm==='scaled'}<p>{t('La réduction des variables modifie fortement le R² du génotype. Une valeur plus élevée ne valide pas à elle seule une méthode.','Feature scaling strongly changes genotype R². A higher value does not validate a method by itself.')}</p>{/if}
 <details><summary>{t('Protocole et limites','Protocol and limitations')}</summary><p>{t('Trois facteurs, 40 animaux, association post-ajustement, deux graines pour le scénario apparié et une pour chaque contrôle. Ces R² ne sont ni la variance omique reconstruite ni des performances de prédiction hors échantillon. Comparer aux ACP mono-omiques et à des contrôles négatifs reste nécessaire.','Three factors, 40 mice, post-fit association, two seeds for paired and one per control. These R² values are neither reconstructed omic variance nor out-of-sample predictive performance. Single-omic PCA comparisons and negative controls remain necessary.')}</p><a href={'https://github.com/rberrah/MultiOmics/actions/runs/'+nativeRuns.mofa}>{t('Rejeu natif et contrôles négatifs','Native replay and negative controls')}</a></details>
 <button data-testid="nutri-integration-next" disabled={!mComplete} onclick={()=>void go(2)}>{t('Conclure','Conclude')}</button>
 {/if}
 <button onclick={()=>void go(0)}>{t('Précédent','Back')}</button>
 {:else}
 <p>{t('Les trois questions sont distinctes : prédire C14.0, classer le génotype et décrire des facteurs associés aux métadonnées. Que concluez-vous sur la valeur ajoutée multiomique et quelle validation proposer ?','The three questions differ: predict C14.0, classify genotype, and describe factors associated with metadata. What do you conclude about added multi-omic value and what validation would you propose?')}</p>
 <label>{t('Votre synthèse','Your synthesis')}<textarea maxlength="4000" rows="4" data-testid="nutri-integration-conclusion" value={state.conclusion} oninput={e=>state={...state,conclusion:e.currentTarget.value}}></textarea></label>
 <details><summary>{t('Comparer avec les éléments de référence','Compare with reference interpretation')}</summary>{#if !state.conclusion.trim()}<p>{t('Rédigez d’abord votre synthèse.','Draft your synthesis first.')}</p>{:else}<p>{t('La régression ne réduit pas la MAE face à la médiane ; DIABLO égale les modèles mono-omiques en BER ; les associations MOFA2 persistent après rupture d’appariement et changent avec la réduction. Aucun de ces résultats ne démontre une synergie robuste, une causalité ou une utilité PK. Il faudrait une cohorte indépendante, des comparateurs mono-omiques appariés, un plan et un critère fixés à l’avance.','Regression does not reduce MAE against the median; DIABLO ties single-omic BER; MOFA2 associations persist after breaking pairing and change with scaling. None demonstrates robust synergy, causality or PK utility. An independent cohort, paired single-omic comparators, and a prespecified design and endpoint are needed.')}</p>{/if}</details>
 <button onclick={()=>void go(1)}>{t('Précédent','Back')}</button>
 {/if}
 <button onclick={()=>{state=restoreIntegration(null);dArm='paired';mArm='paired';void go(0);}}>{t('Recommencer cette investigation','Restart this investigation')}</button>
</section>
<style>
.integration{display:grid;grid-template-columns:minmax(0,1fr);gap:.65rem;min-width:0;border:1px solid var(--border-strong);padding:.75rem;border-radius:6px;background:var(--bg-secondary);line-height:1.55}.integration>*{min-width:0;margin:0}.eyebrow,.brief{font-size:.8rem;color:var(--text-secondary)}h3{scroll-margin-top:85px;font-size:1.15rem;line-height:1.3}.choices{display:flex;flex-wrap:wrap;gap:.45rem}.integration button{min-height:44px;font:inherit;padding:.45rem .65rem;background:var(--bg-primary);color:var(--text-primary);border:1px solid var(--border-strong);border-radius:5px;cursor:pointer}.integration button[aria-pressed=true]{border:2px solid var(--accent-pk)}.integration button:disabled{opacity:.55;cursor:not-allowed}.integration button:focus-visible,h3:focus-visible{outline:2px solid var(--accent-pk);outline-offset:3px}.readouts{display:grid;gap:.35rem;padding:.55rem;border:1px solid var(--border-strong);background:var(--bg-primary);font-variant-numeric:tabular-nums}.readouts>div{display:grid;grid-template-columns:minmax(0,1fr) max-content;gap:.5rem;align-items:baseline}.readouts dt{overflow-wrap:anywhere;min-width:0}.readouts dd{margin:0;font-weight:700;white-space:nowrap}.integration summary{cursor:pointer;min-height:44px}.integration textarea{display:block;width:100%;box-sizing:border-box;font:inherit;background:var(--bg-primary);color:var(--text-primary);border:1px solid var(--border-strong)}.integration a{overflow-wrap:anywhere}
</style>
