<script>
 import {onMount} from 'svelte';
 import {language} from '#lib/stores/language.js';
 import {restoreDiet,chooseDiet,dietCounts} from '#lib/multiomics/nutrimouse-diet-transfer.js';
 $: en=$language==='en';
 let state=restoreDiet(null),ready=false;
 const counts=dietCounts();
 const choices=[['independent','Séparer les blocs indépendamment','Split blocks independently'],['diet','Réserver un régime entier, préserver les paires et ajuster sur apprentissage','Hold out a whole diet, preserve pairs and fit on training'],['reuse','Réutiliser le test de dix souris','Reuse the ten-mouse holdout']];
 const key='mo-nutri-diet-transfer-v1';
 onMount(()=>{try{state=restoreDiet(JSON.parse(localStorage.getItem(key)||'null'))}catch{}ready=true});
 $: if(ready){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
</script>
<section aria-label={en?'Diet transfer exercise':'Exercice de transfert par régime'} data-testid="nutri-diet-transfer">
 <h4>{en?'Transfer exercise: unseen diet':'Exercice de transfert : régime inédit'}</h4>
 <p>{en?'Choose a validation design before preprocessing. This is a proposed design, not a fitted result.':'Choisissez un plan de validation avant prétraitement. Il s’agit d’un plan proposé, pas d’un résultat ajusté.'}</p>
 {#each choices as c}<button type="button" aria-pressed={state.current===c[0]} onclick={()=>state=chooseDiet(state,c[0])}>{en?c[2]:c[1]}</button>{/each}
 {#if state.current}
 <p role="status">{state.current==='independent'?(en?'Revise: independent splits break mouse-level pairing.':'À corriger : les séparations indépendantes rompent les paires par souris.'):state.current==='reuse'?(en?'Revise: the existing split does not establish that a diet is absent from training.':'À corriger : le découpage existant ne garantit pas un régime absent de l’apprentissage.'):(en?'Correct: reserve the whole diet before fitting preprocessing.':'Correct : réservez le régime entier avant ajustement du prétraitement.')}</p>
 <p>5 × 2 × 4 = {counts.total}; 2 × 4 = {counts.test}; {counts.total} − {counts.test} = {counts.train}.</p>
 {#if state.current==='diet'}<p data-testid="nutri-diet-report">{en?'First choice:':'Premier choix :'} {choices.find(c=>c[0]===state.first)?.[en?2:1]} · {en?'Final design: 32 training, 8 holdout; internal group validation, not external validation. No predictive score computed.':'Plan final : 32 apprentissage, 8 test ; validation interne par groupe, pas externe. Aucun score prédictif calculé.'}</p>{:else}<p>{en?'Correct your choice to complete the report.':'Corrigez votre choix pour terminer le rapport.'}</p>{/if}
 {/if}
 <button type="button" onclick={()=>state=restoreDiet(null)}>{en?'Reset exercise':'Réinitialiser l’exercice'}</button>
</section>
<style>section{display:grid;gap:.6rem;min-width:0}button{font:inherit;min-height:44px;text-align:left;background:var(--bg-primary);color:var(--text-primary);border:1px solid var(--border-strong);padding:.5rem}button[aria-pressed=true]{border:2px solid var(--accent-pk)}button:focus-visible{outline:2px solid var(--accent-pk)}</style>
