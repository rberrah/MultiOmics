// Fictional teaching example; not Airway observations or a DESeq2 fit.
export function compareCounts(counts, factors) {
  if (!Array.isArray(counts) || !Array.isArray(factors) || counts.length !== 2 || factors.length !== 2 || counts.some(x => !Number.isSafeInteger(x) || x < 0) || factors.some(x => !Number.isFinite(x) || x <= 0)) throw new RangeError('Invalid counts or size factors');
  const normalized = counts.map((x,i) => x/factors[i]);
  if (normalized.some(x => !Number.isFinite(x))) throw new RangeError('Non-finite normalized count');
  return {normalized, rawDifference:counts[1]-counts[0], normalizedDifference:normalized[1]-normalized[0]};
}

/** Fixed fictional scenarios; size factors are supplied, not estimated. */
export function normalizationScenario(index) {
  const factors = [[1,2],[1,4],[1,1]][index];
  if (!Number.isInteger(index) || !factors) throw new RangeError('Invalid scenario');
  const counts = [100,200];
  const result = compareCounts(counts,factors);
  return {counts,factors,...result, direction: result.normalizedDifference === 0 ? 'stable' : result.normalizedDifference < 0 ? 'lower' : 'higher'};
}
