<script>
 import {language} from '#lib/stores/language.js';
 import {sparsePlsTeaching} from '#lib/multiomics/sparse-pls-teaching.js';
 $: t=$language==='en'?(/** @type {string} */ fr,/** @type {string} */ en)=>en:(/** @type {string} */ fr,/** @type {string} */ en)=>fr;
 let scale=1,standardized=true,penalty=.35;
 $: r=sparsePlsTeaching(scale,standardized,penalty);
 $: dense=sparsePlsTeaching(scale,standardized,0);
 $: fmt=new Intl.NumberFormat($language==='en'?'en':'fr',{maximumFractionDigits:3});
</script>
<section class="sparse-lab" data-testid="sparse-pls-teaching">
 <h3>{t('sPLS : pourquoi certains poids deviennent nuls','sPLS: why some weights become zero')}</h3>
 <p>{t('Huit observations simulées, quatre variables centrées et orthogonales. X₁ est fortement liée à Y, X₂ modérément, X₃ faiblement et négativement. X₄ varie beaucoup mais sa covariance avec Y est nulle.','Eight simulated observations, four centered orthogonal features. X₁ relates strongly to Y, X₂ moderately, X₃ weakly and negatively. X₄ varies substantially but has zero covariance with Y.')}</p>
 <p>{t('On illustre une première direction de covariance pénalisée L1, pas l’algorithme complet de mixOmics.','This illustrates one L1-penalized covariance direction, not the complete mixOmics algorithm.')}</p>
 <label>{t('Échelle de X₂','X₂ scale')}: ×{scale}<input data-testid="sparse-scale" type="range" min="1" max="5" step="1" bind:value={scale}/></label>
 <label><input data-testid="sparse-standardized" type="checkbox" bind:checked={standardized}/>{t('Réduire les variables','Scale features to unit SD')}</label>
 <label>{t('Pénalité λ / max |covariance|','Penalty λ / max |covariance|')}: {fmt.format(penalty)}<input data-testid="sparse-penalty" type="range" min="0" max="1" step=".05" bind:value={penalty}/></label>
 <p>{t('Objectif : max cᵀw − λ‖w‖₁, avec ‖w‖₂ ≤ 1 et c = Cov(X,Y).','Objective: max cᵀw − λ‖w‖₁, with ‖w‖₂ ≤ 1 and c = Cov(X,Y).')}</p>
 <p>{t('Seuillage doux : sⱼ = signe(cⱼ) max(|cⱼ| − λ,0). Puis w = s / ‖s‖₂ si s est non nul. Sinon, w = 0 est une solution optimale sans direction de projection.','Soft thresholding: sⱼ = sign(cⱼ) max(|cⱼ| − λ,0). Then w = s / ‖s‖₂ if s is nonzero. Otherwise w = 0 is an optimal solution with no projection direction.')}</p>
 <table><caption>{t('Covariances, seuillage et poids','Covariances, thresholding and weights')} (λ = {fmt.format(r.lambda)})</caption><thead><tr><th scope="col">X</th><th scope="col">cⱼ</th><th scope="col">sⱼ</th><th scope="col">wⱼ</th></tr></thead><tbody>{#each r.cov as c,i}<tr><th scope="row">X{i+1}</th><td>{fmt.format(c)}</td><td>{fmt.format(r.shrunk[i])}</td><td>{fmt.format(r.weights[i])}</td></tr>{/each}</tbody></table>
 <svg viewBox="0 0 320 166" role="img" aria-label={t('Poids sans pénalité et avec pénalité','Unpenalized and penalized weights')}>
 <line x1="170" x2="170" y1="8" y2="151" stroke="currentColor" opacity=".5"/>
 {#each r.weights as w,i}
 <text x="12" y={26+34*i}>X{i+1}</text>
 <rect x={170+Math.min(0,dense.weights[i])*115} y={12+34*i} width={Math.abs(dense.weights[i])*115} height="8" class="dense"/>
 <rect x={170+Math.min(0,w)*115} y={22+34*i} width={Math.abs(w)*115} height="8" class="sparse"/>
 {/each}
 <text x="55" y="160" text-anchor="middle">−1</text><text x="170" y="160" text-anchor="middle">0</text><text x="285" y="160" text-anchor="middle">1</text>
 </svg>
 <p>{t('Barres fines contournées : sans pénalité. Barres pleines : poids pénalisés. Le signe négatif est conservé tant que la variable reste sélectionnée.','Thin outlined bars: unpenalized weights. Solid bars: penalized weights. A negative sign is retained while its feature remains selected.')}</p>
 <p>{t('Variables retenues','Selected features')}: <strong data-testid="sparse-selected">{r.selected.length}</strong> / 4 ({r.selected.map(j=>'X'+j).join(', ')||'—'}). {t('Covariance retenue','Retained covariance')}: {fmt.format(r.retainedCov)}. {t('Objectif pénalisé','Penalized objective')}: {fmt.format(r.objective)}.</p>
 <p>{t('Exercice : avec réduction, augmentez λ pour retenir X₁ et X₂ seulement. Diminuez ensuite λ à zéro pour retrouver la solution dense.','Exercise: with feature scaling, raise λ to retain only X₁ and X₂. Then lower λ to zero to recover the dense solution.')}</p>
 <p role="status">{standardized&&r.selected.join(',')==='1,2'?t('Sélection attendue obtenue : X₃ est sous le seuil. Cela ne démontre pas une meilleure prédiction.','Expected selection obtained: X₃ is below threshold. This does not demonstrate improved prediction.'):t('Comparez les covariances au seuil et vérifiez les poids nuls.','Compare covariances to the threshold and inspect zero weights.')}</p>
 <p>{t('À λ maximal, aucune direction n’est nécessaire. Une variable écartée peut rester biologiquement importante. En pratique, choisir keepX ou le niveau de pénalisation et vérifier la stabilité dans les données d’entraînement, puis évaluer sur des sujets indépendants ; aucune sélection n’est justifiée par cet exemple seul.','At maximum λ, no direction is required. An excluded variable may remain biologically important. In practice, select keepX or penalty and assess stability in training data, then evaluate on independent subjects; this example alone justifies no real feature selection.')}</p>
</section>
<style>
.sparse-lab{border:1px solid var(--border-strong);border-radius:5px;padding:1rem;display:grid;gap:.65rem;min-width:0}.sparse-lab label{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;min-height:44px}.sparse-lab input[type=range]{flex:1;min-width:100px;min-height:24px}.sparse-lab table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.sparse-lab td,.sparse-lab th{text-align:center;padding:.3rem;border-bottom:1px solid var(--border-strong)}.sparse-lab caption{font-weight:600}svg{display:block;width:100%;max-width:440px;height:auto;color:var(--text-primary)}svg text{fill:currentColor;font-size:12px}.dense{fill:none;stroke:currentColor;stroke-width:1.5}.sparse{fill:var(--accent-pk)}
</style>
