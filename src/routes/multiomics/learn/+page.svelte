<script>
  import { resolve } from '$app/paths';
  import { onMount, tick } from 'svelte';
  import { afterNavigate, pushState } from '$app/navigation';
  import { language } from '#lib/stores/language.js';
  import PcaTeaching from '#lib/components/PcaTeaching.svelte';
  import PlsTeaching from '#lib/components/PlsTeaching.svelte';
  import SparsePlsTeaching from '#lib/components/SparsePlsTeaching.svelte';
  import DiabloTeaching from '#lib/components/DiabloTeaching.svelte';
  import MofaTeaching from '#lib/components/MofaTeaching.svelte';
  import NutrimouseNativeEvidence from '#lib/components/NutrimouseNativeEvidence.svelte';
  /** @param {string} fr @param {string} en */
  const t = (fr,en) => $language === 'en' ? en : fr;
  const steps=[
    {id:'pca-mechanism',fr:'ACP',en:'PCA',goalFr:'Variance et projection',goalEn:'Variance and projection',taskFr:'Comparez le changement d’unité avec et sans réduction, puis trouvez PC1.',taskEn:'Compare a change of units with and without scaling, then find PC1.'},
    {id:'pls-mechanism',fr:'PLS',en:'PLS',goalFr:'Covariance avec Y',goalEn:'Covariance with Y',taskFr:'Identifiez un axe de forte variance qui ne prédit pas Y.',taskEn:'Identify a high-variance direction unrelated to Y.'},
    {id:'sparse-pls-mechanism',fr:'sPLS',en:'sPLS',goalFr:'Sélection parcimonieuse',goalEn:'Sparse selection',taskFr:'Retenez deux variables sans confondre sélection et validation.',taskEn:'Retain two variables without confusing selection with validation.'},
    {id:'diablo-mechanism',fr:'DIABLO',en:'DIABLO',goalFr:'Intégration supervisée',goalEn:'Supervised integration',taskFr:'Comparez la priorité à la classe et celle à l’accord entre blocs.',taskEn:'Compare prioritizing the class versus agreement across blocks.'},
    {id:'mofa-mechanism',fr:'MOFA',en:'MOFA',goalFr:'Facteurs latents',goalEn:'Latent factors',taskFr:'Retirez le facteur spécifique et comparez la reconstruction des deux blocs.',taskEn:'Remove the block-specific factor and compare both reconstructions.'},
    {id:'nutrimouse-native-evidence',fr:'Nutrimouse',en:'Nutrimouse',goalFr:'Résultats natifs',goalEn:'Native results',taskFr:'Confrontez les conclusions aux comparateurs mono-omiques et aux contrôles négatifs.',taskEn:'Challenge conclusions using single-omic comparators and negative controls.'}
  ];
  let active=0;
  /** @type {number[]} */
  let visited=[];
  /** @param {number} index */
  function selectStep(index){
    active=index;
    if(!visited.includes(index))visited=[...visited,index];
  }
  async function syncHash(){
    const index=steps.findIndex(s=>'#'+s.id===window.location.hash);
    if(!window.location.hash){selectStep(0);return;}
    if(index>=0){
      selectStep(index);
      await tick();
      document.getElementById(steps[index].id)?.scrollIntoView({block:'start'});
    }
  }
  /** @param {MouseEvent} event @param {number} index */
  async function navigateStep(event,index){
    // Retain ordinary anchor behavior for opening a new tab or copying a link.
    if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    selectStep(index);
    await tick();
    const id=steps[index].id;
    if(location.hash!=='#'+id)pushState('#'+id,{});
    const target=document.getElementById(id);
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:'start'});
  }
  onMount(()=>{
    syncHash();
    window.addEventListener('hashchange',syncHash);
    window.addEventListener('popstate',syncHash);
    return ()=>{window.removeEventListener('hashchange',syncHash);window.removeEventListener('popstate',syncHash)};
  });
  afterNavigate(()=>{if(typeof window!=='undefined')syncHash()});
  const lessons = [
    {
      title:'PCA / ACP',
      fr:'Explore les différences entre profils. Ne teste pas des effets différentiels et ne prouve pas une séparation biologique.',
      en:'Explores profile structure. Does not test differential effects or prove a biological separation.'
    },
    {
      title:'DESeq2 / edgeR-QL',
      fr:'Pour des comptages RNA-seq bruts entiers : modèles adaptés aux comptes et à la dispersion, avec contrastes, lots et bloc sujet si apparié.',
      en:'For integer raw RNA-seq counts: count-appropriate models and dispersion, with declared contrasts, batches and subject blocking if paired.'
    },
    {
      title:'limma / voom',
      fr:'Pour des données continues correctement transformées, ou RNA-seq avec voom. Ne pas appliquer directement limma à des comptages bruts.',
      en:'For appropriately transformed continuous data, or RNA-seq with voom. Do not use ordinary limma directly on raw counts.'
    },
    {
      title:'fgsea',
      fr:'Recherche des enrichissements de voies biologiques sur un classement de toutes les variables éligibles, en figeant voies et identifiants.',
      en:'Tests pathway enrichment on a signed ranking of all eligible features, with frozen pathways and identifier mappings.'
    },
    {
      title:'MOFA2',
      fr:'Modélisation latente non supervisée de plusieurs omiques ; vérifier appariement des sujets, normalisation et contribution de chaque omique.',
      en:'Unsupervised multi-omic latent modeling; verify subject matching, normalization and contribution of each omics block.'
    },
    {
      title:'DIABLO',
      fr:'Classification supervisée multi-omique avec évaluation interne sur sujets distincts. Le prétraitement et la sélection gérés par le modèle sont ajustés dans les données d’entraînement ; les étapes réalisées avant import doivent être auditées séparément et une validation externe reste nécessaire.',
      en:'Supervised multi-omic classification with internal independent-subject testing. Model-managed preprocessing and feature selection are fitted within training data; preprocessing performed before import requires separate audit and external validation remains necessary.'
    }
  ];
