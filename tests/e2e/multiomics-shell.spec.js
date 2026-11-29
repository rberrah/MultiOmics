import {test,expect} from '@playwright/test';

test('PMx identical editorial dropdown shell with mO monogram', async ({page}) => {
  await page.goto('/multiomics/?lang=en');
  const header=page.getByTestId('site-header');
  await expect(header.locator('.mark')).toHaveText('mO');
  await expect(header.getByTestId('logo-link')).toHaveAttribute('href',/\/multiomics\/$/);
  for(const id of ['learn','explore','analyze','disciplines','resources']){
    const details=header.getByTestId('goal-'+id);
    await expect(details).toBeVisible();
    await expect(details.locator('summary')).toHaveCount(1);
    await expect(details).not.toHaveAttribute('open','');
  }
  await header.getByTestId('goal-learn').locator('summary').click();
  const learn=header.getByTestId('goal-learn');
  await expect(learn.locator('.goal-links a')).toHaveCount(3);
  for(const id of ['game','learn','practice']) await expect(learn.getByTestId('nav-'+id)).toBeVisible();
  await expect(learn.getByTestId('nav-demo')).toHaveCount(0);
  await header.getByTestId('goal-explore').locator('summary').click();
  await expect(header.getByTestId('goal-explore').locator('.goal-links a')).toHaveCount(1);
  await expect(header.getByTestId('goal-explore').getByTestId('nav-demo')).toBeVisible();
  await expect(header.getByTestId('nav-demo')).toHaveAttribute('href',/\/multiomics\/demo\/$/);
  await header.getByTestId('goal-analyze').locator('summary').click();
  await expect(header.getByTestId('nav-tool')).toBeVisible();
  await expect(header.getByTestId('goal-analyze').locator('.goal-links a')).toHaveCount(1);
  await header.getByTestId('goal-resources').locator('summary').click();
  await expect(header.getByTestId('goal-learn')).not.toHaveAttribute('open','');
  await expect(header.getByTestId('nav-glossary')).toHaveAttribute('href',/\/multiomics\/glossary\/$/);
  await expect(header.getByTestId('nav-references')).toHaveAttribute('href',/\/multiomics\/references\/$/);
  await expect(header.getByTestId('nav-main-site')).toHaveAttribute('href','https://rberrah.github.io/');
  await expect(header.getByTestId('nav-main-site')).toHaveAttribute('data-sveltekit-reload','');
  await page.keyboard.press('Escape');
  await expect(header.getByTestId('goal-resources')).not.toHaveAttribute('open','');
  await expect(header.getByTestId('goal-resources').locator('summary')).toBeFocused();
  const css=await header.evaluate(e=>({position:getComputedStyle(e).position,height:e.getBoundingClientRect().height}));
  expect(css.position).toBe('sticky');
  expect(css.height).toBeGreaterThan(50);
});

