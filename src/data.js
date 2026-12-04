import { fmt } from './format.js';
// Goose Clicker game data — all original.
export const BUILDINGS = [
  { id: 'crumbs', name: 'Crumb Bucket', icon: '🍞', base: 15, cps: 0.1, desc: 'A bucket of suspicious bread. The goose approves.' },
  { id: 'intern', name: 'Pond Intern', icon: '🧑‍💼', base: 100, cps: 1, desc: 'Unpaid. Honks on your behalf.' },
  { id: 'mega', name: 'Mega-Honk Horn', icon: '📣', base: 1100, cps: 8, desc: 'Heard from three zip codes away.' },
  { id: 'gang', name: 'Goose Gang', icon: '🪿', base: 12000, cps: 47, desc: 'They have a group chat. It is all honks.' },
  { id: 'feather', name: 'Feather Factory', icon: '🏭', base: 130000, cps: 260, desc: 'Fluffy mass production.' },
  { id: 'mine', name: 'Deep Pond Mine', icon: '⛏️', base: 1.4e6, cps: 1400, desc: 'Dig down. Find more honk.' },
  { id: 'rocket', name: 'Goose Rocket', icon: '🚀', base: 2e7, cps: 7800, desc: 'Honking in zero gravity. Very loud, no air.' },
  { id: 'reactor', name: 'Egg Reactor', icon: '⚛️', base: 3.3e8, cps: 44000, desc: 'Splits eggs. Do not ask how.' },
  { id: 'portal', name: 'Gooseverse Portal', icon: '🌀', base: 5.1e9, cps: 260000, desc: 'Other geese. Other honks. Same energy.' },
  { id: 'god', name: 'Time-Honk Machine', icon: '⏳', base: 7.5e10, cps: 1.6e6, desc: 'Honks yesterday so you have more today.' },
];
export const GROWTH = 1.15;
export const CLICK_UPGRADES = [
  { id: 'c1', name: 'Louder Honk', cost: 100, mult: 2, desc: 'Clicks are x2.', icon: '🔊' },
  { id: 'c2', name: 'Honk Training', cost: 1000, mult: 2, desc: 'Clicks are x2.', icon: '🎓' },
  { id: 'c3', name: 'Golden Beak', cost: 25000, mult: 2, desc: 'Clicks are x2.', icon: '🥇' },
  { id: 'c4', name: 'Thunder Lungs', cost: 1.5e6, mult: 2, desc: 'Clicks are x2.', icon: '⚡' },
  { id: 'c5', name: 'Cosmic Honk', cost: 2e8, mult: 2, desc: 'Clicks are x2.', icon: '🌌' },
  { id: 'p1', name: 'Honk Echo', cost: 5e4, pct: 0.01, desc: 'Each click also gives 1% of your honks/sec.', icon: '🔁' },
  { id: 'p2', name: 'Honk Echo II', cost: 5e7, pct: 0.02, desc: 'Each click gives +2% more of your honks/sec.', icon: '🔁' },
  { id: 'p3', name: 'Honk Echo III', cost: 5e10, pct: 0.05, desc: 'Each click gives +5% more of your honks/sec.', icon: '🔁' },
];
export const TIERS = [{ n: 1, c: 10, name: 'Polished' }, { n: 10, c: 100, name: 'Turbo' }, { n: 25, c: 1000, name: 'Mega' }, { n: 50, c: 10000, name: 'Ultra' }, { n: 100, c: 1e5, name: 'Omega' }];
export const GLOBAL_UPGRADES = [
  { id: 'g1', name: 'Fancy Hat', cost: 1e4, mult: 1.1, req: 5e3, desc: 'All production +10%.', icon: '🎩' },
  { id: 'g2', name: 'Tiny Monocle', cost: 1e7, mult: 1.15, req: 5e6, desc: 'All production +15%.', icon: '🧐' },
  { id: 'g3', name: 'Honk Podcast', cost: 1e10, mult: 1.2, req: 5e9, desc: 'All production +20%.', icon: '🎙️' },
  { id: 'g4', name: 'Goose Cape', cost: 1e13, mult: 1.25, req: 5e12, desc: 'All production +25%.', icon: '🦸' },
  { id: 'g5', name: 'Crown of Honk', cost: 1e16, mult: 1.5, req: 5e15, desc: 'All production +50%.', icon: '👑' },
];
// Upgrade list built once: per-building tiers
export function buildingUpgrades() {
  const out = [];
  BUILDINGS.forEach((b, i) => TIERS.forEach((t, j) => out.push({
    id: `b${i}_${j}`, bi: i, need: t.n, cost: b.base * t.c, mult: 2,
    name: `${t.name} ${b.name}`, icon: b.icon, desc: `${b.name} makes x2 honks.`,
  })));
  return out;
}
export const ACHIEVEMENTS = (() => {
  const a = [];
  const pl = n => n.endsWith('ry') ? n.slice(0, -1) + 'ies' : n + 's';
  [1, 100, 1000, 10000, 100000].forEach(n => a.push({ id: `clk${n}`, name: n === 1 ? 'First Honk' : `${n.toLocaleString()} Honks Clicked`, desc: `Click the goose ${n.toLocaleString()} time${n > 1 ? 's' : ''}.`, test: s => s.clicks >= n, icon: '👆' }));
  [1e3, 1e6, 1e9, 1e12, 1e15, 1e18, 1e21].forEach((n, i) => a.push({ id: `tot${i}`, name: ['Honk Rookie', 'Honkionaire', 'Honkillionaire', 'Trillion-Honk Club', 'Quadrillion Quacker', 'Honk Singularity', 'Honk Infinity-ish'][i], desc: `Earn ${fmt(n)} honks in total.`, test: s => s.lifetime >= n, icon: '💰' }));
  BUILDINGS.forEach((b, i) => {
    [1, 25, 50].forEach(n => a.push({ id: `own${i}_${n}`, name: n === 1 ? `Hello, ${b.name}` : `${n} ${pl(b.name)}`, desc: `Own ${n} ${n > 1 ? pl(b.name) : b.name}.`, test: s => s.b[i] >= n, icon: b.icon }));
  });
  a.push({ id: 'gold1', name: 'Shiny!', desc: 'Catch a Golden Goose.', test: s => s.golds >= 1, icon: '✨' });
  a.push({ id: 'gold10', name: 'Goose Whisperer', desc: 'Catch 10 Golden Geese.', test: s => s.golds >= 10, icon: '🌟' });
  a.push({ id: 'reb1', name: 'Reborn!', desc: 'Rebirth for the first time.', test: s => s.rebirths >= 1, icon: '🥚' });
  a.push({ id: 'reb5', name: 'Egg Collector', desc: 'Rebirth 5 times.', test: s => s.rebirths >= 5, icon: '🏆' });
  a.push({ id: 'upg20', name: 'Upgrade Addict', desc: 'Buy 20 upgrades.', test: s => s.upg.size >= 20, icon: '🛒' });
  return a;
})();
