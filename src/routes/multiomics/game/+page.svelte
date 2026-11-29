<script>
  import {resolve} from '$app/paths';
  import {language} from '#lib/stores/language.js';
  import NutrimouseCaseJourney from '#lib/components/NutrimouseCaseJourney.svelte';
  import AirwayCaseJourney from '#lib/components/AirwayCaseJourney.svelte';
  $: t=$language==='en'?(/** @type {string} */ fr,/** @type {string} */ en)=>en:(/** @type {string} */ fr,/** @type {string} */ en)=>fr;
  let selected='airway';
  $: review=selected==='review';
</script>
<svelte:head><title>Mo Game — Omics Explain</title></svelte:head>
<a href={resolve('multiomics/')}>{t('Retour à MultiOmics','Back to MultiOmics')}</a>
<h1>Mo Game</h1>
<p>{t('Deux cas scientifiques suivis, de la question au rapport, et une relecture indépendante des résultats Airway.','Two continuous scientific cases, from question to report, and an independent review of Airway results.')}</p>
<div class="routes"><button aria-pressed={selected==='airway'} onclick={()=>selected='airway'}>{t('Étude Airway complète','Full Airway study')}</button><button aria-pressed={review} onclick={()=>selected='review'}>{t('Interpréter les résultats','Interpret results')}</button><button aria-pressed={selected==='nutrimouse'} onclick={()=>selected='nutrimouse'}>{t('Étude Nutrimouse complète','Full Nutrimouse study')}</button></div>
{#key selected}{#if selected==='nutrimouse'}<NutrimouseCaseJourney/>{:else}<AirwayCaseJourney {review}/>{/if}{/key}
<p>{t('Les anciens questionnaires Airway, Nutrimouse et interprétation sont conservés dans les exercices.','The former Airway, Nutrimouse and interpretation quizzes remain in Exercises.')} <a href={resolve('multiomics/practice/')+'#guided-exercises'}>{t('Faire les exercices','Practice questions')}</a></p>
<style>.routes{display:flex;flex-wrap:wrap;gap:.75rem;margin:1rem 0}button{font:inherit;padding:.75rem;min-height:44px;border:1px solid var(--border-strong);background:var(--bg-secondary);color:var(--text-primary);border-radius:5px;cursor:pointer}button[aria-pressed=true]{border:2px solid var(--accent-pk)}button:focus-visible{outline:2px solid var(--accent-pk);outline-offset:3px}</style>