// Migrations: the flock flies to far places in real time (also while the game is closed)
// and brings back honks plus a permanent star. Pure rules, shared with the simulator and tests.
export const STOPS = [
  { id: 'reed', name: 'Reed Marsh', icon: '🌾', mins: 5, need: 1e6, note: 'Short hop. Excellent bugs.', card: "The reeds are taller than our intern. Nobody has found them yet." },
  { id: 'mill', name: 'Old Millpond', icon: '🛶', mins: 15, need: 1e8, note: 'The wheel creaks in B flat.', card: "Rode the wheel all afternoon. Got dizzy. Rode it again." },
  { id: 'light', name: 'Lighthouse Rock', icon: '🗼', mins: 30, need: 1e9, note: 'They honked back at the foghorn. They won.', card: "The keeper waves every evening. We honk back twice." },
  { id: 'orchard', name: 'Moonlit Orchard', icon: '🍎', mins: 60, need: 1e11, note: 'Windfall apples as far as the beak can reach.', card: "Ate one apple each. Each apple was twelve apples." },
  { id: 'fjord', name: 'Glass Fjord', icon: '🧊', mins: 120, need: 1e12, note: 'One honk echoes for nine minutes.', card: "Said one honk at breakfast. Still hearing it." },
  { id: 'dune', name: 'Singing Dunes', icon: '🏜️', mins: 180, need: 1e14, note: 'The sand knows the harmony.', card: "Walked for hours. The sand sang harmony the whole way." },
  { id: 'peak', name: 'Thunder Peak', icon: '⛰️', mins: 240, need: 1e15, note: 'Louder than weather.', card: "Had a shouting match with a cloud. The cloud left first." },
  { id: 'isle', name: 'Lantern Isles', icon: '🏮', mins: 300, need: 1e17, note: 'Every island leaves a light on for late geese.', card: "Someone lit a lantern for us. We never saw who." },
  { id: 'aurora', name: 'Aurora Shelf', icon: '🌠', mins: 360, need: 1e18, note: 'Green sky, pink sky, goose.', card: "The sky did colours. We did noises. Fair trade." },
  { id: 'rings', name: "Saturn's Rings", icon: '🪐', mins: 480, need: 1e20, note: 'No water. They float anyway.', card: "Very big. Very round. Nowhere to sit." },
  { id: 'nebula', name: 'Rose Nebula', icon: '🌸', mins: 600, need: 1e21, note: 'Where goslings think stars come from.', card: "Saw where the little stars hatch. Stayed very quiet. Mostly." },
  { id: 'home', name: 'The First Pond', icon: '🌅', mins: 720, need: 1e23, note: 'Small, quiet, and exactly as the stories said.', card: "It is small. It is warm. Someone saved us a spot." },
];
export const MAX_STARS = 3;
export const STAR_BONUS = 0.02; // all honks, per star
export const HAUL = 0.3;        // a trip brings home this share of what you would make in that time
export const freshMig = () => ({ stars: {}, trips: [], flown: 0, backdrop: '' });
export const starsTotal = m => STOPS.reduce((n, s) => n + (m.stars[s.id] || 0), 0);
export const visited = m => STOPS.filter(s => m.stars[s.id]).length;
export const migMult = m => 1 + STAR_BONUS * starsTotal(m);
export const flocks = m => (visited(m) >= 6 ? 2 : 1); // a second flock after six places
export const tripSecs = (stop, fast) => Math.round(stop.mins * 60 * (fast ? 0.85 : 1));
export const haulOf = (cps, stop) => Math.max(1000, cps * stop.mins * 60 * HAUL);
// null when the flock can leave now, otherwise the reason it cannot
export function blocked(m, i, lifetime) {
  const s = STOPS[i];
  if (i > 0 && !m.stars[STOPS[i - 1].id]) return `Visit ${STOPS[i - 1].name} first`;
  if (lifetime < s.need) return 'honks';
  if (m.trips.some(t => t.id === s.id)) return 'A flock is already there';
  if (m.trips.length >= flocks(m)) return 'Every flock is away';
  return null;
}
// Repair a saved value: unknown places and broken numbers are dropped.
export function cleanMig(m) {
  const out = freshMig();
  if (!m || typeof m !== 'object') return out;
  for (const s of STOPS) { const n = m.stars?.[s.id]; if (Number.isFinite(n) && n > 0) out.stars[s.id] = Math.min(MAX_STARS, Math.floor(n)); }
  out.trips = (Array.isArray(m.trips) ? m.trips : []).filter(t => t && STOPS.some(s => s.id === t.id) && Number.isFinite(t.end) && Number.isFinite(t.total)).slice(0, 2);
  out.flown = Number.isFinite(m.flown) ? m.flown : 0;
  out.backdrop = out.stars[m.backdrop] ? m.backdrop : ''; // only places you have been
  return out;
}
