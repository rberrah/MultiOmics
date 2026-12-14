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
  const fullLabels={
   fr:['Découvrir ce qui varie dans mes données','Comparer des groupes (ex. traité / témoin)','Relier les mesures à un résultat (ex. réponse)','Observer les changements dans le temps'],
   en:['Explore what varies in my data','Compare groups (e.g. treatment / control)','Relate measurements to an outcome (e.g. response)','Track changes over time']
  };
  const description=page.getByTestId('multiomics-objective-description');
  const heading=page.getByTestId('multiomics-objective-heading');
  await heading.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
  await expect.poll(()=>heading.evaluate(el=>{const header=document.querySelector('[data-testid="site-header"]');return header!==null && el.getBoundingClientRect().top>=header.getBoundingClientRect().bottom-1;})).toBe(true);
  for(const [index,[key,title,limit]] of phrases[lang].entries()){
   await objective.selectOption(key);
   await expect(description).toHaveText(fullLabels[lang][index]);
   await expect(objective).toHaveAttribute('aria-describedby','objective-description');
   const geometry=await objective.evaluate(el=>{
    const select=/** @type {HTMLSelectElement} */(el),style=getComputedStyle(select),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    if(!ctx)return null;
    ctx.font=style.font;
    return {text:ctx.measureText(select.selectedOptions[0].text).width,available:select.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-24};
   });
   expect(geometry).not.toBeNull();
   expect(geometry?.text??Infinity).toBeLessThanOrEqual(geometry?.available??0);
   await objective.focus();
   await expect(objective).toBeFocused();
   await objective.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   await page.screenshot({path:info.outputPath('objective-'+key+'.png'),animations:'disabled'});
   await expect(guidance).toBeVisible();
   await expect(guidance.locator('strong')).toContainText(title);
   await expect(guidance).toContainText(limit);
   await expect(guidance).toContainText(lang==='fr'?'la méthode réellement disponible dépend':'the available method depends');
   await expect(guidance).toHaveAttribute('aria-live','polite');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);
  }
  const audit=await new AxeBuilder({page}).include('[data-testid=multiomics-objective-guidance]').include('[aria-describedby=objective-description]').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(audit.violations.map(v=>v.id)).toEqual([]);
  await guidance.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('objective-guidance.png'),animations:'disabled'});
  expect(errors).toEqual([]);
 });
}
