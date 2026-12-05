// Balance simulator: a greedy bot playing the prestige loop. Usage: node tests/sim.mjs [hours] [clicksPerSec]
import { BUILDINGS, CLICK_UPGRADES, GLOBAL_UPGRADES, buildingUpgrades, PERKS, growthOf } from '../src/data.js';
import { BAL, eggMultOf, eggGainOf, crownGainOf, crownMultOf, clampNum } from '../src/balance.js';
const HOURS = +process.argv[2] || 12, CPS_CLICK = +(process.argv[3] ?? 2);
const ALL = [...CLICK_UPGRADES.map(u => ({ ...u, kind: 'click' })), ...buildingUpgrades().map(u => ({ ...u, kind: 'b' })), ...GLOBAL_UPGRADES.map(u => ({ ...u, kind: 'g' }))];
const S = { honks: 0, lifetime: 0, run: 0, b: BUILDINGS.map(() => 0), upg: new Set(), eggs: 0, crowns: 0, spent: 0, perks: {}, rebirths: 0, ascs: 0, ach: 25 };
const lvl = id => S.perks[id] || 0;
const trophyM = () => 1 + (0.01 + 0.005 * lvl('trophy')) * Math.min(130, S.ach);
const gm = () => { let m = eggMultOf(S.eggs) * trophyM() * crownMultOf(S.crowns) * (1 + 0.1 * lvl('bless')) * (1 + 0.03 * lvl('omen')); for (const id of S.upg) { const u = ALL.find(x => x.id === id); if (u.kind === 'g') m *= u.mult; } return m; };
const bm = i => { let n = 0; for (const id of S.upg) if (id.startsWith('b' + i + '_')) n++; return 2 ** n; };
const cps = () => { let t = 0; BUILDINGS.forEach((b, i) => t += S.b[i] * b.cps * bm(i)); return t * gm(); };
const clickP = () => { let cm = 1, pct = 0; for (const id of S.upg) { const u = ALL.find(x => x.id === id); if (u.kind === 'click') { if (u.mult) cm *= u.mult; if (u.pct) pct += u.pct; } } return cm * [1, 2, 4, 8, 16][lvl('beak')] * gm() + pct * cps(); };
const G = () => growthOf(lvl('cheap'));
const cost = (i, n) => (1 - 0.05 * lvl('disc')) * BUILDINGS[i].base * Math.pow(G(), n);
const eggGain = () => eggGainOf(S.run, 0.1 * lvl('lucky'), S.eggs, runT);
const free = () => S.eggs - S.spent;
let t = 0; const mark = {}; const log = [];
const note = (k) => { if (!mark[k]) { mark[k] = t; log.push(`${(t / 3600).toFixed(2)}h ${k}`); } };
const fresh = () => { S.honks = 0; S.run = 0; S.b = BUILDINGS.map(() => 0); S.b[0] = 10 * lvl('head'); S.b[1] = 3 * lvl('head'); S.upg = new Set(); };
fresh(); let runT = 0;
const dt = 1;
while (t < HOURS * 3600) {
  const c = cps(), comb = 1 + Math.min(1 + lvl('combo'), 0.7) ;
  const gain = clampNum((c + CPS_CLICK * clickP() * comb) * dt * 1.12 + (lvl('auto') ? [0, 2, 4, 8, 16][lvl('auto')] * clickP() * dt : 0));
  S.honks = clampNum(S.honks + gain); S.lifetime += gain; S.run += gain; t += dt; runT += dt;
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
  if (cg >= Math.max(1, S.crowns * 0.5 + 1) && S.spent >= S.eggs * 0.8) { S.crowns += cg; S.ascs++; S.eggs = 0; S.spent = 0; S.perks = {}; fresh(); runT = 0; note('crown>=' + S.crowns); }
  if (process.env.DUMP && t % 3600 === 0) console.log(`t=${t/3600}h honks=${S.honks.toExponential(1)} cps=${cps().toExponential(1)} eggs=${S.eggs} crowns=${S.crowns} reb=${S.rebirths} mult=${gm().toExponential(1)} run=${S.run.toExponential(1)} gain=${eggGain()} b=${S.b.join(',')}`);
  S.b.forEach((n, i) => n >= 1 && note('b' + i + 'first'));
}
console.log(log.join('\n'));
console.log({ hours: HOURS, honks: S.honks.toExponential(2), cps: cps().toExponential(2), eggs: S.eggs, crowns: S.crowns, rebirths: S.rebirths, perks: S.perks, mult: gm().toExponential(2), b: S.b.join(',') });
