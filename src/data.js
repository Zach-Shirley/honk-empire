import { fmt } from './format.js';
// Goose Clicker game data — all original.
export const BUILDINGS = [
  { id: 'crumbs', name: 'Crumb Bucket', icon: '🍞', base: 15, cps: 0.3, desc: 'A bucket of suspicious bread. The goose approves.' },
  { id: 'intern', name: 'Pond Intern', icon: '🧑‍💼', base: 100, cps: 3, desc: 'Unpaid. Honks on your behalf.' },
  { id: 'mega', name: 'Mega-Honk Horn', icon: '📣', base: 1100, cps: 30, desc: 'Heard from three zip codes away.' },
  { id: 'gang', name: 'Goose Gang', icon: '🪿', base: 12000, cps: 240, desc: 'They have a group chat. It is all honks.' },
  { id: 'feather', name: 'Feather Factory', icon: '🏭', base: 130000, cps: 2100, desc: 'Fluffy mass production.' },
  { id: 'mine', name: 'Deep Pond Mine', icon: '⛏️', base: 1.4e6, cps: 18000, desc: 'Dig down. Find more honk.' },
  { id: 'rocket', name: 'Goose Rocket', icon: '🚀', base: 2e7, cps: 150000, desc: 'Honking in zero gravity. Very loud, no air.' },
  { id: 'reactor', name: 'Egg Reactor', icon: '⚛️', base: 3.3e8, cps: 1.8e+06, desc: 'Splits eggs. Do not ask how.' },
  { id: 'portal', name: 'Gooseverse Portal', icon: '🌀', base: 5.1e9, cps: 2.4e+07, desc: 'Other geese. Other honks. Same energy.' },
  { id: 'god', name: 'Time-Honk Machine', icon: '⏳', base: 7.5e10, cps: 3.6e+08, desc: 'Honks yesterday so you have more today.' },
  { id: 'moon', name: 'Moon Base', icon: '🌙', base: 1e12, cps: 6e+09, desc: 'One small honk for goose, one giant honk for goosekind.' },
  { id: 'sing', name: 'Honk Singularity', icon: '🕳️', base: 1.4e13, cps: 7.5e+10, desc: 'Everything eventually honks.' },
  { id: 'multi', name: 'Honk Multiverse', icon: '🪐', base: 2.1e14, cps: 3.8e11, desc: 'Every universe has a goose. Every goose honks.' },
  { id: 'great', name: 'The Great Goose', icon: '🦢', base: 3.3e15, cps: 6e12, desc: 'The first goose. The last honk.' },
];
export const GROWTH = 1.13;
export const growthOf = l => GROWTH - 0.003 * l;
// Golden Egg shop: permanent perks bought with unspent eggs.
// Value at each perk level (index 0 = not bought).
export const BEAK_MULT = [1, 2, 4, 8, 16];
export const AUTO_RATE = [0, 2, 4, 8, 16];
const omenCosts = Array.from({ length: 60 }, (_, l) => Math.round(250 * Math.pow(1.28, l)));
export const PERKS = [
  { id: 'head', name: 'Head Start', icon: '🏁', costs: [1, 3, 9, 27, 81], desc: l => `Start each run with ${10 * l} Crumb Buckets and ${3 * l} Pond Interns.` },
  { id: 'beak', name: 'Mighty Beak', icon: '💪', costs: [2, 8, 30, 120], desc: l => `Clicks are x${BEAK_MULT[l]}.` },
  { id: 'disc', name: 'Bulk Bread Deal', icon: '🏷️', costs: [2, 6, 18, 60, 200], desc: l => `Buildings cost ${l * 5}% less.` },
  { id: 'gold', name: 'Goose Magnet', icon: '🧲', costs: [3, 10], desc: l => `Golden Geese come ${l * 30}% sooner and Frenzy lasts ${l * 10}s longer.` },
  { id: 'off', name: 'Night Shift', icon: '🌙', costs: [2, 8, 30, 100], desc: l => `Offline earnings at ${50 + 25 * l}% speed, up to ${8 + 4 * l}h.` },
  { id: 'auto', name: 'Auto-Honker', icon: '🤖', costs: [4, 12, 36, 110], desc: l => `A robot honks for you ${AUTO_RATE[l]} times a second.` },
  { id: 'lucky', name: 'Lucky Eggs', icon: '🍀', costs: [5, 15, 45, 150, 500], desc: l => `Rebirths give +${l * 10}% more eggs.` },
  { id: 'combo', name: 'Combo Mastery', icon: '🔥', costs: [60, 600, 6000], desc: l => `Click combos can reach x${2 + l} instead of x2.` },
  { id: 'cheap', name: 'Landlord Goose', icon: '🏠', costs: [150, 800, 4000, 20000, 100000], desc: l => `Buildings get pricier ${(l * 0.3).toFixed(1)}% slower with each one you own.` },
  { id: 'trophy', name: 'Trophy Polish', icon: '🏆', costs: [120, 700, 4000, 20000], desc: l => `Each trophy is worth +${(1 + 0.5 * l).toFixed(1)}% honks instead of +1%.` },
  { id: 'bless', name: 'Golden Blessing', icon: '✨', costs: [40, 100, 250, 600, 1500, 3500, 8000, 18000, 40000, 90000], desc: l => `All honks x${(1 + 0.1 * l).toFixed(1)}.` },
  { id: 'omen', name: 'Golden Omen', icon: '🔮', costs: omenCosts, desc: l => `All honks x${(1 + 0.03 * l).toFixed(2)}. Keeps getting pricier.` },
];
export const CLICK_UPGRADES = [
  { id: 'c1', name: 'Louder Honk', cost: 100, mult: 2, desc: 'Open wider. Clicks are x2.', icon: '🔊' },
  { id: 'c2', name: 'Honk Training', cost: 1000, mult: 2, desc: 'Daily scales at dawn. Clicks are x2 again.', icon: '🎓' },
  { id: 'c3', name: 'Golden Beak', cost: 25000, mult: 2, desc: 'Shiny and resonant. Doubles your clicks.', icon: '🥇' },
  { id: 'c4', name: 'Thunder Lungs', cost: 1.5e6, mult: 2, desc: 'Windows rattle. Every click counts twice.', icon: '⚡' },
  { id: 'c5', name: 'Cosmic Honk', cost: 2e8, mult: 2, desc: 'Aliens file a complaint. Clicks x2.', icon: '🌌' },
  { id: 'p1', name: 'Honk Echo', cost: 5e4, pct: 0.01, desc: 'Each click also gives 1% of your honks/sec.', icon: '🔁' },
  { id: 'p2', name: 'Honk Echo II', cost: 5e7, pct: 0.02, desc: 'Each click gives +2% more of your honks/sec.', icon: '🔁' },
  { id: 'p3', name: 'Honk Echo III', cost: 5e10, pct: 0.05, desc: 'Each click gives +5% more of your honks/sec.', icon: '🔁' },
  { id: 'c6', name: 'Honk Black Belt', cost: 3e10, mult: 3, desc: 'One focused honk. Clicks are x3.', icon: '🥋' },
  { id: 'c7', name: 'Beak of the Gods', cost: 5e13, mult: 3, desc: 'Mortals cover their ears. Triples your clicks.', icon: '🔱' },
  { id: 'p4', name: 'Honk Echo IV', cost: 5e13, pct: 0.1, desc: 'Each click gives +10% more of your honks/sec.', icon: '🔁' },
];
export const plural = n => n === 'The Great Goose' ? 'Great Geese' : /[^aeiou]y$/.test(n) ? n.slice(0, -1) + 'ies' : n + 's';
export const TIERS = [
  { n: 1, c: 10, name: 'Polished', does: p => `A fresh shine: ${p} make x2 honks.` },
  { n: 10, c: 100, name: 'Turbo', does: p => `Twice as fast: ${p} make x2 again.` },
  { n: 25, c: 1000, name: 'Mega', does: p => `Super-sized ${p}. Their honks double.` },
  { n: 50, c: 10000, name: 'Ultra', does: p => `${p} work double shifts. x2 honks.` },
  { n: 100, c: 1e5, name: 'Omega', does: p => `The final form of ${p}. x2 once more.` },
];
export const GLOBAL_UPGRADES = [
  { id: 'g1', name: 'Fancy Hat', cost: 1e4, mult: 1.1, req: 5e3, desc: 'All production +10%.', icon: '🎩' },
  { id: 'g2', name: 'Tiny Monocle', cost: 1e7, mult: 1.15, req: 5e6, desc: 'All production +15%.', icon: '🧐' },
  { id: 'g3', name: 'Honk Podcast', cost: 1e10, mult: 1.2, req: 5e9, desc: 'All production +20%.', icon: '🎙️' },
  { id: 'g4', name: 'Goose Cape', cost: 1e13, mult: 1.25, req: 5e12, desc: 'All production +25%.', icon: '🦸' },
  { id: 'g5', name: 'Crown of Honk', cost: 1e16, mult: 1.5, req: 5e15, desc: 'Royalty has perks. All production +50%.', icon: '👑' },
  { id: 'g6', name: 'Honk Merch Store', cost: 1e18, mult: 1.5, req: 5e17, desc: 'Mugs, hats, tiny scarves. All production +50%.', icon: '🛍️' },
  { id: 'g7', name: 'Honk Movie Deal', cost: 1e21, mult: 2, req: 5e20, desc: 'Coming soon: HONK, the movie. All production x2.', icon: '🎬' },
  { id: 'g8', name: 'Goose Constellation', cost: 1e25, mult: 2, req: 5e24, desc: 'Your face, in the stars. All production x2.', icon: '🌠' },
];
// Upgrade list built once: per-building tiers
export function buildingUpgrades() {
  const out = [];
  BUILDINGS.forEach((b, i) => TIERS.forEach((t, j) => out.push({
    id: `b${i}_${j}`, bi: i, need: t.n, cost: b.base * t.c, mult: 2,
    name: `${t.name} ${b.name}`, icon: b.icon, desc: t.does(plural(b.name)),
  })));
  return out;
}
export const ACHIEVEMENTS = (() => {
  const a = [];
  const pl = plural;
  [1, 100, 1000, 10000, 100000, 1e6].forEach(n => a.push({ id: `clk${n}`, name: n === 1 ? 'First Honk' : `${n.toLocaleString()} Honks Clicked`, desc: `Click the goose ${n.toLocaleString()} time${n > 1 ? 's' : ''}.`, test: s => s.clicks >= n, icon: '👆' }));
  [1e3, 1e6, 1e9, 1e12, 1e15, 1e18, 1e21].forEach((n, i) => a.push({ id: `tot${i}`, name: ['Honk Rookie', 'Honkionaire', 'Honkillionaire', 'Trillion-Honk Club', 'Quadrillion Quacker', 'Honk Overload', 'Honk Infinity-ish'][i], desc: `Earn ${fmt(n)} honks in total.`, test: s => s.lifetime >= n, icon: '💰' }));
  BUILDINGS.forEach((b, i) => {
    [1, 25, 50, 100].forEach(n => a.push({ id: `own${i}_${n}`, name: n === 1 ? `Hello, ${b.name}` : `${n} ${pl(b.name)}`, desc: `Own ${n} ${n > 1 ? pl(b.name) : b.name}.`, test: s => s.b[i] >= n, icon: b.icon }));
  });
  a.push({ id: 'gold1', name: 'Shiny!', desc: 'Catch a Golden Goose.', test: s => s.golds >= 1, icon: '✨' });
  a.push({ id: 'gold10', name: 'Goose Whisperer', desc: 'Catch 10 Golden Geese.', test: s => s.golds >= 10, icon: '🌟' });
  a.push({ id: 'reb1', name: 'Reborn!', desc: 'Rebirth for the first time.', test: s => s.rebirths >= 1, icon: '🥚' });
  a.push({ id: 'reb5', name: 'Egg Collector', desc: 'Rebirth 5 times.', test: s => s.rebirths >= 5, icon: '🏆' });
  [1, 10, 25, 100].forEach(n => a.push({ id: `rebn${n}`, name: n === 1 ? 'Egg Hunter' : `${n} Rebirths`, desc: n === 1 ? 'Rebirth once.' : `Rebirth ${n} times.`, test: s => s.rebirths >= n, icon: '🥚' }));
  [10, 100, 1000].forEach(n => a.push({ id: `eggs${n}`, name: `${n} Golden Eggs`, desc: `Own ${n} Golden Eggs.`, test: s => s.eggs >= n, icon: '🌅' }));
  [1e3, 1e6, 1e9, 1e12].forEach(n => a.push({ id: `cps${n}`, name: `${fmt(n)} per second`, desc: `Reach ${fmt(n)} honks per second.`, test: s => s.peakCps >= n, icon: '📈' }));
  [50, 100].forEach(n => a.push({ id: `upg${n}`, name: `${n} Upgrades`, desc: `Own ${n} upgrades at once.`, test: s => s.upg.size >= n, icon: '🧰' }));
  [25, 100].forEach(n => a.push({ id: `gold${n}`, name: n === 25 ? 'Golden Gatherer' : 'Goose Tycoon', desc: `Catch ${n} Golden Geese.`, test: s => s.golds >= n, icon: '🌟' }));
  [1e4, 1e6].forEach(n => a.push({ id: `pwr${n}`, name: `${fmt(n)} per click`, desc: `Make a single click worth ${fmt(n)} honks.`, test: s => s.peakClick >= n, icon: '💥' }));
  [1, 10, 25].forEach(n => a.push({ id: `ev${n}`, name: n === 1 ? 'Surprise!' : `${n} Surprises`, desc: `See ${n} random event${n > 1 ? 's' : ''} (Parade, Bread Truck, Sale).`, test: s => s.events >= n, icon: '🎉' }));
  [3600, 36000, 180000].forEach((n, i) => a.push({ id: `play${n}`, name: ['One Hour of Honk', 'Ten Hours of Honk', 'Honk Veteran'][i], desc: `Play for ${n / 3600} hours.`, test: s => s.play >= n, icon: '⏱️' }));
  a.push({ id: 'away1', name: 'Honking in Your Sleep', desc: 'Earn honks while you are away.', test: s => s.offlineTrips >= 1, icon: '😴' });
  a.push({ id: 'away2', name: 'Night Owl', desc: 'Earn honks while away 10 times.', test: s => s.offlineTrips >= 10, icon: '🦉' });
  [100, 500, 1000].forEach(n => a.push({ id: `bld${n}`, name: `${n} Buildings`, desc: `Own ${n} buildings at once.`, test: s => s.b.reduce((x, y) => x + y, 0) >= n, icon: '🏘️' }));
  a.push({ id: 'allb', name: 'One of Everything', desc: 'Own at least one of every building.', test: s => s.b.every(x => x > 0), icon: '🧩' });
  [1, 3, 10].forEach(n => a.push({ id: `asc${n}`, name: n === 1 ? 'Ascended' : `${n} Crowns`, desc: n === 1 ? 'Ascend for the first time.' : `Own ${n} Celestial Crowns.`, test: s => s.crowns >= n, icon: '👑' }));
  [1e24, 1e30].forEach(n => a.push({ id: `tot${n}`, name: `${fmt(n)} Honks`, desc: `Earn ${fmt(n)} honks in total.`, test: s => s.lifetime >= n, icon: '🌌' }));
  [1e15, 1e18].forEach(n => a.push({ id: `cpsx${n}`, name: `${fmt(n)} per second`, desc: `Reach ${fmt(n)} honks per second.`, test: s => s.peakCps >= n, icon: '🚀' }));
  [[25,'Warm-Up'],[50,'On a Roll'],[100,'Honk Storm'],[200,'Unstoppable']].forEach(([n, nm]) => a.push({ id: `combo${n}`, name: nm, desc: `Reach a ${n}-click combo.`, test: s => (s.bestCombo || 0) >= n, icon: '🔥' }));
  [250, 500].forEach(n => a.push({ id: `clk${n}k`, name: `${n}K Clicks`, desc: `Click ${n},000 times.`, test: s => s.clicks >= n * 1000, icon: '🖱️' }));
  [300, 2000].forEach(n => a.push({ id: `eggz${n}`, name: `${n} Golden Eggs`, desc: `Own ${n} Golden Eggs at once.`, test: s => s.eggs >= n, icon: '🥇' }));
  a.push({ id: 'allperk', name: 'Fully Stocked', desc: 'Max out every Egg Shop perk.', test: s => PERKS.every(p => (s.perks[p.id] || 0) >= p.costs.length), icon: '🏅' });
  a.push({ id: 'twelve', name: 'Tycoon Tier', desc: 'Own The Great Goose.', test: s => s.b[13] > 0, icon: '🦢' });
  a.push({ id: 'perk1', name: 'Shopper', desc: 'Buy an Egg Shop perk.', test: s => Object.values(s.perks).some(v => v > 0), icon: '🛒' });
  a.push({ id: 'upg20', name: 'Upgrade Addict', desc: 'Buy 20 upgrades.', test: s => s.upg.size >= 20, icon: '🛒' });
  return a;
})();

