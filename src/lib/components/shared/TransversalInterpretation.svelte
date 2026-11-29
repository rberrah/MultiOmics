<script>
  import cases from './transversal.json';
  /** @type {string} */
  export let lang='fr';
  /** @type {Record<string,number>} */
  let answers={};
  $: tr=lang==='en'?(/** @type {string[]} */ pair)=>pair[1]:(/** @type {string[]} */ pair)=>pair[0];
  $: completed=cases.filter(c=>answers[c.id]===c.correct).length;
  /** @param {string} id @param {number} index */
  function choose(id,index){answers={...answers,[id]:index};}
</script>
<section class="transversal" id="transversal" aria-labelledby="transversal-title" data-testid="transversal-interpretation">
  <p class="eyebrow">{tr(['PÉDAGOGIE TRANSVERSALE · EXEMPLES FICTIFS','CROSS-DISCIPLINARY LEARNING · FICTIONAL EXAMPLES'])}</p>
  <h2 id="transversal-title">{tr(['Des omiques à la PK : trois décisions scientifiques','From omics to PK: three scientific decisions'])}</h2>
  <p>{tr(['Même raisonnement dans les deux disciplines : définir l’unité, identifier ce que le plan permet d’estimer, puis évaluer la valeur ajoutée. Aucune donnée patient ni recommandation clinique.','The same reasoning applies to both disciplines: define the unit, identify what the design can estimate, then evaluate added value. No patient data or clinical recommendations.'])}</p>
  <p role="status" data-testid="transversal-progress">{completed}/{cases.length} {tr(['décisions validées','decisions completed'])}</p>
  {#each cases as c (c.id)}
    <article data-testid={'transversal-'+c.id}>
      <h3>{tr(c.title)}</h3><p>{tr(c.scenario)}</p>
      <fieldset><legend>{tr(c.question)}</legend>
        {#each c.answers as answer,i}
          <label><input type="radio" name={'transversal-'+c.id} checked={answers[c.id]===i} onchange={()=>choose(c.id,i)} /> <span>{tr(answer)}</span></label>
        {/each}
      </fieldset>
      {#if answers[c.id]!==undefined}
        <p role="status" class="feedback"><strong>{answers[c.id]===c.correct?tr(['Correct.','Correct.']):tr(['À revoir.','Try again.'])}</strong> {tr(c.explanation)}</p>
      {/if}
    </article>
  {/each}
  <button type="button" onclick={()=>answers={}}>{tr(['Recommencer','Restart'])}</button>
  <nav aria-label={tr(['Ressources complémentaires','Related learning resources'])}>
    <a href={'https://rberrah.github.io/pharmacometrie/game/?path=interpretation&lang='+lang} data-sveltekit-reload>PMx Game</a>
    <a href={'https://rberrah.github.io/multiomics/game/?lang='+lang} data-sveltekit-reload>Mo Game</a>
    <a href={'https://rberrah.github.io/Omics2PK/game/?lang='+lang} data-sveltekit-reload>Omics2PK Game</a>
  </nav>
</section>
<style>
  .transversal{margin:2.5rem 0;padding-top:1.5rem;border-top:1px solid var(--border-strong);max-width:76ch}
  .eyebrow{font:700 .75rem/1.5 var(--font-mono);color:var(--accent-pk);letter-spacing:.07em}
  article{background:var(--bg-tertiary);border:1px solid var(--border-subtle);border-left:3px solid var(--accent-pk);border-radius:5px;padding:clamp(1rem,3vw,1.5rem);margin:1rem 0;min-width:0}
  h3{margin-top:0}fieldset{border:0;padding:0;min-width:0;margin:1rem 0}legend{font-weight:650;margin-bottom:.5rem}label{display:flex;align-items:center;gap:.75rem;min-height:44px;padding:.5rem;border:1px solid var(--border-subtle);border-radius:5px;margin:.4rem 0;cursor:pointer}label:has(input:checked){border-color:var(--accent-pk);background:var(--bg-secondary)}input{accent-color:var(--accent-pk);flex-shrink:0}label:focus-within{outline:2px solid var(--accent-pk);outline-offset:2px}.feedback{background:var(--bg-secondary);padding:.75rem;border-left:3px solid var(--accent-pk)}button{min-height:44px;padding:.5rem 1rem;background:var(--text-primary);color:var(--bg-primary);border:0;border-radius:5px;font:inherit;cursor:pointer}nav{display:flex;flex-wrap:wrap;gap:1rem;margin-top:1rem}nav a{min-height:44px;display:inline-flex;align-items:center}
</style>
