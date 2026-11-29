<script>
  import {resolve} from '$app/paths';
  import {language} from '#lib/stores/language.js';
  import AirwayCaseJourney from '#lib/components/AirwayCaseJourney.svelte';
  $: t=$language==='en'?(/** @type {string} */ fr,/** @type {string} */ en)=>en:(/** @type {string} */ fr,/** @type {string} */ en)=>fr;
  let review=false;
</script>
<svelte:head><title>Mo Game — Omics Explain</title></svelte:head>
<a href={resolve('multiomics/')}>{t('Retour à MultiOmics','Back to MultiOmics')}</a>
<h1>Mo Game</h1>
<p>{t('Un cas scientifique suivi, de la question au rapport. Choisissez le parcours complet ou la relecture indépendante du même dossier.','A continuous scientific case, from question to report. Choose the full journey or the independent review of the same case.')}</p>
<div class="routes"><button aria-pressed={!review} onclick={()=>review=false}>{t('Étude Airway complète','Full Airway study')}</button><button aria-pressed={review} onclick={()=>review=true}>{t('Interpréter les résultats','Interpret results')}</button></div>
{#key review}<AirwayCaseJourney {review}/>{/key}
<p>{t('Les anciens questionnaires Airway, Nutrimouse et interprétation sont conservés dans les exercices. Le parcours Nutrimouse suivi reste à construire.','The former Airway, Nutrimouse and interpretation quizzes remain in Exercises. The continuous Nutrimouse journey remains to be developed.')} <a href={resolve('multiomics/practice/')+'#guided-exercises'}>{t('Faire les exercices','Practice questions')}</a></p>
<style>.routes{display:flex;flex-wrap:wrap;gap:.75rem;margin:1rem 0}button{font:inherit;padding:.75rem;min-height:44px;border:1px solid var(--border-strong);background:var(--bg-secondary);color:var(--text-primary);border-radius:5px;cursor:pointer}button[aria-pressed=true]{border:2px solid var(--accent-pk)}button:focus-visible{outline:2px solid var(--accent-pk);outline-offset:3px}</style>