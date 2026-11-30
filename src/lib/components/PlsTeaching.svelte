<script>
 import {language} from '#lib/stores/language.js';
 import {plsTeaching} from '#lib/multiomics/pls-teaching.js';
 $: t=$language==='en'?(/** @type {string} */ fr,/** @type {string} */ en)=>en:(/** @type {string} */ fr,/** @type {string} */ en)=>fr;
 let scale=3,mix=0,standardized=false,offset=45;
 $: r=plsTeaching(scale,mix,standardized,offset);
 $: fmt=new Intl.NumberFormat($language==='en'?'en':'fr',{maximumFractionDigits:3});
 $: xmax=Math.max(1,...r.x.flat().map(Math.abs))*1.15;
 $: px=(/** @type {number} */ x)=>160+115*x/xmax;
 $: py=(/** @type {number} */ y)=>160-115*y/xmax;
 $: smax=Math.max(1,...r.score.map(Math.abs))*1.1;
 $: ymax=Math.max(1,...r.y.map(Math.abs))*1.1;
</script>
<section class="pls-lab" data-testid="pls-teaching">
 <h3>{t('PLS : maximiser la covariance avec une réponse','PLS: maximize covariance with a response')}</h3>
 <p>{t('Six observations simulées. X₁ et X₂ sont centrées et orthogonales. X₁ a une variance élevée ; au départ seule X₂ est liée à Y. On étudie une première direction PLS1, sans entraîner ni valider un modèle prédictif.','Six synthetic observations. X₁ and X₂ are centered and orthogonal. X₁ has high variance; initially only X₂ relates to Y. We study a first PLS1 direction, not a trained or validated predictive model.')}</p>
 <label>{t('Échelle de X₁','X₁ scale')}: ×{scale}<input data-testid="pls-scale" type="range" min="1" max="5" step="1" bind:value={scale}/></label>
 <label>{t('Contribution de X₁ non redimensionnée à Y','Contribution of unscaled X₁ to Y')}: {fmt.format(mix)}<input data-testid="pls-mix" type="range" min="0" max="1" step=".1" bind:value={mix}/></label>
 <label><input data-testid="pls-standardized" type="checkbox" bind:checked={standardized}/>{t('Réduire X₁ et X₂','Scale X₁ and X₂ to unit SD')}</label>
 <table><caption>{t('Variables préparées et réponse','Prepared features and response')}</caption><thead><tr><th scope="col">ID</th><th scope="col">X₁</th><th scope="col">X₂</th><th scope="col">Y</th></tr></thead><tbody>{#each r.x as row,i}<tr><th scope="row">S{i+1}</th><td>{fmt.format(row[0])}</td><td>{fmt.format(row[1])}</td><td>{fmt.format(r.y[i])}</td></tr>{/each}</tbody></table>
 <p>{t('Objectif ACP : maximiser Var(Xw). Objectif PLS1 : maximiser Cov(Xw,Y)², avec ||w|| = 1.','PCA objective: maximize Var(Xw). PLS1 objective: maximize Cov(Xw,Y)², with ||w|| = 1.')}</p>
 <p>Cov(X₁,Y) = {fmt.format(r.cov[0])} ; Cov(X₂,Y) = {fmt.format(r.cov[1])}. w = ({r.w.map(v=>fmt.format(v)).join(' ; ')}).</p>
 <label>{t('Angle par rapport à la direction PLS','Angle relative to PLS direction')}: {offset}°<input data-testid="pls-angle" type="range" min="-90" max="90" step="1" bind:value={offset}/></label>
 <button onclick={()=>offset=0}>{t('Aligner sur PLS','Align with PLS')}</button>
 <div class="plots">
 <svg viewBox="0 0 320 320" role="img" aria-label={t('Nuage X et directions ACP et PLS','X scatter and PCA and PLS directions')}>
 <path d="M25 160 H295 M160 25 V295" class="gridline"/><text x="295" y="153" text-anchor="end">X₁</text><text x="167" y="25">X₂</text>
 {#if r.pcaUnique}<line x1="25" y1="160" x2="295" y2="160" class="pca"/>{/if}
 <line x1={px(-xmax*r.w[0])} y1={py(-xmax*r.w[1])} x2={px(xmax*r.w[0])} y2={py(xmax*r.w[1])} class="pls"/>
 <line x1={px(-xmax*r.candidate[0])} y1={py(-xmax*r.candidate[1])} x2={px(xmax*r.candidate[0])} y2={py(xmax*r.candidate[1])} class="axis"/>
 {#each r.x as p,i}<circle cx={px(p[0])} cy={py(p[1])} r="5"/><text x={px(p[0])+7} y={py(p[1])-7}>S{i+1}</text>{/each}
 </svg>
 <svg viewBox="0 0 320 320" role="img" aria-label={t('Scores de projection et réponse Y','Projection scores and response Y')}>
 <path d="M25 160 H295 M160 25 V295" class="gridline"/><text x="295" y="153" text-anchor="end">Xw</text><text x="167" y="25">Y</text>
 {#each r.score as s,i}<circle cx={160+115*s/smax} cy={160-115*r.y[i]/ymax} r="5"/><text x={167+115*s/smax} y={153-115*r.y[i]/ymax}>S{i+1}</text>{/each}
 </svg>
 </div>
 <p>{t('Tirets longs : PLS. Tirets courts : ACP si unique. Trait plein : axe candidat. À droite, chaque point relie un score à sa réponse Y.','Long dashes: PLS. Short dashes: PCA if unique. Solid: candidate axis. On the right each point pairs a score with its response Y.')}</p>
 <p>{t('Covariance absolue retenue','Absolute retained covariance')}: <strong data-testid="pls-cov">{fmt.format(Math.abs(r.objective))}</strong> / <strong data-testid="pls-max">{fmt.format(r.maxCov)}</strong>. {t('Variance du score','Score variance')}: {fmt.format(r.retained)}.</p>
 {#if r.pcaUnique}<p>{t('PC1 : covariance avec Y','PC1 covariance with Y')}: <strong data-testid="pca-cov">{fmt.format(r.pcaCov)}</strong> ; {t('variance','variance')}: {fmt.format(r.pcaVar)}.</p>{:else}<p>{t('Après réduction, la covariance de X est l’identité : PC1 n’est pas unique. PLS conserve une direction liée à Y.','After scaling, X covariance is the identity: PC1 is not unique. PLS retains a direction linked to Y.')}</p>{/if}
 <p>{t('Expérience : à contribution nulle de X₁, PC1 décrit la plus grande variance mais sa covariance avec Y est nulle. Alignez sur PLS. Augmentez ensuite la contribution de X₁, puis réduisez X pour observer la sensibilité à l’échelle.','Experiment: with zero X₁ contribution, PC1 describes maximum variance but has zero covariance with Y. Align with PLS. Then increase X₁ contribution and scale X to see sensitivity to units.')}</p>
 <p>{t('Ce calcul illustratif ne réalise ni déflation, ni sélection de composantes, ni prédiction hors échantillon. En pratique, les transformations, le choix des composantes et la sélection de variables sont ajustés sans accès au jeu de test.','This teaching calculation performs no deflation, component selection or out-of-sample prediction. In practice, transformations, component choices and feature selection are fitted without access to the test set.')}</p>
</section>
<style>
.pls-lab{border:1px solid var(--border-strong);border-radius:5px;padding:1rem;display:grid;gap:.65rem;min-width:0}.pls-lab label{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;min-height:44px}.pls-lab input[type=range]{flex:1;min-width:100px;min-height:24px}.pls-lab table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.pls-lab th,.pls-lab td{text-align:center;padding:.3rem;border-bottom:1px solid var(--border-strong)}.pls-lab caption{font-weight:600}.plots{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:1rem}.pls-lab button{min-height:44px;justify-self:start;font:inherit;color:var(--text-primary);background:var(--bg-secondary);border:1px solid var(--border-strong);border-radius:5px;padding:.5rem 1rem}.pls-lab button:focus-visible{outline:2px solid var(--accent-pk);outline-offset:3px}svg{display:block;width:100%;max-width:400px;height:auto;color:var(--text-primary)}svg text{fill:currentColor;font-size:12px}circle{fill:var(--text-primary)}.gridline{stroke:currentColor;opacity:.35}.pca{stroke:currentColor;stroke-width:2;stroke-dasharray:3 4}.pls{stroke:currentColor;stroke-width:2;stroke-dasharray:10 6}.axis{stroke:var(--accent-pk);stroke-width:2}
</style>
