import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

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


test('Guided mechanism workspace: one visible lab, preserved state, keyboard and history',async({page})=>{
 await page.setViewportSize({width:320,height:900});
 await page.goto('/multiomics/learn/?lang=en#pca-mechanism');
 const workspace=page.getByTestId('multivariate-workspace'),pca=page.getByTestId('mechanism-panel-0');
 await expect(workspace.locator('.mechanism-panel:visible')).toHaveCount(1);
 await pca.getByTestId('pca-scale').fill('5');
 await pca.getByTestId('mechanism-next').focus();
 await page.keyboard.press('Enter');
 await expect(page.getByTestId('mechanism-panel-1')).toBeFocused();
 await expect(page).toHaveURL(/#pls-mechanism$/);
 await expect(workspace.locator('.mechanism-panel:visible')).toHaveCount(1);
 await page.goBack();
 await expect(pca).toBeVisible();
 await expect(pca.getByTestId('pca-scale')).toHaveValue('5');
 await page.goForward();
 await expect(page.getByTestId('mechanism-panel-1')).toBeVisible();
 await workspace.getByTestId('mechanism-step-5').click();
 await expect(workspace.getByTestId('mechanism-step-5')).toHaveAttribute('aria-current','step');
 await expect(workspace.getByTestId('mechanism-progress')).toHaveText('Step 6 / 6');
 await expect(workspace.getByTestId('mechanism-step-5')).toHaveAttribute('href','#nutrimouse-native-evidence');
 await expect(workspace.locator('.mechanism-panel:visible')).toHaveCount(1);
 await page.reload();
 await expect(page.getByTestId('mechanism-panel-5')).toBeVisible();
 await expect(workspace.locator('.mechanism-panel:visible')).toHaveCount(1);
 await expect(workspace.locator('.workspace-progress')).toContainText('1 / 6 stages visited');
});

const mechanismIds=['pca-mechanism','pls-mechanism','sparse-pls-mechanism','diablo-mechanism','mofa-mechanism','nutrimouse-native-evidence'];
for(const [i,id] of mechanismIds.entries())for(const width of [320,1440])test('Mechanism accessibility '+id+' '+width,async({page},testInfo)=>{
 test.setTimeout(120000);
 await page.setViewportSize({width,height:900});
 for(const lang of ['fr','en'])for(const theme of /** @type {const} */ (['light','dark'])){
  await page.emulateMedia({colorScheme:theme});
  await page.goto('/multiomics/learn/?lang='+lang+'#'+id);
  await page.evaluate(mode=>localStorage.setItem('pk-theme',mode),theme);
  await page.reload();
  const panel=page.getByTestId('mechanism-panel-'+i);
  await expect(panel).toBeVisible();
  await expect(page.getByTestId('multivariate-workspace').locator('.mechanism-panel:visible')).toHaveCount(1);
  await expect(page.locator('html')).toHaveAttribute('lang',lang);
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),id+' '+lang+' '+theme).toBeTruthy();
  const result=await new AxeBuilder({page}).include('[data-testid="multivariate-workspace"]').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  await testInfo.attach(id+'-'+lang+'-'+theme+'-axe',{body:JSON.stringify(result.violations,null,2),contentType:'application/json'});
  await testInfo.attach(id+'-'+lang+'-'+theme+'-screen',{body:await panel.screenshot(),contentType:'image/png'});
  expect(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),id+' '+lang+' '+theme).toEqual([]);
 }
});