test('Ecosystem dropdown connects all seven published platforms in canonical order', async ({page}) => {
  await page.goto('/multiomics/?lang=en');
  const group=page.getByTestId('goal-disciplines');
  await expect(group.locator('summary')).toContainText(/Ecosystem|Écosystème/);
  await group.locator('summary').click();
  const urls=['https://rberrah.github.io/ecosystem/?lang=en','https://rberrah.github.io/pharmacometrie/?lang=en','https://rberrah.github.io/multiomics/?lang=en','https://rberrah.github.io/stats/','https://rberrah.github.io/Omics2PK/?lang=en','https://rberrah.github.io/pgx/?lang=en','https://rberrah.github.io/aih/?lang=en','https://rberrah.github.io/biomarkers/?lang=en'];
  expect(await group.locator('.goal-links a').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')))).toEqual(urls);
  await page.goto('/multiomics/ecosystem/?lang=fr');
  expect(await page.getByTestId('ecosystem-links').locator('a').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')))).toEqual(urls.map(url=>url.replace('lang=en','lang=fr')));
  await page.goto('/multiomics/glossary/?lang=en');
  await expect(page.getByRole('heading',{name:'Omics glossary'})).toBeVisible();
  await page.goto('/multiomics/references/?lang=en');
  await expect(page.getByRole('heading',{name:'Scientific references'})).toBeVisible();
});

test('mobile native dropdown menu, a11y escape and click-away', async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  await page.goto('/multiomics/?lang=fr');
  const burger=page.getByTestId('nav-toggle');
  await expect(burger).toBeVisible();
  await burger.click();
  await expect(burger).toHaveAttribute('aria-expanded','true');
  await page.getByTestId('goal-resources').locator('summary').click();
  await expect(page.getByTestId('nav-main-site')).toBeVisible();
  await expect(page.getByTestId('language-toggle')).toBeVisible();
  await expect(page.getByTestId('theme-toggle')).toBeVisible();
  await page.getByTestId('nav-glossary').click();
  await expect(page).toHaveURL(/\/multiomics\/glossary\//);
  await expect(burger).toHaveAttribute('aria-expanded','false');
  await burger.click();
  await page.keyboard.press('Escape');
  await expect(burger).toHaveAttribute('aria-expanded','false');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(12);
});

test('FR/EN and shared light/dark theme conventions survive navigation', async ({page})=>{
  await page.addInitScript(()=>{
    localStorage.setItem('pk-theme','dark');
    localStorage.setItem('pharmacometrie-language','en');
  });
  await page.goto('/multiomics/');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(page.getByTestId('goal-resources').locator('summary')).toContainText('Resources');
  await page.getByTestId('language-toggle').getByRole('button',{name:'FR'}).click();
  await expect(page.getByTestId('goal-resources').locator('summary')).toContainText('Ressources');
  expect(await page.evaluate(()=>localStorage.getItem('pharmacometrie-language'))).toBe('fr');
  await page.getByTestId('theme-toggle').click();
  expect(await page.evaluate(()=>localStorage.getItem('pk-theme'))).toBe('system');
});

test('tool and glossary switch both languages in place without losing the design', async ({page}) => {
  await page.goto('/multiomics/tool/?lang=fr');
  await expect(page.locator('html')).toHaveAttribute('data-pmx-multiomics-hydrated','true');
  const toggle=page.getByTestId('language-toggle');
  const heading=page.getByRole('heading',{level:1});
  await expect(heading).toContainText('Analyser une ou plusieurs omiques');
  const design=page.getByTestId('multiomics-simple-design');
  await design.selectOption('paired');
  await toggle.getByRole('button',{name:'EN',exact:true}).click();
  await expect(heading).toContainText('Analyze one or several omics layers');
  await expect(design).toHaveValue('paired');
  await expect(design).toHaveAttribute('aria-label','Sample organization');
  await expect(page.getByTestId('multiomics-quick-demo-rna')).toHaveText('Transcriptomics');
  await expect(page.locator('body')).not.toContainText('Confidentialité des données');
  await toggle.getByRole('button',{name:'FR',exact:true}).click();
  await expect(heading).toContainText('Analyser une ou plusieurs omiques');
  await expect(design).toHaveValue('paired');
  await expect(design).toHaveAttribute('aria-label','Organisation des échantillons');
  await page.goto('/multiomics/glossary/?lang=en');
  await expect(page.locator('dt').filter({hasText:'PK / Pharmacokinetics'})).toHaveCount(1);
  await expect(page.locator('dt').filter({hasText:'Pharmacocinétique'})).toHaveCount(0);
  await toggle.getByRole('button',{name:'FR',exact:true}).click();
  await expect(page.locator('dt').filter({hasText:'PK / Pharmacocinétique'})).toHaveCount(1);
});

test('direct and switched English tool entry render the same primary labels', async ({page}) => {
  await page.goto('/multiomics/tool/?lang=en');
  await expect(page.locator('html')).toHaveAttribute('data-pmx-multiomics-hydrated','true');
  await expect(page.getByRole('heading',{level:1})).toContainText('Analyze one or several omics layers');
  await expect(page.getByTestId('multiomics-quick-demo-rna')).toHaveText('Transcriptomics');
  await expect(page.locator('body')).not.toContainText('Confidentialité des données');
});
