// Math.log10 can differ in the last bit across JS engines. Normalize before
// computing the domain and SVG positions so React hydrates identical attributes.
function logCost(cost: number) {
  return Math.round(Math.log10(cost) * 1e10) / 1e10;
}

// Cost readings are strictly positive. Keep ticks and tooltips in dollars.
export function paretoCostScale(costs: number[], width: number) {
  const low = logCost(Math.min(...costs));
  const high = logCost(Math.max(...costs));
  // Keep a useful range even when filters leave just one submission.
  const padding = Math.max((high - low) * 0.05, (1 - (high - low)) / 2);
  const min = low - padding;
  const max = high + padding;
  const pixelsPerDecade = width / (max - min);
  const multiples =
    pixelsPerDecade >= 200 ? [1, 2, 5] : pixelsPerDecade >= 105 ? [1, 3] : [1];
  const ticks: number[] = [];
  for (let power = Math.floor(min); power <= max; power++) {
    for (const multiple of multiples) {
      const cost = multiple * 10 ** power;
      const position = logCost(cost);
      if (position >= min && position <= max) ticks.push(cost);
    }
  }
  return {
    ticks,
    scale: (cost: number) => (logCost(cost) - min) * pixelsPerDecade,
  };
}
