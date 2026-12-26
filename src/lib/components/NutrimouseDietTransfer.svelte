<script>
 import {onMount} from 'svelte';
 import {language} from '#lib/stores/language.js';
 import {restoreDiet,chooseDiet,choosePreprocessing,dietCounts,preprocessingCount,dietReady} from '#lib/multiomics/nutrimouse-diet-transfer.js';
 $: en=$language==='en';
 let state=restoreDiet(null),ready=false;
 const counts=dietCounts();
 const choices=[['independent','Séparer les blocs indépendamment','Split blocks independently'],['diet','Réserver un régime entier et préserver les paires par souris','Hold out a whole diet and preserve mouse-level pairs'],['reuse','Réutiliser le test de dix souris','Reuse the ten-mouse holdout']];
 const prep=[['all','Ajuster sur les 40 souris avant découpage','Fit on all 40 mice before splitting'],['train','Ajuster sur les 32 souris d’apprentissage','Fit on the 32 training mice'],['test','Ajuster séparément sur les 8 souris test','Fit separately on the 8 test mice']];
 const key='mo-nutri-diet-transfer-v1';
 onMount(()=>{try{state=restoreDiet(JSON.parse(localStorage.getItem(key)||'null'))}catch{}ready=true});
 $: if(ready){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
</script>
<section aria-label={en?'Diet transfer exercise':'Exercice de transfert par régime'} data-testid="nutri-diet-transfer">
 <h4>{en?'Transfer exercise: unseen diet':'Exercice de transfert : régime inédit'}</h4>
 <p>{en?'Choose a validation design and then the preprocessing fit population. This is a proposed design, not a fitted result.':'Choisissez un plan de validation puis la population d’ajustement du prétraitement. Il s’agit d’un plan proposé, pas d’un résultat ajusté.'}</p>
 <fieldset><legend>{en?'Which split tests an unseen diet?':'Quel découpage teste un régime inédit ?'}</legend>
 {#each choices as c}<button type="button" disabled={!ready} data-testid={'nutri-diet-'+c[0]} aria-pressed={state.current===c[0]} onclick={()=>state=chooseDiet(state,c[0])}>{en?c[2]:c[1]}</button>{/each}
 </fieldset>
 {#if state.current}
 <p role="status" data-testid="nutri-diet-feedback">{state.current==='independent'?(en?'Revise: independent splits break mouse-level pairing, so the blocks can describe different mice.':'À corriger : les séparations indépendantes rompent les paires par souris, les blocs peuvent décrire des souris différentes.'):state.current==='reuse'?(en?'Revise: the existing 30/10 split does not establish that a diet is absent from training.':'À corriger : le découpage 30/10 existant ne garantit pas un régime absent de l’apprentissage.'):(en?'Correct: reserve the whole diet, keeping each mouse and both omics blocks together.':'Correct : réservez le régime entier, en conservant chaque souris et ses deux blocs omiques ensemble.')}</p>
 {/if}
 {#if state.current==='diet'}
 <figure class="diet-figure" data-testid="nutri-diet-counts">
  <figcaption>{en?'Balanced design: schematic groups, not measured diet identities or a new fit.':'Plan équilibré : groupes schématiques, pas les identifiants réels des régimes ni un nouvel ajustement.'}</figcaption>
  <div class="diet-totals"><span><strong>{counts.train}</strong> {en?'training mice (4 diets)':'souris apprentissage (4 régimes)'}</span><span><strong>{counts.test}</strong> {en?'holdout mice (1 diet)':'souris réservées (1 régime)'}</span></div>
  <ul class="diet-groups" aria-label={en?'Five schematic diet groups':'Cinq groupes de régimes schématiques'}>
   {#each [1,2,3,4,5] as group}
    {@const included=state.preCurrent==='all'||(state.preCurrent==='train'&&group<5)||(state.preCurrent==='test'&&group===5)}
    <li class:heldout={group===5} class:fit={included} data-diet-group={group} data-fit={included?'yes':'no'}>
     <div class="diet-name"><strong>R{group}</strong><span>{group===5?(en?'Test':'Test'):(en?'Train':'Appr.')}</span></div>
     <div class="genotypes" aria-hidden="true">{#each [1,2] as genotype}<div><small>G{genotype}</small>{#each [1,2,3,4] as mouse}<i data-mouse-dot></i>{/each}</div>{/each}</div>
     {#if state.preCurrent}<span class="fit-label">{included?(en?'Fit':'Ajusté'):(en?'No fit':'Non ajusté')}</span>{/if}
    </li>
   {/each}
  </ul>
  <p>{en?'Each R: two genotype rows (G1/G2) × four mouse dots. A solid border marked Fit identifies groups used to learn transformations.':'Chaque R : deux lignes de génotypes (G1/G2) × quatre points-souris. Le cadre plein marqué Ajusté identifie les groupes utilisés pour apprendre les transformations.'}</p>
 </figure>
 <fieldset><legend>{en?'Where can the imputation, scaling and PCA be fitted?':'Où apprendre l’imputation, la standardisation et l’ACP ?'}</legend>
 {#each prep as c}<button type="button" disabled={!ready} data-testid={'nutri-pre-'+c[0]} aria-pressed={state.preCurrent===c[0]} onclick={()=>state=choosePreprocessing(state,c[0])}>{en?c[2]:c[1]}</button>{/each}
 </fieldset>
 {#if state.preCurrent}<p role="status" data-testid="nutri-pre-feedback">{en?'Fit population: ':'Population d’ajustement : '}{preprocessingCount(state.preCurrent)}. {state.preCurrent==='all'?(en?'Revise: the eight held-out mice influence the fitted transformations, contaminating the test.':'À corriger : les huit souris réservées influencent les transformations apprises, contaminant le test.'):state.preCurrent==='test'?(en?'Revise: a transformation re-estimated on test changes the fitted pipeline and is unavailable for a single future prediction.':'À corriger : une transformation réestimée sur le test modifie la chaîne ajustée et n’est pas disponible pour une prédiction future individuelle.'):(en?'Correct: freeze transformations learned on training; apply unchanged to the held-out diet.':'Correct : gelez les transformations apprises sur l’entraînement ; appliquez-les sans réestimation au régime réservé.')}</p>{/if}
 {/if}
 {#if dietReady(state)}<div data-testid="nutri-diet-report" role="status"><strong>{en?'Design completed':'Plan complété'}</strong><p>{en?'First split: ':'Premier découpage : '}{choices.find(c=>c[0]===state.first)?.[en?2:1]}</p><p>{en?'First preprocessing choice: ':'Premier prétraitement : '}{prep.find(c=>c[0]===state.preFirst)?.[en?2:1]}</p><p>{en?'Final design: 32 training, 8 holdout; one diet held out, mouse-level pairs, training-only transformations. Internal group validation, not external validation. No predictive score computed.':'Plan final : 32 apprentissage, 8 test ; un régime réservé, paires par souris, transformations apprises sur l’entraînement uniquement. Validation interne par groupe, pas externe. Aucun score prédictif calculé.'}</p></div>{/if}
 <button type="button" disabled={!ready} data-testid="nutri-diet-reset" onclick={()=>state=restoreDiet(null)}>{en?'Reset exercise':'Réinitialiser l’exercice'}</button>
</section>
<style>section{display:grid;gap:.6rem;min-width:0}fieldset{display:grid;gap:.4rem;min-width:0;border:1px solid var(--border-strong);padding:.6rem}legend{white-space:normal;max-width:100%}button{font:inherit;min-height:44px;text-align:left;background:var(--bg-primary);color:var(--text-primary);border:1px solid var(--border-strong);padding:.5rem}button[aria-pressed=true]{border:2px solid var(--accent-pk)}button:focus-visible{outline:2px solid var(--accent-pk)}.diet-figure{margin:0;display:grid;gap:.6rem;min-width:0}.diet-totals{display:grid;gap:.4rem;grid-template-columns:repeat(auto-fit,minmax(7rem,1fr))}.diet-totals span{border-left:3px solid var(--accent-pk);padding:.3rem .5rem}.diet-totals strong{display:block;font-size:1.35rem}.diet-groups{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,7rem),1fr));gap:.4rem;list-style:none;padding:0;margin:0}.diet-groups li{min-width:0;border:1px solid var(--border-strong);border-radius:4px;padding:.4rem;display:grid;gap:.4rem}.diet-groups li.heldout{border-style:dashed}.diet-groups li.fit{outline:2px solid var(--accent-pk);outline-offset:-2px;border-style:solid}.diet-name{display:flex;justify-content:space-between;align-items:center;gap:.3rem;font-size:.81rem}.genotypes{display:grid;gap:.3rem}.genotypes div{display:grid;grid-template-columns:auto repeat(4,1fr);align-items:center;gap:.2rem}.genotypes small{font-size:.68rem}.genotypes i{display:block;width:.55rem;height:.55rem;border-radius:50%;border:1px solid currentColor}.fit .genotypes i{background:var(--accent-pk);border-color:var(--accent-pk)}.fit-label{font-size:.75rem;font-weight:600}.diet-figure figcaption,.diet-figure p{font-size:.94rem;margin:0}</style>
