import {test, expect} from '@playwright/test';

/** @param {import('@playwright/test').Page|import('@playwright/test').Locator} root @param {import('@playwright/test').Locator} next */
async function solveAirwayInteraction(root,next){
  const q=(/** @type {string} */ id)=>root.getByTestId('airway-transfer-'+id);
  await expect(next).toBeDisabled();
  await expect(q('result')).toHaveCount(0);
  await q('prediction-different').click();
  await expect(q('result')).toBeVisible();
  await expect(q('result').locator('tbody tr').nth(1).locator('td')).toHaveText(['3','-1','1','-4']);
  await expect(next).toBeDisabled();
  await q('prediction-equal-effects').click();await expect(next).toBeDisabled();
  await q('prediction-same').click();await expect(next).toBeDisabled();
  await q('plan-current').click();await expect(q('design').locator('strong')).toHaveText(['8','8','8','0']);await expect(next).toBeDisabled();
  await q('plan-technical').click();await expect(q('design').locator('strong')).toHaveText(['16','8','8','0']);await expect(next).toBeDisabled();
  await q('plan-biological').click();await expect(q('design').locator('strong')).toHaveText(['16','16','8','8']);
  const f=(/** @type {string} */ id)=>root.getByTestId('airway-function-'+id);
  await expect(next).toBeDisabled();
  await expect(f('contrast-treated-only')).toHaveCount(0);
  await f('protocol-rna').click();await expect(next).toBeDisabled();await expect(f('contrast-treated-only')).toHaveCount(0);
  await f('protocol-protein').click();await expect(next).toBeDisabled();
  await f('protocol-perturbation').click();await expect(f('contrast-treated-only')).toBeVisible();await expect(f('contrast-feedback')).toHaveCount(0);
  await f('contrast-treated-only').click();await expect(next).toBeDisabled();await expect(f('contrast-feedback')).toContainText('110 − 60 = +50');
  await f('contrast-reverse').click();await expect(next).toBeDisabled();
  await f('contrast-interaction').click();await expect(next).toBeDisabled();await expect(f('contrast-feedback')).toContainText('+30');
  await f('interpretation-sole').click();await expect(next).toBeDisabled();
  await f('interpretation-proof').click();await expect(next).toBeDisabled();
  await f('interpretation-contributes').click();
}
test('Guided exercises keeps progress and answer feedback during language changes', async ({page}) => {
  await page.goto('/multiomics/practice/?lang=en');
  await expect(page.getByRole('heading',{name:'Practice',exact:true})).toBeVisible();
  await expect(page.getByTestId('mo-game-study')).toContainText('17,199');
  await page.getByRole('button',{name:'Donor-paired comparison'}).click();
  await expect(page.locator('.mission').getByRole('status')).toContainText('Correct.');
  await page.getByTestId('language-toggle').getByRole('button',{name:'FR',exact:true}).click();
  await expect(page.locator('.mission').getByRole('status')).toContainText('Correct.');
  await expect(page.getByRole('button',{name:'Comparaison appariée par donneur'})).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'Continuer',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Airway · Étape 2 / 4'})).toBeVisible();
  await page.getByRole('button',{name:/Nutrimouse/}).click();
  await expect(page.getByTestId('mo-game-study')).toContainText('40 souris');
  await page.getByRole('button',{name:/Airway/}).click();
  await expect(page.getByRole('heading',{name:'Airway · Étape 2 / 4'})).toBeVisible();
  await page.getByRole('link',{name:'Retour à Omics Explain'}).click();
  await expect(page.getByTestId('mo-game-cta')).toBeVisible();
});

test('Guided exercises mobile layout and incomplete answer guard', async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  await page.goto('/multiomics/practice/?lang=en');
  await page.getByRole('button',{name:'Independent groups'}).click();
  await expect(page.getByRole('button',{name:'Continue',exact:true})).toBeDisabled();
  await expect(page.locator('.mission').getByRole('status')).toContainText('Try again.');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
});

test('real-data illustrations, thresholds and split selection', async ({page})=>{
  await page.goto('/multiomics/practice/?lang=en');
  const airway=page.getByTestId('public-study-airway');
  await expect(airway).toBeVisible();
  await expect(page.getByTestId('public-discovery-count')).toContainText('4,100');
  await page.getByTestId('public-q-threshold').selectOption({label:'0.01'});
  await expect(page.getByTestId('public-discovery-count')).toContainText('2,940');
  await page.getByRole('button',{name:/Nutrimouse/}).click();
  await expect(page.getByTestId('public-study-nutrimouse')).toBeVisible();
  await page.getByTestId('public-mouse-subset').selectOption('heldout');
  await expect(page.getByTestId('public-mouse-count')).toHaveText('10');
  await expect(page.locator('[data-mouse]')).toHaveCount(10);
  await page.getByTestId('language-toggle').getByRole('button',{name:'FR',exact:true}).click();
  await expect(page.getByTestId('public-mouse-count')).toHaveText('10');
  await page.goto('/multiomics/demo/?lang=en');
  await expect(page.getByTestId('public-study-airway')).toBeVisible();
  await expect(page.getByTestId('public-study-nutrimouse')).toBeVisible();
});

