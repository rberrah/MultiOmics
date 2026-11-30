import {test, expect} from '@playwright/test';

test('independent omics practice, worked answers and in-place FR/EN', async ({page}) => {
  await page.goto('/multiomics/practice/?lang=en');
  await expect(page.getByRole('heading',{name:'Practice',exact:true})).toBeVisible();
  const answers=page.locator('.exercise > details');
  await expect(answers).toHaveCount(3);
  await answers.first().locator('summary').click();
  await expect(answers.first()).toContainText('Four, not eight.');
  await expect(answers.first()).toHaveAttribute('open','');
  await page.getByTestId('language-toggle').getByRole('button',{name:'FR',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Exercices',exact:true})).toBeVisible();
  await expect(answers.first()).toHaveAttribute('open','');
  await expect(answers.first()).toContainText('Quatre, et non huit.');
  await expect(answers.nth(1)).not.toHaveAttribute('open','');
  await page.getByRole('link',{name:'Retour à Omics Explain'}).click();
  await expect(page.getByRole('link',{name:'Faire les exercices'})).toBeVisible();
});


test('PCA mechanism: scale, standardize, optimize, switch locale', async ({page})=>{
 await page.setViewportSize({width:320,height:900});
 await page.goto('/multiomics/learn/?lang=en#pca-mechanism');
 const lab=page.getByTestId('pca-teaching');
 await expect(lab.getByRole('heading',{name:'PCA: from matrix to components'})).toBeVisible();
 const initial=await lab.getByTestId('pca-optimal').textContent();
 await lab.getByTestId('pca-scale').fill('5');
 await expect(lab.getByTestId('pca-optimal')).not.toHaveText(initial??'');
 await lab.getByTestId('pca-standardize').check();
 const standardized=await lab.getByTestId('pca-optimal').textContent();
 await lab.getByTestId('pca-scale').fill('1');
 await expect(lab.getByTestId('pca-optimal')).toHaveText(standardized??'');
 await lab.getByRole('button',{name:'Align with PC1'}).click();
 await expect(lab.getByTestId('pca-retained')).toHaveText(standardized??'');
 const burger=page.getByTestId('nav-toggle');
 await expect(burger).toBeVisible();
 await burger.click();
 await expect(burger).toHaveAttribute('aria-expanded','true');
 await expect(page.getByTestId('language-toggle')).toBeVisible();
 await page.getByTestId('language-toggle').getByRole('button',{name:'FR',exact:true}).click();
 await expect(lab.getByRole('heading',{name:'ACP : de la matrice aux composantes'})).toBeVisible();
 await expect(lab.getByTestId('pca-standardize')).toBeChecked();
 await expect(lab.getByTestId('pca-angle')).toHaveValue('0');
 if(await burger.getAttribute('aria-expanded')==='true') await burger.click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();
});


test('PLS mechanism: target covariance, scale and optimum', async ({page})=>{
 await page.setViewportSize({width:320,height:900});
 await page.goto('/multiomics/learn/?lang=en#pls-mechanism');
 const lab=page.getByTestId('pls-teaching');
 await expect(lab.getByTestId('pca-cov')).toHaveText('0');
 await lab.getByRole('button',{name:'Align with PLS'}).click();
 await expect(lab.getByTestId('pls-cov')).toHaveText(await lab.getByTestId('pls-max').textContent()??'');
 await lab.getByTestId('pls-mix').fill('1');
 await expect(lab.getByTestId('pca-cov')).not.toHaveText('0');
 await lab.getByTestId('pls-standardized').check();
 await expect(lab.getByTestId('pca-cov')).toHaveCount(0);
 const m=await lab.getByTestId('pls-max').textContent();
 await lab.getByTestId('pls-scale').fill('5');
 await expect(lab.getByTestId('pls-max')).toHaveText(m??'');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();
});


test('Sparse PLS mechanism: threshold, selected features and empty solution', async ({page})=>{
 await page.setViewportSize({width:320,height:900});
 await page.goto('/multiomics/learn/?lang=en#sparse-pls-mechanism');
 const lab=page.getByTestId('sparse-pls-teaching');
 await expect(lab.getByTestId('sparse-selected')).toHaveText('2');
 await lab.getByTestId('sparse-penalty').fill('0');
 await expect(lab.getByTestId('sparse-selected')).toHaveText('3');
 await lab.getByTestId('sparse-penalty').fill('1');
 await expect(lab.getByTestId('sparse-selected')).toHaveText('0');
 await lab.getByTestId('sparse-penalty').fill('0.35');
 await lab.getByTestId('sparse-scale').fill('5');
 await expect(lab.getByTestId('sparse-selected')).toHaveText('2');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();
});


test('DIABLO mechanism: supervised and shared signals, wrong pairing', async ({page})=>{
 await page.setViewportSize({width:320,height:900});
 await page.goto('/multiomics/learn/?lang=en#diablo-mechanism');
 const lab=page.getByTestId('diablo-teaching');
 await lab.getByTestId('diablo-design').fill('0');
 await expect(lab.getByTestId('diablo-best')).toHaveText('A1/B1');
 await lab.getByTestId('diablo-design').fill('1');
 await expect(lab.getByTestId('diablo-best')).toHaveText('A2/B2');
 await lab.getByTestId('diablo-mispair').check();
 await expect(lab.getByRole('status')).toContainText('Invalid pairing');
 await expect(lab.getByTestId('diablo-best')).not.toHaveText('A2/B2');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();
});


test('MOFA mechanism: block-specific factor and zero-variance guard', async ({page})=>{
 await page.setViewportSize({width:320,height:900});
 await page.goto('/multiomics/learn/?lang=en#mofa-mechanism');
 const lab=page.getByTestId('mofa-teaching');
 const a=await lab.getByTestId('mofa-r2-0').textContent(), b=await lab.getByTestId('mofa-r2-1').textContent();
 await lab.getByTestId('mofa-use-private').uncheck();
 await expect(lab.getByTestId('mofa-r2-0')).not.toHaveText(a??'');
 await expect(lab.getByTestId('mofa-r2-1')).toHaveText(b??'');
 await lab.getByTestId('mofa-view').selectOption({label:'B'});
 await lab.getByTestId('mofa-shared').fill('0');
 await lab.getByTestId('mofa-noise').fill('0');
 await expect(lab.getByTestId('mofa-r2-1')).toHaveText('—');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();
});


test('Native Nutrimouse evidence: no synergy claim, scenario and linked case',async({page})=>{
 await page.setViewportSize({width:320,height:900});
 await page.goto('/multiomics/learn/?lang=en#nutrimouse-native-evidence');
 const lab=page.getByTestId('nutrimouse-native-evidence');
 await expect(lab.getByTestId('native-ber-0')).toHaveText('5 %');
 await expect(lab.getByTestId('native-ber-1')).toHaveText('5 %');
 await expect(lab.getByTestId('native-ber-2')).toHaveText('5 %');
 await expect(lab.getByTestId('native-mofa-geno')).toHaveText('53.13 %');
 await lab.getByTestId('native-mofa-scenario').selectOption('broken');
 await expect(lab.getByTestId('native-mofa-geno')).toHaveText('55.68 %');
 await expect(lab.getByRole('status')).toContainText('wrong pairing');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();
 await lab.getByTestId('native-to-game').click();
 await expect(page.getByTestId('nutrimouse-case')).toBeVisible();
 await expect(page).toHaveURL(/case=nutrimouse/);
});
