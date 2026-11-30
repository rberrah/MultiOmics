<script>
  import {language} from '#lib/stores/language.js';
  import {pcaTeaching} from '#lib/multiomics/pca-teaching.js';
  $: t=$language==='en'?(/** @type {string} */ fr,/** @type {string} */ en)=>en:(/** @type {string} */ fr,/** @type {string} */ en)=>fr;
  let scale=1,standardize=false,degrees=45;
  $: result=pcaTeaching(scale,standardize,degrees);
  $: fmt=new Intl.NumberFormat($language==='en'?'en':'fr',{maximumFractionDigits:2});
  $: limit=Math.max(1,...result.points.flat().map(Math.abs))*1.2;
  /** @param {number} x */
  $: px=(x)=>180+135*x/limit;
  /** @param {number} y */
  $: py=(y)=>180-135*y/limit;
</script>
<section class="pca-lab" data-testid="pca-teaching">
  <h3>{t('ACP : de la matrice aux composantes','PCA: from matrix to components')}</h3>
  <p>{t('Six échantillons fictifs, deux variables continues. L’objectif est de maximiser la variance des projections, pas de séparer des groupes.','Six synthetic samples, two continuous features. The objective is to maximize projected variance, not to separate groups.')}</p>
  <label>{t('Échelle de la variable 2','Feature 2 scale')} : ×{scale}<input data-testid="pca-scale" type="range" min="1" max="5" step="1" bind:value={scale}/></label>
  <label><input data-testid="pca-standardize" type="checkbox" bind:checked={standardize}/>{t('Centrer et réduire (écart-type = 1)','Center and scale (SD = 1)')}</label>
  <div class="matrix">
    <table><caption>{t('Matrice brute X','Raw matrix X')}</caption><thead><tr><th scope="col">ID</th><th scope="col">X₁</th><th scope="col">X₂</th></tr></thead><tbody>{#each result.raw as r,i}<tr><th scope="row">S{i+1}</th><td>{fmt.format(r[0])}</td><td>{fmt.format(r[1])}</td></tr>{/each}</tbody></table>
    <table><caption>{t('Matrice préparée Z','Prepared matrix Z')}</caption><thead><tr><th scope="col">ID</th><th scope="col">Z₁</th><th scope="col">Z₂</th></tr></thead><tbody>{#each result.points as r,i}<tr><th scope="row">S{i+1}</th><td>{fmt.format(r[0])}</td><td>{fmt.format(r[1])}</td></tr>{/each}</tbody></table>
  </div>
  <p>{t('Moyennes retirées','Subtracted means')}: {result.mean.map(v=>fmt.format(v)).join(' ; ')}. {t('Écarts-types bruts','Raw SDs')}: {result.sd.map(v=>fmt.format(v)).join(' ; ')}.</p>
  <p>{t('Covariance empirique S = ZᵀZ/(n−1)','Sample covariance S = ZᵀZ/(n−1)')}: </p>
  <table class="cov"><caption>{t('Matrice de covariance','Covariance matrix')}</caption><tbody><tr><td>{fmt.format(result.covariance[0])}</td><td>{fmt.format(result.covariance[1])}</td></tr><tr><td>{fmt.format(result.covariance[1])}</td><td>{fmt.format(result.covariance[2])}</td></tr></tbody></table>
  <label>{t('Angle de l’axe candidat par rapport à PC1','Candidate axis angle relative to PC1')}: {degrees}°<input data-testid="pca-angle" type="range" min="-90" max="90" step="1" bind:value={degrees}/></label>
  <button onclick={()=>degrees=0}>{t('Aligner sur PC1','Align with PC1')}</button>
  <svg viewBox="0 0 360 360" role="img" aria-label={t('Nuage centré, PC1, axe candidat et projections orthogonales','Centered scatter, PC1, candidate axis and orthogonal projections')}>
    <line x1="30" x2="330" y1="180" y2="180" class="gridline"/><line x1="180" x2="180" y1="30" y2="330" class="gridline"/>
    <text x="330" y="174" text-anchor="end">Z₁</text><text x="187" y="30">Z₂</text>
    <line x1={px(-limit*result.pc[0])} y1={py(-limit*result.pc[1])} x2={px(limit*result.pc[0])} y2={py(limit*result.pc[1])} class="optimal"/>
    <line x1={px(-limit*result.axis[0])} y1={py(-limit*result.axis[1])} x2={px(limit*result.axis[0])} y2={py(limit*result.axis[1])} class="candidate"/>
    {#each result.points as p,i}
      <line x1={px(p[0])} y1={py(p[1])} x2={px(result.projected[i][0])} y2={py(result.projected[i][1])} class="residual"/>
      <circle cx={px(p[0])} cy={py(p[1])} r="5" class="sample"/>
      <rect x={px(result.projected[i][0])-3} y={py(result.projected[i][1])-3} width="6" height="6" class="projection"/>
      <text x={px(p[0])+7} y={py(p[1])-7}>S{i+1}</text>
    {/each}
  </svg>
  <p>{t('Tiret long : PC1. Trait plein : axe candidat. Cercles : mesures préparées. Carrés : projections. Pointillés : résidus de reconstruction.','Long dashed: PC1. Solid: candidate axis. Circles: prepared data. Squares: projections. Dotted: reconstruction residuals.')}</p>
  <div class="matrix"><p>{t('Variance retenue','Retained variance')} <strong data-testid="pca-retained">{fmt.format(100*result.fraction)} %</strong><br/>{t('Variance perdue','Lost variance')}: {fmt.format(result.lost)}</p><p>{t('Maximum PC1','PC1 maximum')}: <strong data-testid="pca-optimal">{fmt.format(100*result.optimal)} %</strong><br/>λ₁ = {fmt.format(result.eigen[0])} · λ₂ = {fmt.format(result.eigen[1])}</p></div>
  <p>{t('Vecteur unitaire PC1','PC1 unit vector')}: ({result.pc.map(v=>fmt.format(v)).join(' ; ')}). {t('Score de S1 sur l’axe candidat','S1 score on candidate axis')}: {fmt.format(result.scores[0])}.</p>
  <p>{t('Expérience : multipliez X₂ par cinq, puis cochez la réduction. Sans réduction, le changement d’unité modifie la covariance et PC1. Après réduction, les projections ne dépendent plus de ce facteur positif. Alignez ensuite l’axe sur PC1 pour maximiser la variance retenue et minimiser l’erreur quadratique.','Experiment: multiply X₂ by five, then enable scaling. Without scaling, changing units changes covariance and PC1. After scaling, projections no longer depend on this positive multiplier. Then align with PC1 to maximize retained variance and minimize squared error.')}</p>
  <p>{t('Le signe des vecteurs propres est arbitraire. Une variance élevée n’implique ni pertinence biologique ni causalité. Sur données réelles : contrôler les lots, les valeurs manquantes et l’effet des transformations ; ajuster le prétraitement sur l’entraînement pour une tâche prédictive.','Eigenvector signs are arbitrary. High variance implies neither biological relevance nor causality. For real data: check batches, missingness and transformations; fit preprocessing on training data for predictive tasks.')}</p>
</section>
<style>
.pca-lab{border:1px solid var(--border-strong);border-radius:5px;padding:1rem;display:grid;gap:.65rem;min-width:0}.pca-lab label{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;min-height:44px}.pca-lab input[type=range]{flex:1;min-width:100px;min-height:24px}.matrix{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:1rem}.pca-lab table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.pca-lab th,.pca-lab td{text-align:center;padding:.3rem;border-bottom:1px solid var(--border-strong)}.pca-lab caption{font-weight:600}.pca-lab .cov{max-width:230px}.pca-lab button{min-height:44px;justify-self:start;font:inherit;color:var(--text-primary);background:var(--bg-secondary);border:1px solid var(--border-strong);border-radius:5px;padding:.5rem 1rem}.pca-lab button:focus-visible{outline:2px solid var(--accent-pk);outline-offset:3px}svg{display:block;width:100%;max-width:440px;height:auto;color:var(--text-primary)}svg text{fill:currentColor;font-size:12px}.gridline{stroke:currentColor;opacity:.35}.optimal{stroke:currentColor;stroke-width:2;stroke-dasharray:10 6}.candidate{stroke:var(--accent-pk);stroke-width:2}.residual{stroke:currentColor;stroke-dasharray:2 4}.sample{fill:var(--text-primary)}.projection{fill:var(--bg-primary);stroke:var(--accent-pk);stroke-width:2}
</style>
