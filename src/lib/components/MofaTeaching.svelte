<script>
 import {language} from '#lib/stores/language.js';
 import {mofaTeaching} from '#lib/multiomics/mofa-teaching.js';
 $: t=$language==='en'?(/** @type {string} */ fr,/** @type {string} */ en)=>en:(/** @type {string} */ fr,/** @type {string} */ en)=>fr;
 let shared=1,privateWeight=1,noise=.5,useShared=true,usePrivate=true,view=0;
 $: r=mofaTeaching(shared,privateWeight,noise,useShared,usePrivate);
 $: v=r.views[view];
 $: fmt=new Intl.NumberFormat($language==='en'?'en':'fr',{maximumFractionDigits:2});
 $: pct=(/** @type {number|null} */ x)=>x===null?'—':fmt.format(100*x)+' %';
 $: limit=Math.max(1,...v.observed.flat().map(Math.abs),...v.fitted.flat().map(Math.abs),...v.residual.flat().map(Math.abs));
 $: color=(/** @type {number} */ x)=>x<0?'#467eae':x>0?'#b96b35':'#888888';
</script>
<section class="mofa-lab" data-testid="mofa-teaching">
 <h3>{t('MOFA : comprendre facteurs, poids et reconstruction','MOFA: understand factors, weights and reconstruction')}</h3>
 <p>{t('Huit sujets fictifs, deux blocs de deux variables centrées. Un facteur partagé F₁ agit dans les deux blocs ; un facteur spécifique F₂ agit seulement dans A. Les scores et poids sont fixés par construction : on reconstruit les données, on n’ajuste pas MOFA2.','Eight synthetic subjects, two blocks of two centered features. A shared factor F₁ acts in both blocks; a block-specific factor F₂ acts only in A. Scores and weights are fixed by construction: we reconstruct data, not fit MOFA2.')}</p>
 <label>{t('Amplitude du facteur partagé','Shared factor strength')}: {fmt.format(shared)}<input data-testid="mofa-shared" type="range" min="0" max="2" step=".1" bind:value={shared}/></label>
 <label>{t('Amplitude du facteur spécifique A','A-specific factor strength')}: {fmt.format(privateWeight)}<input data-testid="mofa-private" type="range" min="0" max="2" step=".1" bind:value={privateWeight}/></label>
 <label>{t('Amplitude du résidu orthogonal simulé','Simulated orthogonal residual strength')}: {fmt.format(noise)}<input data-testid="mofa-noise" type="range" min="0" max="2" step=".1" bind:value={noise}/></label>
 <label><input data-testid="mofa-use-shared" type="checkbox" bind:checked={useShared}/>{t('Inclure F₁ dans la reconstruction','Include F₁ in reconstruction')}</label>
 <label><input data-testid="mofa-use-private" type="checkbox" bind:checked={usePrivate}/>{t('Inclure F₂ dans la reconstruction','Include F₂ in reconstruction')}</label>
 <p>{t('Pour chaque bloc v : Xᵛ = Z(Wᵛ)ᵀ + Eᵛ. Z contient les scores des sujets, W les poids des variables, E le résidu.','For each block v: Xᵛ = Z(Wᵛ)ᵀ + Eᵛ. Z holds subject scores, W feature weights, E residuals.')}</p>
 <div class="matrix-grid">
 <table><caption>{t('Scores Z des sujets','Subject scores Z')}</caption><thead><tr><th scope="col">ID</th><th scope="col">F₁</th><th scope="col">F₂</th></tr></thead><tbody>{#each r.z as row,i}<tr><th scope="row">S{i+1}</th><td>{row[0]}</td><td>{row[1]}</td></tr>{/each}</tbody></table>
 <table><caption>{t('Poids W par variable','Feature weights W')}</caption><thead><tr><th scope="col">X</th><th scope="col">F₁</th><th scope="col">F₂</th></tr></thead><tbody>{#each r.views as block,b}{#each block.weights as row,i}<tr><th scope="row">{b===0?'A':'B'}{i+1}</th><td>{fmt.format(row[0])}</td><td>{fmt.format(row[1])}</td></tr>{/each}{/each}</tbody></table>
 </div>
 <label>{t('Bloc affiché','Displayed block')} <select data-testid="mofa-view" bind:value={view}><option value={0}>A</option><option value={1}>B</option></select></label>
 <svg viewBox="0 0 320 210" role="img" aria-label={t('Matrices observée, reconstruite et résiduelle avec valeurs','Observed, reconstructed and residual matrices with values')}>
 {#each [v.observed,v.fitted,v.residual] as matrix,b}
 <text x={57+b*105} y="14" text-anchor="middle">{[t('Observé','Observed'),t('Reconstruit','Fitted'),t('Résidu','Residual')][b]}</text>
 {#each matrix as row,i}{#each row as value,j}
 <rect x={15+b*105+j*42} y={24+i*22} width="40" height="20" rx="1" fill={color(value)} opacity={.12+.78*Math.abs(value)/limit}/>
 <text x={35+b*105+j*42} y={38+i*22} text-anchor="middle" class="cell">{fmt.format(value)}</text>
 {/each}{/each}
 {/each}
 </svg>
 <p>{t('Même échelle de couleur pour les trois matrices : bleu négatif, brun positif ; chaque cellule affiche sa valeur.','Same color scale for the three matrices: blue negative, brown positive; each cell displays its value.')}</p>
 <table><caption>{t('Variance reconstruite par bloc','Reconstructed variance by block')}</caption><thead><tr><th scope="col">{t('Bloc','Block')}</th><th scope="col">F₁</th><th scope="col">F₂</th><th scope="col">R²</th></tr></thead><tbody>{#each r.views as block,i}<tr><th scope="row">{i===0?'A':'B'}</th><td>{pct(block.sharedFraction)}</td><td>{pct(block.privateFraction)}</td><td data-testid={'mofa-r2-'+i}>{pct(block.r2)}</td></tr>{/each}</tbody></table>
 <p>{t('F₁ et F₂ : fractions de somme de carrés de chaque facteur dans le modèle générateur complet. R² : 1 − SSE/SST pour les facteurs effectivement inclus. Les scores et résidus sont orthogonaux ici, donc leurs contributions sont additives. Si SST = 0, R² est indéfini.','F₁ and F₂: sum-of-squares fractions of each factor in the full generating model. R²: 1 − SSE/SST for included factors. Scores and residuals are orthogonal here, so their contributions add. If SST = 0, R² is undefined.')}</p>
 <p role="status">{!usePrivate?t('F₂ omis : la reconstruction de A se dégrade si son poids est non nul ; B est inchangé.','F₂ omitted: reconstruction of A worsens if its weight is nonzero; B is unchanged.'):t('Désactivez F₂, comparez A et B, puis augmentez le résidu.','Disable F₂, compare A and B, then increase residual strength.')}</p>
 <p>{t('MOFA2 apprend probabilistement des facteurs latents et leurs poids sans utiliser une réponse Y ; les modèles de bruit et les priors influencent les résultats. Cet exemple gaussien orthogonal n’est ni une inférence bayésienne, ni une imputation de valeurs manquantes, ni un ajustement natif. Un facteur peut refléter un lot, une composition cellulaire ou une biologie : le nommer exige des preuves indépendantes.','MOFA2 probabilistically learns latent factors and weights without an outcome Y; noise models and priors influence results. This orthogonal Gaussian-style example is not Bayesian inference, missing-value imputation or a native fit. A factor can reflect batch, cell composition or biology: naming it requires independent evidence.')}</p>
</section>
<style>
.mofa-lab{border:1px solid var(--border-strong);border-radius:5px;padding:1rem;display:grid;gap:.65rem;min-width:0}.mofa-lab label{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;min-height:44px}.mofa-lab input[type=range]{flex:1;min-width:100px;min-height:24px}.matrix-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:1rem}.mofa-lab table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.mofa-lab th,.mofa-lab td{text-align:center;padding:.3rem;border-bottom:1px solid var(--border-strong)}.mofa-lab caption{font-weight:600}svg{display:block;width:100%;max-width:620px;height:auto;color:var(--text-primary)}svg text{fill:currentColor;font-size:10px}.cell{paint-order:stroke;stroke:var(--bg-primary);stroke-width:2px;stroke-linejoin:round}
</style>
