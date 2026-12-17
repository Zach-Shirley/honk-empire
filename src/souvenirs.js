// Souvenirs: the third star at a place brings home something the goose can wear. Cosmetic only.
// Drawn in the goose's own 240x260 coordinates. `front` sits over the goose, `back` behind it.
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const C = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const E = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const line = (d, color, width) => P(d, 'none', `stroke="${color}" stroke-width="${width}" stroke-linecap="round"`);
export const SLOTS = [['head', 'Head'], ['face', 'Face'], ['neck', 'Neck'], ['back', 'Back']];

export const SOUVENIRS = [
  { id: 'reed', slot: 'face', name: 'Cattail', view: '185 25 80 60', front: line('M194 70L250 46', '#8aa35a', 4) + E(247, 47, 13, 6, '#6b3f22', 'transform="rotate(-23 247 47)"') + line('M256 43l8-4', '#8aa35a', 2.5) },
  { id: 'mill', slot: 'head', name: "Miller's Cap", view: '120 5 90 55', front: P('M128 40q2-26 34-26q28 0 33 22q14 2 17 8q-22 5-40-1q-22-7-44-3z', '#6b7f4a') + line('M134 37q28-6 56 2', '#3f4d2c', 3) + C(160, 15, 3.5, '#3f4d2c') },
  { id: 'light', slot: 'neck', name: "Keeper's Lamp", view: '140 88 60 60', front: line('M160 102l10 12', '#8a6a2a', 2) + C(171, 128, 16, '#ffe27a', 'opacity=".3"') + `<rect x="163" y="117" width="16" height="22" rx="4" fill="#ffe27a" stroke="#6b4a1a" stroke-width="3"/>` + line('M164 115h14M165 141h12', '#6b4a1a', 4) },
  { id: 'orchard', slot: 'head', name: 'Windfall Apple', view: '128 0 60 50', front: C(155, 22, 13, '#ff5a5f') + C(165, 22, 12, '#e8434e') + line('M160 12q0-7 6-9', '#6b4a2a', 3) + E(171, 6, 8, 4, '#5cb85c', 'transform="rotate(-20 171 6)"') },
  { id: 'fjord', slot: 'face', name: 'Ice Goggles', view: '125 25 80 55', front: line('M128 52q18-8 28 0', '#2a86b8', 5) + C(170, 52, 14, '#bfefff', 'opacity=".55" stroke="#2a86b8" stroke-width="4"') + line('M163 46q5-5 11-3', '#fff', 2.5) },
  { id: 'dune', slot: 'face', name: 'Dune Shades', view: '125 25 80 55', front: line('M128 48q16-6 28 0', '#3a2418', 4) + P('M155 44h30q2 18-14 18t-16-18z', '#2a1a2e') + line('M161 49l8 0', '#ff9a5a', 2.5) },
  { id: 'peak', slot: 'neck', name: 'Storm Badge', view: '135 92 50 55', front: C(161, 119, 15, '#3b3358', 'stroke="#e9e4f8" stroke-width="2.5"') + P('M165 106l-11 16h7l-6 12 15-18h-8l6-10z', '#ffe66b') },
  { id: 'isle', slot: 'back', name: 'Night Lantern', view: '5 95 80 80', front: line('M44 122L34 136', '#6b4a2a', 2.5) + C(33, 152, 24, '#ffb347', 'opacity=".28"') + E(33, 152, 12, 15, '#ff7a45') + line('M33 138v28M24 142q-5 10 0 20M42 142q5 10 0 20', '#ffd36e', 1.6) + line('M26 137h14M26 167h14', '#6b2f1a', 4) },
  { id: 'aurora', slot: 'back', name: 'Aurora Cape', view: '0 70 190 180', back: P('M150 98C92 104 46 138 6 226q30-14 48 4q22-20 44-2q26-18 52-6q18-56 16-112z', '#4dffb0', 'opacity=".85"') + P('M150 98C104 118 74 152 48 228q18-6 34 2q18-40 82-118z', '#9d6bff', 'opacity=".7"'), front: C(150, 99, 5, '#ffe27a') },
  { id: 'rings', slot: 'back', name: 'Borrowed Ring', view: '0 130 240 100', back: line('M6 182a112 24 0 0 1 220 0', '#caa96a', 7), front: line('M6 182a112 24 0 0 0 220 0', '#f0d49a', 7) },
  { id: 'nebula', slot: 'head', name: 'Star Bloom', view: '105 8 70 60', front: [0, 1, 2, 3, 4].map(i => E(138, 22, 6, 13, '#ff9ccb', `transform="rotate(${i * 72} 138 34)"`)).join('') + C(138, 34, 6.5, '#ffe27a') },
  { id: 'home', slot: 'back', name: 'Little One', view: '60 95 80 70', front: E(96, 143, 19, 13, '#ffe58a') + C(110, 127, 11, '#ffec9e') + P('M119 126l11 3-10 4z', '#ff9a2e') + C(113, 124, 2.2, '#20122f') + line('M86 144q8 7 18 1', '#e8c24a', 2.5) },
];
const BY = Object.fromEntries(SOUVENIRS.map(s => [s.id, s]));
export const souvenir = id => BY[id];
export const owns = (stars, id) => (stars[id] || 0) >= 3;
// Keep only things that exist, sit in that slot and have been earned.
export function cleanWear(w, stars) {
  const out = {};
  for (const [slot] of SLOTS) { const s = BY[w?.[slot]]; if (s && s.slot === slot && owns(stars, s.id)) out[slot] = s.id; }
  return out;
}
export const layers = wear => {
  const on = Object.values(wear).map(id => BY[id]).filter(Boolean);
  return { back: on.map(s => s.back || '').join(''), front: on.map(s => s.front || '').join('') };
};
export const preview = id => { const s = BY[id]; return `<svg viewBox="${s.view}" aria-hidden="true">${s.back || ''}${s.front || ''}</svg>`; };
