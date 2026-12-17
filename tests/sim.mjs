// Balance simulator: a greedy bot playing the prestige loop. Usage: node tests/sim.mjs [hours] [clicksPerSec]
import { BUILDINGS, CLICK_UPGRADES, GLOBAL_UPGRADES, buildingUpgrades, PERKS, growthOf, ACHIEVEMENTS, RANKS } from '../src/data.js';
import { STOPS, MAX_STARS, freshMig, blocked, migMult, tripSecs, haulOf, starsTotal, visited } from '../src/migrate.js';
import { prizeOf } from '../src/challenge.js';
import { advance } from '../src/chronicle.js';
import { BAL, eggMultOf, eggGainOf, crownGainOf, crownMultOf, clampNum } from '../src/balance.js';
const HOURS = +process.argv[2] || 12, CPS_CLICK = +(process.argv[3] ?? 2);
const ALL = [...CLICK_UPGRADES.map(u => ({ ...u, kind: 'click' })), ...buildingUpgrades().map(u => ({ ...u, kind: 'b' })), ...GLOBAL_UPGRADES.map(u => ({ ...u, kind: 'g' }))];
const S = { honks: 0, lifetime: 0, run: 0, b: BUILDINGS.map(() => 0), upg: new Set(), eggs: 0, crowns: 0, spent: 0, perks: {}, rebirths: 0, ascensions: 0, ach: new Set(), mig: freshMig(), clicks: 0, peakCps: 0, peakClick: 0, golds: 0, events: 0, play: 0, offlineTrips: 0, bestCombo: 100, chalWon: 0 };
// CHECK = seconds between visits to the Migrate tab (how often the simulated player collects and re-launches)
const CHECK = +(process.env.CHECK || 600);
const rank = id => S.ach.size >= RANKS.find(r => r.id === id).n;
const lvl = id => S.perks[id] || 0;
const trophyM = () => (1 + (0.01 + 0.005 * lvl('trophy')) * S.ach.size) * (rank('legend') ? 1.25 : 1) * (rank('eternal') ? 1.5 : 1) * migMult(S.mig);
const BYID = new Map(ALL.map(u => [u.id, u]));
const gm = () => { let m = eggMultOf(S.eggs) * trophyM() * crownMultOf(S.crowns) * (1 + 0.1 * lvl('bless')) * (1 + 0.03 * lvl('omen')); for (const id of S.upg) { const u = BYID.get(id); if (u.kind === 'g') m *= u.mult; } return m; };
const bm = i => { let n = 0; for (const id of S.upg) if (id.startsWith('b' + i + '_')) n++; return 2 ** n; };
const cps = () => { let t = 0; BUILDINGS.forEach((b, i) => t += S.b[i] * b.cps * bm(i)); return t * gm(); };
const clickP = () => { let cm = 1, pct = 0; for (const id of S.upg) { const u = BYID.get(id); if (u.kind === 'click') { if (u.mult) cm *= u.mult; if (u.pct) pct += u.pct; } } return cm * [1, 2, 4, 8, 16][lvl('beak')] * gm() + pct * cps(); };
const G = () => growthOf(lvl('cheap'));
const cost = (i, n) => (1 - 0.05 * lvl('disc')) * BUILDINGS[i].base * Math.pow(G(), n);
const eggGain = () => eggGainOf(S.run, 0.1 * lvl('lucky'), S.eggs, runT);
const free = () => S.eggs - S.spent;
let t = 0; const mark = {}; const log = []; let story = 0;
const note = (k) => { if (!mark[k]) { mark[k] = t; log.push(`${(t / 3600).toFixed(2)}h ${k}`); } };
const fresh = () => { S.honks = 0; S.run = 0; S.b = BUILDINGS.map(() => 0); S.b[0] = 10 * lvl('head'); S.b[1] = 3 * lvl('head'); S.upg = new Set(); };
fresh(); let runT = 0;
const dt = 1;
while (t < HOURS * 3600) {
  const c = cps(), comb = 1 + Math.min(1 + lvl('combo'), 0.7) ;
  const gain = clampNum((c + CPS_CLICK * clickP() * comb) * dt * 1.12 + (lvl('auto') ? [0, 2, 4, 8, 16][lvl('auto')] * clickP() * dt : 0));
  S.honks = clampNum(S.honks + gain); S.lifetime += gain; S.run += gain; t += dt; runT += dt;
  S.clicks += CPS_CLICK * dt; S.play = t; S.peakCps = Math.max(S.peakCps, c); S.peakClick = Math.max(S.peakClick, clickP());
  S.golds = Math.floor(t / 300); S.events = Math.floor(t / 225); S.chalWon = Math.floor(t / 900);
  if (t % 30 === 0) { for (const a of ACHIEVEMENTS) if (!S.ach.has(a.id) && a.test(S)) S.ach.add(a.id); RANKS.forEach(r => S.ach.size >= r.n && note('rank ' + r.name)); note(S.ach.size >= 100 && 'trophies100' || 'start'); }
  // CHAL=1: win a timed challenge about every six minutes
  if (process.env.CHAL && t % 360 === 0) { const g = prizeOf(cps(), clickP(), rank('leader'), +(process.env.PAY || 46)); S.honks += g; S.lifetime += g; S.run += g; }
  if (t % 30 === 0) { const n = advance(story, S); while (story < n) note('chapter ' + (++story)); }
  if (t % CHECK === 0) {
    for (const trip of S.mig.trips.filter(x => x.end <= t)) { const i = STOPS.findIndex(s => s.id === trip.id), s = STOPS[i]; const g = haulOf(cps(), s); S.honks += g; S.lifetime += g; S.run += g; S.mig.stars[s.id] = Math.min(MAX_STARS, (S.mig.stars[s.id] || 0) + 1); S.mig.trips.splice(S.mig.trips.indexOf(trip), 1); S.mig.flown++; if (S.mig.stars[s.id] === 1) note('place ' + visited(S.mig) + ' ' + s.name); [18, 36].forEach(n => starsTotal(S.mig) >= n && note('stars ' + n)); const k = Object.values(S.mig.stars).filter(n => n >= 3).length; if (k) note('souvenirs ' + k); }
    // launch: a new place first, otherwise the longest one that still needs stars
    for (let k = 0; k < 2; k++) { const open = STOPS.map((s, i) => i).filter(i => !blocked(S.mig, i, S.lifetime) && (S.mig.stars[STOPS[i].id] || 0) < MAX_STARS); if (!open.length) break; const i = open.find(x => !S.mig.stars[STOPS[x].id]) ?? open[open.length - 1]; S.mig.trips.push({ id: STOPS[i].id, end: t + tripSecs(STOPS[i], rank('baron')), total: 0 }); }
  }
  for (let n = 0; n < 40; n++) {
    let did = false;
    const vis = ALL.filter(u => !S.upg.has(u.id) && u.cost <= S.honks && (u.kind === 'b' ? S.b[+u.id.slice(1).split('_')[0]] >= u.need : true)).sort((a, b) => a.cost - b.cost)[0];
    if (vis) { S.honks -= vis.cost; S.upg.add(vis.id); did = true; continue; }
    let bi = -1, bs = 0; BUILDINGS.forEach((b, i) => { const cc = cost(i, S.b[i]); if (cc <= S.honks && b.cps / cc > bs) { bs = b.cps / cc; bi = i; } });
    if (bi >= 0) { S.honks -= cost(bi, S.b[bi]); S.b[bi]++; did = true; }
    if (!did) break;
  }
  const g = eggGain();
  if (g >= Math.max(1, S.eggs * +(process.env.RB || 0.1)) && runT > +(process.env.RT || 1800)) { S.eggs += g; S.rebirths++; fresh(); runT = 0; note('egg' + (S.eggs >= 1 ? '1' : '')); [10, 100, 1000, 10000, 100000].forEach(n => S.eggs >= n && note('eggs>=' + n)); }
  // perks: cheapest affordable
  let best = null; for (const p of PERKS) { const l = lvl(p.id); if (l < p.costs.length && p.costs[l] <= free() && (!best || p.costs[l] < best.c)) best = { p, c: p.costs[l] }; }
  if (best) { S.spent += best.c; S.perks[best.p.id] = lvl(best.p.id) + 1; if (best.p.id !== 'omen') note(best.p.id + lvl(best.p.id)); }
  const cg = crownGainOf(S.eggs);
  if (cg >= Math.max(1, S.crowns * 0.5 + 1) && S.spent >= S.eggs * 0.8) { S.crowns += cg; S.ascensions++; S.eggs = 0; S.spent = 0; S.perks = {}; fresh(); runT = 0; note('crown>=' + S.crowns); }
  if (process.env.DUMP && t % 3600 === 0) console.log(`t=${t/3600}h honks=${S.honks.toExponential(1)} cps=${cps().toExponential(1)} eggs=${S.eggs} crowns=${S.crowns} reb=${S.rebirths} mult=${gm().toExponential(1)} run=${S.run.toExponential(1)} gain=${eggGain()} b=${S.b.join(',')}`);
  S.b.forEach((n, i) => n >= 1 && note('b' + i + 'first'));
}
console.log(log.join('\n'));
console.log({ trophies: S.ach.size + '/' + ACHIEVEMENTS.length, stars: starsTotal(S.mig), flown: S.mig.flown, hours: HOURS, honks: S.honks.toExponential(2), cps: cps().toExponential(2), eggs: S.eggs, crowns: S.crowns, rebirths: S.rebirths, perks: S.perks, mult: gm().toExponential(2), b: S.b.join(',') });