</script>

<svelte:head>
  <title>{t('Cours : méthodes et résultats omiques','Omics lessons: methods and interpretation')}</title>
  <meta name="description" content={t('Cours débutant sur les statistiques, les méthodes et l’export R Markdown de MultiOmics.','Beginner guide to omics statistics, methods and reproducible R Markdown.')} />
</svelte:head>

<div class="learn">
  <header class="intro">
    <p class="eyebrow">MultiOmics · {t('Apprendre','Learn')}</p>
    <h1>{t('Choisir une méthode et comprendre ses résultats','Choose a method and interpret its results')}</h1>
    <p>{t('Des méthodes expliquées, des ateliers interactifs et des résultats scientifiques à interpréter.', 'Methods explained, interactive labs and scientific results to interpret.')}</p>
    <a class="primary" href={resolve('multiomics/tool/')}>{t('Ouvrir MultiOmics', 'Open MultiOmics')}</a>
  </header>

  <section>
    <h2>{t('1. Choisir selon sa question','1. Choose based on your question')}</h2>
    <div class="grid">
      <article><h3>{t('Explorer','Explore')}</h3><p>{t('ACP mono-omique ou exploration multi-omique, puis MOFA2 si les sujets sont réellement appariés.', 'Single-omic PCA or multi-omic exploration, then MOFA2 when subjects truly match.')}</p></article>
      <article><h3>{t('Comparer','Compare')}</h3><p>{t('Comptages RNA-seq : DESeq2/edgeR. Valeurs continues : limma selon les prétraitements.', 'RNA-seq counts: DESeq2/edgeR. Continuous values: limma with suitable preprocessing.')}</p></article>
      <article><h3>{t('Interpréter','Interpret')}</h3><p>{t('fgsea pour les voies, avec un classement signé complet et une base de voies versionnée.', 'fgsea for pathways, with a complete signed ranking and versioned pathway definitions.')}</p></article>
      <article><h3>{t('Prédire','Predict')}</h3><p>{t('DIABLO avec séparation des sujets et prétraitements internes ajustés dans l’entraînement ; vérifier les étapes faites avant import et valider ensuite sur une cohorte externe.', 'DIABLO with subject-separated internal evaluation and training-fold preprocessing; audit pre-import steps and then validate on an external cohort.')}</p></article>
    </div>
  </section>

  <section>
    <h2>{t('2. Les méthodes expliquées','2. Methods explained')}</h2>
    <p>{t('Cliquez sur une méthode pour lire sa condition d’utilisation.', 'Expand a method for its main usage conditions.')}</p>
    {#each lessons as lesson (lesson.title)}
      <details class="lesson">
        <summary>{lesson.title}</summary>
        <p>{$language === 'en' ? lesson.en : lesson.fr}</p>
        {#if lesson.title === 'DESeq2 / edgeR-QL'}
          <p>{t('Deux fois plus de lectures brutes ne signifie pas nécessairement deux fois plus d’expression. Comparez les comptages divisés par les facteurs de taille avant de choisir une interprétation. L’exercice utilise des comptages fictifs et des facteurs fournis, sans ajustement DESeq2.','Twice as many raw reads does not necessarily mean twice the expression. Compare counts divided by size factors before choosing an interpretation. The exercise uses fictional counts and supplied factors, without fitting DESeq2.')}</p>
          <a href={resolve('multiomics/practice/')+'?lang='+$language+'#airway-normalization'}>{t('Prédire et vérifier les comptages ajustés','Predict and check adjusted counts')}</a>
        {/if}
      </details>
    {/each}
  </section>

  <section class="workspace" data-testid="multivariate-workspace" aria-labelledby="workspace-title">
    <header class="workspace-intro"><p class="eyebrow">{t('Parcours multivarié','Multivariate pathway')}</p>
      <h2 id="workspace-title">{t('De la matrice à la preuve','From matrix to evidence')}</h2>
      <p>{t('Cinq mécanismes simulés, puis un dossier sur des résultats mesurés. Un atelier à la fois ; vos réglages sont conservés pendant la visite.','Five simulated mechanisms, then a case using measured results. One lab at a time; your settings are retained during this visit.')}</p>
    </header>
    <nav aria-label={t('Étapes du parcours multivarié','Multivariate pathway stages')} class="mechanism-map">
      <ol>{#each steps as item,i}<li><a href={'#'+item.id} aria-current={active===i?'step':undefined} onclick={e=>navigateStep(e,i)} data-testid={'mechanism-step-'+i}><span class="step-index">{i+1}</span><span><strong>{t(item.fr,item.en)}</strong><small>{t(item.goalFr,item.goalEn)}</small></span></a></li>{/each}</ol>
    </nav>
    <div class="workspace-progress"><span data-testid="mechanism-progress">{t('Étape','Step')} {active+1} / {steps.length}</span><span>{visited.length} / {steps.length} {t('étapes visitées','stages visited')}</span></div>
    {#each steps as item,i}
      <section id={item.id} class="mechanism-panel" hidden={active!==i} tabindex="-1" aria-labelledby={'mechanism-heading-'+i} data-testid={'mechanism-panel-'+i}>
        <header class="panel-intro"><p class="eyebrow">{i===5?t('Données mesurées · rejeu natif','Measured data · native replay'):t('Simulation pédagogique','Teaching simulation')}</p><h3 id={'mechanism-heading-'+i}>{t(item.fr,item.en)} — {t(item.goalFr,item.goalEn)}</h3><p><strong>{t('À expérimenter :','Try this:')}</strong> {t(item.taskFr,item.taskEn)}</p></header>
        {#if i===0}<PcaTeaching/>{:else if i===1}<PlsTeaching/>{:else if i===2}<SparsePlsTeaching/>{:else if i===3}<DiabloTeaching/>{:else if i===4}<MofaTeaching/>{:else}<NutrimouseNativeEvidence/>{/if}
        <nav class="step-actions" aria-label={t('Navigation entre ateliers','Lab navigation')}>
          {#if i>0}<a href={'#'+steps[i-1].id} onclick={e=>navigateStep(e,i-1)} data-testid="mechanism-back">← {t('Précédent','Previous')} : {t(steps[i-1].fr,steps[i-1].en)}</a>{/if}
          {#if i<steps.length-1}<a class="primary" href={'#'+steps[i+1].id} onclick={e=>navigateStep(e,i+1)} data-testid="mechanism-next">{t('Suivant','Next')} : {t(steps[i+1].fr,steps[i+1].en)} →</a>{:else}<a class="primary" href={resolve('multiomics/practice/')+'?lang='+$language+'#native-interpretation'}>{t('Interpréter les résultats','Interpret the results')} →</a>{/if}
        </nav>
      </section>
    {/each}
  </section>

  <section>
    <h2>{t('3. Comment lire les figures et statistiques','3. How to interpret figures and statistics')}</h2>
    <div class="grid">
      <article><h3>log2FC</h3><p>{t('Un effet +1 signifie un rapport 2 ; −1 signifie 0,5, si la mesure est bien une différence log2. Vérifier le sens du contraste.', 'A log2 effect +1 means a ratio of 2; −1 means 0.5 when the reported statistic is a log2 difference. Check contrast direction.')}</p></article>
      <article><h3>p-value / q-value</h3><p>{t('Une p-value ne donne pas la probabilité que l’hypothèse soit vraie. La q-value correspond à une correction multiple ; aucune ne prouve la causalité.', 'A p-value is not the probability the hypothesis is true. A q-value incorporates multiple-testing adjustment; neither proves causality.')}</p></article>
      <article><h3>Heatmap</h3><p>{t('Un z-score par variable montre sa variation relative. Une couleur forte ne représente pas nécessairement une quantité absolue élevée.', 'Per-feature z-scores describe relative variation. A strong color does not necessarily mean a high absolute abundance.')}</p></article>
      <article><h3>{t('Manquants et zéros','Missing values and zero')}</h3><p>{t('Un zéro mesuré diffère d’une valeur manquante. En MS, la non-détection et le signal sous la limite de quantification demandent des vérifications.', 'A measured zero differs from a missing value. In MS, non-detection and below-quantification signals require explicit handling.')}</p></article>
    </div>
    <p class="caution">{t('Les calculs exploratoires JavaScript peuvent utiliser des modèles simplifiés et ne sont pas toujours égaux aux résultats R. Pour une inférence statistique, préférer les méthodes natives R adaptées au plan et au type de données. Les résultats restent soumis aux hypothèses et au contrôle qualité.', 'Exploratory JavaScript calculations can use simplified models and need not equal native R results. For formal inference, use a design-appropriate native R method and evaluate assumptions and QC.')}</p>
  </section>

  <section>
    <h2>{t('4. Le code R commenté et reproductible','4. Annotated reproducible R code')}</h2>
    <p>{t('Après l’analyse, téléchargez le ZIP. Il comprend ANALYSE_REPRODUCTIBLE.Rmd, avec explications du code, des méthodes, des tableaux et des figures, ainsi que le code R d’origine.', 'Download the research ZIP after analysis. It includes ANALYSE_REPRODUCTIBLE.Rmd with explanations of methods, source code, tables and figures, plus the original R implementation.')}</p>
    <pre><code>Rscript render_notebook.R</code></pre>
    <p>{t('Les dépendances de rapport manquantes peuvent être installées automatiquement. En revanche, les versions des packages scientifiques ne sont jamais changées silencieusement : cela empêcherait de garantir les mêmes résultats.', 'Missing report packages can be installed automatically. Scientific package versions are never silently changed, since that would compromise numerical reproducibility.')}</p>
    <p>{t('Le rapport HTML est généré sur votre ordinateur. Attention : les fichiers peuvent contenir des données confidentielles.', 'The HTML report is generated locally. Files may contain confidential information.')}</p>
  </section>

  <section id="transversal"><h2>{t('Exercice transversal','Cross-disciplinary exercise')}</h2><p>{t('Appliquez ces principes à trois décisions indépendantes dans les Exercices.','Apply these principles to three independent decisions in Practice.')}</p><a class="primary" href={resolve('multiomics/practice/')+'?lang='+$language+'#transversal'}>{t('Ouvrir l’exercice transversal','Open the cross-disciplinary exercise')}</a></section>

  <section>
    <h2>{t('5. Et vers la PK/PD ?','5. Linking omics to PK/PD')}</h2>
    <p>{t('Le premier travail consiste à associer avec certitude les sujets, prélèvements, tissus et temps aux données d’exposition, puis à tester sans fuite de données les nouvelles covariables PK/PD. Cette extension n’est pas encore validée.', 'First reliably join patients, specimens, tissues and collection times to drug exposure data, then evaluate new PK/PD covariates without data leakage. That integration is not yet validated.')}</p>
  </section>
</div>

<style>
  .workspace{border-top:1px solid var(--hairline);padding-top:2rem}
  .workspace-intro{max-width:var(--measure)}
  .mechanism-map ol{list-style:none;padding:0;margin:1.2rem 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:.5rem}
  .mechanism-map a{display:flex;align-items:center;min-width:0;overflow-wrap:anywhere;gap:.65rem;min-height:56px;padding:.65rem;border:1px solid var(--border-subtle);border-radius:var(--radius);background:var(--bg-tertiary);color:var(--text-primary);text-decoration:none}
  .mechanism-map a[aria-current=step]{border-color:var(--accent-pk);box-shadow:inset 3px 0 var(--accent-pk)}
  .mechanism-map a:hover{background:var(--bg-secondary)}.mechanism-map small{display:block;color:var(--text-secondary);font-size:var(--text-sm)}
  .step-index{display:grid;place-items:center;flex:none;width:2rem;height:2rem;border:1px solid var(--border-strong);border-radius:var(--radius);font:600 var(--text-sm) var(--font-mono)}
  .workspace-progress{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.5rem;font-size:var(--text-sm);color:var(--text-secondary);border-bottom:1px solid var(--hairline);padding:.5rem 0}
  .mechanism-panel{margin-top:1rem;scroll-margin-top:calc(var(--header-h) + 1rem);min-width:0;outline-offset:4px}
  .mechanism-panel[hidden]{display:none}
  .panel-intro{margin:0 0 1rem;max-width:var(--measure)}.panel-intro h3{font-size:var(--text-xl);font-family:var(--font-heading)}
  .step-actions{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.75rem;margin-top:1.25rem}.step-actions a{min-height:44px;padding:.7rem;display:inline-flex;align-items:center}
  .workspace :global(section[data-testid$="-teaching"]){background:var(--bg-tertiary);padding:clamp(.65rem,2vw,1.25rem);gap:var(--space-3);overflow-wrap:anywhere}
  .workspace :global(section[data-testid$="-teaching"] input[type=range]){min-height:44px;background:linear-gradient(var(--border-strong),var(--border-strong)) center / 100% 3px no-repeat}
  .workspace :global(section[data-testid$="-teaching"] label:has(input[type=checkbox])){cursor:pointer}
  .workspace :global(section[data-testid$="-teaching"] table){table-layout:fixed}
  .workspace :global(section[data-testid$="-teaching"] th),.workspace :global(section[data-testid$="-teaching"] td){overflow-wrap:anywhere}
  @media(max-width:480px){.mechanism-map ol{grid-template-columns:repeat(2,minmax(0,1fr));gap:.4rem}.mechanism-map a{padding:.45rem;gap:.35rem;align-items:flex-start}.step-index{width:1.4rem;height:1.4rem}.mechanism-map small{font-size:.75rem}.step-actions a{width:100%;justify-content:center;text-align:center}}
  .learn{max-width:1060px;margin:auto;padding:2rem 1rem 4rem;line-height:1.6}
  .intro,.lesson,.grid article{border:1px solid var(--border-subtle,#d1d9e5);border-radius:5px;background:var(--bg-tertiary);padding:1rem}
  .intro{padding:1.5rem}.eyebrow{font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:.85rem}
  h1{font-size:clamp(1.8rem,4vw,2.5rem);line-height:1.2}h2{font-size:1.45rem;margin-bottom:.8rem}h3{font-size:1.05rem}
  section{margin-top:2.5rem}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:1rem}
  .lesson{margin:.55rem 0}.lesson summary{cursor:pointer;font-weight:700}
  .primary{display:inline-block;background:var(--text-primary);color:var(--bg-primary);border-radius:5px;min-height:44px;padding:.7rem 1rem;text-decoration:none}
  .primary:focus-visible,.lesson summary:focus-visible{outline:3px solid var(--accent-pk);outline-offset:3px}
  .caution{border-left:4px solid var(--accent-pk);padding:1rem;background:var(--bg-secondary,#f8fafc)}
  pre{background:var(--bg-secondary);color:var(--text-primary);border-radius:5px;padding:1rem;white-space:pre-wrap;overflow-wrap:anywhere}pre code{background:transparent;color:inherit;padding:0}
</style>
