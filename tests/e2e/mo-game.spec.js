import {test, expect} from '@playwright/test';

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
  await next.click();
  await expect(next).toBeDisabled();
  await page.getByTestId('airway-repair').click();
  await next.click();
  await page.getByTestId('airway-unpaired').click();
  await expect(next).toBeDisabled();
  await page.getByTestId('airway-paired').click();
  await next.click();
  await page.getByTestId('volcano-q').selectOption({label:'0.01'});
  await page.getByTestId('volcano-effect').selectOption({label:'1'});
  await expect(page.getByTestId('volcano-selected')).toHaveText('884');
  await next.click();
  await expect(page.getByTestId('airway-stage')).toHaveText('Sensitivity and limitations');
  await next.click();
  await expect(page.getByTestId('airway-report-count')).toHaveText('884');
  await page.reload();
  await expect(page.getByTestId('airway-report-count')).toHaveText('884');
  await page.getByTestId('language-toggle').getByRole('button',{name:'FR',exact:true}).click();
  await expect(page.getByTestId('airway-report-count')).toHaveText('884');
  await page.getByRole('button',{name:'Recommencer',exact:true}).click();
  await expect(page.getByTestId('airway-stage')).toHaveText('Question et plan');
});
test('Airway interpretation is independently accessible and mobile',async({page})=>{
  await page.setViewportSize({width:320,height:720});
  await page.goto('/multiomics/game/?lang=en');
  await page.getByRole('button',{name:'Interpret results',exact:true}).click();
  await expect(page.getByTestId('airway-stage')).toHaveText('Analysis and results');
  await page.getByTestId('volcano-effect').selectOption({label:'2'});
  await page.getByTestId('airway-next').click();
  await page.getByTestId('airway-next').click();
  await expect(page.getByTestId('airway-report-count')).toHaveText('258');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
});

test('Nutrimouse connects measured pairs, frozen fit and held-out report',async({page})=>{
 await page.goto('/multiomics/game/?lang=en');
 await page.getByRole('button',{name:'Full Nutrimouse study'}).click();
 const next=page.getByTestId('nutri-next');
 await next.click();await expect(next).toBeDisabled();
 await page.locator('[data-testid="nutrimouse-case"] input[type="checkbox"]').check();
 await next.click();await page.getByTestId('nutri-leak').click();await expect(next).toBeDisabled();
 await page.getByTestId('nutri-split').click();await next.click();await expect(page.getByTestId('nutri-stage')).toHaveText('Fit on training');
 await next.click();await expect(page.getByTestId('nutri-baseline')).toHaveText('0.497');await expect(page.getByTestId('nutri-model')).toHaveText('0.56');await expect(page.getByTestId('nutri-rmse-baseline')).toHaveText('0.907');await expect(page.getByTestId('nutri-rmse-model')).toHaveText('0.785');
 await expect(page.getByTestId('nutri-loss-workspace')).toBeVisible();
 await expect(page.getByTestId('nutri-loss-delta')).toHaveText('0.063');await expect(page.locator('[data-loss-row]')).toHaveCount(10);
 await page.getByTestId('nutri-loss-rmse').click();await expect(page.getByTestId('nutri-loss-delta')).toHaveText('-0.122');
 await expect(page.getByTestId('nutri-loss-workspace')).toContainText('mean bar value is ΔMSE, not ΔRMSE');
 await page.getByTestId('nutri-loss-mae').click();await expect(page.getByTestId('nutri-loss-delta')).toHaveText('0.063');
 await page.setViewportSize({width:320,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
 await next.click();await expect(page.getByTestId('nutri-delta')).toHaveText('0.063');
 // At 320px the shared language controls are inside the mobile menu.
 const menu=page.getByTestId('nav-toggle');await expect(menu).toBeVisible();
 if(await menu.getAttribute('aria-expanded')!=='true')await menu.click();
 await expect(menu).toHaveAttribute('aria-expanded','true');
 await expect(page.getByTestId('language-toggle')).toBeVisible();
 await page.getByTestId('language-toggle').getByRole('button',{name:'FR',exact:true}).click();
 await expect(page.locator('html')).toHaveAttribute('lang','fr');
 await expect(page.getByTestId('nutri-stage')).toHaveText('Rapport scientifique');
 await page.reload();await page.getByRole('button',{name:'Étude Nutrimouse complète'}).click();await expect(page.getByTestId('nutri-stage')).toHaveText('Rapport scientifique');
});