for(const [width,lang,theme] of /** @type {const} */ ([[320,'fr','light'],[390,'en','dark'],[1440,'fr','dark'],[1440,'en','light']]))test('Normalization prediction, correction, scale and persistence '+width+' '+lang+' '+theme,async({page},info)=>{
 await page.setViewportSize({width,height:900});
 await page.emulateMedia({colorScheme:theme});
 await page.goto('/multiomics/practice/?lang='+lang+'#airway-normalization');
 await page.evaluate(mode=>localStorage.setItem('pk-theme',mode),theme);
 await page.reload();
 const section=page.locator('#airway-normalization');
 const reset=section.getByRole('button',{name:lang==='fr'?'Réinitialiser la normalisation':'Reset normalization'});
 await reset.click();
 const one=section.getByTestId('norm-scenario-0'),two=section.getByTestId('norm-scenario-1'),three=section.getByTestId('norm-scenario-2');
 const higher=lang==='fr'?'Supérieur':'Higher',lower=lang==='fr'?'Inférieur':'Lower',equal=lang==='fr'?'Égal':'Equal';
 await expect(section.locator('figure')).toHaveCount(0);
 await one.getByRole('button',{name:higher,exact:true}).click();
 await expect(one.getByRole('status')).toContainText(lang==='fr'?'À corriger':'Revise');
 const fig=one.getByTestId('norm-figure-0');
 await expect(fig.locator('.norm-difference')).toHaveText([/\+100/,/0$/]);
 expect(await fig.locator('.norm-bar').evaluateAll(nodes=>nodes.map(el=>el.style.width))).toEqual(['50%','100%','50%','50%']);
 await one.getByRole('button',{name:equal,exact:true}).click();
 await expect(one.getByRole('status')).toContainText('Correct');
 await two.getByRole('button',{name:higher,exact:true}).click();
 await expect(two.getByRole('status')).toContainText(lang==='fr'?'À corriger':'Revise');
 await expect(two.getByTestId('norm-figure-1').locator('.norm-difference')).toHaveText([/\+100/,/-50$/]);
 await two.getByRole('button',{name:lower,exact:true}).click();
 await three.getByRole('button',{name:higher,exact:true}).click();
 await expect(section.getByRole('status').last()).toContainText('3/3');
 await page.reload();
 await expect(one.getByRole('button',{name:equal,exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(two.getByRole('button',{name:lower,exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(one).toContainText(lang==='fr'?/Première réponse\s*:\s*Supérieur/:'First prediction: Higher');
 await expect(section.getByRole('status').last()).toContainText('3/3');
 const graphic=two.getByTestId('norm-figure-1');
 await graphic.evaluate(el=>el.scrollIntoView({block:'center'}));
 await expect.poll(()=>graphic.evaluate(el=>{const r=el.getBoundingClientRect();const hs=[...document.querySelectorAll('header')].filter(e=>['sticky','fixed'].includes(getComputedStyle(e).position)&&e.getBoundingClientRect().height>0);return r.top>=Math.max(0,...hs.map(e=>e.getBoundingClientRect().bottom))-1&&r.bottom<=innerHeight+1;})).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 await info.attach('normalization-reversal-viewport',{body:await page.screenshot({animations:'disabled'}),contentType:'image/png'});
 await info.attach('normalization-reversal-figure',{body:await graphic.screenshot({animations:'disabled'}),contentType:'image/png'});
 const a=await new AxeBuilder({page}).include('#airway-normalization').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 await reset.click();await expect(section.locator('figure')).toHaveCount(0);await expect(section.getByRole('status').last()).toContainText('0/3');
});

// Transfer the reasoning across the same three learning contexts without losing locale.
for(const lang of ['fr','en'])test('Airway normalization contextual transfer '+lang,async({page},info)=>{
 await page.setViewportSize({width:lang==='fr'?320:390,height:900});
 await page.goto('/multiomics/game/?lang='+lang);
 const gameLink=page.getByRole('link',{name:lang==='fr'?'Prédire puis vérifier la normalisation':'Predict and check normalization',exact:true});
 await expect(gameLink).toHaveAttribute('href',new RegExp('\\?lang='+lang+'#airway-normalization$'));
 await expect(gameLink.locator('..')).toContainText(lang==='fr'?'comptages fictifs':'fictional counts');
 await gameLink.click();await expect(page.locator('#airway-normalization')).toBeVisible();await expect(page.locator('html')).toHaveAttribute('lang',lang);
 const pair=page.getByRole('link',{name:lang==='fr'?'Vérifier le plan apparié et ses degrés de liberté':'Check the paired design and its degrees of freedom',exact:true});
 await expect(pair).toHaveAttribute('href','#airway-design-rank');await pair.click();await expect(page).toHaveURL(/#airway-design-rank$/);await expect(page.locator('#airway-design-rank')).toBeVisible();
 await page.goto('/multiomics/learn/?lang='+lang);
 const lesson=page.locator('details.lesson').filter({has:page.getByText('DESeq2 / edgeR-QL',{exact:true})});
 await lesson.locator('summary').click();
 const courseLink=lesson.getByRole('link',{name:lang==='fr'?'Prédire et vérifier les comptages ajustés':'Predict and check adjusted counts',exact:true});
 await expect(courseLink).toHaveAttribute('href',new RegExp('\\?lang='+lang+'#airway-normalization$'));await expect(lesson).toContainText(lang==='fr'?'sans ajustement DESeq2':'without fitting DESeq2');
 await info.attach('normalization-course-link',{body:await lesson.screenshot({animations:'disabled'}),contentType:'image/png'});
 await courseLink.click();await expect(page).toHaveURL(/#airway-normalization$/);await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('#airway-normalization')).toBeVisible();
});
