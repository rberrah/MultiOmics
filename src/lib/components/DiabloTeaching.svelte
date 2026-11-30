<script>
 import {language} from '#lib/stores/language.js';
 import {diabloTeaching} from '#lib/multiomics/diablo-teaching.js';
 $: t=$language==='en'?(/** @type {string} */ fr,/** @type {string} */ en)=>en:(/** @type {string} */ fr,/** @type {string} */ en)=>fr;
 let design=.25,mispaired=false;
 $: r=diabloTeaching(design,mispaired);
 $: fmt=new Intl.NumberFormat($language==='en'?'en':'fr',{maximumFractionDigits:3});
 $: best=r.best;
 $: gap=Math.max(...r.pairs.map(p=>p.objective))-Math.min(...r.pairs.map(p=>p.objective));
</script>
<section class="diablo-lab" data-testid="diablo-teaching">
 <h3>{t('DIABLO : intégrer les blocs ou discriminer les classes ?','DIABLO: integrate blocks or discriminate classes?')}</h3>
 <p>{t('Huit sujets fictifs, deux blocs omiques A et B, deux variables par bloc et deux classes équilibrées. A₁ et B₁ portent un signal de classe bruité. A₂ et B₂ partagent un signal sans lien avec la classe. Toutes les variables sont centrées-réduites.','Eight synthetic subjects, two omics blocks A and B, two features per block and balanced classes. A₁ and B₁ carry noisy class signal. A₂ and B₂ share a signal unrelated to class. All variables are centered and scaled.')}</p>
 <p>{t('Dans ce modèle réduit, on sélectionne exactement une variable signée par bloc. On énumère quatre paires et leurs quatre combinaisons de signes. Ce n’est pas le solveur natif DIABLO.','In this restricted model we select exactly one signed feature per block. We enumerate four pairs and their four sign combinations. This is not the native DIABLO solver.')}</p>
 <label>{t('Poids d’intégration d','Integration weight d')}: {fmt.format(design)}<input data-testid="diablo-design" type="range" min="0" max="1" step=".05" bind:value={design}/></label>
 <label><input data-testid="diablo-mispair" type="checkbox" bind:checked={mispaired}/>{t('Permuter volontairement les sujets du bloc B au sein des classes','Deliberately mispair block B subjects within classes')}</label>
 <svg viewBox="0 0 320 145" role="img" aria-label={t('Schéma des liens entre les deux blocs et la classe','Links between the two blocks and class')}>
 <line x1="75" x2="245" y1="42" y2="42" stroke="currentColor" stroke-width={1+5*design}/>
 <line x1="75" x2="160" y1="42" y2="105" stroke="currentColor" stroke-width={1+5*(1-design)/2}/>
 <line x1="245" x2="160" y1="42" y2="105" stroke="currentColor" stroke-width={1+5*(1-design)/2}/>
 <rect x="34" y="24" width="82" height="36" rx="4" class="node"/><rect x="204" y="24" width="82" height="36" rx="4" class="node"/><rect x="119" y="87" width="82" height="36" rx="4" class="node"/>
 <g text-anchor="middle"><text x="75" y="46">{t('Bloc A','Block A')}</text><text x="245" y="46">{t('Bloc B','Block B')}</text><text x="160" y="109">{t('Classe Y','Class Y')}</text><text x="160" y="30">d = {fmt.format(design)}</text></g>
 </svg>
 <p>{t('Objectif illustratif : J = (1−d)[cor(tA,Y)+cor(tB,Y)]/2 + d cor(tA,tB). Les scores tA et tB sont des variables standardisées, éventuellement changées de signe.','Teaching objective: J = (1−d)[cor(tA,Y)+cor(tB,Y)]/2 + d cor(tA,tB). Scores tA and tB are standardized features, optionally sign-flipped.')}</p>
 <div class="matrices">
 <table><caption>{t('Corrélations avec Y','Correlations with Y')}</caption><thead><tr><th scope="col">X</th><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody>{#each r.ca as v,i}<tr><th scope="row">{i+1}</th><td>{fmt.format(v)}</td><td>{fmt.format(r.cb[i])}</td></tr>{/each}</tbody></table>
 <table><caption>{t('Corrélations inter-blocs','Cross-block correlations')}</caption><thead><tr><th scope="col">X</th><th scope="col">B₁</th><th scope="col">B₂</th></tr></thead><tbody>{#each r.cross as row,i}<tr><th scope="row">A{i+1}</th>{#each row as v}<td>{fmt.format(v)}</td>{/each}</tr>{/each}</tbody></table>
 </div>
 <table><caption>{t('Quatre paires, meilleur signe pour chaque paire','Four pairs, best signs per pair')}</caption><thead><tr><th scope="col">{t('Paire','Pair')}</th><th scope="col">{t('Classe','Class')}</th><th scope="col">{t('Accord','Agreement')}</th><th scope="col">J</th></tr></thead><tbody>{#each r.pairs as p}<tr class:chosen={p.j===best.j&&p.k===best.k}><th scope="row">{p.sa<0?'−':''}A{p.j+1}/{p.sb<0?'−':''}B{p.k+1}</th><td>{fmt.format(p.supervised)}</td><td>{fmt.format(p.agreement)}</td><td>{fmt.format(p.objective)}</td></tr>{/each}</tbody></table>
 <p>{t('Paire optimale','Optimal pair')}: <strong data-testid="diablo-best">A{best.j+1}/B{best.k+1}</strong>. {t('Objectif','Objective')}: {fmt.format(best.objective)}. {t('En cas d’égalité numérique, la première paire maximale est affichée.','On a numerical tie the first maximal pair is shown.')}</p>
 {#if gap<1e-10}<p>{t('Toutes les paires ont le même objectif.','All pairs have the same objective.')}</p>{/if}
 <p>{t('Comparez d = 0 et d = 1 avec l’appariement correct. Le signal inter-blocs peut être parfaitement corrélé sans informer sur la classe. Activez ensuite la permutation : les associations avec Y restent identiques, mais les associations inter-blocs sont faussées.','Compare d = 0 and d = 1 with correct pairing. Cross-block signal can be perfectly correlated without informing class. Then enable mispairing: associations with Y remain identical but cross-block associations are distorted.')}</p>
 <p role="status">{mispaired?t('Appariement invalide : résultat non interprétable comme intégration de sujets. Corriger les identifiants avant analyse.','Invalid pairing: not interpretable as subject-matched integration. Correct identifiers before analysis.'):best.j===1&&best.k===1?t('Signal partagé sélectionné, mais covariance avec la classe nulle.','Shared signal selected, but zero covariance with class.'):t('La solution favorise un signal associé à la classe ou un compromis.','The solution favors a class-associated signal or a compromise.')}</p>
 <p>{t('Le vrai DIABLO ajuste conjointement des scores multivariés parcimonieux sur plusieurs blocs, avec une matrice de design, des composantes et keepX. Le poids d de cette illustration n’est pas une valeur de design directement transposable. La performance doit être évaluée sur des sujets indépendants, avec sélection et prétraitement confinés à l’entraînement.','Real DIABLO jointly fits sparse multivariate scores across blocks with a design matrix, components and keepX. The illustrative d weight is not a directly transferable design value. Assess performance on independent subjects, fitting selection and preprocessing only on training data.')}</p>
</section>
<style>
.diablo-lab{border:1px solid var(--border-strong);border-radius:5px;padding:1rem;display:grid;gap:.65rem;min-width:0}.diablo-lab label{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;min-height:44px}.diablo-lab input[type=range]{flex:1;min-width:100px;min-height:24px}.matrices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:1rem}.diablo-lab table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.diablo-lab th,.diablo-lab td{text-align:center;padding:.3rem;border-bottom:1px solid var(--border-strong)}.diablo-lab caption{font-weight:600}.chosen{outline:2px solid var(--accent-pk);outline-offset:-2px;font-weight:600}svg{display:block;width:100%;max-width:440px;height:auto;color:var(--text-primary)}svg text{font-size:12px;fill:currentColor}.node{fill:var(--bg-secondary);stroke:currentColor}
</style>
