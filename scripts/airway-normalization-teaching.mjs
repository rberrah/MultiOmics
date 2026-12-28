// Fictional teaching example; not Airway observations or a DESeq2 fit.
/** @param {number[]} counts @param {number[]} factors */
export function compareCounts(counts, factors) {
  if (!Array.isArray(counts) || !Array.isArray(factors) || counts.length !== 2 || factors.length !== 2 || counts.some(x => !Number.isSafeInteger(x) || x < 0) || factors.some(x => !Number.isFinite(x) || x <= 0)) throw new RangeError('Invalid counts or size factors');
  const normalized = counts.map((x,i) => x/factors[i]);
  if (normalized.some(x => !Number.isFinite(x))) throw new RangeError('Non-finite normalized count');
  return {normalized, rawDifference:counts[1]-counts[0], normalizedDifference:normalized[1]-normalized[0]};
}

/** Fixed fictional scenarios; size factors are supplied, not estimated. @param {number} index */
export function normalizationScenario(index) {
  const factors = [[1,2],[1,4],[1,1]][index];
  if (!Number.isInteger(index) || !factors) throw new RangeError('Invalid scenario');
  const counts = [100,200];
  const result = compareCounts(counts,factors);
  return {counts,factors,...result, direction: result.normalizedDifference === 0 ? 'stable' : result.normalizedDifference < 0 ? 'lower' : 'higher'};
}

/** Record first prediction and current correction without overwriting the first attempt.
 * @param {number} index
 * @param {{index:number,first:string}|null|undefined} previous
 * @param {string} choice
 */
export function normalizationDecision(index, previous, choice) {
  const scenario = normalizationScenario(index);
  const choices = ['stable','lower','higher'];
  if (!choices.includes(choice)) throw new RangeError('Invalid prediction');
  if (previous != null && (previous.index !== index || !choices.includes(previous.first))) throw new RangeError('Invalid previous decision');
  return {index, first: previous?.first ?? choice, current: choice, correct: choice === scenario.direction};
}
