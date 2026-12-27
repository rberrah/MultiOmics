<script>
  import { onMount } from 'svelte';
  import TransversalInterpretation from '#lib/components/shared/TransversalInterpretation.svelte';
  import GuidedOmicsQuestions from '#lib/components/GuidedOmicsQuestions.svelte';
  import { resolve } from '$app/paths';
  import { language } from '#lib/stores/language.js';
  $: t = $language === 'en' ? (/** @type {string} */ fr, /** @type {string} */ en) => en : (/** @type {string} */ fr, /** @type {string} */ en) => fr;
  const exercises = [
    { level:['Débutant','Beginner'], title:['Unité biologique','Biological unit'], prompt:['Airway comporte quatre lignées cellulaires, mesurées chacune sans puis avec dexaméthasone. Combien d’unités biologiques indépendantes pour la comparaison appariée ?','Airway contains four cell lines, each measured untreated and with dexamethasone. How many independent biological units are available for the paired comparison?'], solution:['Quatre, et non huit. Les huit mesures forment quatre paires ; la lignée est le bloc biologique.','Four, not eight. The eight assays form four pairs; cell line is the biological block.'] },
    { level:['Intermédiaire','Intermediate'], title:['Amplitude d’effet','Effect size'], prompt:['Exemple simulé : un gène a une expression moyenne normalisée de 20 dans le contrôle et 80 sous traitement. Calculez le log2 du rapport des moyennes (traitement / contrôle).','Simulated example: a gene has mean normalized expression of 20 in control and 80 under treatment. Calculate the log2 ratio of means (treatment / control).'], solution:['log2(80/20) = 2. Cela représente un rapport de quatre, pas une preuve de significativité ni une estimation DESeq2 ajustée.','log2(80/20) = 2. This is a four-fold ratio, not evidence of significance or an adjusted DESeq2 estimate.'] },
    { level:['Avancé','Advanced'], title:['Validation multi-omique','Multi-omics validation'], prompt:['Nutrimouse contient 40 animaux avec deux couches mesurées par animal. Pour un test sur 10 animaux, combien restent pour apprendre la normalisation et sélectionner les variables ? Où placer les deux couches d’un même animal ?','Nutrimouse has 40 animals with two measured layers per animal. With 10 held-out animals, how many remain for fitting scaling and feature selection? Where should both layers of one animal go?'], solution:['30 animaux d’apprentissage. Les deux couches de chaque animal restent dans le même ensemble. Les 10 animaux de test ne participent ni à la sélection ni au prétraitement appris.','30 training animals. Both layers from each animal stay in the same split. The 10 test animals do not contribute to selection or learned preprocessing.'] }
  ];
  let rankPlan = '';
  let rankAnswer = '';
  let rankFirst = '';
  let rankChecked = false;
  let rankReady = false;
  const rankKey = 'omics-airway-rank-v1';
  onMount(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(rankKey) || 'null');
      if (saved && ['', 'paired', 'unpaired', 'interaction'].includes(saved.plan) && typeof saved.answer === 'string' && typeof saved.first === 'string') {
        rankPlan = saved.plan;
        rankAnswer = saved.answer;
        rankFirst = saved.first;
        rankChecked = saved.checked === true && !!rankPlan && !!rankAnswer.trim();
      }
    } catch { /* Storage unavailable or invalid: start fresh. */ }
    rankReady = true;
  });
  function persistRank(/** @type {boolean} */ ready, /** @type {string} */ plan, /** @type {string} */ answer, /** @type {string} */ first, /** @type {boolean} */ checked) {
    if (!ready) return;
    try { localStorage.setItem(rankKey, JSON.stringify({plan, answer, first, checked})); } catch { /* Exercise remains usable without storage. */ }
  }
  $: persistRank(rankReady, rankPlan, rankAnswer, rankFirst, rankChecked);
  function resetRank() {
    rankPlan = ''; rankAnswer = ''; rankFirst = ''; rankChecked = false;
  }
  function verifyRank() {
    if (!rankPlan || !rankAnswer.trim()) return;
    if (!rankFirst) rankFirst = rankPlan + ': ' + rankAnswer;
    rankChecked = true;
  }
  $: expectedDf = rankPlan === 'paired' ? 3 : rankPlan === 'unpaired' ? 6 : 0;
  $: numericCorrect = /^\d+$/.test(rankAnswer.trim()) && Number(rankAnswer) === expectedDf;
  $: rankCorrect = rankChecked && rankPlan === 'paired' && numericCorrect;