export const SKINS = [
  { id: 'classic', name: 'Classic', c: ['#ffffff', '#e9e4f2', '#b7a9d2'], need: 'Always available', test: () => true },
  { id: 'honey', name: 'Honey', c: ['#fff6c9', '#ffd966', '#d99a1c'], need: 'Honk 1,000 times', test: s => s.clicks >= 1000 },
  { id: 'mint', name: 'Mint', c: ['#f0fff6', '#a6ecc4', '#4fb98a'], need: 'Earn 1 Golden Egg', test: s => s.eggs + s.rebirths > 0 },
  { id: 'midnight', name: 'Midnight', c: ['#8c7fc0', '#3b2f6b', '#1a1238'], need: 'Own 50 buildings', test: s => s.b.reduce((a, b) => a + b, 0) >= 50 },
  { id: 'rose', name: 'Rose', c: ['#fff0f4', '#ffb3c8', '#e0567f'], need: 'Click a Golden Goose 10 times', test: s => s.golds >= 10 },
  { id: 'ocean', name: 'Ocean', c: ['#e6faff', '#7fd4ee', '#2a86b8'], need: 'Rebirth 3 times', test: s => s.rebirths >= 3 },
  { id: 'ember', name: 'Ember', c: ['#fff1d6', '#ff8a4c', '#b3260f'], need: 'Reach 1M honks per second', test: s => s.peakCps >= 1e6 },
  { id: 'crown', name: 'Celestial', c: ['#ffffff', '#ffe58a', '#c78bff'], need: 'Ascend once', test: s => s.crowns > 0 || s.ascensions > 0 },
];
