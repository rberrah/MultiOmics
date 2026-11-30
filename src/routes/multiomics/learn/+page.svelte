<script>
  import { resolve } from '$app/paths';
  import { language } from '#lib/stores/language.js';
  import PcaTeaching from '#lib/components/PcaTeaching.svelte';
  import PlsTeaching from '#lib/components/PlsTeaching.svelte';
  import SparsePlsTeaching from '#lib/components/SparsePlsTeaching.svelte';
  import DiabloTeaching from '#lib/components/DiabloTeaching.svelte';
  import MofaTeaching from '#lib/components/MofaTeaching.svelte';
  import NutrimouseNativeEvidence from '#lib/components/NutrimouseNativeEvidence.svelte';
  /** @param {string} fr @param {string} en */
  const t = (fr,en) => $language === 'en' ? en : fr;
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
    <p>{t('Des fiches courtes pour comprendre la démarche, sans programmation et sans multiplier les réglages.', 'Short lessons explaining each decision without coding or unnecessary settings.')}</p>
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
      </details>
    {/each}
  </section>

  <nav class="mechanism-map" aria-label={t('Parcours multivarié','Multivariate pathway')}><h2>{t('Parcours guidé : de la matrice à la preuve','Guided pathway: from matrix to evidence')}</h2><p>{t('Suivez les cinq étapes, puis confrontez vos conclusions à des résultats mesurés.','Follow the five steps, then compare your conclusions with measured results.')}</p><ol>{#each [['pca-mechanism','ACP : variance','PCA: variance'],['pls-mechanism','PLS : covariance','PLS: covariance'],['sparse-pls-mechanism','sPLS : parcimonie','sPLS: sparsity'],['diablo-mechanism','DIABLO : intégration supervisée','DIABLO: supervised integration'],['mofa-mechanism','MOFA : facteurs latents','MOFA: latent factors'],['nutrimouse-native-evidence','Nutrimouse : évaluer la preuve','Nutrimouse: evaluate evidence']] as item}<li><a href={'#'+item[0]}>{t(item[1],item[2])}</a></li>{/each}</ol></nav>
  <section id="pca-mechanism"><h2>{t('Comprendre le mécanisme de l’ACP','Understand how PCA works')}</h2><PcaTeaching/></section>

  <section id="pls-mechanism"><h2>{t('De l’ACP à la PLS','From PCA to PLS')}</h2><PlsTeaching/></section>

  <section id="sparse-pls-mechanism"><h2>{t('De la PLS à la sélection parcimonieuse','From PLS to sparse feature selection')}</h2><SparsePlsTeaching/></section>

  <section id="diablo-mechanism"><h2>{t('De la sélection à l’intégration supervisée','From selection to supervised integration')}</h2><DiabloTeaching/></section>

  <section id="mofa-mechanism"><h2>{t('Intégration non supervisée : facteurs latents','Unsupervised integration: latent factors')}</h2><MofaTeaching/></section>

  <section><NutrimouseNativeEvidence/></section>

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
  .mechanism-map{margin-top:2rem;padding:1rem;border:1px solid var(--border-strong);border-radius:5px}.mechanism-map a{display:inline-block;padding:.5rem 0;min-height:44px}.learn :global([id$='-mechanism']),.learn :global(#nutrimouse-native-evidence){scroll-margin-top:100px}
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
