// Feet from the site-profile origin, +X east, +Z south. The synthetic
// ground plan follows the visible taper, cross aisle and ~210 × 420 ft extent
// on the 832 ft county overview. These are not surveyed license boundaries.
export const rows = [6, 8, 9, 10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 10, 9, 8, 7, 5, 3];
export const plots = [];
export const footprint = [];
for (const [row, n] of rows.entries()) {
  const first = row < 10 ? 0 : 11 - n;
  const z = (row - 9.5) * 20.5 + (row < 10 ? -4 : 4);
  for (let col = first; col < first + n; col++) {
    const x = (col - 5) * 19 + (col < 5 ? -2 : 2);
    const index = plots.length;
    plots.push({ index, id: 'R-' + String(index + 1).padStart(3, '0'), row, col, x, z });
  }
  const firstX = plots.at(-n).x - 10,
    lastX = plots.at(-1).x + 10;
  footprint.push({ firstX, lastX, z });
}
export const COUNT = plots.length;
export const project = (x, z) => [0.84 * x + 0.78 * z, -0.48 * x + 0.46 * z];
export const order = plots.slice().sort((a, b) => project(a.x, a.z)[1] - project(b.x, b.z)[1]);
export const NAMES = ['Short wood', 'Tall wood', 'Low PVC', 'Tall PVC'];
export const HEIGHT = [5, 6, 5, 6];
export const LIFE = ['Incumbent', 'Notice or fee', 'Review', 'Displaced', 'New entrant', 'Vacant'];
export const LENSES = {
  lifecycle: [
    'Lifecycle & turnover',
    LIFE,
    ['#215e3f', '#f4a429', '#ffc84d', '#d8324b', '#14b4a5', '#948877'],
  ],
  skyline: [
    'Trellis skyline & PVC',
    ['Wood ≤5 ft', 'Wood >5 ft', 'PVC ≤5 ft', 'PVC >5 ft'],
    ['#997145', '#cf7226', '#229682', '#434fba'],
  ],
  ambiguity: [
    'Ambiguity & notices',
    ['No active issue', 'Notice or fee', 'Review', 'Lost standing', 'Displaced'],
    ['#487552', '#f49a25', '#ffcb50', '#9760bc', '#da3349'],
  ],
  fence: [
    'Fence & compost',
    ['Open side', 'Enclosed', 'Compost bin', 'Enclosed + bin'],
    ['#45845d', '#b86f38', '#4764b2', '#af4263'],
  ],
};
