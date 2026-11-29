<script>
  import {onMount} from 'svelte';
  import {language} from '#lib/stores/language.js';
  import data from '#lib/multiomics/public-game-evidence/measurements.json';
  import volcano from '#lib/multiomics/public-game-evidence/airway-volcano.json';
  import AirwayVolcano from '#lib/components/AirwayVolcano.svelte';
  import {defaults,restore,canAdvance,advance,summarize} from '#lib/multiomics/airway-case.js';
  export let review=false;
  $: t=$language==='en'?(/** @type {string} */ fr,/** @type {string} */ en)=>en:(/** @type {string} */ fr,/** @type {string} */ en)=>fr;
  let state=defaults(review), ready=false, q=1,effect=0;
  const stages=[['Question et plan','Question and design'],['Contrôle des métadonnées','Metadata audit'],['Choix du modèle','Model choice'],['Analyse et résultats','Analysis and results'],['Sensibilité et limites','Sensitivity and limitations'],['Rapport scientifique','Scientific report']];
  const pairs=data.airwayPairs;
  $: fmt=new Intl.NumberFormat($language==='en'?'en':'fr',{maximumFractionDigits:3});
  $: summary=summarize(volcano,q,effect);
  $: allowed=canAdvance(state);
  onMount(()=>{
    try{state=restore(JSON.parse(localStorage.getItem('mo-airway-case-v1-'+(review?'review':'full'))||'null'),review);}catch{state=defaults(review);}
    q=state.q;effect=state.effect;ready=true;
  });
  $: if(ready)persist(state,q,effect,review);
  /** @param {ReturnType<typeof defaults>} s @param {number} qi @param {number} ei @param {boolean} mode */
  function persist(s,qi,ei,mode){try{localStorage.setItem('mo-airway-case-v1-'+(mode?'review':'full'),JSON.stringify({...s,q:qi,effect:ei}));}catch{/* optional local progress */}}
  function next(){state=advance({...state,q,effect});}
  function back(){state={...state,step:Math.max(review?3:0,state.step-1)};}
  function reset(){state=defaults(review);q=state.q;effect=state.effect;}
