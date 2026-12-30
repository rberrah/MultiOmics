<script>
  import {resolve} from '$app/paths';
  import {onMount} from 'svelte';
  import {replaceState} from '$app/navigation';
  import {page} from '$app/state';
  import {language} from '#lib/stores/language.js';
  import NutrimouseCaseJourney from '#lib/components/NutrimouseCaseJourney.svelte';
  import AirwayCaseJourney from '#lib/components/AirwayCaseJourney.svelte';
  $: t=$language==='en'?(/** @type {string} */ fr,/** @type {string} */ en)=>en:(/** @type {string} */ fr,/** @type {string} */ en)=>fr;
  /** @type {'airway'|'review'|'nutrimouse'} */ let selected='airway';
  onMount(()=>{
    const requested=new URLSearchParams(location.search).get('case');
    if(requested==='nutrimouse'||requested==='review')selected=requested;
  });
  /** @param {'airway'|'review'|'nutrimouse'} mode */
  function selectCase(mode){
    selected=mode;
    const url=new URL(location.href);
    if(mode==='airway')url.searchParams.delete('case');
    else url.searchParams.set('case',mode);
    // Keep the selected teaching pathway when language changes or the page reloads.
    if(url.href!==location.href)replaceState(url,page.state);
  }
  $: review=selected==='review';
</script>
<svelte:head><title>Mo Game — Omics Explain</title></svelte:head>
<a href={resolve('multiomics/')}>{t('Retour à MultiOmics','Back to MultiOmics')}</a>
<h1>Mo Game</h1>
<p>{t('Deux cas scientifiques suivis, de la question au rapport, et une relecture indépendante des résultats Airway.','Two continuous scientific cases, from question to report, and an independent review of Airway results.')}</p>
<div class="routes"><button aria-pressed={selected==='airway'} onclick={()=>selectCase('airway')}>{t('Étude Airway complète','Full Airway study')}</button><button aria-pressed={review} onclick={()=>selectCase('review')}>{t('Interpréter les résultats','Interpret results')}</button><button aria-pressed={selected==='nutrimouse'} onclick={()=>selectCase('nutrimouse')}>{t('Étude Nutrimouse complète','Full Nutrimouse study')}</button></div>
{#key selected}{#if selected==='nutrimouse'}<NutrimouseCaseJourney/><p><a href={resolve('multiomics/learn/')+'?lang='+$language+'#nutrimouse-native-evidence'}>{t('Comparer avec les résultats DIABLO et MOFA2 sur les mêmes données sources','Compare DIABLO and MOFA2 results on the same source data')}</a></p>{:else}<AirwayCaseJourney {review}/><p>{t('Avant d’interpréter un changement d’expression, vérifiez si la différence de comptages persiste après ajustement des facteurs de taille. Cet exercice utilise des comptages fictifs, pas les résultats Airway.','Before interpreting an expression change, check whether the count difference persists after size-factor adjustment. This exercise uses fictional counts, not Airway results.')} <a href={resolve('multiomics/practice/')+'?lang='+$language+'#airway-normalization'}>{t('Prédire puis vérifier la normalisation','Predict and check normalization')}</a></p>{/if}{/key}
<p>{t('Les anciens questionnaires Airway, Nutrimouse et interprétation sont conservés dans les exercices.','The former Airway, Nutrimouse and interpretation quizzes remain in Exercises.')} <a href={resolve('multiomics/practice/')+'#guided-exercises'}>{t('Faire les exercices','Practice questions')}</a></p>
<style>.routes{display:flex;flex-wrap:wrap;gap:.75rem;margin:1rem 0}button{font:inherit;padding:.75rem;min-height:44px;border:1px solid var(--border-strong);background:var(--bg-secondary);color:var(--text-primary);border-radius:5px;cursor:pointer}button[aria-pressed=true]{border:2px solid var(--accent-pk)}button:focus-visible{outline:2px solid var(--accent-pk);outline-offset:3px}</style>