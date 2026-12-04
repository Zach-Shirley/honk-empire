// All audio is synthesized in code (no files, no licensing).
let ctx, master, musicGain, sfxOn = true, musOn = true, vol = 0.6, timer = null, step = 0;
export function setup() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = vol; master.connect(ctx.destination);
  musicGain = ctx.createGain(); musicGain.gain.value = musOn ? 0.5 : 0; musicGain.connect(master);
  startMusic();
}
export function config(o) {
  if ('sfx' in o) sfxOn = o.sfx; if ('mus' in o) musOn = o.mus; if ('vol' in o) vol = o.vol;
  if (master) master.gain.value = vol; if (musicGain) musicGain.gain.value = musOn ? 0.5 : 0;
}
function env(g, t, a, d, peak) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
export function honk(pitch = 1) {
  if (!ctx || !sfxOn) return; const t = ctx.currentTime;
  const f = 300 * pitch * (0.92 + Math.random() * 0.2);
  const g = ctx.createGain(); env(g, t, 0.01, 0.22, 0.35);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.Q.value = 4;
  for (const [type, m] of [['sawtooth', 1], ['square', 1.005]]) {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f * 0.8 * m, t); o.frequency.linearRampToValueAtTime(f * 1.25 * m, t + 0.07); o.frequency.exponentialRampToValueAtTime(f * 0.9 * m, t + 0.24);
    o.connect(lp); o.start(t); o.stop(t + 0.3);
  }
  lp.connect(g); g.connect(master);
}
function blip(freq, dur = 0.12, type = 'triangle', peak = 0.2, delay = 0) {
  if (!ctx || !sfxOn) return; const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = freq; env(g, t, 0.005, dur, peak);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
export const buy = () => { blip(520, .1); blip(780, .12, 'triangle', .2, .06); };
export const nope = () => blip(140, .14, 'sawtooth', .12);
export const ach = () => [660, 830, 990, 1320].forEach((f, i) => blip(f, .2, 'triangle', .22, i * .08));
export const golden = () => [523, 659, 784, 1046, 1318].forEach((f, i) => blip(f, .3, 'sine', .25, i * .06));
export const rebirth = () => [220, 330, 440, 660, 880, 1320].forEach((f, i) => blip(f, .5, 'sine', .25, i * .09));
// Gentle generative music: Am–F–C–G arps with soft pad.
const CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
const mf = n => 440 * Math.pow(2, (n - 69) / 12);
function startMusic() {
  if (timer) return; const sp = 0.3;
  let next = ctx.currentTime + 0.1;
  timer = setInterval(() => {
    while (next < ctx.currentTime + 0.5) {
      const bar = Math.floor(step / 8) % 4, ch = CH[bar], i = step % 8;
      const n = ch[[0, 1, 2, 1, 2, 1, 0, 1][i]] + 12;
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = mf(n);
      env(g, next, 0.01, 0.5, 0.09); o.connect(g); g.connect(musicGain); o.start(next); o.stop(next + 0.6);
      if (i === 0) { for (const k of ch) { const p = ctx.createOscillator(), pg = ctx.createGain(); p.type = 'sine'; p.frequency.value = mf(k - 12);
        pg.gain.setValueAtTime(0.0001, next); pg.gain.linearRampToValueAtTime(0.07, next + 0.6); pg.gain.linearRampToValueAtTime(0.0001, next + sp * 8);
        p.connect(pg); pg.connect(musicGain); p.start(next); p.stop(next + sp * 8 + 0.1); } }
      next += sp; step++;
    }
  }, 120);
}