test('interpretation mission uses real results and a separate interactive batch simulation',async({page})=>{
  await page.goto('/multiomics/practice/?lang=en');
  await page.getByRole('button',{name:/^Interpretation/}).click();
  await expect(page.getByTestId('mission-brief')).toContainText('Read a threshold');
  await page.getByTestId('public-q-threshold').selectOption({label:'0.01'});
  await page.getByRole('button',{name:'Fewer discoveries, without refitting'}).click();
  await page.getByRole('button',{name:'A hint',exact:true}).click();
  await expect(page.locator('.hint-box')).toContainText('Adjusted p-values stay fixed');
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  await expect(page.getByTestId('airway-volcano')).toBeVisible();
  await expect(page.getByTestId('volcano-selected')).toHaveText('4,100');
  await page.getByTestId('volcano-effect').selectOption({label:'1'});
  await expect(page.getByTestId('volcano-selected')).toHaveText('1,028');
  await page.getByTestId('volcano-q').selectOption({label:'0.01'});
  await expect(page.getByTestId('volcano-selected')).toHaveText('884');
  await page.getByRole('button',{name:'In this contrast, estimated expression is higher under dexamethasone'}).click();
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  await expect(page.getByTestId('game-batch-lab')).toBeVisible();
  await expect(page.getByTestId('batch-difference')).toHaveText('2');
  await page.getByTestId('cross-batches').check();
  await expect(page.getByTestId('batch-difference')).toHaveText('0');
  await page.getByTestId('language-toggle').getByRole('button',{name:'FR',exact:true}).click();
  await expect(page.getByTestId('cross-batches')).toBeChecked();
  await expect(page.getByTestId('batch-identifiability')).toContainText('Comparaisons intra-lot possibles');
  await page.getByRole('button',{name:'Le plan ne permet pas de séparer les deux effets'}).click();
  await page.getByRole('button',{name:'Continuer',exact:true}).click();
  await expect(page.getByTestId('public-study-nutrimouse')).toBeVisible();
  await page.getByRole('button',{name:'Pour maintenir une transformation gelée avant le test'}).click();
  await page.getByRole('button',{name:'Continuer',exact:true}).click();
  await page.getByRole('button',{name:'Non : il manque une mesure PK et un plan pour tester le mécanisme'}).click();
  await page.getByRole('button',{name:'Continuer',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Interprétation · Parcours terminé'})).toBeVisible();
  await page.getByRole('button',{name:'Recommencer ce parcours'}).click();
  await expect(page.getByRole('heading',{name:'Interprétation · Étape 1 / 5'})).toBeVisible();
});

test('Airway case carries thresholds and blocks invalid QC/model',async({page})=>{
  await page.goto('/multiomics/game/?lang=en');
  const next=page.getByTestId('airway-next');
  await page.getByRole('button',{name:'Drug response',exact:true}).click();
  await next.click();
  await expect(next).toBeDisabled();
  await page.getByTestId('airway-inspect').click();
  const wrongSD=await page.getByTestId('airway-pair-sd').innerText();
  await page.getByTestId('airway-verify').click();
  await expect(page.getByTestId('airway-qc-result')).toContainText('2/4');
  await page.getByTestId('airway-map-0').selectOption('2');
  await page.getByTestId('airway-verify').click();
  await expect(page.getByTestId('airway-qc-result')).toContainText('1/4');
  await page.getByTestId('airway-register').click();
  await page.getByTestId('airway-map-0').selectOption('0');
  await page.getByTestId('airway-map-1').selectOption('1');
  await page.getByTestId('airway-verify').click();
  await expect(page.getByTestId('airway-qc-result')).toContainText('4/4');
  await expect(page.getByTestId('airway-pair-sd')).not.toHaveText(wrongSD);
  await expect(next).toBeDisabled();
  await page.getByTestId('airway-qc-mixed').click();
  await expect(page.getByTestId('airway-qc-feedback')).toContainText('4/4');
  await expect(next).toBeDisabled();
  await page.getByTestId('airway-qc-all-positive').click();
  await expect(next).toBeEnabled();
  await next.click();
  await page.getByTestId('airway-unpaired').click();
  await expect(next).toBeDisabled();
  const independent=await page.getByTestId('airway-descriptive-se').innerText();
  await page.getByTestId('airway-paired').click();
  await expect(page.getByTestId('airway-descriptive-se')).not.toHaveText(independent);
  await page.getByRole('button',{name:'No',exact:true}).click();
  await page.getByRole('button',{name:'Test',exact:true}).click();
  await expect(page.getByTestId('batch-difference')).toHaveText('2');
  await page.getByTestId('cross-batches').check();
  await expect(page.getByTestId('batch-difference')).toHaveText('0');
  await next.click();
  await page.getByTestId('airway-plan-q').selectOption({label:'0.01'});
  await page.getByTestId('airway-plan-effect').selectOption({label:'1'});
  await page.getByRole('button',{name:'More genes',exact:true}).click();
  await page.getByTestId('airway-lock').click();
  await expect(page.getByTestId('volcano-selected')).toHaveText('884');
  await page.getByTestId('volcano-q').selectOption({label:'0.05'});
  await expect(page.getByTestId('volcano-selected')).toHaveText('1,028');
  await next.click();
  await expect(page.getByTestId('airway-stage')).toHaveText('Sensitivity and limitations');
  await expect(next).toBeDisabled();
  await page.getByTestId('airway-estimand-interaction').click();
  await expect(next).toBeDisabled();
  await expect(page.getByTestId('airway-estimand')).toContainText('no residual degrees of freedom');
  await page.getByTestId('airway-estimand-equal').click();
  await expect(next).toBeDisabled();
  await expect(page.getByTestId('airway-estimand')).toContainText('not proof of equal individual responses');
  await page.getByTestId('airway-estimand-common').click();
  await solveAirwayInteraction(page,page.getByTestId('airway-next'));
  await page.getByTestId('airway-followup-technical').click();
  await expect(page.getByTestId('airway-followup-feedback')).toContainText('targets another question');
  await expect(next).toBeDisabled();
  await page.getByTestId('airway-followup-drug').click();
  await expect(page.getByTestId('airway-followup-feedback')).toContainText('directly addresses your uncertainty');
  await next.click();
  await expect(page.getByTestId('airway-followup-report')).toContainText('Repeat the treated/control contrast');
  await expect(page.getByTestId('airway-report-count')).toHaveText('884');
  await expect(page.getByTestId('airway-transfer-report')).toContainText('Initial choices revised');
  await expect(page.getByTestId('airway-function-report')).toContainText('Repeat the RNA assay');await expect(page.getByTestId('airway-function-report')).toContainText('+50');await expect(page.getByTestId('airway-function-report')).toContainText('Final conclusion: conditional contribution');
  await page.reload();
  await expect(page.getByTestId('airway-report-count')).toHaveText('884');
  await expect(page.getByTestId('airway-function-report')).toContainText('Repeat the RNA assay');
  await page.getByTestId('language-toggle').getByRole('button',{name:'FR',exact:true}).click();
  await expect(page.getByTestId('airway-report-count')).toHaveText('884');
  await page.getByRole('button',{name:'Recommencer',exact:true}).click();
  await expect(page.getByTestId('airway-stage')).toHaveText('Question et plan');
});
test('Airway interpretation is independently accessible and mobile',async({page})=>{
  await page.setViewportSize({width:320,height:720});
  await page.goto('/multiomics/game/?lang=en');
  await page.getByRole('button',{name:'Interpret results',exact:true}).click();
  await expect(page).toHaveURL(/case=review/);
  await expect(page.getByTestId('airway-stage')).toHaveText('Analysis and results');
  await page.getByTestId('airway-plan-effect').selectOption({label:'2'});
  await page.getByRole('button',{name:'Fewer genes or the same',exact:true}).click();
  await page.getByTestId('airway-lock').click();
  const marker=page.getByTestId('airway-marker-transfer');
  await expect(marker.getByTestId('airway-marker-compare')).toHaveCount(0);
  await marker.getByTestId('airway-marker-keep').click();
  await expect(marker.getByTestId('airway-marker-feedback')).toContainText('does not waive');
  await marker.getByTestId('airway-marker-refit').click();
  await expect(marker.getByTestId('airway-marker-feedback')).toContainText('does not refit');
  await marker.getByTestId('airway-marker-exclude').focus();
  await page.keyboard.press('Space');
  await expect(marker.getByTestId('airway-marker-feedback')).toContainText('Correct: both conditions');
  await expect(marker.getByTestId('airway-marker-compare')).toContainText('2.63');
  await expect(marker.getByTestId('airway-marker-feedback')).toContainText('not calculated here');
  const menu=page.getByTestId('nav-toggle');
  const openLanguageMenu=async()=>{
    await expect(menu).toBeVisible();
    if(await menu.getAttribute('aria-expanded')!=='true') await menu.click();
    await expect(page.getByTestId('language-toggle')).toBeVisible();
  };
  await openLanguageMenu();
  await page.getByTestId('language-toggle').getByRole('button',{name:'FR',exact:true}).click();
  await expect(marker.getByTestId('airway-marker-feedback')).toContainText('Exact : les deux conditions');
  await expect(marker.getByTestId('airway-marker-compare')).toContainText('2,63');
  await marker.screenshot({path:'test-results/airway-pilot/320-fr-marker-transfer.png',animations:'disabled'});
  await openLanguageMenu();
  await page.getByTestId('language-toggle').getByRole('button',{name:'EN',exact:true}).click();
  await expect(page).toHaveURL(/case=review/);
  await page.reload();
  await expect(page.getByRole('button',{name:'Interpret results',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(marker.getByTestId('airway-marker-exclude')).toHaveAttribute('aria-pressed','true');
  await expect(marker.getByTestId('airway-marker-feedback')).toContainText('Correct: both conditions');
  await page.getByTestId('airway-next').click();
  await expect(page.getByTestId('airway-next')).toBeDisabled();
  await page.getByTestId('airway-estimand-common').click();
  await solveAirwayInteraction(page,page.getByTestId('airway-next'));
  await page.getByTestId('airway-next').click();
  await expect(page.getByTestId('airway-report-count')).toHaveText('258');
  await expect(page.getByTestId('airway-marker-selection')).toHaveText('CRISPLD2 meets your selection rule.');
  await expect(page.getByTestId('airway-estimand-report')).toContainText('interaction not established');
  await expect(page.getByTestId('airway-transfer-report')).toContainText('Initial choices revised after calculation');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
});

for(const lang of ['fr','en'])test('Airway BH practice transfers into the independent Game '+lang,async({page})=>{
  await page.goto('/multiomics/practice/?lang='+lang+'#airway-multiplicity');
  const section=page.locator('#airway-multiplicity'),link=section.getByTestId('airway-bh-game-transfer');
  await expect(link).toHaveCount(0);
  await section.getByRole('button',{name:'3',exact:true}).click();
  await expect(link).toHaveCount(0);
  await section.getByRole('button',{name:'1',exact:true}).click();
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/case=review/);
  await expect(page.getByTestId('airway-stage')).toHaveText(lang==='fr'?'Analyse et résultats':'Analysis and results');
  await page.getByRole('button',{name:lang==='fr'?'Étude Airway complète':'Full Airway study',exact:true}).click();
  await expect(page).not.toHaveURL(/case=review/);
  await expect(page.getByTestId('airway-stage')).toHaveText(lang==='fr'?'Question et plan':'Question and design');
  await page.getByRole('button',{name:lang==='fr'?'Interpréter les résultats':'Interpret results',exact:true}).click();
  await page.reload();
  await expect(page.getByTestId('airway-stage')).toHaveText(lang==='fr'?'Analyse et résultats':'Analysis and results');
});
test('Nutrimouse connects measured pairs, frozen fit and held-out report',async({page})=>{
 await page.goto('/multiomics/game/?lang=en');
 await page.getByRole('button',{name:'Full Nutrimouse study'}).click();
 const next=page.getByTestId('nutri-next');
 await expect(next).toBeDisabled();await page.getByRole('button',{name:'Added predictive information',exact:true}).click();await next.click();await expect(next).toBeDisabled();
 await page.getByTestId('nutri-position').click();await expect(page.getByTestId('nutri-join-matches')).toHaveText('0/30');await expect(next).toBeDisabled();const wrongR=await page.getByTestId('nutri-join-r').innerText();
 await page.getByTestId('nutri-id').click();await expect(page.getByTestId('nutri-join-matches')).toHaveText('30/30');await expect(page.getByTestId('nutri-join-r')).not.toHaveText(wrongR);
 await next.click();await page.getByTestId('nutri-leak').click();await expect(next).toBeDisabled();await expect(page.getByTestId('nutri-scale-n')).toHaveText('40');
 await page.getByTestId('nutri-split').click();await expect(page.getByTestId('nutri-scale-n')).toHaveText('30');await next.click();await expect(page.getByTestId('nutri-stage')).toHaveText('Fit on training');
 await expect(next).toBeDisabled();await expect(page.getByTestId('nutri-model')).toHaveCount(0);await page.getByTestId('nutri-predict-improve').click();await next.click();await expect(page.getByTestId('nutri-baseline')).toHaveText('0.497');await expect(page.getByTestId('nutri-model')).toHaveText('0.56');await expect(page.getByTestId('nutri-prediction-feedback')).toContainText('differs');await expect(page.getByTestId('nutri-rmse-baseline')).toHaveText('0.907');await expect(page.getByTestId('nutri-rmse-model')).toHaveText('0.785');
 await expect(page.getByTestId('nutri-loss-workspace')).toBeVisible();
 await expect(page.getByTestId('nutri-loss-delta')).toHaveText('0.063');await expect(page.locator('[data-loss-row]')).toHaveCount(10);
 await page.getByTestId('nutri-loss-rmse').click();await expect(page.getByTestId('nutri-loss-delta')).toHaveText('-0.122');
 await expect(page.getByTestId('nutri-loss-workspace')).toContainText('mean bar value is ΔMSE, not ΔRMSE');
 await page.getByTestId('nutri-loss-mae').click();await expect(page.getByTestId('nutri-loss-delta')).toHaveText('0.063');
 await page.setViewportSize({width:320,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
 await expect(next).toBeDisabled();await expect(page.getByTestId('nutri-omit-range')).toHaveCount(0);
 await page.getByTestId('nutri-omit-reversal').click();await expect(page.getByTestId('nutri-omit-feedback')).toContainText('Magnitude changes, not sign');await expect(next).toBeDisabled();
 await expect(page.getByTestId('nutri-omit-positive')).toHaveText('10/10');
 await page.getByTestId('nutri-omit-select').selectOption('40');await expect(page.getByTestId('nutri-omit-selected')).toContainText('0.01');
 await page.reload();await page.getByRole('button',{name:'Full Nutrimouse study'}).click();await expect(page.getByTestId('nutri-omit-reversal')).toHaveAttribute('aria-pressed','true');await expect(page.getByTestId('nutri-omit-select')).toHaveValue('40');
 await page.getByTestId('nutri-omit-stable').click();await expect(next).toBeDisabled();
 await page.getByTestId('nutri-omit-interpret-external').click();await expect(page.getByTestId('nutri-omit-interpret-feedback')).toContainText('previously examined holdout');await expect(next).toBeDisabled();
 await page.getByTestId('nutri-omit-interpret-exclude').click();await expect(page.getByTestId('nutri-omit-interpret-feedback')).toContainText('selects the result');await expect(next).toBeDisabled();
 await page.getByTestId('nutri-omit-interpret-local').click();await expect(next).toBeEnabled();
 await next.click();await expect(page.getByTestId('nutri-delta')).toHaveText('0.063');await expect(page.getByTestId('nutri-omit-report')).toContainText('reversal possible');await expect(page.getByTestId('nutri-omit-report')).toContainText('First interpretation: independent validation');
 // At 320px the shared language controls are inside the mobile menu.
 const menu=page.getByTestId('nav-toggle');await expect(menu).toBeVisible();
 if(await menu.getAttribute('aria-expanded')!=='true')await menu.click();
 await expect(menu).toHaveAttribute('aria-expanded','true');
 await expect(page.getByTestId('language-toggle')).toBeVisible();
 await page.getByTestId('language-toggle').getByRole('button',{name:'FR',exact:true}).click();
 await expect(page.locator('html')).toHaveAttribute('lang','fr');
 await expect(page.getByTestId('nutri-stage')).toHaveText('Rapport scientifique');
 await page.reload();await page.getByRole('button',{name:'Étude Nutrimouse complète'}).click();await expect(page.getByTestId('nutri-stage')).toHaveText('Rapport scientifique');await expect(page.getByTestId('nutri-omit-report')).toContainText('inversion possible');await expect(page.getByTestId('nutri-omit-report')).toContainText('Première interprétation : validation indépendante');
 if(await menu.getAttribute('aria-expanded')!=='true')await menu.click();
 await page.getByTestId('language-toggle').getByRole('button',{name:'EN',exact:true}).click();await expect(page.getByTestId('nutri-omit-report')).toContainText('reversal possible');
});

/** @type {[number, string, string][]} */
const airwayEvidenceConfigs=[[320,'fr','dark'],[390,'en','light'],[1280,'en','dark'],[1280,'fr','light']];
for(const [width,lang,theme] of airwayEvidenceConfigs){
 test(`Airway interaction evidence ${width} ${lang} ${theme}`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.addInitScript(theme=>localStorage.setItem('pk-theme',theme),theme);
  await page.goto('/multiomics/game/?lang='+lang);
  const c=page.getByTestId('airway-case'),next=page.getByTestId('airway-next');
  /** @param {string} name */
  const screenshot=async name=>{expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);await c.screenshot({path:`test-results/airway-pilot/${width}-${lang}-${theme}-${name}.png`,style:'[data-testid="site-header"] { visibility: hidden !important; }'});};
  // Measure actual viewport geometry after each navigation, with the shell visible.
  /** @param {import('@playwright/test').Locator} control */
  const navigate=async control=>{
   await expect(page.getByTestId('site-header')).toBeVisible();
   await control.click();
   const heading=page.getByTestId('airway-stage');await expect(heading).toBeFocused();
   await expect.poll(async()=>heading.evaluate(el=>{
    const header=document.querySelector('[data-testid="site-header"]');
    const progress=document.querySelector('[data-testid="airway-progress"]');
    if(!header||!progress)return false;
    const h=header.getBoundingClientRect(),p=progress.getBoundingClientRect(),r=el.getBoundingClientRect();
    return p.top>=Math.max(0,h.bottom)-1&&p.bottom<=r.top+1&&r.bottom<=window.innerHeight&&r.top>=h.bottom-1;
   })).toBe(true);
  };
  const advance=()=>navigate(next);
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  await screenshot('01-mission');
  const missionHeight=await c.evaluate(e=>e.getBoundingClientRect().height);
  console.log(`Airway ${width} ${lang} ${theme} mission height ${missionHeight}`);
  if(width===320)expect(missionHeight).toBeLessThan(1600);
  const hypothesis=page.getByRole('button',{name:lang==='fr'?'Variation technique':'Technical variation',exact:true});
  await hypothesis.focus();await page.keyboard.press('Enter');await advance();
  await expect(page.getByTestId('airway-stage')).toBeFocused();
  // A focused heading is not sufficient: ensure it is actually visible below the sticky shell.
  await expect.poll(async()=>page.getByTestId('airway-stage').evaluate(el=>{
    const rect=el.getBoundingClientRect(), header=document.querySelector('[data-testid="site-header"]')?.getBoundingClientRect();
    return rect.top>=Math.max(0,header?.bottom??0)-1 && rect.bottom<=window.innerHeight && rect.top<window.innerHeight/2;
  })).toBe(true);
  await page.screenshot({path:`test-results/airway-pilot/${width}-${lang}-${theme}-viewport-metadata.png`});
  await page.getByTestId('airway-inspect').click();
  await screenshot('02-wrong-map');
  await page.getByTestId('airway-register').click();
  await page.getByTestId('airway-map-0').selectOption('0');
  await page.getByTestId('airway-verify').click();
  await expect(page.getByTestId('airway-qc-result')).toContainText('4/4');
  await expect(page.getByTestId('airway-qc-result')).not.toContainText(lang==='fr'?'Seule la traçabilité':'Verify assignments using');
  await expect(c.getByTestId('airway-qc-feedback')).toHaveCount(0);
  await expect(next).toBeDisabled();
  await c.getByTestId('airway-qc-low-sd').click();await expect(next).toBeDisabled();
  await expect(c.getByTestId('airway-qc-feedback')).toContainText(lang==='fr'?'À réviser':'Revise your choice');
  await expect(c.getByTestId('airway-qc-feedback')).toContainText(lang==='fr'?'Un appariement incorrect peut donner une dispersion plus faible':'An incorrect assignment can yield lower spread');
  await screenshot('03a-qc-wrong');
  await c.getByTestId('airway-qc-tracking').click();await expect(next).toBeEnabled();
  await expect(c.getByTestId('airway-qc-feedback')).toContainText(lang==='fr'?'Justifié':'Justified');
  await screenshot('03-correct-map');
  const mappingHeight=await c.evaluate(e=>e.getBoundingClientRect().height);
  console.log(`Airway ${width} ${lang} ${theme} corrected map height ${mappingHeight}`);
  if(width===320){const qcHeight=await c.getByTestId('airway-qc-decision').evaluate(e=>e.getBoundingClientRect().height);expect(qcHeight).toBeLessThan(850);expect(mappingHeight-qcHeight).toBeLessThan(3200);}
  await advance();
  await page.getByTestId('airway-unpaired').click();await screenshot('04-model');
  await page.getByTestId('airway-paired').click();
  await c.getByRole('button',{name:lang==='fr'?'Non':'No',exact:true}).click();
  await c.getByRole('button',{name:lang==='fr'?'Tester':'Test',exact:true}).click();
  await screenshot('05-batch');await page.getByTestId('cross-batches').check();
  await advance();await screenshot('06-plan');
  await page.getByTestId('airway-plan-q').selectOption('0');
  await page.getByTestId('airway-plan-effect').selectOption('2');
  await c.getByRole('button',{name:lang==='fr'?'Plus de gènes':'More genes',exact:true}).click();
  await page.getByTestId('airway-lock').click();await screenshot('07-frozen');
  await advance();await expect(next).toBeDisabled();await c.getByTestId('airway-estimand-interaction').click();await expect(next).toBeDisabled();await expect(c.getByTestId('airway-estimand')).toContainText(lang==='fr'?'aucun degré de liberté résiduel':'no residual degrees of freedom');await c.getByTestId('airway-estimand-common').click();await solveAirwayInteraction(c,next);await c.getByTestId('airway-functional-transfer').screenshot({path:`test-results/airway-pilot/${width}-${lang}-${theme}-functional-transfer.png`,animations:'disabled',style:'[data-testid="site-header"] { visibility: hidden !important; }'});await c.getByTestId('airway-followup-cell').click();await expect(next).toBeDisabled();await screenshot('08a-alternative-followup');await c.getByTestId('airway-followup-technical').click();await expect(next).toBeEnabled();await screenshot('08-sensitivity');await advance();await expect(c.getByTestId('airway-followup-report')).toContainText(lang==='fr'?'Auditer les bibliothèques':'Audit libraries');
  await expect(c.getByTestId('airway-qc-report')).toContainText('4/4');
  const report=c.getByTestId('airway-report'),rubric=report.getByTestId('airway-report-rubric');
  const discordance=report.getByTestId('airway-discordance-transfer');
  await expect(report.getByTestId('airway-synthesis-pending')).toBeVisible();
  await expect(report.locator('textarea')).toHaveCount(0);
  await discordance.getByRole('button',{name:lang==='fr'?'Rejeter le contraste ARN':'Discard the RNA contrast',exact:true}).click();
  await expect(discordance.getByRole('status')).toContainText(lang==='fr'?'Révisez votre choix':'Revise your choice');
  await expect(report.locator('textarea')).toHaveCount(0);
  await screenshot('09a-discordance-wrong');
  await page.reload();
  await expect(discordance.getByRole('button',{name:lang==='fr'?'Rejeter le contraste ARN':'Discard the RNA contrast',exact:true})).toHaveAttribute('aria-pressed','true');
  await discordance.getByRole('button',{name:lang==='fr'?'Vérifier qualité, délai et appariement':'Check quality, timing and matching',exact:true}).click();
  await expect(discordance.getByTestId('airway-discordance-revision')).toContainText(lang==='fr'?'oui':'yes');
  await expect(report.getByTestId('airway-synthesis-pending')).toHaveCount(0);
  await screenshot('09b-discordance-corrected');
  const simulations=report.locator('details summary').filter({hasText:lang==='fr'?'Revoir les calculs et choix des deux simulations':'Review calculations and choices from both simulations'});
  await expect(simulations).toHaveCount(1);
  await expect(simulations.locator('..')).not.toHaveAttribute('open','');
  await simulations.focus();await simulations.press('Enter');
  await expect(simulations.locator('..')).toHaveAttribute('open','');
  await simulations.press('Enter');
  await expect(simulations.locator('..')).not.toHaveAttribute('open','');
  await report.locator('details summary').filter({hasText:lang==='fr'?'Comparer avec les éléments de référence':'Compare with reference interpretation'}).click();
  await expect(report).toContainText(lang==='fr'?'Rédigez d’abord':'Draft your interpretation first');
  await expect(rubric).toHaveCount(0);
  const draft=lang==='fr'?'Expression de CRISPLD2, pas de preuve clinique.':'CRISPLD2 expression, no clinical proof.';
  await report.locator('textarea').fill(draft);
  await expect(rubric).toBeVisible();await expect(rubric.locator('li')).toHaveCount(4);
  const labels=lang==='fr'?['Observation','Interprétation','Incertitude','Validation']:['Observation','Interpretation','Uncertainty','Validation'];
  for(let i=0;i<4;i++)await expect(rubric.locator('li').nth(i)).toContainText(labels[i]+':'.replace(':',lang==='fr'?' :':':'));
  await screenshot('09-report');await rubric.scrollIntoViewIfNeeded();
  await page.screenshot({path:`test-results/airway-pilot/${width}-${lang}-${theme}-viewport-rubric.png`});
  await page.reload();await expect(report.locator('textarea')).toHaveValue(draft);
  await expect(discordance.getByTestId('airway-discordance-revision')).toContainText(lang==='fr'?'oui':'yes');
  await report.locator('details summary').filter({hasText:lang==='fr'?'Comparer avec les éléments de référence':'Compare with reference interpretation'}).click();await expect(rubric).toBeVisible();
  await report.locator('textarea').fill('');await expect(rubric).toHaveCount(0);
  await navigate(page.getByTestId('airway-back'));
  await advance();
  await expect(report.getByTestId('airway-synthesis-pending')).toBeVisible();
  await expect(discordance.locator('[aria-pressed="true"]')).toHaveCount(0);
  await navigate(page.getByTestId('airway-reset'));
  await expect(next).toBeDisabled();
  await page.screenshot({path:`test-results/airway-pilot/${width}-${lang}-${theme}-viewport-reset.png`});
 });
}

for(const [width,lang,theme] of airwayEvidenceConfigs){
 test(`Nutrimouse investigation evidence ${width} ${lang} ${theme}`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.addInitScript(theme=>localStorage.setItem('pk-theme',theme),theme);
  await page.goto('/multiomics/game/?lang='+lang);
  await page.getByRole('button',{name:lang==='fr'?'Étude Nutrimouse complète':'Full Nutrimouse study',exact:true}).click();
  const c=page.getByTestId('nutrimouse-case'),next=page.getByTestId('nutri-next'),stage=page.getByTestId('nutri-stage');
  /** @param {string} name */
  const capture=async name=>{
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
   console.log(`Nutrimouse ${width} ${lang} ${theme} ${name} height ${await c.evaluate(e=>e.getBoundingClientRect().height)}`);
   await c.screenshot({path:`test-results/nutrimouse-pilot/${width}-${lang}-${theme}-${name}.png`,style:'[data-testid="site-header"] { visibility: hidden !important; }'});
  };
  /** @param {string} name */
  const advance=async name=>{
   await next.click();await expect(stage).toBeFocused();
   await expect.poll(async()=>stage.evaluate(el=>{
    const rect=el.getBoundingClientRect(),header=document.querySelector('[data-testid="site-header"]')?.getBoundingClientRect();
    return rect.top>=Math.max(0,header?.bottom??0)-1&&rect.bottom<=window.innerHeight&&rect.top<window.innerHeight/2;
   })).toBe(true);
   if(name==='join'||name==='report')await page.screenshot({path:`test-results/nutrimouse-pilot/${width}-${lang}-${theme}-viewport-${name}.png`});
  };
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  await capture('01-mission');
  await expect(next).toBeDisabled();
  const hypothesis=c.getByRole('button',{name:lang==='fr'?'Association liée au régime ou au génotype':'Association driven by diet or genotype',exact:true});
  await hypothesis.focus();await page.keyboard.press('Enter');await advance('join');
  await page.getByTestId('nutri-position').click();await expect(page.getByTestId('nutri-join-matches')).toHaveText('0/30');
  await expect(next).toBeDisabled();await capture('02-wrong-join');
  await page.getByTestId('nutri-id').click();await expect(page.getByTestId('nutri-join-matches')).toHaveText('30/30');
  await capture('03-verified-join');await advance('split');
  await page.getByTestId('nutri-leak').click();await expect(page.getByTestId('nutri-scale-n')).toHaveText('40');await expect(next).toBeDisabled();
  await expect(page.getByTestId('nutri-model')).toHaveCount(0);await capture('04-global-scale');
  await page.getByTestId('nutri-split').click();await expect(page.getByTestId('nutri-scale-n')).toHaveText('30');await capture('05-train-scale');await advance('fit');
  await expect(next).toBeDisabled();await expect(page.getByTestId('nutri-model')).toHaveCount(0);
  await page.getByTestId(lang==='fr'?'nutri-predict-worse':'nutri-predict-improve').click();await capture('06-prediction');await advance('holdout');
  await expect(page.getByTestId('nutri-prediction-feedback')).toContainText(lang==='fr'?'correspond':'differs');
  await expect(page.getByTestId('nutri-loss-delta')).toHaveText(lang==='fr'?'0,063':'0.063');
  await capture('07-mae');await page.getByTestId('nutri-loss-rmse').click();
  await expect(page.getByTestId('nutri-loss-delta')).toHaveText(lang==='fr'?'-0,122':'-0.122');await capture('08-rmse');
  const predictions=c.getByTestId('nutri-individual-predictions');
  await predictions.locator(':scope > summary').click();
  if(width<=600){
   const rows=predictions.locator('.animal-record');
   await expect(rows).toHaveCount(10);await rows.first().locator('summary').click();
   await expect(rows.first().locator('dd')).toHaveCount(4);await expect(rows.first().locator('dd').first()).toBeVisible();
   expect(await rows.first().locator('dl>div').evaluateAll(elements=>elements.every(el=>{
    const dt=el.querySelector('dt')?.getBoundingClientRect(),dd=el.querySelector('dd')?.getBoundingClientRect();
    return !!dt&&!!dd&&dt.right<=dd.left+1;
   }))).toBe(true);
  }else await expect(predictions.locator('tbody tr')).toHaveCount(10);
  await capture('09-individual-predictions');
  await predictions.locator(':scope > summary').click();
  const losses=c.getByTestId('nutri-individual-losses');await losses.locator(':scope > summary').click();
  if(width<=600){
   await expect(losses.locator('.animal-record')).toHaveCount(10);
   await losses.locator('.animal-record').first().locator('summary').click();
   await expect(losses.locator('.animal-record').first().locator('dd').first()).toBeVisible();
  }else await expect(losses.locator('tbody tr')).toHaveCount(10);
  await capture('09b-individual-losses');await expect(next).toBeDisabled();await expect(c.getByTestId('nutri-omit-range')).toHaveCount(0);
  await c.getByTestId('nutri-omit-reversal').click();await expect(next).toBeDisabled();await expect(c.getByTestId('nutri-omit-positive')).toHaveText('10/10');
  await c.getByTestId('nutri-omit-select').selectOption('36');await expect(c.getByTestId('nutri-omit-selected')).toContainText(lang==='fr'?'0,141':'0.141');
  await c.getByTestId('nutri-omit-select').selectOption('40');await expect(c.getByTestId('nutri-omit-selected')).toContainText(lang==='fr'?'0,01':'0.01');
  await c.getByTestId('nutri-omission').locator('details summary').click();await expect(c.locator('[data-omit-row]')).toHaveCount(10);
  await c.getByTestId('nutri-omission').screenshot({path:`test-results/nutrimouse-pilot/${width}-${lang}-${theme}-omission-wrong.png`,style:'[data-testid="site-header"] { visibility: hidden !important; }'});
  await c.getByTestId('nutri-omit-stable').click();await c.getByTestId('nutri-omit-interpret-exclude').click();await expect(next).toBeDisabled();
  await c.getByTestId('nutri-omit-interpret-local').click();await expect(next).toBeEnabled();
  await c.getByTestId('nutri-omission').screenshot({path:`test-results/nutrimouse-pilot/${width}-${lang}-${theme}-omission-correct.png`,style:'[data-testid="site-header"] { visibility: hidden !important; }'});await capture('09c-omission');await advance('report');
  await expect(c.getByTestId('nutri-omit-report')).toContainText(lang==='fr'?'exclusion après inspection':'exclusion after inspection');
  await c.locator('.report summary').click();await expect(c.locator('.report')).toContainText(lang==='fr'?'Rédigez d’abord':'Draft your conclusion first');
  await c.locator('textarea').fill(lang==='fr'?'La MAE augmente et la RMSE diminue. Il faut une cohorte indépendante.':'MAE increases, RMSE decreases. An independent cohort is needed.');
  await capture('10-report');
  const transfer=c.getByTestId('nutri-diet-transfer'),openTransfer=c.getByTestId('nutri-diet-details').locator('summary');
  await openTransfer.click();await transfer.getByTestId('nutri-diet-independent').click();
  await expect(transfer.getByTestId('nutri-diet-feedback')).toContainText(lang==='fr'?'rompent les paires':'break mouse-level pairing');
  await expect(transfer.getByTestId('nutri-diet-counts')).toHaveCount(0);
  await transfer.getByTestId('nutri-diet-reuse').click();await expect(transfer.getByTestId('nutri-diet-feedback')).toContainText('30/10');
  await transfer.getByTestId('nutri-diet-diet').click();await expect(transfer.getByTestId('nutri-diet-counts')).toContainText('32');await expect(transfer.getByTestId('nutri-diet-counts')).toContainText('8');
  const groups=transfer.locator('[data-diet-group]');await expect(groups).toHaveCount(5);await expect(transfer.locator('[data-mouse-dot]')).toHaveCount(40);await expect(transfer.locator('[data-fit="yes"]')).toHaveCount(0);
  await transfer.getByTestId('nutri-pre-all').click();await expect(transfer.getByTestId('nutri-pre-feedback')).toContainText('40');await expect(transfer.locator('[data-fit="yes"]')).toHaveCount(5);await expect(transfer.getByTestId('nutri-diet-report')).toHaveCount(0);
  await transfer.getByTestId('nutri-pre-test').click();await expect(transfer.getByTestId('nutri-pre-feedback')).toContainText('8');await expect(transfer.locator('[data-fit="yes"]')).toHaveCount(1);await expect(transfer.locator('[data-diet-group="5"]')).toHaveAttribute('data-fit','yes');await expect(transfer.getByTestId('nutri-diet-report')).toHaveCount(0);
  await transfer.screenshot({path:`test-results/nutrimouse-pilot/${width}-${lang}-${theme}-diet-wrong.png`,style:'[data-testid="site-header"] { visibility: hidden !important; }'});
  await transfer.getByTestId('nutri-pre-train').click();await expect(transfer.locator('[data-fit="yes"]')).toHaveCount(4);await expect(transfer.locator('[data-diet-group="5"]')).toHaveAttribute('data-fit','no');const report=transfer.getByTestId('nutri-diet-report');await expect(report).toContainText(lang==='fr'?'Ajuster sur les 40 souris':'Fit on all 40 mice');
  await expect(report).toContainText(lang==='fr'?'Séparer les blocs indépendamment':'Split blocks independently');await expect(report).toContainText(lang==='fr'?'Aucun score prédictif calculé':'No predictive score computed');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
  await transfer.screenshot({path:`test-results/nutrimouse-pilot/${width}-${lang}-${theme}-diet-correct.png`,style:'[data-testid="site-header"] { visibility: hidden !important; }'});
  await page.reload();
  await page.getByRole('button',{name:lang==='fr'?'Étude Nutrimouse complète':'Full Nutrimouse study',exact:true}).click();
  await expect(c.locator('textarea')).not.toHaveValue('');
  await openTransfer.click();await expect(report).toBeVisible();await expect(transfer.getByTestId('nutri-pre-train')).toHaveAttribute('aria-pressed','true');
  await transfer.getByTestId('nutri-diet-reuse').click();await expect(report).toHaveCount(0);await transfer.getByTestId('nutri-diet-diet').click();await expect(report).toHaveCount(0);
  await transfer.getByTestId('nutri-diet-reset').click();await expect(transfer.getByTestId('nutri-diet-counts')).toHaveCount(0);
 });
}

for(const [width,lang,theme] of airwayEvidenceConfigs){
 test(`Nutrimouse native multivariate replay ${width} ${lang} ${theme}`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.addInitScript(({theme})=>{localStorage.setItem('pk-theme',theme);localStorage.setItem('mo-nutrimouse-case-v2',JSON.stringify({step:5,hypothesis:'added',join:'id',split:'animal',prediction:'improve',omitPrediction:'stable',omitFirst:'stable',omitInterpretation:'local',omitInterpretationFirst:'local',conclusion:'MAE and RMSE disagree.'}));},{theme});
  await page.goto('/multiomics/game/?lang='+lang+'&case=nutrimouse');
  await page.getByTestId('nutri-open-integration').click();
  const c=page.getByTestId('nutri-integration');
  /** @param {string} name */
  const capture=async name=>{
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
   await c.screenshot({path:`test-results/nutrimouse-pilot/${width}-${lang}-${theme}-native-${name}.png`,style:'[data-testid="site-header"] { visibility: hidden !important; }'});
  };
  await expect(page.getByTestId('nutri-d-ber')).toHaveCount(0);await capture('01-predict');
  await page.getByTestId('nutri-d-predict-gain').click();await page.getByTestId('nutri-d-lock').click();
  await page.getByTestId('nutri-d-arm-rna').click();await expect(page.getByTestId('nutri-d-ber')).toHaveText('5 %');
  await page.getByTestId('nutri-d-arm-lipid').click();await expect(page.getByTestId('nutri-integration-next')).toBeDisabled();
  await page.getByTestId('nutri-d-arm-broken').click();await expect(page.getByTestId('nutri-d-ber')).toHaveText('10 %');await expect(page.getByTestId('nutri-d-delta')).toHaveText('5 pp');
  await capture('02-ablation');await page.getByTestId('nutri-integration-next').click();
  await expect(page.getByTestId('nutri-m-geno')).toHaveCount(0);await capture('03-mofa-predict');
  await page.getByTestId('nutri-m-predict-vanish').click();await page.getByTestId('nutri-m-lock').click();
  await page.getByTestId('nutri-m-arm-broken').click();await expect(page.getByTestId('nutri-m-geno')).toHaveText(lang==='fr'?'55,68 %':'55.68 %');await capture('04-broken');
  await page.getByTestId('nutri-m-arm-scaled').click();await expect(page.getByTestId('nutri-m-geno')).toHaveText(lang==='fr'?'93,59 %':'93.59 %');await capture('05-scaled');
  await page.getByTestId('nutri-integration-next').click();await c.locator('details summary').click();await expect(c).toContainText(lang==='fr'?'Rédigez d’abord':'Draft your synthesis first');
  await page.getByTestId('nutri-integration-conclusion').fill('No robust synergy; independent cohort.');await capture('06-synthesis');
 });
}

for(const lang of ['fr','en'])test('Airway cell QC choice and downstream recovery '+lang,async({page})=>{
 await page.setViewportSize({width:lang==='fr'?320:390,height:900});
 await page.goto('/multiomics/game/?lang='+lang);
 const c=page.getByTestId('airway-case'),next=c.getByTestId('airway-next');
 await c.getByRole('button',{name:lang==='fr'?'Différences entre lignées':'Differences between cell lines',exact:true}).click();
 await next.click();await c.getByTestId('airway-inspect').click();
 await c.getByTestId('airway-map-0').selectOption('0');await c.getByTestId('airway-verify').click();
 await expect(next).toBeDisabled();
 await c.getByTestId('airway-qc-interaction').click();await expect(next).toBeDisabled();
 await expect(c.getByTestId('airway-qc-feedback')).toContainText(lang==='fr'?'saturé':'saturated');
 await c.getByTestId('airway-qc-vary').click();await expect(next).toBeEnabled();
 await page.reload();await expect(next).toBeEnabled();await next.click();
 await c.getByTestId('airway-paired').click();await expect(next).toBeEnabled();
 await c.getByTestId('airway-back').click();
 await c.getByTestId('airway-map-0').selectOption('1');await expect(next).toBeDisabled();
 await expect(c.getByTestId('airway-qc-decision')).toHaveCount(0);
 await c.getByTestId('airway-map-0').selectOption('0');await c.getByTestId('airway-verify').click();
 await expect(next).toBeDisabled();await c.getByTestId('airway-qc-vary').click();await next.click();
 await expect(next).toBeDisabled();
 await c.getByTestId('airway-reset').click();await expect(next).toBeDisabled();
});

for(const lang of ['fr','en'])test('Airway QC context follows the selected hypothesis '+lang,async({page})=>{
 await page.goto('/multiomics/game/?lang='+lang);
 const c=page.getByTestId('airway-case'),next=c.getByTestId('airway-next');
 const cases=[
  [lang==='fr'?'Réponse au médicament':'Drug response',lang==='fr'?'interpréter le sens des écarts':'interpreting the direction of differences'],
  [lang==='fr'?'Différences entre lignées':'Differences between cell lines',lang==='fr'?'comparer les amplitudes entre lignées':'comparing magnitudes across cell lines'],
  [lang==='fr'?'Variation technique':'Technical variation',lang==='fr'?'La dispersion suffit-elle':'Is spread enough']
 ];
 for(const [label,prompt] of cases){
  await c.getByRole('button',{name:label,exact:true}).click();
  await next.click();
  await expect(c.getByTestId('airway-qc-context')).toHaveCount(0);
  await c.getByTestId('airway-inspect').click();
  await expect(c.getByTestId('airway-qc-context')).toContainText(prompt);
  await expect(c.getByTestId('airway-qc-feedback')).toHaveCount(0);
  await c.getByTestId('airway-reset').click();
  await expect(next).toBeDisabled();
 }
});

for(const [width,lang,theme] of airwayEvidenceConfigs){
 test(`Airway matrix practice ${width} ${lang} ${theme}`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.addInitScript(theme=>localStorage.setItem('pk-theme',theme),theme);
  await page.goto('/multiomics/practice/?lang='+lang);
  const c=page.locator('#airway-design-rank'), answer=c.getByTestId('airway-rank-answer'), check=c.getByTestId('airway-rank-check'), matrix=c.getByTestId('airway-rank-matrix');
  await c.locator('input[value="interaction"]').check();
  await answer.fill('x');await check.click();await expect(c.getByTestId('airway-rank-invalid')).toBeVisible();await expect(matrix).toHaveCount(0);
  await answer.fill('0');await check.click();await expect(matrix).toHaveAttribute('data-rank','8');await expect(matrix).toHaveAttribute('data-df','0');
  await expect(matrix.locator('tbody tr')).toHaveCount(8);await expect(matrix.locator('tbody tr').last().locator('td')).toHaveText(['1','0','0','1','1','0','0','1']);
  await expect(c.getByTestId('airway-rank-report')).toHaveCount(0);
  expect(await matrix.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  await matrix.screenshot({path:`test-results/airway-pilot/${width}-${lang}-${theme}-practice-matrix-interaction.png`,style:'[data-testid="site-header"] { visibility: hidden !important; }'});
  await c.locator('input[value="unpaired"]').check();await answer.fill('6');await check.click();await expect(matrix).toHaveAttribute('data-df','6');
  await c.locator('input[value="paired"]').check();await answer.fill('5');await check.click();await expect(c.getByTestId('airway-rank-report')).toHaveCount(0);await expect(matrix).toHaveAttribute('data-rank','5');
  await answer.fill('3');await check.click();await expect(c.getByTestId('airway-rank-report')).toContainText('~ subject_id * condition, df = 0');await expect(c.getByTestId('airway-rank-report')).toContainText('~ subject_id + condition, df = 3');
  await matrix.screenshot({path:`test-results/airway-pilot/${width}-${lang}-${theme}-practice-matrix-paired.png`,style:'[data-testid="site-header"] { visibility: hidden !important; }'});
  await page.reload();await expect(c.getByTestId('airway-rank-report')).toContainText('~ subject_id * condition, df = 0');
  await page.goto('/multiomics/practice/?lang='+(lang==='fr'?'en':'fr'));await expect(c.getByTestId('airway-rank-report')).toContainText('~ subject_id * condition, df = 0');
  await c.getByTestId('airway-rank-reset').click();await expect(matrix).toHaveCount(0);await expect(c.getByTestId('airway-rank-report')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
 });
}
