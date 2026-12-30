<script>
  import TransversalInterpretation from '#lib/components/shared/TransversalInterpretation.svelte';
  import GuidedOmicsQuestions from '#lib/components/GuidedOmicsQuestions.svelte';
  import { resolve } from '$app/paths';
  import { language } from '#lib/stores/language.js';
  import { onMount } from 'svelte';
  import { normalizationScenario, normalizationDecision } from '../../../../scripts/airway-normalization-teaching.mjs';
  import { airwayDesign, isAirwayPlan, parseResidualDf, restoreDesignAttempt } from '#lib/multiomics/airway-design.js';
  $: t = $language === 'en' ? (/** @type {string} */ fr, /** @type {string} */ en) => en : (/** @type {string} */ fr, /** @type {string} */ en) => fr;
  const exercises = [
    { level:['Débutant','Beginner'], title:['Unité biologique','Biological unit'], prompt:['Airway comporte quatre lignées cellulaires, mesurées chacune sans puis avec dexaméthasone. Combien d’unités biologiques indépendantes pour la comparaison appariée ?','Airway contains four cell lines, each measured untreated and with dexamethasone. How many independent biological units are available for the paired comparison?'], solution:['Quatre, et non huit. Les huit mesures forment quatre paires ; la lignée est le bloc biologique.','Four, not eight. The eight assays form four pairs; cell line is the biological block.'] },
    { level:['Intermédiaire','Intermediate'], title:['Amplitude d’effet','Effect size'], prompt:['Exemple simulé : un gène a une expression moyenne normalisée de 20 dans le contrôle et 80 sous traitement. Calculez le log2 du rapport des moyennes (traitement / contrôle).','Simulated example: a gene has mean normalized expression of 20 in control and 80 under treatment. Calculate the log2 ratio of means (treatment / control).'], solution:['log2(80/20) = 2. Cela représente un rapport de quatre, pas une preuve de significativité ni une estimation DESeq2 ajustée.','log2(80/20) = 2. This is a four-fold ratio, not evidence of significance or an adjusted DESeq2 estimate.'] },
    { level:['Avancé','Advanced'], title:['Validation multi-omique','Multi-omics validation'], prompt:['Nutrimouse contient 40 animaux avec deux couches mesurées par animal. Pour un test sur 10 animaux, combien restent pour apprendre la normalisation et sélectionner les variables ? Où placer les deux couches d’un même animal ?','Nutrimouse has 40 animals with two measured layers per animal. With 10 held-out animals, how many remain for fitting scaling and feature selection? Where should both layers of one animal go?'], solution:['30 animaux d’apprentissage. Les deux couches de chaque animal restent dans le même ensemble. Les 10 animaux de test ne participent ni à la sélection ni au prétraitement appris.','30 training animals. Both layers from each animal stay in the same split. The 10 test animals do not contribute to selection or learned preprocessing.'] }
  ];
  const bhRows = [0.01,0.03,0.04,0.20].map((p,i)=>({p,threshold:(i+1)*0.05/4}));
  const bhCount = bhRows.reduce((k,row,i)=>row.p<=row.threshold?i+1:k,0);
  let bhChoice = -1;
  let bhFirst = -1;
  let bhReady = false;
  const bhKey = 'airway-multiplicity-practice-v1';
  /** @param {unknown} n */
  function validBh(n){return typeof n==='number' && Number.isInteger(n) && n>=0 && n<=4;}
  /** @param {any} v */
  function restoreBh(v){return v && validBh(v.first) && validBh(v.current) ? {first:v.first,current:v.current} : {first:-1,current:-1};}
  onMount(()=>{
    try {const v=restoreBh(JSON.parse(localStorage.getItem(bhKey)||'null'));bhFirst=v.first;bhChoice=v.current;} catch {}
    bhReady=true;
  });
  $: if(bhReady){try{localStorage.setItem(bhKey,JSON.stringify({first:bhFirst,current:bhChoice}));}catch{}}
  /** @param {number} n */
  function chooseBh(n){if(!validBh(n))return;if(bhFirst===-1)bhFirst=n;bhChoice=n;}
  function resetBh(){bhFirst=-1;bhChoice=-1;}
  let rankPlan = '';
  let rankAnswer = '';
  /** @type {{plan:string,df:number}|null} */
  let rankFirst = null;
  let rankChecked = false;
  let ready = false;
  const rankKey='airway-design-practice-v1';
  onMount(()=>{
    try {
      const v=JSON.parse(localStorage.getItem(rankKey)||'null');
      if(v&&isAirwayPlan(v.plan)&&typeof v.answer==='string'&&v.answer.length<=3){
        rankPlan=v.plan;rankAnswer=v.answer;rankFirst=restoreDesignAttempt(v.first);
        rankChecked=v.checked===true&&(parseResidualDf(v.answer)===null||rankFirst!==null);
      }
    } catch {}
    ready=true;
  });
  $: if(ready){try{localStorage.setItem(rankKey,JSON.stringify({plan:rankPlan,answer:rankAnswer,first:rankFirst,checked:rankChecked}));}catch{}}
  $: design = rankPlan&&isAirwayPlan(rankPlan)?airwayDesign(rankPlan):null;
  $: answer = parseResidualDf(rankAnswer);
  $: rankCorrect = rankChecked && rankPlan === 'paired' && design!==null && answer === design.df;
  function verifyRank() {
    if (!design || answer===null) {rankChecked=true;return;}
    if (!rankFirst) rankFirst = {plan:rankPlan,df:answer};
    rankChecked = true;
  }
  function resetRank(){rankPlan='';rankAnswer='';rankFirst=null;rankChecked=false;}
  /** @param {string} plan */
  function planLabel(plan){return plan==='paired'?'~ subject_id + condition':plan==='unpaired'?'~ condition':'~ subject_id * condition';}
  // Shared scenario logic is imported from the existing teaching module.
  const normScenarios = [0,1,2].map(normalizationScenario);
  /** @type {Record<number,ReturnType<typeof normalizationDecision>>} */
  let normChoices = {};
  const normKey='airway-normalization-practice-v1';
  let normReady=false;
  onMount(()=>{
    try {
      const saved=JSON.parse(localStorage.getItem(normKey)||'null');
      if(saved && typeof saved==='object'){
        for(const i of [0,1,2]){
          const d=saved[i];
          if(!d || d.index!==i) continue;
          try {
            const first=normalizationDecision(i,null,d.first);
            normChoices={...normChoices,[i]:normalizationDecision(i,first,d.current)};
          } catch {}
        }
      }
    } catch {}
    normReady=true;
  });
  $: if(normReady){try{localStorage.setItem(normKey,JSON.stringify(normChoices));}catch{}}
  function resetNorm(){normChoices={};}
  /** @param {number} i @param {string} choice */
  function chooseNorm(i,choice){normChoices={...normChoices,[i]:normalizationDecision(i,normChoices[i],choice)};}
  /** @param {string} choice */
  function normLabel(choice){return choice==='lower'?t('Inférieur','Lower'):choice==='stable'?t('Égal','Equal'):t('Supérieur','Higher');}
  let transferChoice = -1;
  let transferFirst = -1;
  let transferReady = false;
  const transferKey = 'airway-incomplete-pair-v1';
  /** @param {unknown} n */
  function validTransfer(n){return typeof n==='number' && Number.isInteger(n) && n>=0 && n<=2;}
  onMount(()=>{
    try {const v=JSON.parse(localStorage.getItem(transferKey)||'null');if(v&&validTransfer(v.first)&&validTransfer(v.current)){transferFirst=v.first;transferChoice=v.current;}} catch {}
    transferReady=true;
  });
  $: if(transferReady){try{localStorage.setItem(transferKey,JSON.stringify({first:transferFirst,current:transferChoice}));}catch{}}
  /** @param {number} n */
  function chooseTransfer(n){if(!validTransfer(n))return;if(transferFirst===-1)transferFirst=n;transferChoice=n;}
  function resetTransfer(){transferFirst=-1;transferChoice=-1;}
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
<section class="exercise" id="airway-multiplicity">
<h2>{t('Multiplicité et interprétation','Multiplicity and interpretation')}</h2>
<p>{t('Illustration fictive, pas un résultat Airway. Quatre p-values brutes (sans unité), FDR cible de 5 %. Combien de gènes retenir avec Benjamini–Hochberg ?','Fictional illustration, not an Airway result. Four raw p-values (dimensionless), target FDR 5%. How many genes should Benjamini–Hochberg retain?')}</p>
<p>0.01 · 0.03 · 0.04 · 0.20</p>
<fieldset disabled={!bhReady}><legend>{t('Votre décision','Your decision')}</legend>
{#each [0,1,2,3,4] as n}<button type="button" aria-pressed={bhChoice===n} onclick={()=>chooseBh(n)}>{n}</button>{/each}
</fieldset>
{#if bhChoice>=0}
<p role="status">{bhChoice===bhCount?t('Correct : le plus grand rang admissible est 1.','Correct: the largest admissible rank is 1.'):bhChoice===0?t('Le rang 1 satisfait 0,010 ≤ 0,0125 : il faut retenir au moins un gène.','Rank 1 satisfies 0.010 ≤ 0.0125: retain at least one gene.'):bhChoice===2?t('Le rang 2 échoue et aucun rang supérieur ne satisfait son seuil.','Rank 2 fails and no higher rank meets its threshold.'):bhChoice===3?t('Trois p-values sont inférieures à 0,05, mais ce seuil brut ignore la multiplicité.','Three p-values are below 0.05, but this raw threshold ignores multiplicity.'):t('Le rang 4 échoue : 0,20 dépasse 0,05.','Rank 4 fails: 0.20 exceeds 0.05.')}</p>
<figure class="norm-figure"><figcaption>{t('Comparer chaque p-value ordonnée à son seuil BH ; échelle commune 0–0,20.','Compare each ordered p-value with its BH threshold; common scale 0–0.20.')}</figcaption>
{#each bhRows as row,i}
<div class="norm-group"><strong>{t('Rang','Rank')} {i+1}</strong>
<div class="norm-row"><span>p</span><strong>{row.p.toFixed(4)}</strong></div><div class="norm-track" aria-hidden="true"><div class="norm-bar" style:width={row.p/0.20*100+'%'}></div></div>
<div class="norm-row"><span>{t('Seuil BH','BH threshold')}</span><strong>{row.threshold.toFixed(4)}</strong></div><div class="norm-track" aria-hidden="true"><div class="norm-bar adjusted" style:width={row.threshold/0.20*100+'%'}></div></div>
</div>{/each}</figure>
<p>{t('Retenir tous les rangs jusqu’au plus grand rang admissible. Un rapport d’expression de quatre ne démontre ni précision ni causalité.','Retain all ranks through the largest admissible rank. A four-fold expression ratio establishes neither precision nor causality.')}</p>
<p>{t('Première réponse','First answer')}: {bhFirst} · {t('Réponse actuelle','Current answer')}: {bhChoice}</p>
<button type="button" onclick={resetBh}>{t('Réinitialiser','Reset')}</button>
{#if bhChoice===bhCount}<p>{t('Vous savez maintenant appliquer BH. Dans le cas réel, faut-il aussi exiger une amplitude biologique minimale ?','You can now apply BH. In the real case, should a minimum biological effect also be required?')} <a data-testid="airway-bh-game-transfer" href={resolve('multiomics/game/')+'?lang='+$language+'&case=review'}>{t('Interpréter les résultats Airway','Interpret the Airway results')}</a></p>{/if}
{/if}
</section>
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
<fieldset disabled={!ready}><legend>{t('Plan','Design')}</legend>
<label><input type="radio" bind:group={rankPlan} value="paired" onchange={()=>rankChecked=false}/> ~ subject_id + condition</label>
<label><input type="radio" bind:group={rankPlan} value="unpaired" onchange={()=>rankChecked=false}/> ~ condition</label>
<label><input type="radio" bind:group={rankPlan} value="interaction" onchange={()=>rankChecked=false}/> ~ subject_id * condition</label>
</fieldset>
<label>{t('Degrés résiduels','Residual degrees of freedom')} <input data-testid="airway-rank-answer" type="text" inputmode="numeric" maxlength="3" disabled={!ready} bind:value={rankAnswer} oninput={()=>rankChecked=false}/></label>
<button data-testid="airway-rank-check" onclick={verifyRank} disabled={!ready||!rankPlan||!rankAnswer.trim()}>{t('Vérifier','Check')}</button>
{#if rankChecked && design}
 {#if answer===null}
  <p role="status" data-testid="airway-rank-invalid">{t('Saisissez un entier de 0 à 8 avant de révéler le calcul.','Enter an integer from 0 to 8 before revealing the calculation.')}</p>
 {:else}
  <figure class="rank-design" data-testid="airway-rank-matrix" data-rank={design.rank} data-df={design.df}>
    <figcaption>{t('Matrice de design X calculée pour votre modèle','Design matrix X computed for your model')}</figcaption>
    <p>{t('Chaque ligne est un échantillon ; chaque 1 indique une colonne active. − / + : sans / avec traitement.','Each row is one sample; each 1 denotes an active column. − / +: untreated / treated.')}</p>
    <table><thead><tr><th scope="col">{t('Éch.','Sample')}</th>{#each design.columns as col}<th scope="col">{col}</th>{/each}</tr></thead><tbody>
    {#each design.rows as row}
      <tr><th scope="row">L{row.line}{row.treatment?'+':'−'}</th>{#each row.cells as value}<td class:active={value===1}>{value}</td>{/each}</tr>
    {/each}
    </tbody></table>
    <p class="rank-legend">{t('I : intercept · D : traitement · 2/3/4 : indicatrices des lignées 2/3/4 (réf. : lignée 1) · 2D/3D/4D : interaction avec D, si présentes.','I: intercept · D: treatment · 2/3/4: cell-line indicators (reference: line 1) · 2D/3D/4D: interaction with D, when present.')}</p>
    <div class="rank-equation" aria-label={t('Calcul des degrés résiduels','Residual degrees calculation')}>
      <div><strong>{design.rows.length}</strong><span>{t('Observations','Observations')}</span></div><b>−</b>
      <div><strong>{design.rank}</strong><span>{t('Rang de X','Rank of X')}</span></div><b>=</b>
      <div><strong>{design.df}</strong><span>{t('Degrés résiduels','Residual df')}</span></div>
    </div>
    <p>{t('Le rang est calculé par élimination sur la matrice binaire. Les degrés résiduels ne sont pas un test DESeq2 ni des degrés de liberté d’une loi de Student pour ces données de comptage.','Rank is computed by elimination on the binary matrix. Residual df here are not a DESeq2 test or Student-t degrees of freedom for count data.')}</p>
  </figure>
  <p role="status" data-testid="airway-rank-feedback">{answer===design.df?t('Calcul correct pour ce modèle.','Correct calculation for this model.'):t('Calcul à corriger : utilisez les huit observations moins le rang affiché, pas simplement le nombre de variables nommées.','Revise the calculation: subtract the displayed rank from eight observations, not merely the number of named variables.')} {rankPlan==='unpaired'?t('Le bloc biologique est ignoré : les différences entre lignées ne sont pas contrôlées dans ce modèle.','Biological blocking is ignored: differences between cell lines are not controlled in this model.'):rankPlan==='interaction'?t('Le modèle est saturé : un paramètre par observation, aucune information résiduelle pour estimer la variabilité.','The model is saturated: one parameter per observation, no residual information to estimate variability.'):t('L’effet commun de condition est estimé en tenant compte des différences entre lignées.','The common condition effect is estimated while accounting for differences between cell lines.')}</p>
  {#if rankCorrect && rankFirst}<p data-testid="airway-rank-report">{t('Rapport : plan apparié, trois degrés résiduels. Premier choix :','Report: paired design, three residual degrees. First choice:')} {planLabel(rankFirst.plan)}, df = {rankFirst.df} · {t('Choix final :','Final choice:')} {planLabel(rankPlan)}, df = {answer}.</p>{:else}<p>{t('Corrigez le modèle et le calcul avant le rapport.','Correct the model and calculation before receiving the report.')}</p>{/if}
 {/if}
{/if}
<section id="airway-incomplete-pair">
<h3>{t('Transfert : une paire incomplète','Transfer: an incomplete pair')}</h3>
<p>{t('Scénario fictif dérivé du plan Airway : une mesure traitée manque. Sept observations, quatre lignées, trois paires complètes. Quelle conclusion pour le modèle additif ?','Fictional scenario derived from the Airway design: one treated measurement is missing. Seven observations, four cell lines, three complete pairs. What follows for the additive model?')}</p>
<figure class="paired-design" data-testid="airway-incomplete-matrix">
  <figcaption>{t('Plan fictif : présence ou absence de chaque mesure','Fictional design: presence or absence of each measurement')}</figcaption>
  <table><thead><tr><th scope="col">{t('Lignée','Cell line')}</th><th scope="col">{t('Témoin','Control')}</th><th scope="col">{t('Traitée','Treated')}</th></tr></thead>
  <tbody>{#each [1,2,3,4] as row}<tr><th scope="row">L{row}</th><td class="pair-present">{t('Présente','Present')}</td><td class:pair-present={row!==4} class:pair-missing={row===4}>{row===4?t('Manquante','Missing'):t('Présente','Present')}</td></tr>{/each}</tbody></table>
  <p>{t('Chaque ligne représente une lignée biologique ; seules les trois premières offrent un contraste complet.','Each row represents one biological cell line; only the first three provide a complete contrast.')}</p>
</figure>
<fieldset disabled={!transferReady}><legend>{t('Votre décision','Your decision')}</legend>
{#each [t('Effet non estimable','Effect not estimable'),t('Effet estimable, 2 degrés résiduels','Effect estimable, 2 residual degrees of freedom'),t('Effet estimable, 3 degrés résiduels','Effect estimable, 3 residual degrees of freedom')] as label,i}
<button type="button" aria-pressed={transferChoice===i} onclick={()=>chooseTransfer(i)}>{label}</button>
{/each}</fieldset>
{#if transferChoice>=0}
<p role="status">{transferChoice===0?t('Trois paires complètes suffisent à identifier le contraste commun ; la perte d’une mesure ne supprime pas la colonne condition indépendante. Une seule paire complète suffirait pour le rang, mais pas pour garantir une estimation précise.','Three complete pairs identify the common contrast; losing one measurement does not remove the independent condition column. One complete pair would suffice for rank, but would not guarantee a precise estimate.'):transferChoice===2?t('Le rang reste 5, mais le nombre de mesures passe de 8 à 7 : les degrés résiduels diminuent de 3 à 2.','Rank remains 5, but observations decrease from 8 to 7: residual degrees of freedom fall from 3 to 2.'):t('Correct : 7 − 5 = 2. Le contraste commun reste estimable. Avec une seule paire complète et les quatre témoins, il resterait cinq observations, un rang de cinq et zéro degré de liberté résiduel : l’estimabilité ne démontre pas la précision.','Correct: 7 − 5 = 2. The common contrast remains estimable. With one complete pair and all four controls, there would be five observations, rank five and zero residual degrees of freedom: estimability is not evidence of precision.')}</p>
<p>{t('La lignée incomplète ne fournit aucun contraste intra-lignée. Vérifiez le mécanisme de données manquantes : le rang ne garantit ni absence de biais ni puissance suffisante. Aucun résultat DESeq2 calculé.','The incomplete cell line supplies no within-line contrast. Check the missing-data mechanism: rank guarantees neither absence of bias nor adequate power. No DESeq2 result computed.')}</p>
<p>{t('Première réponse','First answer')}: {transferFirst+1}</p>
<button type="button" onclick={resetTransfer}>{t('Réinitialiser','Reset')}</button>
{/if}
</section>
<button type="button" data-testid="airway-rank-reset" onclick={resetRank} disabled={!ready}>{t('Réinitialiser','Reset')}</button>
<p><a href={resolve('multiomics/learn/')}>{t('Revoir les méthodes','Review methods')}</a></p>
</section>
<section class="exercise" id="airway-normalization">
<h2>{t('Normalisation : prédire avant de calculer','Normalization: predict before calculating')}</h2>
<p>{t('Exemple fictif, non issu d’Airway : 100 et 200 lectures pour un gène. Les facteurs de taille sont fournis, sans estimation DESeq2.','Fictional example, not Airway data: 100 and 200 reads for one gene. Size factors are supplied, not estimated by DESeq2.')}</p>
{#each normScenarios as scenario,i}
  <fieldset data-testid={'norm-scenario-'+i} disabled={!normReady}><legend>{t('Facteur de taille du second échantillon','Second sample size factor')} = {scenario.factors[1]} ( {t('premier = 1','first = 1')} )</legend>
  <p>{t('Après division par les facteurs, le second comptage sera-t-il inférieur, égal ou supérieur ?','After dividing by size factors, will the second count be lower, equal or higher?')}</p>
  {#each ['lower','stable','higher'] as choice}
    <button type="button" aria-pressed={normChoices[i]?.current===choice} onclick={()=>chooseNorm(i,choice)}>{choice==='lower'?t('Inférieur','Lower'):choice==='stable'?t('Égal','Equal'):t('Supérieur','Higher')}</button>
  {/each}
  {#if normChoices[i]}
    <figure class="norm-figure" data-testid={'norm-figure-'+i}>
      <figcaption>{t('Même gène, mêmes deux échantillons : avant et après division par le facteur de taille','Same gene, same two samples: before and after division by the size factor')}</figcaption>
      <p class="norm-scale">{t('Échelle commune : 0 à 200','Common scale: 0 to 200')}</p>
      {#each [scenario.counts,scenario.normalized] as values,k}
        <div class="norm-group">
          <strong>{k===0?t('Brut (lectures)','Raw (reads)'):t('Normalisé (comptage ajusté)','Normalized (adjusted count)')}</strong>
          {#each values as value,j}
            <div class="norm-row"><span>{t('Échantillon','Sample')} {j+1}</span><strong>{value}</strong></div>
            <div class="norm-track" aria-hidden="true"><div class="norm-bar" class:adjusted={k===1} style:width={value/2+'%'}></div></div>
          {/each}
          <p class="norm-difference">{t('Différence 2 − 1','Difference 2 − 1')}: <strong>{(k===0?scenario.rawDifference:scenario.normalizedDifference)>0?'+':''}{k===0?scenario.rawDifference:scenario.normalizedDifference}</strong></p>
        </div>
      {/each}
    </figure>
    <p>{scenario.direction==='stable'?t('Le doublement brut disparaît après ajustement : les deux quotients sont égaux.','The raw doubling disappears after adjustment: both quotients are equal.'):scenario.direction==='lower'?t('Le facteur de taille dépasse le rapport brut : le sens de la différence s’inverse.','The size factor exceeds the raw ratio: the direction of the difference reverses.'):t('Les facteurs sont égaux : la différence brute est conservée.','The factors are equal: the raw difference is preserved.')}</p>
    <p role="status">{normChoices[i].correct?t('Correct.','Correct.'):t('À corriger : comparez les deux quotients, pas les comptages bruts.','Revise: compare the two quotients, not the raw counts.')} 100 / 1 = 100 ; 200 / {scenario.factors[1]} = {scenario.normalized[1]}. {t('Ce calcul ne démontre pas une expression différentielle.','This calculation does not establish differential expression.')}</p>
    <p>{t('Première réponse','First prediction')}: {normLabel(normChoices[i].first)} · {t('Réponse actuelle','Current prediction')}: {normLabel(normChoices[i].current)}</p>
  {/if}
  </fieldset>
{/each}
<p role="status">{t('Scénarios correctement résolus','Correctly resolved scenarios')}: {Object.values(normChoices).filter(d=>d.correct).length}/3</p>
<button type="button" disabled={!normReady} onclick={resetNorm}>{t('Réinitialiser la normalisation','Reset normalization')}</button>
<p>{t('Une fois les comptages ajustés, il reste à choisir un modèle qui respecte les quatre paires biologiques Airway. La normalisation ne remplace ni le blocage par lignée ni l’estimation de la dispersion.','After adjusting counts, a model must still respect the four Airway biological pairs. Normalization replaces neither cell-line blocking nor dispersion estimation.')} <a href="#airway-design-rank">{t('Vérifier le plan apparié et ses degrés de liberté','Check the paired design and its degrees of freedom')}</a></p>
</section>
<GuidedOmicsQuestions/>
<TransversalInterpretation lang={$language} />
<p><a href={resolve('multiomics/learn/')}>{t('Revoir le cours','Review the course')}</a> · <a href={resolve('multiomics/game/')}>{t('Jouer à Mo Game','Play Mo Game')}</a> · <a href={resolve('multiomics/tool/')}>{t('Ouvrir l’outil','Open the tool')}</a></p>
<style>
  .native-exercises{border-top:1px solid var(--border-strong);padding:1.5rem 0;max-width:800px;scroll-margin-top:100px}
  .exercise{border-top:1px solid var(--border-strong);padding:1.5rem 0;max-width:800px}
  .paired-design{margin:1rem 0;max-width:100%}.paired-design table{width:100%;border-collapse:collapse;table-layout:fixed}.paired-design th,.paired-design td{padding:.45rem;text-align:center;border:1px solid var(--border-strong);overflow-wrap:anywhere}
  .rank-design{margin:1rem 0;max-width:100%;min-width:0}.rank-design table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:clamp(.72rem,2.4vw,.95rem)}.rank-design th,.rank-design td{padding:.2rem .08rem;text-align:center;border:1px solid var(--border-strong);font-variant-numeric:tabular-nums}.rank-design th:first-child{width:3.1rem}.rank-design td.active{background:#0e7490;color:#fff;font-weight:700}.rank-legend{font-size:.88rem}.rank-equation{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) auto minmax(0,1fr);gap:.25rem;align-items:center;text-align:center;margin:1rem 0}.rank-equation div{min-width:0;border:1px solid var(--border-strong);border-radius:.3rem;padding:.3rem .1rem}.rank-equation strong,.rank-equation span{display:block}.rank-equation strong{font-size:1.35rem}.rank-equation span{font-size:.75rem;overflow-wrap:break-word}
  summary{cursor:pointer;min-height:44px;display:list-item;padding:.6rem 0}
#airway-normalization{scroll-margin-top:100px}#airway-normalization fieldset{min-width:0;margin:1rem 0}#airway-normalization fieldset button{min-height:44px;margin:.2rem .25rem .2rem 0}.norm-figure{margin:1rem 0;border:1px solid var(--border-strong);border-radius:.4rem;padding:.75rem;min-width:0}.norm-figure figcaption{font-weight:600}.norm-scale{font-size:.875rem}.norm-group{margin:.75rem 0;padding:.6rem 0;border-top:1px solid var(--border-strong)}.norm-row{display:flex;justify-content:space-between;gap:.5rem;font-variant-numeric:tabular-nums}.norm-track{height:.8rem;border:1px solid var(--border-strong);margin:.2rem 0 .6rem}.norm-bar{height:100%;background:#0e7490}.norm-bar.adjusted{background:#a54c20}.norm-difference{margin:.4rem 0 0}
#airway-multiplicity fieldset{min-width:0}#airway-multiplicity button{min-height:44px;min-width:44px;margin:.2rem}
#airway-incomplete-pair{scroll-margin-top:100px;border-top:1px solid var(--border-strong);padding-top:1rem;margin-top:1rem}
#airway-incomplete-pair fieldset{min-width:0}#airway-incomplete-pair button{min-height:44px;margin:.2rem}#airway-incomplete-pair button[aria-pressed='true']{outline:2px solid currentColor;outline-offset:2px;font-weight:700}
#airway-incomplete-pair .paired-design{margin:1rem 0}#airway-incomplete-pair .paired-design th,#airway-incomplete-pair .paired-design td{padding:.35rem .12rem;font-size:clamp(.75rem,2.8vw,.95rem)}#airway-incomplete-pair .pair-present{background:#0e7490;color:white}#airway-incomplete-pair .pair-missing{border:2px dashed var(--border-strong);font-weight:700}
</style>
