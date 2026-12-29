// @ts-nocheck
import { test, expect } from '@playwright/test';

test('metadata dictionary stays in the selected language across both switches', async ({ page }) => {
  await page.goto('/multiomics/tool/?lang=fr');
  const dictionary = page.locator('details.dictionary');
  const toggle = page.getByTestId('language-toggle');
  await expect(dictionary).toContainText('Même valeur uniquement lorsque les analyses proviennent du même prélèvement.');
  await expect(dictionary).toContainText('Elles ne constituent ni deux participants indépendants ni deux temps');
  await toggle.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(dictionary).toContainText('Same value only when assays come from the same specimen.');
  await expect(dictionary).toContainText('Required for longitudinal designs.');
  await expect(dictionary).toContainText('They are neither two independent participants nor two time points');
  await expect(dictionary).not.toContainText('Même valeur uniquement');
  await expect(dictionary).not.toContainText('Nécessaire pour les études longitudinales');
  await toggle.getByRole('button', { name: 'FR', exact: true }).click();
  await expect(dictionary).toContainText('Même valeur uniquement');
  await expect(dictionary).not.toContainText('Required for longitudinal designs.');
});

test('demo questionnaire language changes without changing the engine values', async ({ page }) => {
  await page.goto('/multiomics/demo/?lang=fr');
  const rows = page.getByTestId('guided-demo-questionnaire');
  const toggle = page.getByTestId('language-toggle');
  await expect(rows).toContainText('Même prélèvement entre omiques ?');
  const codes = await rows.locator('tbody code').allTextContents();
  expect(codes.length).toBe(16);
  await toggle.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(rows).toContainText('Same specimen across omics?');
  await expect(rows).toContainText('Change over time');
  await expect(rows).not.toContainText('Évolution dans le temps');
  expect(await rows.locator('tbody code').allTextContents()).toEqual(codes);
  await toggle.getByRole('button', { name: 'FR', exact: true }).click();
  await expect(rows).toContainText('Évolution dans le temps');
  await expect(rows).not.toContainText('Same specimen across omics?');
  expect(await rows.locator('tbody code').allTextContents()).toEqual(codes);
});

test('scientific explanations, visual captions and reference scopes switch without changing codes', async ({page})=>{
  await page.goto('/multiomics/demo/?lang=fr');
  const methods=page.getByTestId('guided-demo-methods'), toggle=page.getByTestId('language-toggle');
  await expect(methods).toContainText('Effet exploratoire GLS itératif à intercept aléatoire UNIQUEMENT');
  await expect(methods).toContainText('Variables d’interaction longitudinale les mieux classées');
  const codes=await methods.locator('code').allTextContents();
  expect(codes.length).toBeGreaterThan(0);
  await expect(methods).not.toContainText('Exploratory iterative random-intercept GLS effect ONLY');
  const boundary=page.locator('details.interpretation-boundary');
  await expect(boundary).toBeVisible({timeout:10000});
  await boundary.locator('summary').click({timeout:10000});
  await expect(boundary).toContainText('Aucun flux métabolique n’est estimé');
  await toggle.getByRole('button',{name:'EN',exact:true}).click();
  await expect(methods).toContainText('Exploratory iterative random-intercept GLS effect ONLY');
  await expect(methods).toContainText('top ranked longitudinal interaction features');
  await expect(methods).not.toContainText('Effet exploratoire GLS itératif');
  await expect(boundary).toContainText('No metabolic flux is estimated');
  expect(await methods.locator('code').allTextContents()).toEqual(codes);
  await toggle.getByRole('button',{name:'FR',exact:true}).click();
  await expect(methods).toContainText('Effet exploratoire GLS itératif');
  expect(await methods.locator('code').allTextContents()).toEqual(codes);
  await page.goto('/multiomics/references/?lang=fr');
  await expect(page.locator('.references')).toContainText('Provenance et correspondances des voies');
  await toggle.getByRole('button',{name:'EN',exact:true}).click();
  await expect(page.locator('.references')).toContainText('Pathway provenance and mappings');
  await page.goto('/multiomics/tool/?lang=fr');
  const methodology=page.getByTestId('multiomics-methodology');
  await expect(methodology).toBeVisible();
  await methodology.locator(':scope > summary').click();
  const validated=page.locator('details.aliases').filter({hasText:'Suite de validation publique du moteur déterministe'});
  await expect(validated).toBeVisible({timeout:10000});
  await validated.locator('summary').click({timeout:10000});
  await expect(validated.getByText('60 sujets dans l’union des couches',{exact:false})).toBeVisible();
  await toggle.getByRole('button',{name:'EN',exact:true}).click();
  const english=page.locator('details.aliases').filter({hasText:'Public validation suite used to test the deterministic engine'});
  await expect(english.getByText('60 subjects across the union of layers',{exact:false})).toBeVisible();
  await expect(english).not.toContainText('60 sujets dans l’union des couches');
});
