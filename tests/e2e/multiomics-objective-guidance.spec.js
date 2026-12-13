import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
/** @type {Array<['fr'|'en', number]>} */
const configurations = [['fr',320],['en',390],['fr',1440],['en',1440]];
for(const [lang,width] of configurations){
 test('Omics tool question-specific guidance '+lang+' '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});
  /** @type {string[]} */
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const response=await page.goto('/multiomics/tool/?lang='+lang);expect(response?.ok()).toBe(true);
  await page.waitForFunction(()=>document.documentElement.dataset.pmxMultiomicsHydrated==='true');
  await expect(page.locator('html')).toHaveAttribute('lang',lang);
  const objective=page.getByLabel(lang==='fr'?'Objectif principal':'Main objective',{exact:true});
  const guidance=page.getByTestId('multiomics-objective-guidance');
  const phrases={
   fr:[['explore','ACP mono-omique','ne démontre ni différence statistique'],['groups','Contrastes adaptés','ne supprime pas la confusion'],['outcome','Association','ni un effet causal'],['time','Analyse longitudinale','ne sont pas indépendantes']],
   en:[['explore','Single-layer PCA','neither a statistical difference'],['groups','Contrasts appropriate','does not remove confounding'],['outcome','Association','or a causal effect'],['time','Design-aware longitudinal','are not independent']]
  };
  for(const [key,title,limit] of phrases[lang]){
   await objective.selectOption(key);
   await expect(guidance).toBeVisible();
   await expect(guidance.locator('strong')).toContainText(title);
   await expect(guidance).toContainText(limit);
   await expect(guidance).toContainText(lang==='fr'?'la méthode réellement disponible dépend':'the available method depends');
   await expect(guidance).toHaveAttribute('aria-live','polite');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);
  }
  const audit=await new AxeBuilder({page}).include('[data-testid=multiomics-objective-guidance]').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(audit.violations.map(v=>v.id)).toEqual([]);
  await guidance.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('objective-guidance.png'),animations:'disabled'});
  expect(errors).toEqual([]);
 });
}