</script>
<svelte:head><title>{t('Exercices — Omics Explain','Practice — Omics Explain')}</title></svelte:head>
<a href={resolve('multiomics/')}>{t('Retour à Omics Explain','Back to Omics Explain')}</a>
<h1>{t('Exercices','Practice')}</h1>
<p>{t('Résolvez chaque problème indépendamment, puis ouvrez sa correction. Les cas réels et simulés sont identifiés.','Solve each problem independently, then reveal its worked answer. Real and simulated cases are identified.')}</p>
{#each exercises as exercise}
  <section class="exercise">
    <p>{t(exercise.level[0],exercise.level[1])}</p>
    <h2>{t(exercise.title[0],exercise.title[1])}</h2>
    <p>{t(exercise.prompt[0],exercise.prompt[1])}</p>
    <details><summary>{t('Voir la correction','Reveal worked answer')}</summary><p>{t(exercise.solution[0],exercise.solution[1])}</p></details>
  </section>
{/each}
<section id="native-interpretation" class="native-exercises"><h2>{t('Interpréter des résultats natifs Nutrimouse','Interpret native Nutrimouse results')}</h2><p>{t('Rédigez une conclusion avant d’ouvrir les corrections.','Write a conclusion before revealing the worked answers.')}</p><h3>{t('Valeur ajoutée','Added value')}</h3><p>{t('DIABLO, ARN seul et lipides seuls : BER = 5 % sur les mêmes deux séparations. La BER après rupture d’appariement est 10 %. Distinguez performance, valeur ajoutée et validité de l’appariement.','DIABLO, RNA only and lipids only: BER = 5% on the same two splits. BER after broken pairing is 10%. Distinguish performance, added value and pairing validity.')}</p><details><summary>{t('Correction argumentée','Worked interpretation')}</summary><p>{t('La performance est bonne sur ces séparations internes, mais ΔBER = 0 par rapport aux modèles mono-omiques. La hausse après rupture ne prouve pas une synergie : les répétitions réutilisent des animaux et un contrôle négatif ne remplace pas une validation externe.','Performance is good on these internal splits, but ΔBER = 0 against either single-omic model. The increase after broken pairing does not prove synergy: splits reuse mice and a negative control does not replace external validation.')}</p></details><h3>{t('Facteur et preuve biologique','Factor and biological evidence')}</h3><p>{t('MOFA2 : R² partiel maximal génotype = 0,5313 avec appariement et 0,5568 après rupture ; régime = 0,6846 et 0,5032. Que pouvez-vous affirmer ?','MOFA2: maximum partial R² for genotype = 0.5313 with pairing and 0.5568 after breaking it; diet = 0.6846 and 0.5032. What can you conclude?')}</p><details><summary>{t('Correction argumentée','Worked interpretation')}</summary><p>{t('Il existe des associations post-ajustement dans les deux scénarios. Leur persistance malgré un appariement invalide empêche de conclure à une synergie. Il ne s’agit pas du R² de reconstruction des matrices. Vérifier les identifiants, les méthodes de prétraitement et les comparateurs mono-omiques.','Post-fit associations exist in both scenarios. Persistence despite invalid pairing prevents a synergy conclusion. These are not matrix reconstruction R² values. Check identifiers, preprocessing and single-omic comparators.')}</p></details><p><a href={resolve('multiomics/learn/')+'?lang='+$language+'#nutrimouse-native-evidence'}>{t('Revoir les résultats et leurs sources','Review results and sources')}</a></p></section>
<section class="exercise" id="airway-design-rank">
<h2>{t('Airway : rang du plan','Airway: design rank')}</h2>
<p>{t('Quatre lignées mesurées deux fois : huit observations. Choisissez le plan puis calculez 8 − rang(X).','Four cell lines measured twice: eight observations. Choose the design and calculate 8 − rank(X).')}</p>
<figure class="paired-design">
  <figcaption>{t('Plan observé : quatre paires Airway (8 échantillons). Schéma des métadonnées, sans valeurs d’expression simulées.','Observed design: four Airway pairs (8 samples). Metadata schematic, without simulated expression values.')}</figcaption>
  <table><thead><tr><th scope="col">{t('Bloc','Block')}</th><th scope="col">{t('Sans dex.','Untreated')}</th><th scope="col">{t('Avec dex.','Treated')}</th></tr></thead><tbody>
  {#each [1,2,3,4] as pair}
    <tr><th scope="row">{t('Lignée','Line')} {pair}</th><td>1</td><td>1</td></tr>
  {/each}
  </tbody></table>
  <p>{t('Chaque cellule = un échantillon ; les numéros de lignée sont des repères pédagogiques, pas les identifiants originaux. Source : métadonnées Airway, replay R du site.','Each cell = one sample; line numbers are teaching labels, not original identifiers. Source: Airway metadata, site R replay.')}</p>
</figure>
<fieldset><legend>{t('Plan','Design')}</legend>
<label><input type="radio" bind:group={rankPlan} value="paired" onchange={()=>rankChecked=false}/> ~ subject_id + condition</label>
<label><input type="radio" bind:group={rankPlan} value="unpaired" onchange={()=>rankChecked=false}/> ~ condition</label>
<label><input type="radio" bind:group={rankPlan} value="interaction" onchange={()=>rankChecked=false}/> ~ subject_id * condition</label>
</fieldset>
<label>{t('Degrés résiduels','Residual degrees of freedom')} <input type="text" inputmode="numeric" bind:value={rankAnswer} oninput={()=>rankChecked=false}/></label>
<button onclick={verifyRank} disabled={!rankPlan || !rankAnswer.trim()}>{t('Vérifier','Check')}</button>
<button onclick={resetRank}>{t('Recommencer','Reset')}</button>
{#if rankChecked}
<p role="status">{rankPlan==='unpaired'?t('Rang 2, six degrés résiduels : le bloc biologique est ignoré.','Rank 2, six residual degrees: biological blocking is ignored.'):rankPlan==='interaction'?t('Rang 8, zéro degré résiduel : modèle saturé.','Rank 8, zero residual degrees: saturated model.'):t('Intercept + trois indicatrices de lignée + traitement : rang 5, donc 8 − 5 = 3. Ce calcul ne constitue pas un test DESeq2.','Intercept + three cell-line indicators + treatment: rank 5, so 8 − 5 = 3. This calculation is not a DESeq2 test.')}</p>
{#if !numericCorrect}<p>{t('Calcul à corriger : soustrayez le rang du plan choisi à huit observations.','Calculation to correct: subtract the rank of your chosen design from eight observations.')}</p>{:else}<p>{t('Calcul correct pour ce plan.','Calculation correct for this design.')}</p>{/if}
{#if rankCorrect}<p>{t('Rapport : plan apparié, trois degrés résiduels. Premier choix :','Report: paired design, three residual degrees. First choice:')} {rankFirst}</p>{:else}<p>{t('Corrigez avant le rapport.','Correct before receiving the report.')}</p>{/if}
{/if}
<p><a href={resolve('multiomics/learn/')}>{t('Revoir les méthodes','Review methods')}</a></p>
</section>
<GuidedOmicsQuestions/>
<TransversalInterpretation lang={$language} />
<p><a href={resolve('multiomics/learn/')}>{t('Revoir le cours','Review the course')}</a> · <a href={resolve('multiomics/game/')}>{t('Jouer à Mo Game','Play Mo Game')}</a> · <a href={resolve('multiomics/tool/')}>{t('Ouvrir l’outil','Open the tool')}</a></p>
<style>
  .native-exercises{border-top:1px solid var(--border-strong);padding:1.5rem 0;max-width:800px;scroll-margin-top:100px}
  .exercise{border-top:1px solid var(--border-strong);padding:1.5rem 0;max-width:800px}
  .paired-design{margin:1rem 0;max-width:100%}.paired-design table{width:100%;border-collapse:collapse;table-layout:fixed}.paired-design th,.paired-design td{padding:.45rem;text-align:center;border:1px solid var(--border-strong);overflow-wrap:anywhere}
  summary{cursor:pointer;min-height:44px;display:list-item;padding:.6rem 0}
</style>
