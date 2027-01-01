// How weathered a monument's stone is drawn, 0 to 1, from its year (js/data.js): a thousand monsoons
// on a Chalukya temple, hardly a stain on a parliament of 2023. js/surface.js reads it as stoneAge.
const CURVE = [[1000, 1], [1500, 0.85], [1750, 0.66], [1850, 0.5], [1947, 0.34], [1990, 0.15], [2015, 0.04]];

// Washed, limed, painted or rebuilt since: kept cleaner than their year would have them.
const KEPT = {
  'golden-temple': 0.06, 'badrinath-temple': 0.15, 'cheraman-juma-masjid': 0.05, 'gurudwara-bangla-sahib': 0.06, 'meenakshi-temple': 0.3, 'tirumala-venkateswara-temple': 0.2,
  'padmanabhaswamy-temple': 0.35, 'mallikarjuna-temple': 0.3, 'taj-mahal': 0.5, 'rashtrapati-bhavan': 0.2, 'old-parliament-house': 0.22, 'mysore-palace': 0.18, 'umaid-bhawan-palace': 0.18,
  'hawa-mahal': 0.4, 'kashi-vishwanath-temple': 0.35, 'mahakaleshwar-temple': 0.35, 'omkareshwar-temple': 0.4, 'baidyanath-temple': 0.35, 'kamakhya-temple': 0.5, 'dakshineswar-kali-temple': 0.2,
  'tawang-monastery': 0.25, 'thiksey-monastery': 0.3, 'key-monastery': 0.3, 'leh-palace': 0.5, 'jama-masjid': 0.5, 'dilwara-temples': 0.4, 'ranakpur-jain-temple': 0.4, 'basilica-of-bom-jesus': 0.85,
  'immaculate-conception-panaji': 0.12, 'se-cathedral': 0.25, 'palitana-temples': 0.35, 'hidimba-devi-temple': 0.5, 'gwalior-fort': 0.7, 'mattancherry-palace': 0.35, 'kangla-fort': 0.3,
};

export function weatherOf({ id, year }) {
  if (KEPT[id] !== undefined) return KEPT[id];
  if (!Number.isFinite(year) || year <= CURVE[0][0]) return 1;
  for (let i = 1; i < CURVE.length; i++) {
    const [y1, a1] = CURVE[i], [y0, a0] = CURVE[i - 1];
    if (year <= y1) return a0 + (a1 - a0) * (year - y0) / (y1 - y0);
  }
  return CURVE[CURVE.length - 1][1];
}