</script>
<section class="case" data-testid="airway-case">
  <header><p class="eyebrow">AIRWAY · GSE52778 · {t('CAS PUBLIÉ ADAPTÉ','ADAPTED PUBLISHED CASE')}</p>
    <h2>{review?t('Interpréter un résultat RNA-seq','Interpret an RNA-seq result'):t('Dexaméthasone : du plan au rapport','Dexamethasone: from study design to report')}</h2>
    <p>{t('Mission : établir ce que les données permettent de conclure sur la réponse transcriptionnelle à la dexaméthasone.','Mission: establish what the data support about transcriptional response to dexamethasone.')}</p>
    <p><a href="https://doi.org/10.1371/journal.pone.0099625">Himes et al., 2014</a> · <a href="https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE52778">GSE52778</a> · <a href="https://bioconductor.org/packages/airway">airway</a></p>
  </header>
  <ol class="map" aria-label={t('Étapes','Stages')}>{#each stages as stage,i}{#if !review||i>=3}<li class:current={state.step===i} class:done={state.step>i} aria-current={state.step===i?'step':undefined}><span>{i+1}</span> {t(stage[0],stage[1])}</li>{/if}{/each}</ol>
  <h3 data-testid="airway-stage">{t(stages[state.step][0],stages[state.step][1])}</h3>
  {#if state.step===0}
    <p>{t('Quatre lignées humaines de muscle lisse bronchique sont mesurées sans traitement et après dexaméthasone (1 µM, 18 h). Le sous-ensemble Airway contient huit échantillons, quatre unités biologiques. Le contraste vise le traitement à l’intérieur des lignées.','Four human airway smooth muscle cell lines are measured untreated and after dexamethasone (1 µM, 18 h). The Airway subset contains eight assays, four biological units. The contrast targets the treatment within cell lines.')}</p>
    <p>{t('Vous vérifierez les identifiants, choisirez le modèle et rédigerez un rapport à partir d’un rejeu DESeq2 qualifié. Ce n’est pas une reproduction exacte de toute la chaîne de Himes et al.','You will verify identifiers, choose the model and write a report using a qualified DESeq2 replay. This is not an exact reproduction of the complete Himes et al. pipeline.')}</p>
  {:else if state.step===1}
    <p>{t('Deux identifiants de traitement ont été volontairement permutés dans une fiche fictive. Les comptages réels CRISPLD2 restent inchangés. Réparez la correspondance avant de poursuivre.','Two treatment identifiers were deliberately swapped in a fictional sample sheet. Real CRISPLD2 counts are unchanged. Repair the mapping before proceeding.')}</p>
    <div class="table-wrap" tabindex="0" role="region" aria-label={t('Fiche d’échantillons','Sample sheet')}><table><thead><tr><th>{t('Lignée contrôle','Control line')}</th><th>{t('Comptage brut','Raw count')}</th><th>{t('Identifiant traité','Treated identifier')}</th><th>{t('Comptage brut','Raw count')}</th></tr></thead><tbody>{#each pairs as row,i}<tr class:bad={!state.aligned&&i<2}><th scope="row">{row[0]}</th><td>{row[1]}</td><td>{state.aligned||i>=2?row[0]:pairs[1-i][0]}{!state.aligned&&i<2?' !':''}</td><td>{row[2]}</td></tr>{/each}</tbody></table></div>
    <button data-testid="airway-repair" onclick={()=>state={...state,aligned:!state.aligned}}>{state.aligned?t('Simuler de nouveau la permutation','Simulate the swap again'):t('Rétablir les identifiants de référence','Restore reference identifiers')}</button>
    <p role="status">{state.aligned?t('4/4 paires concordantes. Contrôle validé.','4/4 pairs match. Identifier audit passed.'):t('2/4 paires concordantes. Le contraste apparié est bloqué.','2/4 pairs match. Paired contrast is blocked.')}</p>
    <p>{t('Ce contrôle ne remplace pas le QC des séquences, des tailles de bibliothèque, des échantillons atypiques et de la normalisation. La matrice complète n’est pas disponible dans cet atelier.','This check does not replace read QC, library size, outlier and normalization checks. The full matrix is not available in this workshop.')}</p>
  {:else if state.step===2}
    <p>{t('Sélectionnez le modèle compatible avec les quatre paires.','Select the model compatible with the four pairs.')}</p>
    <div class="choices"><button data-testid="airway-unpaired" aria-pressed={state.method==='unpaired'} onclick={()=>state={...state,method:'unpaired'}}>~ dex</button><button data-testid="airway-paired" aria-pressed={state.method==='paired'} onclick={()=>state={...state,method:'paired'}}>~ cell + dex</button></div>
    {#if state.method}<p role="status">{state.method==='paired'?t('Le modèle bloque la lignée, ajuste les différences inter-lignées et estime le contraste de traitement (notation du rejeu : ~ subject_id + condition). Le rejeu de référence est disponible.','The model blocks on cell line, adjusts between-line differences and estimates the treatment contrast (replay notation: ~ subject_id + condition). The reference replay is available.'):t('Ce modèle ignore le bloc biologique. Aucun résultat de ce modèle n’est disponible dans le rejeu : ne pas réutiliser les estimations appariées.','This model ignores biological blocking. No result from this model is available in the replay: do not reuse the paired estimates.')}</p>{/if}
    <p>{t('DESeq2 utilise un modèle binomial négatif et estime notamment des facteurs de taille et des dispersions. Le navigateur n’ajuste pas ce modèle.','DESeq2 uses a negative-binomial model and estimates size factors and dispersions, among other quantities. The browser does not fit this model.')}</p>
  {:else if state.step===3}
    {#if review}<p>{t('Rapport à relire : les quatre paires ont été vérifiées et le modèle ~ cell + dex a été ajusté dans le rejeu natif.','Report to review: the four pairs have been verified and ~ cell + dex was fitted in the native replay.')}</p>{/if}
    <p>{t('Choisissez votre seuil de multiplicité et votre seuil de priorisation d’amplitude. Ils seront repris dans votre rapport.','Choose your multiplicity threshold and effect-size prioritization threshold. Both will be carried into your report.')}</p>
    <AirwayVolcano bind:qIndex={q} bind:effectIndex={effect}/>
  {:else if state.step===4}
    <p>{t('Évaluez la sensibilité à q en conservant votre filtre d’amplitude. Les trois résultats proviennent du même contraste gelé ; aucune réestimation.','Evaluate sensitivity to q while retaining your effect-size filter. All three results come from the same frozen contrast; no refitting.')}</p>
    <p>|log2FC| ≥ {fmt.format(summary.effect)}</p>
    <table><thead><tr><th>q BH</th><th>{t('Gènes retenus','Genes retained')}</th></tr></thead><tbody>{#each summary.sensitivity as row}<tr class:current={row.threshold===summary.q}><td>{fmt.format(row.threshold)}</td><td>{fmt.format(row.count)}</td></tr>{/each}</tbody></table>
    <p>{t('Le nombre de gènes varie avec la règle de sélection, pas avec les effets estimés. La FDR ne fournit pas un nombre certain de faux positifs. Le filtre d’amplitude n’est pas un test de seuil d’effet.','Gene counts vary with the selection rule, not the fitted effects. FDR does not give a known number of false positives. The effect filter is not an effect-threshold test.')}</p>
    <p>{t('La validation externe et l’incertitude du log2FC ne sont pas fournies dans cet extrait. Un contrôle de robustesse par réajustement demanderait la matrice et les diagnostics complets.','External validation and log2FC uncertainty are not supplied in this extract. A robustness check by refitting would require the full matrix and diagnostics.')}</p>
  {:else}
    <section class="report" data-testid="airway-report"><h4>{t('Votre conclusion','Your conclusion')}</h4>
    <p>{t('Contraste apparié ~ cell + dex, quatre unités biologiques, huit mesures.','Paired contrast ~ cell + dex, four biological units, eight assays.')}</p>
    <p>q BH ≤ {fmt.format(summary.q)} · |log2FC| ≥ {fmt.format(summary.effect)} · <strong data-testid="airway-report-count">{fmt.format(summary.count)}</strong> / 17 199 {t('gènes retenus','genes retained')}.</p>
    <p>CRISPLD2 : log2FC = {fmt.format(volcano.marker.log2FC)} · q = 2.05 × 10⁻⁴⁵ · {t('rapport estimé','fitted ratio')} ≈ {fmt.format(summary.fold)}.</p>
    <p>{t('Ce contraste soutient une augmentation de l’expression de CRISPLD2 sous dexaméthasone dans ces lignées. Il ne démontre ni mécanisme causal individuel, ni efficacité clinique, ni validation externe.','This contrast supports increased CRISPLD2 expression under dexamethasone in these lines. It establishes neither an individual causal mechanism, clinical effectiveness nor external validation.')}</p>
    </section>
  {/if}
  <nav class="actions" aria-label={t('Progression du cas','Case progress')}><button onclick={back} disabled={state.step<=(review?3:0)}>{t('Précédent','Back')}</button><button data-testid="airway-next" onclick={next} disabled={!allowed}>{t('Continuer','Continue')}</button><button onclick={reset}>{t('Recommencer','Restart')}</button></nav>
</section>
<style>
.case{border:1px solid var(--border-strong);padding:clamp(.8rem,3vw,2rem);border-radius:8px;display:grid;gap:1rem;min-width:0;max-width:980px;background:var(--bg-secondary)}.eyebrow{font-size:.75rem;letter-spacing:.06em;color:var(--text-secondary)}.map{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:.5rem}.map li{padding:.75rem;border:1px solid var(--border-strong);border-radius:5px}.map li span{font-weight:bold}.current{border:2px solid var(--accent-pk)!important}.done{background:var(--bg-tertiary)}.actions,.choices{display:flex;flex-wrap:wrap;gap:.6rem}button{font:inherit;padding:.65rem 1rem;min-height:44px;background:var(--bg-primary);color:var(--text-primary);border:1px solid var(--border-strong);border-radius:5px;cursor:pointer}button:disabled{opacity:.55;cursor:not-allowed}button[aria-pressed=true]{border:2px solid var(--accent-pk)}button:focus-visible,a:focus-visible{outline:2px solid var(--accent-pk);outline-offset:3px}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th,td{padding:.5rem;text-align:left;border-bottom:1px solid var(--border-strong);overflow-wrap:anywhere}.table-wrap{overflow:auto;max-width:100%}.bad{outline:1px dashed currentColor}.report{border-left:4px solid var(--accent-pk);padding:1rem;background:var(--bg-primary)}
</style>