import './style.css';
import { fmt, fmtTime } from './format.js';
import { BAL, eggMultOf, eggGainOf, crownGainOf, crownMultOf, clampNum } from './balance.js';
import { PERKS, BUILDINGS, GROWTH, growthOf, CLICK_UPGRADES, GLOBAL_UPGRADES, buildingUpgrades, ACHIEVEMENTS, SKINS, BEAK_MULT, AUTO_RATE, plural, RANKS } from './data.js';
import * as A from './audio.js';
import { STOPS, MAX_STARS, STAR_BONUS, freshMig, cleanMig, migMult, flocks, tripSecs, haulOf, blocked, starsTotal, visited } from './migrate.js';
import { CHALLENGES, OFFER_SECS, nextGap, prizeOf } from './challenge.js';
import { scene } from './scenes.js';
import { SOUVENIRS, SLOTS, souvenir, owns, cleanWear, layers, preview } from './souvenirs.js';
import { CHAPTERS, ART, advance, goalDone } from './chronicle.js';
import { SEASONS, seasonOf, findGap } from './season.js';

const KEY = 'honk-empire-v1';
const $ = s => document.querySelector(s);
const ALL_UPG = [...CLICK_UPGRADES.map(u => ({ ...u, kind: 'click' })), ...buildingUpgrades().map(u => ({ ...u, kind: 'b' })), ...GLOBAL_UPGRADES.map(u => ({ ...u, kind: 'g' }))];
const UPG = Object.fromEntries(ALL_UPG.map(u => [u.id, u]));
const lvl = id => S.perks[id] || 0;
const RANK_AT = Object.fromEntries(RANKS.map(r => [r.id, r.n]));
const rank = id => S.ach.size >= RANK_AT[id];

const fresh = () => ({ honks: 0, lifetime: 0, run: 0, clicks: 0, b: BUILDINGS.map(() => 0), upg: new Set(), ach: new Set(), eggs: 0, crowns: 0, ascensions: 0, spent: 0, play: 0, events: 0, offlineEarned: 0, offlineTrips: 0, perks: {}, peakCps: 0, peakClick: 0, rebirths: 0, golds: 0, runT: 0, ver: 2, skin: 'classic', mig: freshMig(), wear: {}, story: 0, storyRead: 0, finale: 0, finds: 0, migSeen: 0, upgHint: 0, chalWon: 0, last: Date.now(), settings: { sfx: true, mus: true, vol: 0.6 } });
let S = fresh();
let combo = 0, comboT = 0;
let qty = '1', tab = 'shop', buffs = [], saleUntil = 0, nextEvent = Date.now() + 90000 + Math.random() * 60000;

function load(str) {
  try {
    const d = JSON.parse(str ?? localStorage.getItem(KEY));
    if (!d || typeof d !== 'object' || !('honks' in d)) return false;
    const f = fresh();
    S = { ...f, ...d, b: BUILDINGS.map((_, i) => d.b?.[i] || 0), upg: new Set((d.upg || []).filter(id => UPG[id])), ach: new Set(d.ach || []), perks: { ...(d.perks || {}) }, mig: cleanMig(d.mig), settings: { ...f.settings, ...(d.settings || {}) } };
    S.ver = d.ver || 1;
    S.wear = cleanWear(d.wear, S.mig.stars);
    sanitize();
    return true;
  } catch { return false; }
}
// Repair broken numbers (Infinity / NaN from older versions) and migrate pre-rebalance saves.
let migrated = '';
function sanitize() {
  if ((S.ver || 1) < 2) for (const k of ['eggs', 'crowns']) if (!Number.isFinite(S[k])) S[k] = 1e9; // a broken (Infinity) legacy value means you had a LOT
  for (const k of ['honks', 'lifetime', 'run', 'eggs', 'crowns', 'spent', 'clicks', 'peakCps', 'peakClick', 'play', 'offlineEarned', 'runT', 'chalWon']) { if (!Number.isFinite(S[k]) || S[k] < 0) S[k] = k === 'eggs' || k === 'crowns' ? 0 : 0; else S[k] = Math.min(S[k], BAL.CAP); }
  S.b = S.b.map(n => (Number.isFinite(n) && n >= 0 ? Math.min(n, 1e6) : 0));
  if ((S.ver || 1) < 2) {
    const e = S.eggs, c = S.crowns;
    if (e > 400 || c > 4) migrated = `Balance update! Your ${e > 400 ? 'Golden Eggs' : 'Crowns'} were scaled down to match the new, longer game. Your Egg Shop perks were refunded.`;
    S.eggs = Math.min(Math.floor(e), 400); S.crowns = Math.min(Math.floor(c), 4); S.perks = {}; S.spent = 0; S.ver = 2;
    if (!(S.honks <= 1e25)) { S.honks = 0; S.run = 0; S.b = BUILDINGS.map(() => 0); S.upg = new Set(); }
  }
  S.runT = S.runT || 0;
}
// If the game is also open in another tab, the one you are not using stops saving and reloads when you return.
let stale = false;
let hiddenAt = 0; // when the tab went into the background; saves keep that time until it is credited
addEventListener('storage', e => { if (e.key === KEY && !document.hasFocus()) stale = true; });
addEventListener('focus', () => { if (stale) location.reload(); });
function save() { if (stale) return; S.last = hiddenAt || Date.now(); try { localStorage.setItem(KEY, JSON.stringify({ ...S, upg: [...S.upg], ach: [...S.ach] })); } catch {} }

// ---------- math ----------
const bmult = i => Math.pow(2, [...S.upg].filter(id => UPG[id].kind === 'b' && UPG[id].bi === i).length);
const eggMult = () => eggMultOf(S.eggs);
const eggsFree = () => S.eggs - S.spent;
const trophyPct = () => 1 + 0.5 * lvl('trophy');
const trophyMult = () => 1 + trophyPct() / 100 * S.ach.size;
const liveBuffs = () => { const n = Date.now(); buffs = buffs.filter(b => b.until > n); return buffs; };
const prodBuff = () => liveBuffs().reduce((m, b) => m * (b.prod || 1), 1);
const clickBuff = () => liveBuffs().reduce((m, b) => m * (b.click || 1), 1);
const boomOf = i => liveBuffs().reduce((m, b) => m * (b.bi === i ? b.m : 1), 1);
function addBuff(b) { buffs = buffs.filter(x => x.id !== b.id || (x.bi !== undefined && x.bi !== b.bi)); buffs.push(b); }
function globalMult() {
  let m = eggMult() * trophyMult() * crownMultOf(S.crowns) * (1 + 0.1 * lvl('bless')) * (1 + 0.03 * lvl('omen')) * (rank('legend') ? 1.25 : 1) * (rank('eternal') ? 1.5 : 1) * migMult(S.mig);
  for (const id of S.upg) if (UPG[id].kind === 'g') m *= UPG[id].mult;
  return m;
}
function baseCps() { let t = 0; BUILDINGS.forEach((b, i) => t += S.b[i] * b.cps * bmult(i) * boomOf(i)); return t * globalMult(); }
const cps = () => baseCps() * prodBuff();
function clickPower() {
  let cm = 1, pct = 0;
  for (const id of S.upg) { const u = UPG[id]; if (u.kind === 'click') { if (u.mult) cm *= u.mult; if (u.pct) pct += u.pct; } }
  return cm * BEAK_MULT[lvl('beak')] * globalMult() * prodBuff() * clickBuff() + pct * cps();
}
const gro = () => growthOf(lvl('cheap'));
const costOf = (i, n, k) => { const G = gro(); return (Date.now() < saleUntil ? 0.8 : 1) * (1 - 0.05 * lvl('disc')) * BUILDINGS[i].base * Math.pow(G, n) * (Math.pow(G, k) - 1) / (G - 1); };
function maxAfford(i) { const first = (Date.now() < saleUntil ? 0.8 : 1) * (1 - 0.05 * lvl('disc')) * BUILDINGS[i].base * Math.pow(gro(), S.b[i]); return Math.max(0, Math.floor(Math.log(1 + S.honks * (gro() - 1) / first) / Math.log(gro()))); }
function buyCount(i) { return qty === 'max' ? Math.max(1, maxAfford(i)) : +qty; }
const eggGain = () => eggGainOf(S.run, 0.1 * lvl('lucky'), S.eggs, S.runT);
const crownGain = () => crownGainOf(S.eggs);

function earn(n) { if (!(n > 0)) return; S.honks = clampNum(S.honks + n); S.lifetime = clampNum(S.lifetime + n); S.run = clampNum(S.run + n); }

