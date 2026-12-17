// ─────────────────────────────────────────────────────────────
//  GHENT — a little base geography, shared by any edition that
//  draws a map (edition-06, the overview at night…).
//  ⚠ Schematic and approximate (±50–100 m): traced by hand to
//  keep the shape of the city recognisable, not for navigation.
//  Append new places; don't move existing ones, or old maps move.
// ─────────────────────────────────────────────────────────────

export const WATER = [
  { name: 'Leie', width: 3, points: [[51.03, 3.67], [51.0335, 3.68], [51.0375, 3.69], [51.0405, 3.6985], [51.043, 3.706], [51.045, 3.7105], [51.0472, 3.713], [51.0495, 3.715], [51.0515, 3.718], [51.0532, 3.7198], [51.0548, 3.7204], [51.0565, 3.7207], [51.0574, 3.7228], [51.057, 3.726], [51.0572, 3.7295], [51.0578, 3.733]] },
  { name: 'Coupure', width: 2, points: [[51.0498, 3.7152], [51.052, 3.712], [51.054, 3.7088], [51.056, 3.7058], [51.058, 3.7038]] },
  { name: 'Lieve', width: 1.4, points: [[51.0573, 3.7215], [51.0585, 3.718], [51.0598, 3.7158], [51.0615, 3.713], [51.0628, 3.7105]] },
  { name: 'Ketelvaart', width: 1.4, points: [[51.0505, 3.7175], [51.05, 3.7215], [51.0497, 3.7255], [51.0492, 3.73], [51.0495, 3.7335]] },
  { name: 'Schelde', width: 3, points: [[51.0578, 3.733], [51.055, 3.735], [51.0522, 3.7365], [51.0497, 3.7392], [51.0472, 3.7425], [51.0452, 3.746], [51.0435, 3.749], [51.042, 3.753]] },
  { name: 'Visserij', width: 1.6, points: [[51.0495, 3.7335], [51.0478, 3.7365], [51.046, 3.7392], [51.0442, 3.742], [51.0428, 3.7445]] },
  { name: 'Watersportbaan', width: 5, points: [[51.0474, 3.6972], [51.0467, 3.69], [51.0461, 3.682], [51.0455, 3.674], [51.0452, 3.667]] },
];

// closed shapes: [lat, lon] outlines
export const PONDS = [
  { name: 'Blaarmeersen', points: [[51.0465, 3.6605], [51.0482, 3.6598], [51.049, 3.6625], [51.0485, 3.6662], [51.0468, 3.6668], [51.0461, 3.6635]] },
];

export const PARKS = [
  { name: 'Citadelpark', points: [[51.0366, 3.7202], [51.0392, 3.7188], [51.0408, 3.7212], [51.0404, 3.7258], [51.0388, 3.7272], [51.0368, 3.7232]] },
  { name: 'Bijlokepark', points: [[51.0448, 3.7122], [51.0466, 3.7128], [51.0464, 3.7156], [51.0447, 3.715]] },
];

// type: station · tower · square · park · water · building · street
export const PLACES = [
  { name: 'Sint-Pietersstation', type: 'station', lat: 51.0357, lon: 3.7106 },
  { name: 'Heuvelpoort', type: 'street', lat: 51.0386, lon: 3.7269 },
  { name: 'Citadelpark', type: 'park', lat: 51.0386, lon: 3.7226 },
  { name: 'Boekentoren', type: 'tower', lat: 51.0446, lon: 3.7255 },
  { name: 'Sint-Pietersplein', type: 'square', lat: 51.0425, lon: 3.7262 },
  { name: 'Kouter', type: 'square', lat: 51.0503, lon: 3.724 },
  { name: 'Korenmarkt', type: 'square', lat: 51.0547, lon: 3.7212 },
  { name: 'Graslei', type: 'street', lat: 51.0554, lon: 3.7212 },
  { name: 'Gravensteen', type: 'building', lat: 51.0573, lon: 3.7207 },
  { name: 'Belfort', type: 'tower', lat: 51.0537, lon: 3.7247 },
  { name: 'Sint-Baafskathedraal', type: 'tower', lat: 51.0529, lon: 3.7269 },
  { name: 'Vrijdagmarkt', type: 'square', lat: 51.0566, lon: 3.7262 },
  { name: 'Patershol', type: 'street', lat: 51.0582, lon: 3.7228 },
  { name: 'Portus Ganda', type: 'water', lat: 51.058, lon: 3.733 },
  { name: 'Muinkpark', type: 'park', lat: 51.0437, lon: 3.7442 },
  { name: 'Zuid', type: 'square', lat: 51.0484, lon: 3.7302 },
  { name: 'Bijloke', type: 'building', lat: 51.0456, lon: 3.7138 },
  { name: 'Coupure', type: 'water', lat: 51.054, lon: 3.709 },
  { name: 'Brugse Poort', type: 'street', lat: 51.0582, lon: 3.7032 },
  { name: 'Rabot', type: 'building', lat: 51.0626, lon: 3.7108 },
  { name: 'Watersportbaan', type: 'water', lat: 51.0461, lon: 3.682 },
  { name: 'Blaarmeersen', type: 'park', lat: 51.0476, lon: 3.6632 },
  { name: 'UZ Gent', type: 'building', lat: 51.0228, lon: 3.7238 },
  { name: 'Planet Group Arena', type: 'building', lat: 51.0158, lon: 3.7338 },
  { name: 'De Sterre', type: 'building', lat: 51.0262, lon: 3.712 },
];
