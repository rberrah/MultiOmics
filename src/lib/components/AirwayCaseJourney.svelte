<script>
  import {onMount,tick} from 'svelte';
  import {language} from '#lib/stores/language.js';
  import data from '#lib/multiomics/public-game-evidence/measurements.json';
  import volcano from '#lib/multiomics/public-game-evidence/airway-volcano.json';
  import AirwayVolcano from '#lib/components/AirwayVolcano.svelte';
  import {defaults,restore,canAdvance,advance,summarize,pairingExperiment,swapAssignment,matches,correctQcChoice,changeHypothesis,chooseQc,interactionWitness,interactionDesign,emptyInteraction,restoreInteraction,chooseInteraction,interactionReady,functionalWitness,emptyFunction,restoreFunction,chooseFunction,functionReady} from '#lib/multiomics/airway-case.js';
  import GameBatchLab from '#lib/components/GameBatchLab.svelte';
  export let review=false;
  let estimand='';
  /** @type {''|'keep'|'exclude'|'refit'} */ let markerChoice='';
  let transfer=emptyInteraction();
  let discordanceChoice='';
  let discordanceFirst='';
  let functional=emptyFunction();
  const functionData=functionalWitness();
  const protocolChoices=[['rna','Répéter le dosage ARN','Repeat the RNA assay'],['protein','Quantifier uniquement la protéine','Measure protein alone'],['perturbation','Protéine, perturbation ciblée et sauvetage contrôlé','Protein, targeted perturbation and controlled rescue']];
  const contrastChoices=[['treated-only','+50','+50'],['reverse','−30','−30'],['interaction','+30','+30']];
  const interpretationChoices=[['contributes','Le candidat contribue à la réponse dans ce scénario','The candidate contributes to the response in this scenario'],['sole','Le candidat explique toute la réponse','The candidate accounts for the entire response'],['proof','Le changement d’ARN prouve un mécanisme clinique','The RNA change proves a clinical mechanism']];
  const witness=interactionWitness();
  $: design=interactionDesign(transfer.plan);
  let batchPrediction='', showBatch=false, showRegister=false, checked=false;
  $: t=$language==='en'?(/** @type {string} */ fr,/** @type {string} */ en)=>en:(/** @type {string} */ fr,/** @type {string} */ en)=>fr;
  let state=defaults(review), ready=false, q=1,effect=0;
  /** @type {HTMLHeadingElement|undefined} */ let stageHeading;
  const stages=[['Question et plan','Question and design'],['Contrôle des métadonnées','Metadata audit'],['Choix du modèle','Model choice'],['Analyse et résultats','Analysis and results'],['Sensibilité et limites','Sensitivity and limitations'],['Rapport scientifique','Scientific report']];
  const pairs=data.airwayPairs;
  const followups=[['drug','Répéter le contraste traité/témoin sur des cultures indépendantes','Repeat the treated/control contrast on independent cultures'],['cell','Répliquer les cultures par lignée-condition, puis examiner l’interaction','Replicate cultures within line-condition, then assess interaction'],['technical','Auditer les bibliothèques et vérifier le signal par une mesure ARN orthogonale','Audit libraries and verify the signal using an orthogonal RNA assay']];
  const hypotheses=[['drug','Réponse au médicament','Drug response'],['cell','Différences entre lignées','Differences between cell lines'],['technical','Variation technique','Technical variation']];
  $: fmt=new Intl.NumberFormat($language==='en'?'en':'fr',{maximumFractionDigits:3});
  $: summary=summarize(volcano,q,effect);
  $: allowed=canAdvance(state)&&(state.step!==4||(estimand==='common'&&interactionReady(transfer)&&functionReady(functional)));
  $: pairing=pairingExperiment(pairs,state.mapping);
  $: positive=pairing.differences.filter(d=>d>0).length;
  $: range=Math.max(...pairing.differences)-Math.min(...pairing.differences);
  const qcOptions={
    drug:[['all-positive','Les quatre log-rapports bruts sont positifs','All four raw log-ratios are positive'],['mixed','Les log-rapports ont des signes différents','The log-ratios have mixed signs'],['normalized','Les quatre valeurs prouvent un effet normalisé','These values establish a normalized effect']],
    cell:[['vary','Les amplitudes varient, descriptivement','The magnitudes differ, descriptively'],['identical','Toutes les amplitudes sont identiques','All magnitudes are identical'],['interaction','Une interaction traitement × lignée est démontrée','A treatment × cell line interaction is established']],
    technical:[['tracking','La traçabilité indépendante valide les paires','Independent tracking verifies the pairs'],['low-sd','La plus faible dispersion valide les paires','Lowest spread verifies the pairs'],['normalized','Les ratios valident la normalisation','The ratios validate normalization']]
  };
  $: selectedQc=qcOptions[/** @type {keyof typeof qcOptions} */(state.hypothesis)]??[];
  $: qcCorrect=correctQcChoice(state.hypothesis,state.qcChoice);
  onMount(()=>{
    try{state=restore(JSON.parse(localStorage.getItem('mo-airway-case-v3-'+(review?'review':'full'))||'null'),review);}catch{state=defaults(review);}
    q=state.q;effect=state.effect;try{const m=localStorage.getItem('mo-airway-marker-choice-'+(review?'review':'full'));if(m==='keep'||m==='exclude'||m==='refit')markerChoice=m;}catch{/* optional local progress */}try{const saved=localStorage.getItem('mo-airway-estimand-'+(review?'review':'full'));estimand=state.step>=4&&['common','interaction','equal'].includes(saved??'')?(saved??''):'';}catch{estimand='';}try{transfer=state.step>=4?restoreInteraction(JSON.parse(localStorage.getItem('mo-airway-interaction-'+(review?'review':'full'))||'null')):emptyInteraction();}catch{transfer=emptyInteraction();}try{functional=state.step>=4?restoreFunction(JSON.parse(localStorage.getItem('mo-airway-function-'+(review?'review':'full'))||'null')):emptyFunction();}catch{functional=emptyFunction();}if(state.step===5&&(estimand!=='common'||!interactionReady(transfer)||!functionReady(functional)))state={...state,step:4,conclusion:''};ready=true;
    try{const saved=JSON.parse(localStorage.getItem('mo-airway-discordance-'+(review?'review':'full'))||'null');if(state.step===5&&saved&&['discard','causal','check'].includes(saved.first)&&['discard','causal','check'].includes(saved.current)){discordanceFirst=saved.first;discordanceChoice=saved.current;}}catch{/* optional local progress */}
  });
  $: if(ready){persist(state,q,effect,review);try{localStorage.setItem('mo-airway-estimand-'+(review?'review':'full'),estimand);localStorage.setItem('mo-airway-interaction-'+(review?'review':'full'),JSON.stringify(transfer));localStorage.setItem('mo-airway-function-'+(review?'review':'full'),JSON.stringify(functional));}catch{/* optional local progress */}}
  $: if(ready){try{localStorage.setItem('mo-airway-marker-choice-'+(review?'review':'full'),markerChoice);}catch{/* optional local progress */}}
  $: if(ready){try{localStorage.setItem('mo-airway-discordance-'+(review?'review':'full'),JSON.stringify({first:discordanceFirst,current:discordanceChoice}));}catch{/* optional local progress */}}
  /** @param {string} value */
  function chooseDiscordance(value){if(!['discard','causal','check'].includes(value))return;discordanceFirst=discordanceFirst||value;discordanceChoice=value;}
  /** @param {ReturnType<typeof defaults>} s @param {number} qi @param {number} ei @param {boolean} mode */
  function persist(s,qi,ei,mode){try{localStorage.setItem('mo-airway-case-v3-'+(mode?'review':'full'),JSON.stringify({...s,q:qi,effect:ei}));}catch{/* optional local progress */}}
  async function focusStage(){
    await tick();
    if(!stageHeading)return;
    stageHeading.focus({preventScroll:true});
    const progress=stageHeading.previousElementSibling??stageHeading;
    const header=document.querySelector('[data-testid="site-header"]');
    const offset=Math.max(0,header?.getBoundingClientRect().bottom??0)+8;
    const target=window.scrollY+progress.getBoundingClientRect().top-offset;
    const max=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
    window.scrollTo({top:Math.min(max,Math.max(0,target)),behavior:'instant'});
  }
  /** @param {string} key @param {string} value */
  function decide(key,value){transfer=chooseInteraction(transfer,key,value);state={...state,conclusion:''};}
  /** @param {string} key @param {string} value */
  function decideFunction(key,value){functional=chooseFunction(functional,key,value);state={...state,conclusion:''};}
  function next(){if(!allowed)return;const old=state.step;state=advance({...state,q,effect});if(old!==state.step)void focusStage();}
  function back(){discordanceFirst='';discordanceChoice='';if(state.step<=4){estimand='';transfer=emptyInteraction();functional=emptyFunction();state={...state,conclusion:''};}state={...state,step:Math.max(review?3:0,state.step-1)};void focusStage();}
  function reset(){discordanceFirst='';discordanceChoice='';markerChoice='';estimand='';transfer=emptyInteraction();functional=emptyFunction();state=defaults(review);q=state.q;effect=state.effect;batchPrediction='';showBatch=false;showRegister=false;checked=false;void focusStage();}
  /** @param {number} row @param {number} sample */
  function assign(row,sample){const mapping=swapAssignment(state.mapping,row,sample);state={...state,mapping,aligned:matches(mapping)===4,verified:false,qcChoice:'',locked:false,method:'',prediction:'',followup:'',conclusion:''};checked=false;}
  function verify(){checked=true;state={...state,verified:matches(state.mapping)===4};}
