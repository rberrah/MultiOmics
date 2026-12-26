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