// ---------- UI build ----------
const blist = $('#blist');
const rows = BUILDINGS.map((b, i) => {
  const el = document.createElement('button'); el.className = 'brow'; el.dataset.i = i;
  el.innerHTML = `<span class="bi">${b.icon}</span><span class="bt"><b>${b.name}</b><small>${b.desc}</small><em class="bp"></em></span><span class="bn"><i class="own">0</i><span class="cost"></span></span>${i < 10 ? `<kbd>${(i + 1) % 10}</kbd>` : ''}`;
  el.onclick = () => buy(i); blist.append(el); return el;
});
function buy(i) {
  const k = buyCount(i), c = costOf(i, S.b[i], k);
  if (S.honks < c) { A.nope(); shake(rows[i]); return; }
  S.honks -= c; S.b[i] += k; A.buy(i); progress('spree', 1); refresh(true);
}
function shake(el) { el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], 200); }
const share = p => (p < 1 ? '<1' : p.toFixed(0));
function refreshShop() {
  const c = cps();
  rows.forEach((el, i) => {
    const b = BUILDINGS[i], show = S.b[i] > 0 || S.lifetime >= b.base * 0.6, next = !show && (i === 0 || S.b[i - 1] > 0 || S.lifetime >= BUILDINGS[i - 1].base * 0.6);
    el.hidden = !show && !next; el.classList.toggle('locked', next);
    if (next) { el.querySelector('b').textContent = '???'; el.querySelector('small').textContent = `Unlocks at ${fmt(b.base * 0.6)} honks earned`; el.querySelector('.bp').textContent = ''; el.querySelector('.bi').textContent = '❔'; el.querySelector('.cost').textContent = ''; el.querySelector('.own').textContent = ''; return; }
    el.querySelector('b').textContent = b.name; el.querySelector('small').textContent = b.desc; el.querySelector('.bi').textContent = b.icon;
    const k = buyCount(i), cost = costOf(i, S.b[i], k);
    el.querySelector('.own').textContent = S.b[i];
    el.querySelector('.cost').textContent = (k > 1 ? `${k}× ` : '') + fmt(cost);
    const each = b.cps * bmult(i) * globalMult();
    el.querySelector('.bp').textContent = `${fmt(each)}/sec each` + (S.b[i] && c ? ` · ${share(100 * S.b[i] * each / c)}% of total` : '');
    el.classList.toggle('can', S.honks >= cost);
  });
}
let upgKey = '', achKey = '';
function visibleUpgrades() {
  return ALL_UPG.filter(u => !S.upg.has(u.id) && (u.kind === 'b' ? S.b[u.bi] >= u.need : u.kind === 'g' ? S.lifetime >= u.req : S.lifetime >= u.cost / 5)).sort((a, b) => a.cost - b.cost);
}
function refreshUpgrades() {
  const v = visibleUpgrades(), key = v.map(u => u.id).join() + '|' + S.upg.size;
  const badge = $('#ubadge'), aff = v.filter(u => u.cost <= S.honks).length; badge.hidden = !aff; badge.textContent = aff;
  badge.parentElement.classList.toggle('nudge', aff > 0 && tab !== 'upg');
  if (aff && !S.upgHint && S.clicks >= 10) { S.upgHint = 1; toast('<span>⬆️</span><div><b>An upgrade is ready</b><small>Upgrades make each honk and every building stronger. Open the Upgrades tab.</small></div>', 'gold'); }
  if (key !== upgKey) {
    upgKey = key; const l = $('#ulist'); l.innerHTML = '';
    if (!v.length) l.innerHTML = '<p class="empty">No upgrades yet. Keep honking and building!</p>';
    v.forEach(u => { const el = document.createElement('button'); el.className = 'urow'; el.dataset.id = u.id; el.innerHTML = `<span class="bi">${u.icon}</span><span class="bt"><b>${u.name}</b><small>${u.desc}</small></span><span class="cost">${fmt(u.cost)}</span>`; el.onclick = () => buyUpg(u.id); l.append(el); });
    l.insertAdjacentHTML('beforeend', `<p class="fine">${S.upg.size} upgrades owned</p>`);
  }
  document.querySelectorAll('.urow').forEach(el => el.classList.toggle('can', S.honks >= UPG[el.dataset.id].cost));
}
function buyUpg(id) { const u = UPG[id]; if (S.honks < u.cost) { A.nope(); return; } S.honks -= u.cost; S.upg.add(id); A.buy(); upgKey = ''; refresh(true); }
const pct = a => Math.min(1, Math.max(0, a.get(S) / a.goal));
const bar = p => `<span class="pbar"><i style="width:${(100 * p).toFixed(1)}%"></i></span>`;
const trophyRow = a => { const got = S.ach.has(a.id); return `<div class="arow ${got ? 'got' : ''}"><span class="bi">${got ? a.icon : '🔒'}</span><span class="bt"><b>${a.name}</b><small>${a.desc}</small>${got || a.goal <= 1 ? '' : bar(pct(a))}</span></div>`; };
let closeAt = 0, achShow = 'all';
// Filter the long list without rebuilding it.
$('#alist').addEventListener('click', e => {
  const b = e.target.closest('#afilter button'); if (!b) return;
  achShow = b.dataset.f; $('#aall').className = `show-${achShow}`;
  document.querySelectorAll('#afilter button').forEach(x => x.classList.toggle('on', x === b));
});
function refreshAch() {
  const key = S.ach.size + '|' + lvl('trophy');
  if (key !== achKey) {
    achKey = key; closeAt = 0;
    const next = RANKS.find(r => S.ach.size < r.n);
    $('#alist').innerHTML = `<p class="fine"><b>${S.ach.size}/${ACHIEVEMENTS.length}</b> trophies · each gives +${trophyPct()}% honks (now +${+(S.ach.size * trophyPct()).toFixed(1)}%)</p>
      <div class="ranks"><h3>Trophy ranks <small>${next ? `${next.n - S.ach.size} more for ${next.name}` : 'All earned!'}</small></h3>${next ? bar(S.ach.size / next.n) : ''}` +
      RANKS.map(r => `<div class="rank ${S.ach.size >= r.n ? 'got' : ''}"><span>${r.icon}</span><div><b>${r.name}</b><small>${r.reward}</small></div><em>${S.ach.size >= r.n ? '✓' : r.n}</em></div>`).join('') +
      `</div><h3 class="ah">Almost there</h3><div id="aclose"></div><h3 class="ah">All trophies</h3><div class="qty" id="afilter">${[['all', 'All'], ['todo', `To do ${ACHIEVEMENTS.length - S.ach.size}`], ['got', `Earned ${S.ach.size}`]].map(([f, t]) => `<button data-f="${f}" class="${f === achShow ? 'on' : ''}">${t}</button>`).join('')}</div><div id="aall" class="show-${achShow}">` + ACHIEVEMENTS.map(trophyRow).join('') + '</div>';
  }
  if (tab === 'ach' && Date.now() - closeAt > 1000) {
    closeAt = Date.now();
    $('#aclose').innerHTML = ACHIEVEMENTS.filter(a => !S.ach.has(a.id) && a.goal > 1).sort((x, y) => pct(y) - pct(x)).slice(0, 3).map(trophyRow).join('');
  }
}
// Plain-words status under the Rebirth button: how far the next egg is, or why the payout is what it is.
function rebirthNote(g) {
  const left = Math.ceil(BAL.EGG_RUN_SEC - S.runT), mins = left > 60 ? `${Math.ceil(left / 60)} min` : `${Math.max(1, left)}s`;
  const lucky = 1 + 0.1 * lvl('lucky'), cap = Math.floor((BAL.EGG_CAP0 + BAL.EGG_CAPPCT * S.eggs) * lucky);
  if (g < 1) {
    const need = BAL.EGG_RUN0 / (lucky * lucky);
    if (S.run < need) return `${S.eggs || S.rebirths ? 'Next' : 'First'} egg at ${fmt(need)} honks in one run. You have ${fmt(S.run)} (${Math.floor(100 * S.run / need)}%).`;
    return `This run is still young. Eggs pay out in full after 10 minutes (${mins} to go).`;
  }
  if (g >= cap) return `This is the most one rebirth can give right now. The limit grows as you own more eggs.`;
  if (left > 0) return `The payout is still growing: full value in ${mins}.`;
  return `Resets honks, buildings and upgrades. Keeps eggs, trophies and settings. Play longer for more eggs.`;
}
function refreshReb() {
  const g = eggGain();
  $('#eggs').textContent = S.eggs; $('#eggbonus').textContent = 'x' + eggMult().toFixed(2); $('#eggnext').textContent = '+' + g;
  const btn = $('#rebirth'); btn.disabled = g < 1; btn.textContent = g < 1 ? 'Not yet' : `Rebirth to gain ${g} egg${g > 1 ? 's' : ''}`;
  $('#rebnote').textContent = rebirthNote(g);
}
function refreshAsc() {
  const g = crownGain(), el = $('#asc');
  const key = `${g}|${S.crowns}|${S.eggs}`; if (el.dataset.k === key) return; el.dataset.k = key;
  el.innerHTML = `<div class="egg">👑</div><h2>Ascension</h2><p>The second prestige. Ascend to trade <b>all Golden Eggs and Egg Shop perks</b> for <b>Celestial Crowns</b>. Each crown adds <b>+25% to all honks</b>. Crowns are forever, but you keep none of your eggs.</p>
  <div class="stats"><div><small>Crowns</small><b>${S.crowns}</b></div><div><small>Honk bonus</small><b>x${crownMultOf(S.crowns).toFixed(2)}</b></div><div><small>Ascend now for</small><b>+${g}</b></div></div>
  <button id="ascend" class="big" ${g < 1 ? 'disabled' : ''}>${g < 1 ? `Need ${BAL.CROWN_EGGS} Golden Eggs` : `Ascend for ${g} crown${g > 1 ? 's' : ''}`}</button>
  <small>${S.ascensions} ascension${S.ascensions === 1 ? '' : 's'} so far. Trophies and stats are kept.</small>`;
  const b = $('#ascend'); if (b) b.onclick = ascend;
}
function ascend() {
  const g = crownGain(); if (g < 1) return;
  if (!confirm(`Ascend for ${g} Celestial Crown${g > 1 ? 's' : ''}? You lose ALL ${S.eggs} Golden Eggs, your Egg Shop perks, honks, buildings and upgrades. Crowns are permanent.${flockWarning()}`)) return;
  S.crowns += g; S.ascensions++; S.eggs = 0; S.spent = 0; S.perks = {}; S.honks = 0; S.run = 0; S.runT = 0; S.b = BUILDINGS.map(() => 0); S.upg = new Set(); buffs = []; saleUntil = 0; upgKey = ''; perkKey = '';
  A.ascend(); burst(innerWidth / 2, innerHeight / 2, 200, 2.4); checkAch(); save(); refresh(true);
  toast(`<span>👑</span><div><b>Ascended!</b><small>+${g} crown${g > 1 ? 's' : ''}. All honks now x${crownMultOf(S.crowns).toFixed(2)}.</small></div>`, 'gold');
}
let perkKey = '';
function refreshPerks() {
  const key = JSON.stringify(S.perks) + S.eggs + S.spent; if (key === perkKey) return; perkKey = key;
  $('#perks').innerHTML = `<h3>Egg Shop <small>${eggsFree()} egg${eggsFree() === 1 ? '' : 's'} to spend</small></h3>` + PERKS.map(p => {
    const l = lvl(p.id), max = p.costs.length, c = p.costs[l];
    return `<button class="perk ${l < max && eggsFree() >= c ? 'can' : ''}" data-p="${p.id}" ${l >= max ? 'disabled' : ''}><span class="bi">${p.icon}</span><span class="bt"><b>${p.name} <em>${l}/${max}</em></b><small>${l ? 'Now: ' + p.desc(l) : ''}${l && l < max ? '<br>' : ''}${l < max ? 'Next: ' + p.desc(l + 1) : ''}</small></span><span class="cost eggc">${l >= max ? 'MAX' : c}</span></button>`;
  }).join('');
  document.querySelectorAll('.perk').forEach(b => b.onclick = () => buyPerk(b.dataset.p));
}
function buyPerk(id) { const p = PERKS.find(x => x.id === id), l = lvl(id); if (l >= p.costs.length || eggsFree() < p.costs[l]) { A.nope(); return; } S.spent += p.costs[l]; S.perks[id] = l + 1; A.buy(); perkKey = ''; checkAch(); refresh(true); }
function refreshStats() {
  if (tab !== 'stat') return;
  const own = S.b.reduce((a, b) => a + b, 0), up = S.upg.size;
  const rows = [['Honks now', fmt(S.honks)], ['Honks per second', fmt(cps())], ['Honks per click', fmt(clickPower())], ['Best click combo', S.bestCombo || 0], ['Total honks ever', fmt(S.lifetime)], ['Honks this run', fmt(S.run)],
    ['Clicks', S.clicks.toLocaleString()], ['Buildings owned', own], ['Upgrades owned', up + ' / ' + ALL_UPG.length], ['Trophies', S.ach.size + ' / ' + ACHIEVEMENTS.length],
    ['Rebirths', S.rebirths], ['Celestial Crowns', `${S.crowns} (${S.ascensions} ascension${S.ascensions === 1 ? '' : 's'})`], ['Golden Eggs', `${S.eggs} (${eggsFree()} to spend)`], ['Egg bonus', 'x' + eggMult().toFixed(2)], ['Trophy bonus', '+' + +(S.ach.size * trophyPct()).toFixed(1) + '%'],
    ['Chronicle chapters', `${S.story || 0}/${CHAPTERS.length}`], ['Golden Geese caught', S.golds], ['Challenges won', S.chalWon], ['Seasonal finds', S.finds || 0], ['Migrations finished', S.mig.flown], ['Migration stars', `${starsTotal(S.mig)} (x${migMult(S.mig).toFixed(2)})`], ['Random events seen', S.events], ['Best honks/sec', fmt(S.peakCps)], ['Best click', fmt(S.peakClick)],
    ['Time played', fmtTime(S.play)], ['Earned while away', fmt(S.offlineEarned) + ` (${S.offlineTrips} trip${S.offlineTrips === 1 ? '' : 's'})`]];
  $('#statbox').innerHTML = '<h3>Stats</h3>' + rows.map(r => `<div class="row"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
}
function refreshHud() {
  $('#honks').textContent = fmt(S.honks); const c = cps(); $('#cps').textContent = fmt(c);
  const m = globalMult(); $('#mult').textContent = m > 1.001 ? `x${m.toFixed(2)}` : ''; $('#mult').hidden = m <= 1.001;
  if (combo && performance.now() - comboT > 650) { combo = 0; $('#combo').hidden = true; }
  document.title = S.honks >= 1 ? `${fmt(S.honks)} honks · Goose Clicker` : 'Goose Clicker';
  goose.classList.toggle('aura', prodBuff() > 1 || clickBuff() > 1);
  const bf = $('#buff'), n = Date.now(), act = liveBuffs().map(b => `${b.icon} ${b.name} · ${Math.ceil((b.until - n) / 1000)}s`);
  if (n < saleUntil) act.push(`🏷️ Bread Sale -20% · ${Math.ceil((saleUntil - n) / 1000)}s`);
  bf.hidden = !act.length; if (act.length) bf.innerHTML = act.join('<br>');
}
function refresh(force) { refreshPerks(); refreshAsc(); refreshStats(); refreshHud(); refreshShop(); refreshUpgrades(); refreshAch(); refreshReb(); refreshHat(); refreshGoal(); refreshMig(); refreshStory(); }
function refreshHat() {
  const h = $('#hat'); const key = ['g1', 'g2', 'g5', 'g4'].map(i => S.upg.has(i) ? 1 : 0).join('') + S.crowns + Object.values(S.wear).join();
  const has = id => S.upg.has(id) && !(id === 'g2' ? S.wear.face : S.wear.head); if (h.dataset.k === key) return; h.dataset.k = key;
  const worn = layers(S.wear); $('#behind').innerHTML = worn.back; $('#wear').innerHTML = worn.front;
  h.innerHTML = (S.crowns ? `<ellipse cx="160" cy="${S.upg.has('g1') || S.upg.has('g5') ? -4 : 10}" rx="34" ry="8" fill="none" stroke="#ffe27a" stroke-width="4" opacity=".9"><animate attributeName="opacity" values=".6;1;.6" dur="2s" repeatCount="indefinite"/></ellipse>` : '') + (S.upg.has('g4') ? '<path d="M110 120L90 230 150 210z" fill="#e0245e" opacity=".9"/>' : '') +
    (has('g1') ? '<g transform="rotate(-8 160 30)"><rect x="132" y="6" width="56" height="26" rx="5" fill="#1a1230"/><rect x="120" y="28" width="80" height="9" rx="4.5" fill="#1a1230"/><rect x="132" y="22" width="56" height="6" fill="#ff3d71"/></g>' : '') +
    (has('g2') ? '<circle cx="169" cy="52" r="13" fill="none" stroke="#ffd36e" stroke-width="3"/><path d="M169 65q4 20-6 36" stroke="#ffd36e" stroke-width="1.5" fill="none"/>' : '') +
    (has('g5') ? '<path d="M138 14l8-18 12 12 10-16 10 16 12-12 8 18z" fill="#ffc933" stroke="#ff9b00" stroke-width="2" transform="translate(-2 4)"/>' : '');
}

// ---------- migrations ----------
const span = s => (s >= 3600 ? `${+(s / 3600).toFixed(1)}h` : s >= 60 ? `${Math.floor(s / 60)}m${s < 600 && s % 60 ? ` ${s % 60}s` : ''}` : `${s}s`);
const landed = () => S.mig.trips.filter(t => t.end <= Date.now());
function fly(i) {
  if (blocked(S.mig, i, S.lifetime)) { A.nope(); return; }
  const total = tripSecs(STOPS[i], rank('baron'));
  S.mig.trips.push({ id: STOPS[i].id, end: Date.now() + total * 1000, total }); A.golden(); migKey = ''; save(); refresh(true);
  toast(`<span>${STOPS[i].icon}</span><div><b>The flock is off to ${STOPS[i].name}</b><small>Back in ${span(total)}, even if you close the game.</small></div>`);
}
function collect(id) {
  const k = S.mig.trips.findIndex(t => t.id === id && t.end <= Date.now()); if (k < 0) return;
  const stop = STOPS.find(s => s.id === id), had = S.mig.stars[id] || 0, g = haulOf(baseCps(), stop);
  S.mig.trips.splice(k, 1); S.mig.stars[id] = Math.min(MAX_STARS, had + 1); S.mig.flown++; earn(g);
  A.ascend(); burst(innerWidth / 2, innerHeight / 2, 90, 1.6); migKey = ''; checkAch(); save(); refresh(true);
  if (!had) postcard(id, `+${fmt(g)} honks came home with them, and this.`);
  else if (had === MAX_STARS - 1) postcard(id, `Third star! They also brought you a souvenir: <b>${souvenir(id).name}</b>.`);
  toast(`<span>${stop.icon}</span><div><b>Home from ${stop.name}: +${fmt(g)} honks</b><small>${had < MAX_STARS ? `New star! All honks +${Math.round(STAR_BONUS * 100)}% forever.` : 'Already three stars here.'}</small></div>`, 'gold');
}
let migKey = '', readyCount = 0;
function postcard(id, lead = '') {
  const s = STOPS.find(x => x.id === id), n = S.mig.stars[id] || 0; if (!s || !n) return;
  const on = S.mig.backdrop === id;
  $('#mtxt').innerHTML = `${lead ? `<p class="fine">${lead}</p>` : ''}<figure class="card-pic">${scene(id, n)}<figcaption><b>Greetings from ${s.name}</b><span>${'★'.repeat(n)}${'☆'.repeat(MAX_STARS - n)}</span></figcaption></figure><p class="note">“${s.card}”</p>
    ${owns(S.mig.stars, id) ? `<button class="alt" id="wearbtn">${S.wear[souvenir(id).slot] === id ? 'Take off' : 'Wear'} the ${souvenir(id).name}</button>` : `<p class="fine">Three stars here brings home: ${souvenir(id).name}</p>`}
    <button class="alt" id="bdbtn">${on ? 'Back to the night sky' : 'Use as my backdrop'}</button>`;
  $('#modal').hidden = false; $('#mok').textContent = 'Close';
  const wb = $('#wearbtn'); if (wb) wb.onclick = () => { toggleWear(id); $('#modal').hidden = true; $('#mok').textContent = 'Nice'; };
  $('#bdbtn').onclick = () => { S.mig.backdrop = on ? '' : id; refreshBackdrop(); migKey = ''; save(); $('#modal').hidden = true; };
}
let bdKey = '';
function toggleWear(id) {
  const s = souvenir(id); if (!s || !owns(S.mig.stars, id)) return;
  if (S.wear[s.slot] === id) delete S.wear[s.slot]; else S.wear[s.slot] = id;
  souvKey = ''; refreshHat(); refreshSouvenirs(); save();
}
let souvKey = '';
function refreshSouvenirs() {
  const key = SOUVENIRS.map(s => (owns(S.mig.stars, s.id) ? (S.wear[s.slot] === s.id ? 2 : 1) : 0)).join('');
  if (key === souvKey) return; souvKey = key;
  const have = SOUVENIRS.filter(s => owns(S.mig.stars, s.id)).length;
  $('#souvs').innerHTML = `<h3>Souvenirs <small>${have}/${SOUVENIRS.length}</small></h3>` + SLOTS.map(([slot, label]) => `<p class="slot">${label}</p><div class="sgrid">` + SOUVENIRS.filter(s => s.slot === slot).map(s => {
    const got = owns(S.mig.stars, s.id), where = STOPS.find(x => x.id === s.id).name;
    return `<button class="skin ${S.wear[slot] === s.id ? 'on' : ''}" data-w="${s.id}" ${got ? '' : 'disabled'} aria-pressed="${S.wear[slot] === s.id}">${preview(s.id)}<span>${got ? s.name : '🔒'}</span><small>${got ? '' : `3★ ${where}`}</small></button>`;
  }).join('') + '</div>').join('');
}
$('#souvs').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) toggleWear(b.dataset.w); });
function refreshBackdrop() {
  const id = S.mig.backdrop, key = id + (S.mig.stars[id] || 0); if (key === bdKey) return; bdKey = key;
  $('#backdrop').innerHTML = id ? scene(id, S.mig.stars[id], 'xMidYMax slice') : '';
  $('#stage').classList.toggle('scenic', !!id);
}
function refreshMig() {
  refreshBackdrop();
  const unlocked = S.lifetime >= STOPS[0].need / 4 || S.mig.flown > 0 || S.mig.trips.length > 0;
  $('#migtab').hidden = !unlocked;
  if (unlocked && !S.migSeen) { S.migSeen = 1; if (!S.mig.flown && !S.mig.trips.length) { banner('Migrations unlocked!'); toast('<span>🧭</span><div><b>New: Migrations</b><small>Send your flock away from the 🧭 tab</small></div>', 'gold'); } }
  if (!unlocked) return;
  const ready = landed().length, badge = $('#mbadge'); badge.hidden = !ready; badge.textContent = ready;
  if (ready > readyCount) { A.ach(); toast('<span>🪿</span><div><b>A flock has landed</b><small>Collect it in the Migrate tab</small></div>', 'gold'); }
  readyCount = ready;
  if (tab !== 'mig') return;
  const now = Date.now(), stars = starsTotal(S.mig);
  const key = [stars, S.mig.backdrop, S.mig.trips.map(t => t.id + (t.end <= now)).join(), STOPS.map((s, i) => blocked(S.mig, i, S.lifetime)).join()].join('|');
  if (key !== migKey) {
    migKey = key;
    const trips = S.mig.trips.map(t => { const s = STOPS.find(x => x.id === t.id), done = t.end <= now; return `<div class="trip ${done ? 'done' : ''}"><span class="bi">${s.icon}</span><span class="bt"><b>${done ? 'Home from' : 'Flying to'} ${s.name}</b><small data-end="${t.end}"></small><span class="pbar"><i data-total="${t.total}" data-fill="${t.end}"></i></span></span>${done ? `<button class="go" data-c="${s.id}">Collect</button>` : ''}</div>`; }).join('');
    const free = flocks(S.mig) - S.mig.trips.length;
    $('#migbox').innerHTML = `<div class="card mighead"><h2>Migrations</h2><p>Send your flock away. It flies in real time, brings back a pile of honks and a <b>star</b> worth +${Math.round(STAR_BONUS * 100)}% on everything, forever. The honks are counted from your honks/sec when you collect.</p>
      <div class="stats"><div><small>Stars</small><b>${stars}/${STOPS.length * MAX_STARS}</b></div><div><small>Honk bonus</small><b>x${migMult(S.mig).toFixed(2)}</b></div><div><small>Flocks</small><b>${flocks(S.mig)}</b></div></div>
      <div class="path">${STOPS.map(s => `<i class="${S.mig.stars[s.id] ? 'been' : ''}" title="${s.name}">${S.mig.stars[s.id] ? s.icon : '·'}</i>`).join('')}</div></div>
      ${trips}${free > 0 && S.mig.trips.length ? `<p class="fine">${free} flock ready to fly.</p>` : ''}` +
      (stars ? `<h3 class="ah">Postcards <small>${visited(S.mig)}/${STOPS.length}</small></h3><div class="album">${STOPS.map(s => S.mig.stars[s.id] ? `<button class="pc ${S.mig.backdrop === s.id ? 'on' : ''}" data-p="${s.id}" aria-label="Postcard from ${s.name}">${scene(s.id, S.mig.stars[s.id])}<span>${s.name}</span></button>` : '<i class="pc empty">?</i>').join('')}</div><h3 class="ah">Places</h3>` : '') +
      STOPS.map((s, i) => {
        const why = blocked(S.mig, i, S.lifetime), n = S.mig.stars[s.id] || 0, known = i === 0 || S.mig.stars[STOPS[i - 1].id] || n;
        if (!known) return i && (S.mig.stars[STOPS[i - 2]?.id] || i === 1) ? `<div class="stop unknown"><span class="bi">❔</span><span class="bt"><b>Somewhere past ${STOPS[i - 1].name}</b><small>Visit the place before it.</small></span></div>` : '';
        return `<div class="stop"><span class="bi">${s.icon}</span><span class="bt"><b>${s.name} <em>${'★'.repeat(n)}${'☆'.repeat(MAX_STARS - n)}</em></b><small>${s.note}</small><small class="haul" data-h="${i}"></small>${why === 'honks' ? `<small>Needs ${fmt(s.need)} total honks</small><span class="pbar"><i style="width:${(100 * S.lifetime / s.need).toFixed(1)}%"></i></span>` : ''}</span><button class="go" data-f="${i}" ${why ? 'disabled' : ''}>Fly<small>${span(tripSecs(s, rank('baron')))}</small></button></div>`;
      }).join('');
  }
  document.querySelectorAll('#migbox [data-end]').forEach(el => { const left = Math.ceil((+el.dataset.end - now) / 1000); el.textContent = left > 0 ? `Lands in ${left >= 3600 ? fmtTime(left) : span(left)}` : 'Ready to collect'; });
  document.querySelectorAll('#migbox [data-fill]').forEach(el => { el.style.width = Math.min(100, 100 * (1 - (+el.dataset.fill - now) / 1000 / +el.dataset.total)).toFixed(1) + '%'; });
  const c = baseCps(); document.querySelectorAll('#migbox [data-h]').forEach(el => { el.textContent = `Brings about ${fmt(haulOf(c, STOPS[+el.dataset.h]))} honks`; });
}
$('#migbox').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) postcard(b.dataset.p); else if (b.dataset.c) collect(b.dataset.c); else if (b.dataset.f !== undefined) fly(+b.dataset.f); });

// ---------- timed challenges ----------
let chal = null, chalGap = nextGap(Math.random()), eggAcc = 0;
const box = $('#chal');
function offer(id) {
  // only offer what the player can actually do right now
  const can = CHALLENGES.filter(c => c.id !== 'spree' || S.honks >= costOf(0, S.b[0], 8 * +(qty === 'max' ? 1 : qty)));
  const c = can.find(x => x.id === id) || can[Math.floor(Math.random() * can.length)];
  chal = { ...c, on: false, have: 0, end: Date.now() + OFFER_SECS * 1000 };
  A.golden(); drawChal();
}
function startChal() {
  if (!chal || chal.on) return;
  chal.on = true; chal.have = 0; combo = 0; chal.end = Date.now() + chal.secs * 1000; drawChal();
}
function drawChal() {
  box.hidden = !chal; if (!chal) return;
  box.className = chal.on ? 'on' : '';
  box.innerHTML = `<span class="ci">${chal.icon}</span><span class="bt"><b>${chal.name}</b><small id="chaltext"></small><span class="pbar"><i id="chalbar"></i></span></span>${chal.on ? '' : '<button class="go" id="chalgo">Start</button>'}`;
  const go = $('#chalgo'); if (go) go.onclick = () => { startChal(); A.setup(); };
  tickChalText();
}
function tickChalText() {
  if (!chal) return; const left = Math.max(0, Math.ceil((chal.end - Date.now()) / 1000));
  $('#chaltext').textContent = chal.on ? `${Math.min(chal.have, chal.goal)}/${chal.goal} · ${left}s` : `${chal.text} ${chal.secs}s · prize ${fmt(prizeOf(cps(), clickPower(), rank('leader'), chal.pay))}`;
  $('#chalbar').style.width = (chal.on ? 100 * Math.min(1, chal.have / chal.goal) : 100 * left / OFFER_SECS) + '%';
}
function endChal(won) {
  const c = chal; chal = null; drawChal(); document.querySelectorAll('.falling').forEach(e => e.remove()); chalGap = nextGap(Math.random());
  if (!won) { if (c.on) toast(`<span>${c.icon}</span><div><b>So close!</b><small>${Math.min(c.have, c.goal)}/${c.goal}. Another one will come along.</small></div>`); return; }
  const g = prizeOf(cps(), clickPower(), rank('leader'), c.pay); earn(g); S.chalWon++; checkAch(); save(); banner(`${c.name} won!`);
  toast(`<span>🏅</span><div><b>+${fmt(g)} honks</b><small>${c.name} complete</small></div>`, 'gold');
}
function progress(id, n, best) {
  if (!chal || !chal.on || chal.id !== id) return;
  chal.have = best ? Math.max(chal.have, n) : chal.have + n;
  if (chal.have >= chal.goal) endChal(true); else tickChalText();
}
function dropEgg() {
  const st = $('#stage'), el = document.createElement('button'); el.className = 'falling'; el.textContent = '🥚'; el.setAttribute('aria-label', 'Catch the egg');
  el.style.left = (8 + Math.random() * 78) + '%'; el.style.setProperty('--fall', st.clientHeight + 'px');
  el.onpointerdown = e => { e.preventDefault(); catchEgg(el); }; el.addEventListener('animationend', () => el.remove()); st.append(el);
}
function catchEgg(el) {
  const r = el.getBoundingClientRect(); el.remove(); burst(r.left + r.width / 2, r.top + r.height / 2, 14); A.buy(6); progress('shower', 1);
}
function catchLowest() { const all = [...document.querySelectorAll('.falling')]; if (all.length) catchEgg(all.sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top)[0]); }
function chalFrame(dt) {
  if (document.hidden || !$('#modal').hidden) return;
  if (!chal) { if (S.clicks >= 60) chalGap -= dt; if (chalGap <= 0) offer(); return; }
  if (Date.now() >= chal.end) { endChal(false); return; }
  if (chal.on && chal.id === 'shower') { eggAcc += dt; if (eggAcc > 0.75) { eggAcc = 0; dropEgg(); } }
}

// ---------- the chronicle ----------
function checkStory() {
  const before = S.story || 0, now = advance(before, S);
  if (now === before) return;
  S.story = now; chronKey = '';
  const c = CHAPTERS[now - 1];
  if (now - before > 1) toast(`<span>📖</span><div><b>${now - before} chapters written</b><small>Read them in the Trophies tab</small></div>`, 'gold');
  else { banner(`Chapter ${now} complete`); toast(`<span>📖</span><div><b>${c.title}</b><small>A new page is waiting in the Trophies tab</small></div>`, 'gold'); }
}
// The ending: shown once, when the last page is written and no other message is open.
function finale() {
  const rows = [['Time played', fmtTime(S.play)], ['Honks ever', fmt(S.lifetime)], ['Clicks', fmt(S.clicks)], ['Rebirths', S.rebirths], ['Crowns', S.crowns], ['Stars', `${starsTotal(S.mig)}/${STOPS.length * MAX_STARS}`], ['Trophies', `${S.ach.size}/${ACHIEVEMENTS.length}`], ['Challenges won', S.chalWon], ['Golden Geese', S.golds]];
  $('#mtxt').innerHTML = `<h2>Home at last</h2><div class="art">${scene('home', 3)}</div><p>${CHAPTERS[CHAPTERS.length - 1].page}</p>
    <div class="fstats">${rows.map(r => `<div><small>${r[0]}</small><b>${r[1]}</b></div>`).join('')}</div><p class="fine">The end of the story. The pond stays open.</p>`;
  $('#modal').hidden = false; A.golden();
}
let chronKey = '', chronAt = 0;
function refreshStory() {
  const done = S.story || 0, unread = done - (S.storyRead || 0), badge = $('#cbadge');
  if (tab === 'ach' && unread > 0) S.storyRead = done;
  badge.hidden = tab === 'ach' || unread <= 0; badge.textContent = unread;
  if (tab !== 'ach') return;
  const c = CHAPTERS[done];
  if (chronKey !== String(done)) {
    chronKey = String(done); chronAt = 0;
    $('#chron').innerHTML = `<h3>The Honk Chronicle <small>${done}/${CHAPTERS.length} chapters</small></h3>` +
      (c ? `<p class="chap">Chapter ${done + 1} · ${c.title}</p><div id="cgoals"></div>` : '<p class="chap">The story is complete. Thank you for honking.</p><button class="go wide" id="seefin">See the ending again</button>') +
      CHAPTERS.slice(0, done).map((x, i) => `<details ${i === done - 1 ? 'open' : ''}><summary>${i + 1}. ${x.title}</summary><div class="art">${scene(ART[i])}</div><p>${x.page}</p></details>`).reverse().join('');
    const fin = $('#seefin'); if (fin) fin.onclick = finale;
  }
  if (c && Date.now() - chronAt > 500) {
    chronAt = Date.now();
    $('#cgoals').innerHTML = c.goals.map(x => { const ok = goalDone(x, S), v = Math.min(x.get(S), x.goal); return `<div class="cg ${ok ? 'got' : ''}"><span>${ok ? '✓' : '○'}</span><div>${x.text}<em>${x.goal > 1 ? `${fmt(Math.floor(v))} / ${fmt(x.goal)}` : ''}</em>${bar(v / x.goal)}</div></div>`; }).join('');
  }
}

// ---------- the seasons ----------
const season = SEASONS[seasonOf(new Date().getMonth())];
const sky = $('#season'), seasonBox = $('#seasonal');
sky.innerHTML = Array.from({ length: 16 }, (_, i) => `<i class="${season.drift}" style="left:${(i * 61 + 7) % 100}%;--d:${9 + (i * 7) % 8}s;--w:-${(i * 13) % 16}s;--s:${0.6 + ((i * 5) % 7) / 10};--x:${((i % 5) - 2) * 18}px"></i>`).join('');
function applySeason() { sky.hidden = !seasonBox.checked; if (!seasonBox.checked) document.querySelector('.find')?.remove(); }
seasonBox.oninput = () => { applySettings(); applySeason(); };
let findIn = 30 + Math.random() * 30;
function findTick(dt) {
  if (!seasonBox.checked || document.hidden || !$('#modal').hidden || S.clicks < 20 || chal || document.querySelector('.find')) return;
  if ((findIn -= dt) > 0) return;
  findIn = findGap(Math.random());
  const st = $('#stage'), el = document.createElement('button'); el.className = 'find'; el.textContent = season.find; el.setAttribute('aria-label', season.name);
  // keep to the sides so it never covers the goose
  el.style.left = (Math.random() < 0.5 ? 3 + Math.random() * 10 : 70 + Math.random() * 12) + '%'; el.style.setProperty('--fall', st.clientHeight + 'px');
  const grab = () => { if (!el.isConnected) return; const r = el.getBoundingClientRect(); el.remove(); S.finds = (S.finds || 0) + 1; burst(r.left + r.width / 2, r.top + r.height / 2, 18); A.buy(6);
    toast(`<span>${season.find}</span><div><b>${season.name}</b><small>${season.line} Found so far: ${S.finds}.</small></div>`); save(); };
  el.onpointerdown = e => { e.preventDefault(); grab(); }; el.onclick = grab; // onclick covers the keyboard
  el.addEventListener('animationend', () => el.remove()); st.append(el);
}

// ---------- visible progress ----------
// The closest of: next building to unlock, next egg, next trophy rank.
function nextGoal() {
  const list = [];
  const i = BUILDINGS.findIndex((b, k) => !S.b[k] && S.lifetime < b.base * 0.6);
  if (i >= 0) list.push({ p: S.lifetime / (BUILDINGS[i].base * 0.6), t: i < 2 || S.b[i - 1] ? `New building at ${fmt(BUILDINGS[i].base * 0.6)} honks` : 'Next building unlock' });
  const need = BAL.EGG_RUN0 / Math.pow(1 + 0.1 * lvl('lucky'), 2);
  if (eggGain() < 1 && S.run >= need / 50 && S.run < need) list.push({ p: S.run / need, t: `${S.rebirths ? 'Next' : 'First'} Golden Egg` });
  const r = RANKS.find(x => S.ach.size < x.n);
  if (r) list.push({ p: S.ach.size / r.n, t: `${r.name} rank: ${S.ach.size}/${r.n} trophies` });
  return list.filter(x => x.p < 1).sort((a, b) => b.p - a.p)[0];
}
function refreshGoal() {
  const g = S.clicks >= 3 && nextGoal(), el = $('#goal');
  el.hidden = !g; $('#hint').hidden = S.clicks >= 3;
  if (g) { el.firstElementChild.textContent = g.t; el.querySelector('i').style.width = (100 * g.p).toFixed(1) + '%'; }
  const eg = eggGain(), rb = $('#rbadge'); rb.hidden = !eg; rb.textContent = eg;
}
const WORDS = ['', 'Thousand', 'Million', 'Billion', 'Trillion', 'Quadrillion', 'Quintillion', 'Sextillion', 'Septillion', 'Octillion', 'Nonillion', 'Decillion'];
const tierOf = n => (n >= 1000 ? Math.floor(Math.log10(n) / 3 + 1e-9) : 0);
// A big moment the first time total honks reach each new word.
function checkMilestone() {
  const t = tierOf(S.lifetime); if (t <= (S.seen || 0)) return; S.seen = t;
  banner(`1 ${WORDS[t] || fmt(Math.pow(1000, t))} honks!`);
}
function banner(text) {
  const el = $('#banner'); el.textContent = text; el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  clearTimeout(banner.t); banner.t = setTimeout(() => { el.hidden = true; }, 2600);
  const r = $('#stage').getBoundingClientRect(); for (const k of [0.2, 0.5, 0.8]) burst(r.left + r.width * k, r.top + r.height * 0.3, 30, 1.3); A.golden();
}

// ---------- achievements / toasts ----------
function toast(html, cls = '') { const t = document.createElement('div'); t.className = 'toast ' + cls; t.innerHTML = html; const box = $('#toasts'); box.append(t); while (box.children.length > (innerWidth <= 760 ? 2 : 3)) box.firstChild.remove(); setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3100); }
function checkAch() {
  const before = S.ach.size, got = ACHIEVEMENTS.filter(a => !S.ach.has(a.id) && a.test(S));
  if (!got.length) return;
  got.forEach(a => S.ach.add(a.id)); A.ach();
  // after an update or a long absence many can arrive at once: one summary instead of a flood
  if (got.length > 4) toast(`<span>🏆</span><div><b>${got.length} trophies earned</b><small>See the Trophies tab</small></div>`, 'gold');
  else got.forEach(a => toast(`<span>${a.icon}</span><div><b>${a.name}</b><small>${a.desc}</small></div>`));
  for (const r of RANKS) if (before < r.n && S.ach.size >= r.n) { banner(`${r.name} rank!`); toast(`<span>${r.icon}</span><div><b>${r.name}</b><small>${r.reward}</small></div>`, 'gold'); }
}

// ---------- clicking / fx ----------
const cv = $('#fx'), cx = cv.getContext('2d'); let W = 0, H = 0, parts = [];
function resize() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', resize); resize();
const COLS = ['#ff3d71', '#ffc933', '#fff', '#8f5bff', '#ff8a3d'];
function burst(x, y, n = 10, power = 1) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = (60 + Math.random() * 260) * power; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, life: 0.6 + Math.random() * 0.6, t: 0, r: 2 + Math.random() * 4, c: COLS[i % COLS.length], f: Math.random() < 0.4, rot: Math.random() * 6 }); }
  if (parts.length > 600) parts.splice(0, parts.length - 600);
}
const motes = Array.from({ length: 36 }, () => ({ x: Math.random(), y: Math.random(), s: 0.01 + Math.random() * 0.03, r: 0.6 + Math.random() * 1.6, p: Math.random() * 6 }));
function drawParts(dt) {
  cx.clearRect(0, 0, W, H);
  for (const m of motes) { m.y -= m.s * dt; m.p += dt; if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); } cx.globalAlpha = 0.12 + 0.1 * Math.sin(m.p * 2); cx.fillStyle = '#ffb3c8'; cx.beginPath(); cx.arc(m.x * W + Math.sin(m.p) * 6, m.y * H, m.r, 0, 7); cx.fill(); }
  cx.globalAlpha = 1;
  parts = parts.filter(p => (p.t += dt) < p.life);
  for (const p of parts) {
    p.vy += 700 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 8; const a = 1 - p.t / p.life;
    cx.globalAlpha = a; cx.fillStyle = p.c;
    if (p.f) { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.beginPath(); cx.ellipse(0, 0, p.r * 1.8, p.r * 0.7, 0, 0, 7); cx.fill(); cx.restore(); }
    else { cx.beginPath(); cx.arc(p.x, p.y, p.r * a + 0.5, 0, 7); cx.fill(); }
  }
  cx.globalAlpha = 1;
}
const goose = $('#goose'); let lastSnd = 0;
function pop(x, y, txt, cls = '') { const el = document.createElement('div'); el.className = 'pop ' + cls; el.textContent = txt; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px'); document.body.append(el); setTimeout(() => el.remove(), 1000); }
function comboMult() { return 1 + Math.min(1 + lvl('combo'), combo / 100); }
function click(x, y, held) {
  const t = performance.now(); combo = t - comboT < 650 ? combo + 1 : 1; comboT = t; if (held && chal?.on && chal.id === 'combo') combo = 1; if (combo > (S.bestCombo || 0)) S.bestCombo = combo;
  const p = clickPower() * comboMult(); earn(p); S.clicks++; if (!held) { progress('rush', 1); progress('combo', combo, true); }
  const cb = $('#combo'); cb.hidden = combo < 10; cb.textContent = `Combo ${combo} · x${comboMult().toFixed(2)}`;
  const now = performance.now(); if (now - lastSnd > 70) { A.honk(1 + Math.min(0.3, S.clicks % 7 * 0.04)); lastSnd = now; }
  burst(x, y, 9); pop(x, y - 10, '+' + fmt(p), p > 1e3 ? 'big' : '');
  $('#gsvg').animate([{ transform: 'scale(1.0,1.0)' }, { transform: `scale(1.1,.9) rotate(${Math.random() * 8 - 4}deg)` }, { transform: 'scale(1,1)' }], { duration: 130, easing: 'ease-out' });
  $('#beakg').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0)' }], { duration: 130 });
  $('#hint').style.opacity = 0; $('#honks').textContent = fmt(S.honks);
}
goose.addEventListener('pointerdown', e => { e.preventDefault(); A.setup(); click(e.clientX, e.clientY); });
goose.addEventListener('keydown', e => e.preventDefault()); // handled globally
addEventListener('keydown', e => {
  if (e.target.matches('input,textarea')) return;
  A.setup();
  if ((e.code === 'Space' || e.code === 'Enter') && (!e.target.matches('button') || e.target === goose)) { e.preventDefault(); if (!e.repeat) catchLowest(); const r = goose.getBoundingClientRect(); click(r.left + r.width * (0.35 + Math.random() * 0.3), r.top + r.height * (0.3 + Math.random() * 0.3), e.repeat); return; }
  if (e.code === 'KeyM') { const on = !(sfx.checked || mus.checked); sfx.checked = mus.checked = on; applySettings(); toast(`<span>${on ? '🔊' : '🔇'}</span><div><b>Sound ${on ? 'on' : 'off'}</b></div>`); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return; const d = /^Digit(\d)$/.exec(e.code); if (!d) return; const n = +d[1];
  if (e.shiftKey && n >= 1 && n <= 4) { setQty(['1', '10', '100', 'max'][n - 1]); return; }
  const i = (n + 9) % 10; if (i < BUILDINGS.length) buy(i);
});

// ---------- golden goose ----------
const gold = $('#golden'); let goldAt = Date.now() + 25000 + Math.random() * 30000, goldGone = 0;
function eventTick() {
  const n = Date.now(); if (n < nextEvent || !cps()) return; nextEvent = n + 150000 + Math.random() * 150000; S.events++;
  const r = Math.random(); A.golden();
  if (r < 0.34) { addBuff({ id: 'parade', name: 'Goose Parade x2', icon: '🎺', prod: 2, until: n + 45000 }); toast('<span>🎺</span><div><b>Goose Parade!</b><small>All honks x2 for 45 seconds.</small></div>', 'gold'); }
  else if (r < 0.67) { const g = cps() * 120 + 50; earn(g); toast(`<span>🚚</span><div><b>Bread Truck!</b><small>Delivered +${fmt(g)} honks.</small></div>`, 'gold'); }
  else { saleUntil = n + 40000; toast('<span>🏷️</span><div><b>Bread Sale!</b><small>Buildings 20% off for 40 seconds.</small></div>', 'gold'); }
}
function goldTick() {
  const n = Date.now();
  if (gold.hidden && n >= goldAt) { const st = $('#stage').getBoundingClientRect(); gold.style.left = (st.left + 20 + Math.random() * (st.width - 100)) + 'px'; gold.style.top = (st.top + 90 + Math.random() * (st.height - 220)) + 'px'; gold.hidden = false; goldGone = n + 13000 + (rank('waddler') ? 5000 : 0); }
  else if (!gold.hidden && n > goldGone) { gold.hidden = true; goldAt = n + (45000 + Math.random() * 60000) * (1 - 0.3 * lvl('gold')); }
}
gold.addEventListener('pointerdown', e => {
  e.preventDefault(); A.setup(); gold.hidden = true; goldAt = Date.now() + (60000 + Math.random() * 90000) * (1 - 0.3 * lvl('gold')); S.golds++; A.golden();
  const r = gold.getBoundingClientRect(), x = r.left + 30, y = r.top + 30; burst(x, y, 40, 1.4);
  const roll = Math.random(), owned = S.b.map((c, i) => c > 0 ? i : -1).filter(i => i >= 0);
  if (roll < 0.4) { addBuff({ id: 'frenzy', name: 'Honk Frenzy x7', icon: '🔥', prod: 7, until: Date.now() + 20000 + 10000 * lvl('gold') }); pop(x, y, 'HONK FRENZY x7!', 'big gold'); }
  else if (roll < 0.6) { addBuff({ id: 'storm', name: 'Click Storm x20', icon: '⚡', click: 20, until: Date.now() + 15000 + 5000 * lvl('gold') }); pop(x, y, 'CLICK STORM x20!', 'big gold'); }
  else if (roll < 0.75 && owned.length) { const bi = owned[Math.floor(Math.random() * owned.length)]; addBuff({ id: 'boom', name: `${plural(BUILDINGS[bi].name)} x10`, icon: BUILDINGS[bi].icon, m: 10, bi, until: Date.now() + 30000 }); pop(x, y, `${BUILDINGS[bi].name.toUpperCase()} BOOM x10!`, 'big gold'); }
  else { const g = Math.max(13, cps() * 600 + clickPower() * 30); earn(g); pop(x, y, '+' + fmt(g) + ' LUCKY!', 'big gold'); }
});

// ---------- rebirth ----------
// A haul is counted when it is collected, so say so before a reset shrinks it.
const flockWarning = () => (!S.mig.trips.length ? '' : landed().length
  ? ' Tip: a flock is home. Cancel and collect it first, or its haul will be much smaller.'
  : ' Note: a flock is still away. Its haul is counted when you collect, so resetting now makes it much smaller.');
$('#rebirth').onclick = () => {
  const g = eggGain(); if (g < 1) return;
  if (!confirm(`Rebirth and gain ${g} Golden Egg${g > 1 ? 's' : ''}? Your honks, buildings and upgrades reset. Eggs and trophies stay.${flockWarning()}`)) return;
  S.eggs += g; S.rebirths++; S.honks = 0; S.run = 0; S.runT = 0; S.b = BUILDINGS.map(() => 0); S.b[0] = 10 * lvl('head'); S.b[1] = 3 * lvl('head'); S.upg = new Set(); buffs = []; saleUntil = 0; upgKey = ''; A.rebirth();
  burst(innerWidth / 2, innerHeight / 2, 120, 2); checkAch(); save(); refresh(true); toast(`<span>🥚</span><div><b>Reborn!</b><small>+${g} Golden Egg${g > 1 ? 's' : ''}. All honks now x${eggMult().toFixed(2)}.</small></div>`, 'gold');
};

// ---------- ui wiring ----------
function setTab(t) { tab = t; if (document.activeElement && document.activeElement.closest?.('#tabs')) document.activeElement.blur(); document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + t)); }
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => setTab(b.dataset.t));
function setQty(q) { qty = q; document.querySelectorAll('#qty button').forEach(b => b.classList.toggle('on', b.dataset.q === q)); refreshShop(); }
document.querySelectorAll('#qty button').forEach(b => b.onclick = () => setQty(b.dataset.q));
const sfx = $('#sfx'), mus = $('#mus'), vol = $('#vol');
function applySettings() { S.settings = { sfx: sfx.checked, mus: mus.checked, vol: +vol.value, season: $('#seasonal').checked }; A.config(S.settings); }
[sfx, mus, vol].forEach(el => el.oninput = applySettings);
$('#exp').onclick = () => { save(); $('#savebox').value = btoa(localStorage.getItem(KEY)); $('#savebox').select(); };
$('#imp').onclick = () => { try { if (load(atob($('#savebox').value.trim()))) { save(); upgKey = achKey = ''; applySkin(); skinKey = ''; refresh(true); toast('<span>📥</span><div><b>Save imported</b></div>'); } else throw 0; } catch { toast('<span>⚠️</span><div><b>That save code did not work</b></div>'); } };
$('#wipe').onclick = () => { if (confirm('Wipe ALL progress, including Golden Eggs? This cannot be undone.')) { localStorage.removeItem(KEY); S = fresh(); applySkin(); skinKey = ''; perkKey = ''; buffs = []; saleUntil = 0; upgKey = achKey = ''; refresh(true); } };
$('#mok').onclick = () => { $('#modal').hidden = true; $('#mok').textContent = 'Nice'; };

// ---------- boot / loop ----------
let offlineMsg = '';
const offCap = () => (8 + 4 * lvl('off') + (rank('fledgling') ? 2 : 0)) * 3600;
const offRate = () => 0.5 + 0.25 * lvl('off') + (rank('laureate') ? 0.15 : 0);
// Credit the time since the last save and describe it.
function welcomeBack() {
  const raw = (Date.now() - S.last) / 1000, cap = offCap(), rate = offRate(), away = Math.max(0, Math.min(raw, cap));
  if (!(away > 60 && baseCps() > 0)) return '';
  const per = baseCps(), g = per * away * rate; earn(g); S.runT += away; S.offlineEarned += g; S.offlineTrips++;
  const ups = visibleUpgrades().filter(u => u.cost <= S.honks).length, eg = eggGain();
  const back = landed().length;
  const ready = [back ? `🪿 <b>${back}</b> flock${back > 1 ? 's' : ''} home, waiting in the Migrate tab` : '', ups ? `⬆️ <b>${ups}</b> upgrade${ups > 1 ? 's' : ''} you can buy` : '', eg ? `🥚 Rebirth for <b>${eg}</b> Golden Egg${eg > 1 ? 's' : ''}` : ''].filter(Boolean);
  return `<h2>Welcome back!</h2><p>You were away for <b>${fmtTime(raw)}</b>. Your geese kept honking.</p>
    <p class="big2">+${fmt(g)} honks</p>
    <div class="ostats"><div><small>Production</small><b>${fmt(per)}/sec</b></div><div><small>Offline speed</small><b>${Math.round(rate * 100)}%</b></div><div><small>Counted time</small><b>${fmtTime(away)}</b></div></div>
    <span class="pbar"><i style="width:${(100 * away / cap).toFixed(1)}%"></i></span><p class="fine">${raw > cap ? `The ${cap / 3600}h nest was full, so anything after that was not counted.` : `The nest holds up to ${cap / 3600}h.`} Night Shift and trophy ranks make it bigger.</p>
    ${ready.length ? `<div class="ready">${ready.map(t => `<div>${t}</div>`).join('')}</div>` : ''}`;
}
if (load()) { if (S.seen === undefined) S.seen = tierOf(S.lifetime); checkAch(); offlineMsg = welcomeBack(); }
checkStory();
// A tab left in the background (or a sleeping phone) also gets the welcome-back screen.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = hiddenAt || Date.now(); return; }
  if (!hiddenAt || stale) return;
  const long = Date.now() - hiddenAt > 300000; S.last = hiddenAt; hiddenAt = 0; prev = performance.now();
  const msg = welcomeBack(); if (msg && long) { $('#mtxt').innerHTML = msg; $('#modal').hidden = false; } save();
});
sfx.checked = S.settings.sfx; mus.checked = S.settings.mus; vol.value = S.settings.vol; A.config(S.settings); seasonBox.checked = S.settings.season !== false; applySeason();
if (migrated) offlineMsg = `<h2>Balance update</h2><p>${migrated}</p><p class="fine">Eggs now give smaller bonuses, rebirths are capped, and there is a lot more to spend them on. Thanks for playing!</p>` + (offlineMsg || '');
if (offlineMsg) { $('#mtxt').innerHTML = offlineMsg; $('#modal').hidden = false; }
refresh(true);
let prev = performance.now(), acc = 0, slow = 0, autoAcc = 0;
function frame(t) {
  const dt = Math.min((t - prev) / 1000, 1); prev = t;
  const cc = cps(); earn(cc * dt); if (cc > S.peakCps) S.peakCps = cc; const ck = clickPower(); if (ck > S.peakClick) S.peakClick = ck; autoAcc += dt * AUTO_RATE[lvl('auto')]; while (autoAcc >= 1) { autoAcc--; earn(clickPower()); S.clicks++; if (Math.random() < 0.3) { const r = goose.getBoundingClientRect(); burst(r.left + r.width * .6, r.top + r.height * .3, 3); } } drawParts(dt); goldTick(); eventTick(); chalFrame(dt); findTick(dt); S.play += dt; S.runT += dt;
  acc += dt; if (acc > 0.12) { acc = 0; refreshHud(); refreshShop(); refreshUpgrades(); refreshReb(); refreshAsc(); refreshStats(); refreshGoal(); refreshMig(); tickChalText(); if (++slow % 4 === 0) { checkAch(); checkStory(); refreshAch(); refreshHat(); checkMilestone(); refreshStory(); if (S.story >= CHAPTERS.length && !S.finale && $('#modal').hidden) { S.finale = 1; finale(); save(); } } }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
setInterval(() => { if (!document.hidden) save(); }, 5000);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
// (the autosave below skips hidden tabs so the time away is still counted if the page is discarded)
addEventListener('pagehide', save);
window.__honk = { get S() { return S; }, forceFind() { findIn = 0; }, forceEvent() { nextEvent = 0; }, forceGold() { goldAt = 0; }, offer, get chal() { return chal; }, addBuff, get buffs() { return liveBuffs(); }, buy, buyUpg, visibleUpgrades, setQty, earn, save, refresh, cps, clickPower, eggGain };

if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !location.hostname.match(/^(localhost|127\.0\.0\.1)$/) || location.search.includes('sw')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

function applySkin() {
  const k = SKINS.find(x => x.id === S.skin) || SKINS[0], svg = $('#gsvg');
  k.c.forEach((c, i) => svg.style.setProperty('--sk' + i, c));
}
let skinKey = '', knownSkins = new Set(SKINS.filter(k => k.test(S)).map(k => k.id));
function refreshSkins() {
  refreshSouvenirs();
  SKINS.forEach(k => { if (!knownSkins.has(k.id) && k.test(S)) { knownSkins.add(k.id); toast(`<span>🎨</span><div><b>New goose skin: ${k.name}</b><small>Open Settings to wear it</small></div>`); } });
  const key = S.skin + SKINS.map(k => k.test(S) ? 1 : 0).join(''); if (key === skinKey) return; skinKey = key;
  $('#skins').innerHTML = SKINS.map(k => { const ok = k.test(S); return `<button class="skin ${S.skin === k.id ? 'on' : ''}" data-s="${k.id}" ${ok ? '' : 'disabled'} title="${k.need}"><i style="background:radial-gradient(circle at 35% 30%,${k.c[0]},${k.c[1]} 60%,${k.c[2]})"></i><span>${ok ? k.name : '🔒'}</span><small>${ok ? '' : k.need}</small></button>`; }).join('');
}
$('#skins').onclick = e => { const b = e.target.closest('.skin'); if (!b || b.disabled) return; S.skin = b.dataset.s; applySkin(); skinKey = ''; refreshSkins(); save(); };
applySkin(); setInterval(refreshSkins, 1000); refreshSkins();

// ---------- goose yard: everything you own, drawn ----------
const RINGS = [{ bi: 1, per: 3, cap: 22, r: .5, sec: 38, rev: 0 }, { bi: 3, per: 2, cap: 18, r: .6, sec: 52, rev: 1 }, { bi: 6, per: 2, cap: 14, r: .7, sec: 70, rev: 0 }];
let yardKey = '';
function refreshYard() {
  const key = S.b.join() + '|' + S.crowns; if (key === yardKey) return; yardKey = key;
  // orbiting helpers around the goose
  $('#orbit').innerHTML = RINGS.map(R => {
    const n = Math.min(R.cap, Math.ceil(S.b[R.bi] / R.per)); if (!n) return '';
    const ic = BUILDINGS[R.bi].icon;
    return `<div class="ring" style="--r:${R.r};animation-duration:${R.sec}s;animation-direction:${R.rev ? 'reverse' : 'normal'}">` + Array.from({ length: n }, (_, k) => `<i style="--a:${(360 / n) * k}deg"><b style="animation-duration:${R.sec}s;animation-direction:${R.rev ? 'normal' : 'reverse'}"><u>${ic}</u></b></i>`).join('') + '</div>';
  }).join('');
  // the yard: one row per building you own
  const rows = BUILDINGS.map((b, i) => {
    const n = S.b[i]; if (!n) return '';
    const show = Math.min(n, 36);
    return `<div class="yr"><span class="yi" title="${b.name}">${b.icon}</span><span class="yc">${n}</span><span class="yp">${(b.icon).repeat(show)}${n > show ? `<em>+${n - show}</em>` : ''}</span></div>`;
  }).join('');
  $('#yardin').innerHTML = rows || '<div class="ye">Buy something in the Shop and it shows up here.</div>';
}
let yardDir = 1, yardHold = 0, yardRow = 0;
const yard = $('#yard');
['pointerenter', 'touchstart', 'wheel'].forEach(ev => yard.addEventListener(ev, () => { yardHold = performance.now() + 6000; }, { passive: true }));
setInterval(refreshYard, 300);
setInterval(() => {
  const row = yard.querySelector('.yr'); if (!row || performance.now() < yardHold) return;
  const h = row.offsetHeight, max = Math.round((yard.scrollHeight - yard.clientHeight) / h); if (max < 1) return;
  yardRow = Math.round(yard.scrollTop / h) + yardDir;
  if (yardRow >= max) { yardRow = max; yardDir = -1; } else if (yardRow <= 0) { yardRow = 0; yardDir = 1; }
  yard.scrollTo({ top: yardRow * h, behavior: 'smooth' });
}, 2600);

if (S.clicks > 0) $('#hint').style.visibility = 'hidden';