</script>
<section class="case" data-testid="airway-case">
  <header class="case-header"><p class="eyebrow">AIRWAY · GSE52778 · {t('CAS PUBLIÉ ADAPTÉ','ADAPTED PUBLISHED CASE')}</p>
    <h2>{review?t('Interpréter un résultat RNA-seq','Interpret an RNA-seq result'):t('Dexaméthasone : du plan au rapport','Dexamethasone: from study design to report')}</h2>
    {#if state.step===0||review&&state.step===3}<p class="mission-intro">{t('Que peut-on conclure sur la réponse transcriptionnelle à la dexaméthasone ?','What do the data establish about the transcriptional response to dexamethasone?')}</p>{/if}
    <details class="sources"><summary>{t('Étude et sources','Study and sources')}</summary><p><a href="https://doi.org/10.1371/journal.pone.0099625">Himes et al., 2014</a> · <a href="https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE52778">GSE52778</a> · <a href="https://bioconductor.org/packages/airway">airway</a></p></details>
  </header>
  <div class="progress" data-testid="airway-progress"><p class="progress-label">{t('Étape','Step')} {state.step-(review?2:-1)} / {review?3:6}</p><ol class="map" aria-label={t('Étapes','Stages')}>{#each stages as stage,i}{#if !review||i>=3}<li class:current={state.step===i} class:done={state.step>i} aria-current={state.step===i?'step':undefined} title={t(stage[0],stage[1])}><span>{i-(review?2:-1)}</span><span class="stage-label">{t(stage[0],stage[1])}</span></li>{/if}{/each}</ol></div>
  <h3 data-testid="airway-stage" tabindex="-1" bind:this={stageHeading}>{t(stages[state.step][0],stages[state.step][1])}</h3>
  {#if state.step===0}
    <p>{t('Un laboratoire observe des variations de comptages RNA-seq après exposition à la dexaméthasone (1 µM, 18 h). Quatre lignées humaines de muscle lisse des voies aériennes ont chacune fourni un échantillon traité et un témoin. Est-ce une réponse au médicament ou une différence entre lignées ou mesures ?','A laboratory observes RNA-seq count changes after dexamethasone (1 µM, 18 h). Four human airway smooth muscle cell lines each provided a treated and untreated sample. Is this a drug response or a difference between cell lines or measurements?')}</p>
    <p>{t('Première hypothèse à examiner :','First hypothesis to investigate:')}</p>
    <div class="choices">{#each [['drug','Réponse au médicament','Drug response'],['cell','Différences entre lignées','Differences between cell lines'],['technical','Variation technique','Technical variation']] as choice}<button aria-pressed={state.hypothesis===choice[0]} onclick={()=>state=changeHypothesis(state,choice[0])}>{t(choice[1],choice[2])}</button>{/each}</div>
    <p class="brief">{t('Votre dossier : huit mesures, un extrait Airway.','Your case file: eight assays, one Airway extract.')}</p>
  {:else if state.step===1}
    {#if state.hypothesis}
      <section class="batch-investigation" data-testid="airway-hypothesis-qc">
        <h4>{t('Investigation prioritaire','Priority investigation')}</h4>
        {#if state.hypothesis==='drug'}<p>{t('Après vérification des paires, relevez le signe des quatre log-rapports. Que montrent-ils, et quelles informations faudrait-il pour généraliser ?','After verifying the pairs, examine the sign of each log-ratio. What do these show, and what evidence would be needed to generalize?')}</p>
        {:else if state.hypothesis==='cell'}<p>{t('Comparez les amplitudes des quatre log-rapports vérifiés. Que peut-on établir avec une seule mesure par condition et par lignée ?','Compare the magnitudes of the four verified log-ratios. What can one measurement per condition and cell line establish?')}</p>
        {:else}<p>{t('Le laboratoire vous remet des comptages et un registre de traçabilité. Comparez les informations disponibles : lesquelles permettent d’établir l’identité des tubes, et que reste-t-il à vérifier ?','The laboratory supplies counts and a tracking record. Compare the available information: which evidence can establish tube identity, and what remains to be verified?')}</p>{/if}
      </section>
    {/if}
    <p>{t('Le laboratoire vous transmet cette fiche pédagogique (identifiants possiblement erronés) et les comptages bruts réels de CRISPLD2. Comparez les mesures attribuées à une même lignée.','The laboratory supplies this teaching sample sheet (identifiers may be wrong) and real raw CRISPLD2 counts. Compare measurements assigned to the same cell line.')}</p>
    <p class="brief">{t('T1–T4 : alias fictifs, non GEO. Choisir un tube échange deux attributions.','T1–T4: fictional aliases, not GEO IDs. Selecting a tube swaps two assignments.')}</p>
    <div class="pair-grid" data-testid="airway-pair-grid">
      {#each pairs as row,i}
        <section class="pair-row">
          <h4>{row[0]}</h4>
          <div class="pair-values"><span>{t('Témoin','Control')} <strong>{row[1]}</strong></span><label>{t('Tube traité','Treated tube')} <select data-testid={'airway-map-'+i} value={state.mapping[i]} onchange={e=>assign(i,Number(e.currentTarget.value))}>{#each pairs as sample,j}<option value={j}>T{j+1} · {sample[2]}</option>{/each}</select></label></div>
          {#if state.inspected}<div class="ratio"><span>log₂(T/C) = <strong>{fmt.format(pairing.differences[i])}</strong></span><span class="ratio-track"><span style:width={Math.min(100,Math.max(0,pairing.differences[i]/3.5*100))+'%'}></span></span></div>{/if}
        </section>
      {/each}
    </div>
    <button data-testid="airway-inspect" onclick={()=>state={...state,inspected:true}}>{t('Calculer les écarts par lignée','Calculate within-line differences')}</button>
    {#if state.inspected}
      <p class="result-line" data-testid="airway-pair-summary" aria-live="polite">log₂(T/C) : {t('moyenne','mean')} <strong>{fmt.format(pairing.mean)}</strong> · {t('écart-type','SD')} <strong data-testid="airway-pair-sd">{fmt.format(pairing.sd)}</strong></p>
      <p data-testid="airway-qc-context">{state.hypothesis==='drug'?t('Vérifiez les attributions avant d’interpréter le sens des écarts.','Verify the assignments before interpreting the direction of differences.'):state.hypothesis==='cell'?t('Vérifiez les attributions avant de comparer les amplitudes entre lignées.','Verify the assignments before comparing magnitudes across cell lines.'):t('La dispersion suffit-elle à identifier les tubes ? Vous pouvez essayer une autre attribution avant de consulter la traçabilité.','Is spread enough to identify the tubes? Try another assignment before consulting the tracking record.')}</p>
      <button data-testid="airway-register" onclick={()=>showRegister=!showRegister} aria-expanded={showRegister}>{t('Consulter le registre de traçabilité','Consult tracking record')}</button>
      {#if showRegister}<section class="register"><h4>{t('Registre pédagogique indépendant des comptages','Teaching tracking record independent of counts')}</h4><p>{t('Référence reconstruite à partir des paires sources ; codes de tubes fictifs.','Reference reconstructed from the source pairs; fictional tube codes.')}</p><ul>{#each pairs as row,i}<li>T{i+1} → {row[0]}</li>{/each}</ul></section>{/if}
      <button data-testid="airway-verify" onclick={verify}>{t('Vérifier mon appariement','Check my assignment')}</button>
      {#if checked||state.verified}<p role="status" data-testid="airway-qc-result"><strong>{matches(state.mapping)}/4</strong> {state.verified?t('correspondances vérifiées. Comparez les écarts numériques et le registre avant de justifier votre conclusion.','matches verified. Compare the numerical differences with the tracking record before justifying your conclusion.'):t('correspondances. Conservez les comptages et révisez les attributions à partir de la traçabilité.','matches. Keep the counts and revise assignments using the tracking record.')}</p>{/if}
    {/if}
    {#if state.verified&&state.inspected&&state.hypothesis}
      <section class="batch-investigation" data-testid="airway-qc-decision">
        <h4>{t('Décider à partir des paires vérifiées','Decide from the verified pairs')}</h4>
        <p>{state.hypothesis==='drug'?t('Quel constat sur le sens des écarts bruts est défendable ?','Which statement about the direction of raw differences is defensible?'):state.hypothesis==='cell'?t('Que peut-on conclure sur leurs amplitudes ?','What do their magnitudes establish?'):t('Quelle preuve établit effectivement la correspondance des tubes ?','Which evidence actually establishes tube assignment?')}</p>
        <div class="choices">{#each selectedQc as option}<button data-testid={'airway-qc-'+option[0]} aria-pressed={state.qcChoice===option[0]} onclick={()=>state=chooseQc(state,option[0])}>{t(option[1],option[2])}</button>{/each}</div>
        {#if state.qcChoice}
          <div class="result-line" role="status" data-testid="airway-qc-feedback">
            <p><strong>{qcCorrect?t('Justifié.','Justified.'):t('À réviser.','Revise your choice.')}</strong>
            {#if state.hypothesis==='drug'}
              {t('Nombre de rapports log₂(T/C) positifs :','Number of positive log₂(T/C) ratios:')} {positive}/4.
              {state.qcChoice==='mixed'?t(' Les signes observés ne sont pas mixtes.',' The observed signs are not mixed.'):state.qcChoice==='normalized'?t(' Les comptages bruts ne sont pas normalisés.',' Raw counts are not normalized.'):t(' Le sens est cohérent dans ces quatre paires.',' The direction is consistent in these four pairs.')}
              {t(' Ce descriptif ne prouve ni un effet normalisé ni une généralisation à d’autres lignées.',' This description establishes neither a normalized effect nor generalization to other cell lines.')}
            {:else if state.hypothesis==='cell'}
              {t('Étendue des quatre log-rapports bruts :','Range of the four raw log-ratios:')} {fmt.format(range)}.
              {state.qcChoice==='identical'?t(' Une étendue non nulle contredit des amplitudes identiques.',' A nonzero range contradicts identical magnitudes.'):state.qcChoice==='interaction'?t(' Avec une mesure par condition et lignée, un modèle d’interaction complet est saturé.',' With one assay per condition and line, a full interaction model is saturated.'):t(' Les amplitudes observées diffèrent.',' The observed magnitudes differ.')}
              {t(' La dispersion descriptive ne constitue pas un test d’interaction.',' Descriptive spread is not an interaction test.')}
            {:else}
              {state.qcChoice==='tracking'?t(' Le registre indépendant établit les quatre correspondances.',' The independent tracking record establishes all four matches.'):state.qcChoice==='low-sd'?t(' Un appariement incorrect peut donner une dispersion plus faible : elle ne vérifie pas l’identité des tubes.',' An incorrect assignment can yield lower spread: spread does not verify tube identity.'):t(' Les ratios seuls ne renseignent pas la normalisation des bibliothèques.',' Ratios alone do not establish library normalization.')}
              {t(' Les diagnostics de bibliothèque et la mesure orthogonale manquent.',' Library diagnostics and an orthogonal assay are missing.')}
            {/if}</p>
          </div>
        {/if}
      </section>
    {/if}
    <details><summary>{t('Que manque-t-il au contrôle qualité ?','What is missing from quality control?')}</summary><p>{t('Les séquences, tailles de bibliothèque, diagnostics de normalisation et matrice complète ne sont pas fournis dans cet extrait. Les log-rapports bruts ne constituent pas une analyse différentielle.','Reads, library sizes, normalization diagnostics and the complete matrix are not provided in this extract. Raw log-ratios are not differential analysis.')}</p></details>
  {:else if state.step===2}
    {#if state.hypothesis}<p class="brief" data-testid="airway-hypothesis-model">{state.hypothesis==='drug'?t('Cible : effet moyen du traitement ajusté sur la lignée.','Target: average treatment effect adjusted for cell line.'):state.hypothesis==='cell'?t('Cible : hétérogénéité de réponse. Le modèle additif disponible ne teste pas une interaction ; avec une mesure par condition et lignée, le modèle complet est saturé.','Target: response heterogeneity. The available additive model does not test interaction; with one assay per condition and line, the full model is saturated.'):t('Cible : distinguer signal et artefact. Le modèle apparié ne corrige pas un lot inconnu ou confondu avec le traitement.','Target: distinguish signal from artifact. The paired model does not correct an unknown batch or one confounded with treatment.')}</p>{/if}
    <p>{t('Faut-il comparer deux groupes indépendants ou tenir compte de la lignée ? Essayez les deux stratégies sur le même extrait.','Should we compare independent groups or account for cell line? Try both strategies on the same extract.')}</p>
    <div class="choices"><button data-testid="airway-unpaired" aria-pressed={state.method==='unpaired'} onclick={()=>state={...state,method:'unpaired',locked:false,prediction:'',followup:'',conclusion:''}}>~ dex</button><button data-testid="airway-paired" aria-pressed={state.method==='paired'} onclick={()=>state={...state,method:'paired'}}>~ cell + dex</button></div>
    {#if state.method}
      <p class="result-line" data-testid="airway-descriptive-se" aria-live="polite">{t('Erreur-type descriptive de la différence moyenne des log-comptages bruts :','Descriptive standard error of the mean difference in raw log-counts:')} <strong>{fmt.format(state.method==='paired'?pairing.pairedSE:pairing.independentSE)}</strong></p>
      <p>{state.method==='paired'?t('Le calcul par paires conserve la covariance des mesures d’une lignée. Le contraste DESeq2 apparié de référence est disponible.','Paired calculation retains within-line covariance. The reference paired DESeq2 contrast is available.'):t('Le calcul indépendant ignore la covariance intra-lignée. Aucun contraste DESeq2 non apparié n’est fourni ; les résultats appariés ne peuvent pas lui être attribués.','The independent calculation ignores within-line covariance. No unpaired DESeq2 contrast is supplied; paired results cannot be attributed to it.')}</p>
      <p>{t('Illustration descriptive d’un seul gène, sans normalisation ni modèle binomial négatif ; aucune p-value calculée.','Single-gene descriptive illustration without normalization or a negative-binomial model; no p-value calculated.')}</p>
    {/if}
    <section class="batch-investigation"><h4>{t('Investigation : et si le traitement était confondu avec le lot ?','Investigation: what if treatment were confounded with batch?')}</h4>
      <p>{t('Dans une simulation séparée d’Airway, deux groupes sont mesurés dans deux lots. Prédisez si une différence brute peut exister sans effet biologique.','In a simulation separate from Airway, two groups are measured in two batches. Predict whether a raw difference can occur without a biological effect.')}</p>
      <div class="choices"><button aria-pressed={batchPrediction==='yes'} onclick={()=>batchPrediction='yes'}>{t('Oui','Yes')}</button><button aria-pressed={batchPrediction==='no'} onclick={()=>batchPrediction='no'}>{t('Non','No')}</button><button disabled={!batchPrediction} onclick={()=>showBatch=true}>{t('Tester','Test')}</button></div>
      {#if showBatch}<GameBatchLab/><p>{t('Croisez les groupes et les lots, puis comparez les écarts. Cette simulation ne prouve aucun effet de lot dans Airway.','Cross groups and batches, then compare differences. This simulation does not establish a batch effect in Airway.')}</p>{/if}
    </section>
  {:else if state.step===3}
    {#if review}<p>{t('Relecture indépendante : quatre paires vérifiées, contraste natif apparié.','Independent review: four verified pairs, native paired contrast.')}</p>{/if}
    {#if !state.locked}
      <p>{t('Avant de voir le résultat gelé, fixez votre règle de sélection et prédisez l’effet d’un seuil q plus strict.','Before viewing the frozen result, set your selection rule and predict the effect of a stricter q threshold.')}</p>
      <label>q BH <select data-testid="airway-plan-q" bind:value={q}>{#each volcano.q as value,i}<option value={i}>{value}</option>{/each}</select></label>
      <label>|log2FC| ≥ <select data-testid="airway-plan-effect" bind:value={effect}>{#each volcano.fx as value,i}<option value={i}>{value}</option>{/each}</select></label>
      <div class="choices">{#each [['fewer','Moins de gènes ou autant','Fewer genes or the same'],['more','Plus de gènes','More genes'],['refit','Les effets sont réestimés','Effects are refitted']] as choice}<button aria-pressed={state.prediction===choice[0]} onclick={()=>state={...state,prediction:choice[0]}}>{t(choice[1],choice[2])}</button>{/each}</div>
      <button data-testid="airway-lock" disabled={!state.prediction} onclick={()=>state={...state,q,effect,locked:true}}>{t('Figer la règle et ouvrir les résultats','Lock rule and open results')}</button>
    {:else}
      <p class="result-line" data-testid="airway-locked-count">{t('Règle figée :','Locked rule:')} q ≤ {fmt.format(summary.q)} · |log2FC| ≥ {fmt.format(summary.effect)} · <strong>{fmt.format(summary.count)}</strong> {t('gènes.','genes.')}</p>
      <p>{t('Explorez maintenant d’autres seuils dans le volcano. Les modifications exploratoires ne changent pas votre règle figée ni le rapport.','Now explore other thresholds in the volcano. Exploratory changes do not alter your locked rule or report.')}</p>
      <div class="volcano-workspace"><AirwayVolcano qIndex={q} effectIndex={effect}/></div>
      <section class="batch-investigation" data-testid="airway-marker-transfer">
        <h4>{t('Un gène significatif peut-il être exclu ?','Can a significant gene be excluded?')}</h4>
        <p>{t('CRISPLD2 :','CRISPLD2:')} |log2FC| = {fmt.format(Math.abs(volcano.marker.log2FC))}, q = {fmt.format(volcano.marker.q / 1e-45)} × 10⁻⁴⁵. {t('Gardons le modèle et q ≤ 0,01, mais imaginons un seuil |log2FC| ≥ 3 (hors de la grille du volcano). Que devient ce gène ?','Keep the fitted model and q ≤ 0.01, but imagine a threshold |log2FC| ≥ 3 (outside the volcano grid). What happens to this gene?')}</p>
        <div class="choices" role="group" aria-label={t('Prédiction pour CRISPLD2','Prediction for CRISPLD2')}>
          <button type="button" data-testid="airway-marker-keep" aria-pressed={markerChoice==='keep'} onclick={()=>markerChoice='keep'}>{t('Il reste retenu car q est très faible','It remains selected because q is very small')}</button>
          <button type="button" data-testid="airway-marker-exclude" aria-pressed={markerChoice==='exclude'} onclick={()=>markerChoice='exclude'}>{t('Il est exclu, son effet estimé reste identique','It is excluded, its fitted effect stays the same')}</button>
          <button type="button" data-testid="airway-marker-refit" aria-pressed={markerChoice==='refit'} onclick={()=>markerChoice='refit'}>{t('Son effet est réestimé à zéro','Its effect is refitted to zero')}</button>
        </div>
        {#if markerChoice}
          <div class="marker-compare" data-testid="airway-marker-compare">
            <div class="marker-row"><span>{t('Effet observé','Observed effect')}</span><strong>{fmt.format(Math.abs(volcano.marker.log2FC))}</strong></div>
            <div class="marker-track"><span style:width={100*Math.abs(volcano.marker.log2FC)/3+'%'}></span></div>
            <div class="marker-row"><span>{t('Seuil hypothétique','Hypothetical threshold')}</span><strong>3</strong></div>
            <div class="marker-track"><span style:width="100%"></span></div>
            <div class="marker-row"><span>0</span><span>3 |log2FC|</span></div>
          </div>
          <p role="status" data-testid="airway-marker-feedback">{markerChoice==='exclude'?t('Exact : les deux conditions doivent être satisfaites.','Correct: both conditions must be met.'):markerChoice==='keep'?t('À revoir : un q très faible ne dispense pas de satisfaire le seuil d’amplitude.','Revise: a small q does not waive the effect-size threshold.'):t('À revoir : changer un filtre ne réajuste pas le modèle.','Revise: changing a filter does not refit the model.')} {t('L’effet observé est inférieur à 3 : le gène serait exclu, sans changement de son estimation ou de q. Le nombre total de gènes à ce seuil n’est pas calculé ici.','The observed effect is below 3: the gene would be excluded, without changing its estimate or q. The total number of genes at this threshold is not calculated here.')}</p>
        {/if}
      </section>
    {/if}
  {:else if state.step===4}
    <section class="batch-investigation" data-testid="airway-estimand">
      <h4>{t('Quel effet pouvez-vous rapporter ?','Which effect can you report?')}</h4>
      <p>{t('Avant de conclure, choisissez ce que le contraste fourni permet d’estimer.','Before concluding, choose what the supplied contrast can estimate.')}</p>
      <div class="choices">{#each [['common','Effet commun ajusté sur la lignée','Common effect adjusted for cell line'],['interaction','Interaction traitement × lignée démontrée','Established treatment × cell line interaction'],['equal','Réponses individuelles identiques','Identical individual responses']] as option}<button data-testid={'airway-estimand-'+option[0]} aria-pressed={estimand===option[0]} onclick={()=>{estimand=option[0];state={...state,conclusion:''};}}>{t(option[1],option[2])}</button>{/each}</div>
      {#if estimand}<p role="status">{estimand==='common'?t('Le modèle additif utilise 5 paramètres pour 8 mesures (3 degrés de liberté résiduels). Il estime un contraste commun, sans démontrer des réponses identiques.','The additive design uses 5 parameters for 8 observations (3 residual degrees of freedom). It estimates a common contrast without establishing identical responses.'):estimand==='interaction'?t('Le modèle complet avec interaction utilise 8 paramètres pour 8 mesures : aucun degré de liberté résiduel. Il faudrait une réplication biologique dans chaque combinaison lignée-condition. Aucun réajustement n’a été réalisé.','The full interaction design uses 8 parameters for 8 observations: no residual degrees of freedom. Biological replication within each line-condition combination would be needed. No refit was performed.'):t('Un coefficient commun est une hypothèse du modèle, pas une preuve d’égalité des réponses individuelles.','A common coefficient is a model assumption, not proof of equal individual responses.')}</p>{/if}
    </section>

    {#if estimand==='common'}
      <section class="batch-investigation" data-testid="airway-interaction-transfer">
        <h4>{t('Une moyenne positive peut masquer des réponses opposées','A positive mean can conceal opposite responses')}</h4>
        <p>{t('Contre-exemple entièrement fictif, distinct d’Airway : deux lignées A et B, valeurs d’expression en unités log2 pédagogiques. Comparez les écarts traité moins témoin.','Entirely fictional counterexample, separate from Airway: two lines A and B, expression in teaching log2 units. Compare treated-minus-control differences.')}</p>
        <table><thead><tr><th scope="col">{t('Cas / lignée','Case / line')}</th><th scope="col">{t('Témoin','Control')}</th><th scope="col">{t('Traité','Treated')}</th></tr></thead><tbody>{#each witness as w}{#each w.control as c,i}<tr><th scope="row">{w.id} · {['A','B'][i]}</th><td>{fmt.format(c)}</td><td>{fmt.format(w.treated[i])}</td></tr>{/each}{/each}</tbody></table>
        <p>{t('Avant le calcul, les deux cas ont-ils le même effet moyen arithmétique ?','Before calculating, do both cases have the same arithmetic average effect?')}</p>
        <div class="choices">{#each [['same','Même moyenne, profils différents','Same mean, different profiles'],['different','Moyennes différentes','Different means'],['equal-effects','Même moyenne implique mêmes effets par lignée','Same mean implies identical line effects']] as option}<button data-testid={'airway-transfer-prediction-'+option[0]} aria-pressed={transfer.prediction===option[0]} onclick={()=>decide('prediction',option[0])}>{t(option[1],option[2])}</button>{/each}</div>
        {#if transfer.firstPrediction}
          <div data-testid="airway-transfer-result" role="status">
            <table><thead><tr><th scope="col">{t('Cas','Case')}</th><th scope="col">Δ A</th><th scope="col">Δ B</th><th scope="col">{t('Moy.','Mean')}</th><th scope="col">Δ B − Δ A</th></tr></thead><tbody>{#each witness as w}<tr><th scope="row">{w.id}</th><td>{fmt.format(w.effects[0])}</td><td>{fmt.format(w.effects[1])}</td><td>{fmt.format(w.mean)}</td><td>{fmt.format(w.interaction)}</td></tr>{/each}</tbody></table>
            <p>{transfer.prediction==='same'?t('Correct : les deux moyennes valent +1, mais le contraste d’interaction B−A vaut 0 puis −4.','Correct: both means equal +1, but the B−A interaction contrast is 0 then −4.'):transfer.prediction==='different'?t('Additionnez les effets par lignée : (1+1)/2 et (3−1)/2 donnent tous deux +1. Révisez.','Add the line effects: (1+1)/2 and (3−1)/2 both equal +1. Revise.'):t('La même moyenne ne démontre pas des réponses identiques : dans le cas II, A augmente de 3 et B baisse de 1. Révisez.','The same mean does not establish identical responses: in case II, A increases by 3 and B falls by 1. Revise.')}</p>
            <p>{t('Il s’agit d’une moyenne arithmétique illustrative, pas du coefficient DESeq2 réestimé ni d’un test de significativité.','This is an illustrative arithmetic mean, not a refitted DESeq2 coefficient or a significance test.')}</p>
          </div>
          <p>{t('Pour estimer une interaction dans les quatre lignées Airway, quel plan expérimental proposez-vous ?','To estimate an interaction in the four Airway lines, what experimental design do you propose?')}</p>
          <div class="choices">{#each [['current','Réajuster l’interaction sur les 8 mesures actuelles','Refit the interaction on the existing 8 assays'],['technical','Séquencer deux fois les mêmes cultures','Sequence the same cultures twice'],['biological','Deux cultures indépendantes par lignée et condition','Two independent cultures per line and condition']] as option}<button data-testid={'airway-transfer-plan-'+option[0]} aria-pressed={transfer.plan===option[0]} onclick={()=>decide('plan',option[0])}>{t(option[1],option[2])}</button>{/each}</div>
          {#if design}<div data-testid="airway-transfer-design" role="status">
            <p><strong>{design.assays}</strong> {t('mesures','assays')} · <strong>{design.independent}</strong> {t('unités indépendantes','independent units')} · <strong>{design.parameters}</strong> {t('paramètres','parameters')} · <strong>{design.residualDf}</strong> {t('degrés de liberté résiduels','residual degrees of freedom')}</p>
            <p>{transfer.plan==='current'?t('Plan saturé : aucune information résiduelle pour estimer la variabilité dans ce modèle complet.','Saturated design: no residual information to estimate variability in this full model.'):transfer.plan==='technical'?t('Doubler les lectures ne crée pas de nouvelles cultures indépendantes. Traiter ces mesures comme indépendantes serait de la pseudo-réplication.','Doubling reads does not create independent cultures. Treating these measurements as independent would be pseudoreplication.'):t('Ce plan équilibré apporte une réplication biologique pour estimer la variabilité et tester l’interaction. Il ne garantit ni puissance suffisante ni généralisation à de nouvelles lignées.','This balanced design adds biological replication to estimate variability and test interaction. It guarantees neither sufficient power nor generalization to new lines.')}</p>
            <p>{t('Calcul de dimension : modèle factoriel complet à 8 moyennes, en supposant des cultures indépendantes et aucun autre paramètre. Aucun nouveau résultat Airway n’est calculé.','Dimension calculation: full factorial model with 8 cell means, assuming independent cultures and no additional parameters. No new Airway result is computed.')}</p>
          </div>{/if}
        {/if}
      </section>
    {/if}

    {#if estimand==='common'&&interactionReady(transfer)}
      <section class="batch-investigation" data-testid="airway-functional-transfer">
        <h4>{t('Du transcriptome à la fonction : tester le mécanisme','From transcriptome to function: test the mechanism')}</h4>
        <p>{t('Le contraste Airway mesure l’ARN de CRISPLD2. Il ne contient ni mesure de protéine ni intervention ciblée. Le scénario suivant est entièrement fictif et concerne un candidat X, pas CRISPLD2.','The Airway contrast measures CRISPLD2 RNA. It includes neither protein measurement nor targeted intervention. The following scenario is entirely fictional and concerns candidate X, not CRISPLD2.')}</p>
        <p>{t('Après traitement, l’ARN de X est multiplié par quatre. Quelle expérience permettrait de passer d’une association transcriptionnelle à une contribution fonctionnelle ?','After treatment, X RNA increases fourfold. Which experiment could move from a transcriptional association to a functional contribution?')}</p>
        <div class="choices">{#each protocolChoices as option}<button data-testid={'airway-function-protocol-'+option[0]} aria-pressed={functional.protocol===option[0]} onclick={()=>decideFunction('protocol',option[0])}>{t(option[1],option[2])}</button>{/each}</div>
        {#if functional.protocol}<p role="status" data-testid="airway-function-protocol-feedback">{functional.protocol==='rna'?t('Une mesure ARN indépendante vérifie le signal transcriptionnel, pas la quantité de protéine ni sa contribution à la réponse. Révisez.','An independent RNA assay checks the transcriptional signal, not protein abundance or its contribution to the response. Revise.'):functional.protocol==='protein'?t('La protéine renseigne sur l’abondance, mais même sa variation ne démontre pas son rôle causal. Il faut une perturbation spécifique et des contrôles. Révisez.','Protein measures abundance, but even a protein change does not establish a causal role. Specific perturbation and controls are needed. Revise.'):t('Correct : mesurer la protéine, perturber X et restaurer son expression, puis comparer la réponse sous véhicule et traitement avec témoins appariés.','Correct: measure protein, perturb X and restore its expression, then compare vehicle and treatment responses with matched controls.')}</p>{/if}
        {#if functional.protocol==='perturbation'}
          <p>{t('Résultats simulés : perturbation de X (knockdown), puis sauvetage avec construction résistante. On suppose que le niveau protéique sous traitement, relatif à une même référence fictive, est ×2, ×1 et ×2 respectivement ; spécificité, viabilité, quantité de protéine et conditions identiques sont contrôlées dans ce modèle fictif.','Simulated results: X knockdown, then rescue with a resistant construct. Treated protein levels relative to a shared fictional reference are assumed to be ×2, ×1 and ×2 respectively; specificity, viability, protein abundance and matched conditions are controlled in this fictional model.')}</p>
          <p>{t('Indice fonctionnel arbitraire : plus faible = réponse plus faible. Chaque groupe possède son propre témoin véhicule.','Arbitrary functional index: lower = lower response. Each group has its own vehicle control.')}</p>
          <table><thead><tr><th scope="col">{t('Groupe','Group')}</th><th scope="col">{t('Véhicule','Vehicle')}</th><th scope="col">{t('Traité','Treated')}</th></tr></thead><tbody>{#each functionData.rows as row}<tr><th scope="row">{row.id==='control'?t('Témoin','Control'):row.id==='knockdown'?t('Knockdown','Knockdown'):t('Sauvetage','Rescue')}</th><td>{fmt.format(row.vehicle)}</td><td>{fmt.format(row.treated)}</td></tr>{/each}</tbody></table>
          <p>{t('Calculez l’atténuation de l’effet du traitement après knockdown : (traité − véhicule) du knockdown moins (traité − véhicule) du témoin.','Calculate attenuation of the treatment effect after knockdown: (treated − vehicle) in knockdown minus (treated − vehicle) in control.')}</p>
          <div class="choices">{#each contrastChoices as option}<button data-testid={'airway-function-contrast-'+option[0]} aria-pressed={functional.contrast===option[0]} onclick={()=>decideFunction('contrast',option[0])}>{t(option[1],option[2])}</button>{/each}</div>
          {#if functional.contrast}<div role="status" data-testid="airway-function-contrast-feedback"><p>{functional.contrast==='treated-only'?t('110 − 60 = +50 ignore la différence de départ (120 contre 100). Soustrayez d’abord le véhicule dans chaque groupe.','110 − 60 = +50 ignores the baseline difference (120 versus 100). Subtract vehicle within each group first.'):functional.contrast==='reverse'?t('Vous avez inversé le contraste : le knockdown atténue la baisse, donc l’interaction est positive.','You reversed the contrast: knockdown attenuates the decrease, so the interaction is positive.'):t('Correct : (110 − 120) − (60 − 100) = +30. La baisse est atténuée de 30 unités.','Correct: (110 − 120) − (60 − 100) = +30. The decrease is attenuated by 30 units.')}</p><p>{t('Effets traité − véhicule : témoin −40 ; knockdown −10 ; sauvetage −38. Ces valeurs sont construites, sans estimation de variance ni test statistique.','Treated-minus-vehicle effects: control −40; knockdown −10; rescue −38. These are constructed values, without variance estimates or statistical tests.')}</p></div>{/if}
          {#if functional.contrast==='interaction'}
            <p>{t('Quelle conclusion est compatible avec l’atténuation et le sauvetage ?','Which conclusion is compatible with attenuation and rescue?')}</p>
            <div class="choices">{#each interpretationChoices as option}<button data-testid={'airway-function-interpretation-'+option[0]} aria-pressed={functional.interpretation===option[0]} onclick={()=>decideFunction('interpretation',option[0])}>{t(option[1],option[2])}</button>{/each}</div>
            {#if functional.interpretation}<p role="status" data-testid="airway-function-interpretation-feedback">{functional.interpretation==='contributes'?t('Correct : la perturbation atténue la réponse et le sauvetage la restaure presque. La baisse résiduelle de 10 unités laisse place à d’autres voies. En pratique, réplication biologique, incertitude et contrôle des effets hors cible seraient nécessaires.','Correct: perturbation attenuates the response and rescue nearly restores it. The residual decrease of 10 units leaves room for other pathways. In practice, biological replication, uncertainty and off-target controls would be needed.'):functional.interpretation==='sole'?t('La baisse de 10 unités persiste après knockdown : ce scénario ne démontre pas que X explique toute la réponse. Révisez.','A decrease of 10 units remains after knockdown: this scenario does not establish that X explains the whole response. Revise.'):t('Même cette expérience fictive ne démontrerait pas un bénéfice clinique. Le vrai dossier Airway ne contient que le contraste ARN. Révisez.','Even this fictional experiment would not establish clinical benefit. The actual Airway file contains only the RNA contrast. Revise.')}</p>{/if}
          {/if}
        {/if}
      </section>
    {/if}
    <p>{t('Évaluez la sensibilité à q en conservant votre filtre d’amplitude. Les trois résultats proviennent du même contraste gelé ; aucune réestimation.','Evaluate sensitivity to q while retaining your effect-size filter. All three results come from the same frozen contrast; no refitting.')}</p>
    <p>{state.prediction==='fewer'?t('Votre prédiction est compatible avec les résultats :','Your prediction is consistent with the results:'):state.prediction==='more'?t('Un seuil q plus strict ne peut pas ajouter de gènes à un ensemble filtré sur les mêmes valeurs q.','A stricter q threshold cannot add genes to a set filtered using the same q-values.'):t('Le filtre ne réajuste pas DESeq2 : les effets et les valeurs q restent ceux du contraste gelé.','Filtering does not refit DESeq2: effects and q-values remain those of the frozen contrast.')} </p>
    <p class="brief">|log2FC| ≥ {fmt.format(summary.effect)}</p>
    <table><thead><tr><th>q BH</th><th>{t('Gènes retenus','Genes retained')}</th></tr></thead><tbody>{#each summary.sensitivity as row}<tr class:current={row.threshold===summary.q}><td>{fmt.format(row.threshold)}</td><td>{fmt.format(row.count)}</td></tr>{/each}</tbody></table>
    <p>{t('Le nombre de gènes varie avec la règle de sélection, pas avec les effets estimés. La FDR ne fournit pas un nombre certain de faux positifs. Le filtre d’amplitude n’est pas un test de seuil d’effet.','Gene counts vary with the selection rule, not the fitted effects. FDR does not give a known number of false positives. The effect filter is not an effect-threshold test.')}</p>
    <p>{t('La validation externe et l’incertitude du log2FC ne sont pas fournies dans cet extrait. Un contrôle de robustesse par réajustement demanderait la matrice et les diagnostics complets.','External validation and log2FC uncertainty are not supplied in this extract. A robustness check by refitting would require the full matrix and diagnostics.')}</p>
    {#if state.hypothesis}
      <section class="batch-investigation" data-testid="airway-followup">
        <h4>{t('Revenir à votre hypothèse initiale','Return to your initial hypothesis')}</h4>
        <p><strong>{t(hypotheses.find(h=>h[0]===state.hypothesis)?.[1]??'',hypotheses.find(h=>h[0]===state.hypothesis)?.[2]??'')}</strong></p>
        {#if state.hypothesis==='drug'}<p>{t('Le contraste mesuré soutient une réponse transcriptionnelle de CRISPLD2 dans ces quatre lignées. Il manque une réplication indépendante de cet effet.','The measured contrast supports a CRISPLD2 transcriptional response in these four lines. Independent replication of this effect is missing.')}</p>
        {:else if state.hypothesis==='cell'}<p>{t('Les log-rapports bruts vérifiés varient entre lignées (écart-type : ','Verified raw log-ratios vary across cell lines (SD: ')}{fmt.format(pairing.sd)}{t('). Ce descriptif ne teste pas une interaction traitement × lignée.',' ). This descriptive result does not test a treatment × cell line interaction.')}</p>
        {:else}<p>{t('Les quatre paires ont été rétablies à partir de la traçabilité pédagogique. Les diagnostics de bibliothèque et la mesure orthogonale ne sont pas fournis ; une variation technique reste possible.','All four pairs were restored using the teaching tracking record. Library diagnostics and an orthogonal assay are not supplied; technical variation remains possible.')}</p>{/if}
        <p>{t('Quelle expérience répond le plus directement à cette incertitude ? Ces expériences sont proposées, pas réalisées.','Which experiment most directly addresses this uncertainty? These experiments are proposed, not performed.')}</p>
        <div class="choices">{#each followups as option}<button data-testid={'airway-followup-'+option[0]} aria-pressed={state.followup===option[0]} onclick={()=>state={...state,followup:option[0],conclusion:''}}>{t(option[1],option[2])}</button>{/each}</div>
        {#if state.followup}<p class="result-line" role="status" data-testid="airway-followup-feedback">{state.followup==='drug'?t('La réplication du contraste évalue sa reproductibilité, mais ne quantifie pas à elle seule l’hétérogénéité entre lignées ni les artefacts de mesure.','Replicating the contrast assesses reproducibility, but alone does not quantify between-line heterogeneity or measurement artifacts.'):state.followup==='cell'?t('La réplication biologique dans chaque combinaison lignée-condition permet d’estimer la variabilité ; des lignées supplémentaires étendent la question de généralisation. Ce plan ne valide pas à lui seul la qualité analytique.','Biological replication within each line-condition combination enables estimation of variability; additional lines extend the generalization question. This design does not by itself validate analytical quality.'):t('Les diagnostics et une mesure ARN indépendante ciblent les artefacts analytiques ; ils ne prouvent pas la reproductibilité biologique dans de nouvelles cultures.','Diagnostics and an independent RNA assay target analytical artifacts; they do not establish biological reproducibility in new cultures.')}
        {state.followup===state.hypothesis?t(' Ce choix cible directement votre incertitude.',' This choice directly addresses your uncertainty.'):t(' Cette expérience est utile mais cible une autre question. Choisissez celle qui répond le plus directement à votre hypothèse.',' This experiment is useful but targets another question. Choose the one that most directly addresses your hypothesis.')}</p>{/if}
      </section>
    {/if}
  {:else}
    <section class="report" data-testid="airway-report"><h4>{t('Résultats Airway observés','Observed Airway results')}</h4><p data-testid="airway-estimand-report">{t('Contraste commun ajusté sur la lignée ; interaction non établie par les résultats fournis.','Common contrast adjusted for cell line; interaction not established by the supplied results.')}</p><p>{t('Contraste apparié ~ cell + dex, quatre unités biologiques, huit mesures.','Paired contrast ~ cell + dex, four biological units, eight assays.')}</p>
    <p>q BH ≤ {fmt.format(summary.q)} · |log2FC| ≥ {fmt.format(summary.effect)} · <strong data-testid="airway-report-count">{fmt.format(summary.count)}</strong> / <span class="report-number">17&nbsp;199</span> {t('gènes retenus','genes retained')}.</p>
    <p data-testid="airway-marker-selection" role="status">{summary.markerPass?t('CRISPLD2 satisfait votre règle de sélection.','CRISPLD2 meets your selection rule.'):t('CRISPLD2 ne satisfait pas votre règle de sélection : son effet estimé reste inchangé, mais il ne doit pas être présenté comme un gène retenu.','CRISPLD2 does not meet your selection rule: its fitted effect is unchanged, but it must not be reported as a selected gene.')}</p>
    <p data-testid="airway-report-threshold-reason">{t('Diagnostic de la règle (résultats DESeq2 appariés fournis, sans réajustement) :','Rule diagnosis (supplied paired DESeq2 results, no refitting):')} q BH {volcano.marker.q<=summary.q?'≤':'>'} {fmt.format(summary.q)} · |log₂FC| {Math.abs(volcano.marker.log2FC)>=summary.effect?'≥':'<'} {fmt.format(summary.effect)}. {t('Le seuil d’amplitude est une règle de priorisation, pas une preuve de pertinence biologique ; q ne mesure pas la taille de l’effet.','The effect-size cutoff is a prioritization rule, not evidence of biological relevance; q does not measure effect size.')}</p>
    <p data-testid="airway-report-evidence-scope">{t('Le rapport estimé concerne l’abondance relative d’ARN, pas la quantité de protéine ni son activité. Même si le gène satisfait les deux seuils, une mesure protéique indépendante et une perturbation ciblée restent nécessaires pour étayer une hypothèse fonctionnelle.','The fitted ratio concerns relative RNA abundance, not protein quantity or activity. Even if the gene meets both cutoffs, independent protein measurement and targeted perturbation remain necessary to support a functional hypothesis.')}</p>
    <p>CRISPLD2 : log2FC = {fmt.format(volcano.marker.log2FC)} · q = {fmt.format(volcano.marker.q / 1e-45)} × 10⁻⁴⁵ · {t('rapport estimé','fitted ratio')} ≈ {fmt.format(summary.fold)}.</p>
    {#if state.hypothesis}<p data-testid="airway-followup-report">{t('Hypothèse initiale : ','Initial hypothesis: ')}<strong>{t(hypotheses.find(h=>h[0]===state.hypothesis)?.[1]??'',hypotheses.find(h=>h[0]===state.hypothesis)?.[2]??'')}</strong> · {t('Expérience proposée, non réalisée : ','Proposed experiment, not performed: ')}{t(followups.find(h=>h[0]===state.followup)?.[1]??'',followups.find(h=>h[0]===state.followup)?.[2]??'')}</p>{/if}
    {#if state.hypothesis}<p data-testid="airway-qc-report">{t('Constat QC vérifié :','Verified QC finding:')} {state.hypothesis==='drug'?positive+'/4 '+t('log-rapports bruts positifs (descriptif).','positive raw log-ratios (descriptive).'):state.hypothesis==='cell'?t('Étendue des log-rapports : ','Log-ratio range: ')+fmt.format(range)+t(' ; pas de test d’interaction.','; not an interaction test.'):t('Registre : 4/4 correspondances ; normalisation non vérifiée.','Record: 4/4 matches; normalization not verified.')}</p>{/if}
    {#if state.hypothesis}<p data-testid="airway-hypothesis-limit">{state.hypothesis==='drug'?t('Limite prioritaire : réplication biologique indépendante non disponible.','Priority limitation: independent biological replication unavailable.'):state.hypothesis==='cell'?t('Limite prioritaire : interaction non estimée par le contraste additif fourni.','Priority limitation: interaction not estimated by the supplied additive contrast.'):t('Limite prioritaire : qualité analytique non établie par cet extrait.','Priority limitation: analytical quality not established by this extract.')}</p>{/if}
<h4>{t('Exercices de transfert — simulations','Transfer exercises — simulations')}</h4>
    <details class="report-transfer-details"><summary>{t('Revoir les calculs et choix des deux simulations','Review calculations and choices from both simulations')}</summary>
    <p data-testid="airway-transfer-report">{t('Contre-exemple fictif : moyenne +1 dans les deux cas, contrastes d’interaction 0 et −4 ; réplication biologique proposée (16 cultures, 8 paramètres, 8 degrés de liberté résiduels sous les hypothèses du plan).','Fictional counterexample: mean +1 in both cases, interaction contrasts 0 and −4; biological replication proposed (16 cultures, 8 parameters, 8 residual degrees of freedom under the design assumptions).')} {transfer.firstPrediction==='same'&&transfer.firstPlan==='biological'?t('Choix initiaux corrects.','Initial choices correct.'):t('Choix initiaux révisés après calcul.','Initial choices revised after calculation.')}</p>
    
    <p data-testid="airway-function-report">{t('Validation fonctionnelle fictive (X, distinct d’Airway) : effets −40, −10, −38 ; atténuation +30, sauvetage presque complet, réponse résiduelle. Contribution compatible, pas mécanisme exclusif ni preuve clinique.','Fictional functional validation (X, separate from Airway): effects −40, −10, −38; attenuation +30, near-complete rescue, residual response. Compatible contribution, not an exclusive mechanism or clinical evidence.')} {t('Premiers choix : ','First choices: ')}{t(protocolChoices.find(o=>o[0]===functional.firstProtocol)?.[1]??'',protocolChoices.find(o=>o[0]===functional.firstProtocol)?.[2]??'')} · {t(contrastChoices.find(o=>o[0]===functional.firstContrast)?.[1]??'',contrastChoices.find(o=>o[0]===functional.firstContrast)?.[2]??'')} · {t(interpretationChoices.find(o=>o[0]===functional.firstInterpretation)?.[1]??'',interpretationChoices.find(o=>o[0]===functional.firstInterpretation)?.[2]??'')}. {t('Conclusion retenue : contribution conditionnelle.','Final conclusion: conditional contribution.')}</p>
    </details>
    <section class="batch-investigation" data-testid="airway-discordance-transfer">
      <h4>{t('Décision de transfert — scénario fictif','Transfer decision — fictional scenario')}</h4>
      <p>{t('Une mesure protéique indépendante ne confirme pas le signal ARN. Quelle conclusion et quelle vérification privilégier ?','An independent protein assay does not confirm the RNA signal. Which conclusion and check should take priority?')}</p>
      <div class="choices">{#each [['discard','Rejeter le contraste ARN','Discard the RNA contrast'],['causal','Conclure à une absence de fonction','Conclude absence of function'],['check','Vérifier qualité, délai et appariement','Check quality, timing and matching']] as option}<button type="button" aria-pressed={discordanceChoice===option[0]} onclick={()=>chooseDiscordance(option[0])}>{t(option[1],option[2])}</button>{/each}</div>
      {#if discordanceChoice}<p data-testid="airway-discordance-revision">{t('Choix révisé :','Choice revised:')} {discordanceFirst!==discordanceChoice?t('oui','yes'):t('non','no')}</p><p role="status">{discordanceChoice==='check'?t('Justifié : conserver le résultat ARN, vérifier les mesures puis proposer une perturbation ciblée.','Justified: retain the RNA result, check the assays, then propose a targeted perturbation.'):discordanceChoice==='discard'?t('La mesure protéique ne réfute pas directement le contraste ARN : les analytes sont distincts. Révisez votre choix.','The protein assay does not directly refute the RNA contrast: the analytes differ. Revise your choice.'):t('Une discordance ne démontre pas une absence de fonction : délai, régulation et qualité analytique restent à examiner. Révisez votre choix.','Discordance does not establish absence of function: timing, regulation and assay quality remain to be examined. Revise your choice.')}</p>{/if}
    </section>
    {#if discordanceChoice==='check'}
    <p data-testid="airway-report-evidence-boundary">{t('Question de transfert : si une mesure protéique indépendante ne confirme pas le signal ARN, le contraste ARN reste un résultat distinct. Vérifiez la qualité analytique, le délai de mesure et la concordance des cultures avant de tester une perturbation ciblée ; une discordance ne démontre pas à elle seule une absence de fonction.','Transfer question: if an independent protein assay does not confirm the RNA signal, the RNA contrast remains a distinct result. Check assay quality, measurement timing and culture matching before testing a targeted perturbation; discordance alone does not establish absence of function.')}</p>
    {/if}
    <h4>{t('Synthèse personnelle','Your synthesis')}</h4>{#if discordanceChoice!=='check'}<p role="status" data-testid="airway-synthesis-pending">{t('Résolvez d’abord la discordance fictive pour formuler votre synthèse.','Resolve the fictional discordance before drafting your synthesis.')}</p>{:else}<label>{t('Votre interprétation : que soutiennent les résultats, quelles limites persistent et quelle expérience proposer ?','Your interpretation: what do the results support, what limitations remain, and what experiment would you propose?')}<textarea rows="5" maxlength="4000" value={state.conclusion} oninput={e=>state={...state,conclusion:e.currentTarget.value}}></textarea></label>
    <details><summary>{t('Comparer avec les éléments de référence','Compare with reference interpretation')}</summary>
    {#if !state.conclusion.trim()}<p>{t('Rédigez d’abord votre interprétation ; la correction n’est pas une note.','Draft your interpretation first; the reference is not a grade.')}</p>{:else}<p>{t('Ce contraste soutient une augmentation de l’expression de CRISPLD2 sous dexaméthasone dans ces lignées. Il ne démontre ni mécanisme causal individuel, ni efficacité clinique, ni validation externe.','This contrast supports increased CRISPLD2 expression under dexamethasone in these lines. It establishes neither an individual causal mechanism, clinical effectiveness nor external validation.')}</p><p>{t('Pour distinguer une modulation transcriptionnelle d’un mécanisme fonctionnel, une mesure de protéine et une perturbation ciblée seraient des expériences complémentaires à discuter ; elles ne sont pas présentes dans ce dossier.','To distinguish transcriptional modulation from a functional mechanism, protein measurement and a targeted perturbation are possible follow-up experiments to discuss; neither is present in this case.')}</p>
    <h5>{t('Auto-évaluation : quatre critères','Self-assessment: four criteria')}</h5>
    <ul data-testid="airway-report-rubric">
      <li>{t('Observation : ai-je cité le contraste apparié, le log2FC et le q, sans confondre comptages bruts et effet estimé ?','Observation: did I cite the paired contrast, log2FC and q without confusing raw counts with the fitted effect?')}</li>
      <li>{t('Interprétation : ai-je limité ma conclusion aux lignées étudiées, sans extrapoler à un bénéfice clinique ?','Interpretation: did I restrict my conclusion to the studied cell lines, without extrapolating to clinical benefit?')}</li>
      <li>{t('Incertitude : ai-je distingué les quatre unités biologiques des huit mesures et reconnu les limites analytiques ou de généralisation ?','Uncertainty: did I distinguish four biological units from eight assays and acknowledge analytical or generalizability limits?')}</li>
      <li>{t('Validation : ai-je proposé une expérience adaptée à mon hypothèse, en précisant qu’elle n’a pas été réalisée ?','Validation: did I propose an experiment suited to my hypothesis and state that it has not been performed?')}</li>
    </ul>
    <p>{t('Si un critère manque, révisez votre texte. Plusieurs conclusions argumentées sont possibles ; cette grille ne constitue pas une note automatique.','If a criterion is missing, revise your text. Several reasoned conclusions are possible; this rubric is not an automated grade.')}</p>{/if}</details>
    {/if}
    </section>
  {/if}
  <nav class="actions" aria-label={t('Progression du cas','Case progress')}><button data-testid="airway-back" onclick={back} disabled={state.step<=(review?3:0)}>{t('Précédent','Back')}</button><button data-testid="airway-next" onclick={next} disabled={!allowed}>{t('Continuer','Continue')}</button><button data-testid="airway-reset" onclick={reset}>{t('Recommencer','Restart')}</button></nav>
</section>
<style>
.case{border:1px solid var(--border-strong);padding:clamp(.8rem,3vw,2rem);border-radius:8px;display:grid;gap:1rem;min-width:0;max-width:980px;background:var(--bg-secondary)}.eyebrow{font-size:.75rem;letter-spacing:.06em;color:var(--text-secondary)}.map{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:.5rem}.map li{padding:.75rem;border:1px solid var(--border-strong);border-radius:5px}.map li span{font-weight:bold}.current{border:2px solid var(--accent-pk)!important}.done{background:var(--bg-tertiary)}.actions,.choices{display:flex;flex-wrap:wrap;gap:.6rem}button{font:inherit;padding:.65rem 1rem;min-height:44px;background:var(--bg-primary);color:var(--text-primary);border:1px solid var(--border-strong);border-radius:5px;cursor:pointer}button:disabled{opacity:.55;cursor:not-allowed}button[aria-pressed=true]{border:2px solid var(--accent-pk)}button:focus-visible,a:focus-visible{outline:2px solid var(--accent-pk);outline-offset:3px}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th,td{padding:.5rem;text-align:left;border-bottom:1px solid var(--border-strong);overflow-wrap:anywhere}.table-wrap{overflow:auto;max-width:100%}.bad{outline:1px dashed currentColor}textarea,select{font:inherit;background:var(--bg-primary);color:var(--text-primary);border:1px solid var(--border-strong);max-width:100%;padding:.5rem}textarea{display:block;width:100%;box-sizing:border-box}summary{cursor:pointer;padding:.6rem 0}.pair-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:.6rem}.pair-row,.register,.batch-investigation{padding:.75rem;border:1px solid var(--border-strong);border-radius:6px;min-width:0}.pair-row h4{margin:0 0 .4rem}.pair-values{display:grid;gap:.45rem}.pair-values label{display:grid;gap:.25rem}.pair-values select{min-height:44px;width:100%}.ratio{display:grid;gap:.25rem;margin-top:.6rem;font-variant-numeric:tabular-nums}.ratio-track{height:.55rem;border-radius:4px;background:var(--bg-tertiary);overflow:hidden}.ratio-track span{height:100%;display:block;background:var(--accent-pk)}.batch-investigation{display:grid;gap:.6rem}.report{border-left:4px solid var(--accent-pk);padding:1rem;background:var(--bg-primary)}

/* Scoped to this Game: override editorial spacing without altering the shared shell,
   tools, lessons, or the reusable chart outside the Airway case. */
.case{gap:.65rem;line-height:1.55;padding:clamp(.65rem,2vw,1.35rem)}
.case :global(p),.case :global(h2),.case :global(h3),.case :global(h4),.case :global(figure),.case :global(ul){margin-block:0}
.case :global(p){line-height:1.55}
.case-header{display:grid;gap:.45rem}
.case-header h2{font-size:clamp(1.25rem,3vw,1.7rem);line-height:1.2}
.sources{font-size:.875rem}
.sources summary{padding:.2rem 0}
.progress{display:grid;gap:.3rem}
.progress-label{font-size:.8rem;color:var(--text-secondary)}
.map{margin:0;grid-template-columns:repeat(6,minmax(0,1fr));gap:.3rem}
.map li{padding:.4rem;line-height:1.25;display:flex;align-items:flex-start;gap:.3rem;min-width:0;font-size:.8rem}
.map li span.stage-label{font-weight:normal}
.map li.current{background:var(--bg-primary)}
.case[data-testid] h3[data-testid]{scroll-margin-top:85px;line-height:1.25;font-size:1.2rem}
.case h3[data-testid]:focus-visible{outline:2px solid var(--accent-pk);outline-offset:3px}
.brief{color:var(--text-secondary);font-size:.9rem}
.result-line{padding:.65rem;border-left:3px solid var(--accent-pk);background:var(--bg-primary);font-variant-numeric:tabular-nums}
.pair-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:.45rem}
.pair-row,.register,.batch-investigation,.report{padding:.6rem;min-width:0}
.pair-values{gap:.25rem}
.pair-values select{font-size:.95rem;padding:.3rem}
.ratio{margin-top:.35rem}
.register ul{padding-left:1.3rem}
.report{display:grid;gap:.65rem}
.report label{display:grid;gap:.4rem}
.report h4{margin-top:.5rem;border-bottom:1px solid var(--border-strong);padding-bottom:.25rem}
.report-number{white-space:nowrap;font-variant-numeric:tabular-nums}
.case :global(.volcano){margin:0;padding:.6rem;gap:.5rem}
.case :global(.batch-lab){padding:.6rem;gap:.5rem}
.actions{gap:.4rem}
@media(max-width:600px){
 .map li{justify-content:center;align-items:center;font-size:.85rem;padding:.35rem}
 .stage-label{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
 .pair-grid{grid-template-columns:minmax(0,1fr)}
 .pair-values{grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);align-items:end}
 .pair-values span{font-size:.9rem}
 .pair-values label{font-size:.85rem}
 .case-header h2{font-size:1.3rem}
 .case :global(svg text){font-size:12px}
 .case button{padding:.5rem .65rem}
 .choices{display:grid;grid-template-columns:minmax(0,1fr)}
 .choices button{width:100%;min-width:0;white-space:normal;overflow-wrap:anywhere;text-align:left}
 .choices button[aria-pressed=true]{background:var(--bg-tertiary);font-weight:600}
 /* Preserve readable whole labels in the two five-/three-column teaching tables at 320px. */
 [data-testid="airway-interaction-transfer"] th,[data-testid="airway-interaction-transfer"] td,[data-testid="airway-functional-transfer"] th,[data-testid="airway-functional-transfer"] td{padding:.35rem .25rem;overflow-wrap:normal;word-break:normal}
 [data-testid="airway-interaction-transfer"] thead th,[data-testid="airway-functional-transfer"] thead th{font-size:.875rem;white-space:nowrap}
}
.marker-compare{display:grid;gap:.4rem;padding:.65rem;border:1px solid var(--border-strong);border-radius:.4rem;min-width:0}.marker-row{display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap;font-size:.9rem}.marker-track{height:.8rem;border:1px solid currentColor;border-radius:.2rem;overflow:hidden}.marker-track span{height:100%;display:block;background:currentColor}.marker-track:nth-of-type(4) span{opacity:.55}
</style>