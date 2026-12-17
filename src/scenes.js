// Hand-drawn scenery for each migration place, used for postcards and backdrops. All original, all code.
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const C = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const R = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const E = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const starfield = (n, seed, h = 120) => { const r = rnd(seed); return Array.from({ length: n }, () => C((r() * 320).toFixed(1), (r() * h).toFixed(1), (0.4 + r() * 1.1).toFixed(2), '#fff', `opacity="${(0.35 + r() * 0.6).toFixed(2)}"`)).join(''); };
const ripples = (y, color, seed) => { const r = rnd(seed); return Array.from({ length: 16 }, (_, i) => R((r() * 280).toFixed(0), y + 6 + i * ((196 - y) / 17), (16 + r() * 34).toFixed(0), 1.6, color, 'rx="1" opacity=".5"')).join(''); };
// a small swimming or flying goose
const goose = (x, y, s = 1, body = '#fff', fly = false) => `<g class="g" transform="translate(${x} ${y}) scale(${s})">` + (fly
  ? P('M-12 0q6-3 12 0q3-12 12-14q-4 8-4 14q8-1 10-7q3-2 6 0l4 2-5 1q-3 8-13 8h-12q-7 0-10-4z', body)
  : E(0, 0, 11, 6, body) + P('M6-2q2-11 5-13q4-3 6 1l-3 1q-1 8-2 12z', body) + P('M17-13l5 2-5 1z', '#ff9a2e') + P('M-10-1l-6-5 8 1z', body)) + C(fly ? 17 : 14, fly ? -6 : -13, 0.9, '#20122f') + '</g>';
const water = (y, c, shine, seed) => R(0, y, 320, 200 - y, c) + ripples(y, shine, seed);

const SCENES = {
  reed: { sky: ['#2b4a6b', '#f3b37a'], art: () => C(232, 104, 26, '#ffe3a3') + P('M0 130q80-20 160-4t160-8v82H0z', '#3f5b3c') + water(140, '#2f5668', '#f6c995', 7) +
    Array.from({ length: 34 }, (_, i) => { const x = i < 17 ? 4 + i * 5.2 : 232 + (i - 17) * 5.4, h = 36 + ((i * 37) % 34); return P(`M${x} 200q${(i % 5) - 2}-${h / 2} ${(i % 7) - 3}-${h}`, 'none', 'stroke="#8aa35a" stroke-width="2"') + (i % 3 ? '' : E(x + (i % 7) - 3, 200 - h, 2.4, 8, '#6b3f22')); }).join('') + goose(150, 165, 1.3) + goose(188, 176, 0.8, '#f4eadc') },
  mill: { sky: ['#4a3b73', '#ffc6a0'], art: () => P('M0 126q90-34 170-6t150-20v100H0z', '#3d5a45') + R(34, 78, 62, 62, '#c98d63') + P('M28 80l37-32 37 32z', '#6d2f3c') + R(54, 112, 16, 28, '#4a2a20') + R(42, 90, 12, 12, '#ffd36e') +
    `<g transform="translate(118 128)">` + C(0, 0, 30, 'none', 'stroke="#5a3b28" stroke-width="6"') + Array.from({ length: 8 }, (_, i) => R(-2, -34, 4, 68, '#7a5236', `transform="rotate(${i * 22.5})"`)).join('') + C(0, 0, 6, '#3a2418') + '</g>' + water(144, '#35577a', '#cfe4ff', 11) + goose(206, 168, 1.2) + goose(250, 160, 0.9) },
  light: { sky: ['#101b3c', '#4f6f9c'], art: () => starfield(34, 3, 90) + P('M198 40L20 6v58z', '#fff3b0', 'opacity=".22"') + P('M202 40l118-22v40z', '#fff3b0', 'opacity=".22"') + water(138, '#16324f', '#7fb2e6', 5) + P('M148 150q14-28 52-30t58 30z', '#4b4560') +
    P('M188 124l6-76h14l6 76z', '#f2eef8') + P('M191 90h20l1 12h-22zM193 66h16l1 11h-18z', '#e0415f') + R(191, 34, 20, 14, '#ffd96b') + P('M187 34l14-14 14 14z', '#7a2740') + goose(92, 172, 1.2) + goose(60, 70, 0.9, '#dfe8ff', true) },
  orchard: { sky: ['#14102e', '#3b2b66'], art: () => starfield(46, 9) + C(256, 46, 22, '#fdf3d0') + C(248, 40, 19, '#1d1640') + P('M0 138q100-26 170-4t150-8v74H0z', '#22402f') + P('M0 170q110-18 200 0t120-4v34H0z', '#2c5138') +
    [[52, 128, 1.1], [128, 120, 0.85], [226, 134, 1], [296, 126, 0.75]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">` + P('M-5 30l2-34h6l2 34z', '#4a3226') + C(0, -22, 30, '#2f6b45') + C(-18, -8, 19, '#2a5f3e') + C(18, -10, 20, '#357a4f') + [[-14, -26], [8, -34], [16, -12], [-6, -6], [-24, -6]].map(([a, b]) => C(a, b, 3.6, '#ff5a5f')).join('') + '</g>').join('') + C(88, 176, 4, '#ff5a5f') + C(106, 182, 3.4, '#ffb03a') + goose(166, 172, 1.25) },
  fjord: { sky: ['#1b4f72', '#bfeaf0'], art: () => P('M0 30l48 26 34 76H0z', '#5b7f9e') + P('M0 30l48 26-18 8-10-6-20 8z', '#f4fbff') + P('M320 22l-62 40-40 70h102z', '#4a6c8c') + P('M320 22l-62 40 20 6 12-9 30 10z', '#f4fbff') + P('M70 132l60-72 52 72z', '#86abc4') + P('M130 60l-22 26 14-4 10 9 12-8 12 3z', '#f4fbff') +
    water(132, '#4a9bb4', '#eafcff', 13) + P('M40 158l14-22 16 8 12 16z', '#dff6ff') + P('M250 176l10-30 14 6 14 26z', '#dff6ff') + goose(150, 164, 1.3) + goose(184, 156, 0.75) },
  dune: { sky: ['#7a2f5c', '#ffb15e'], art: () => C(78, 66, 30, '#ffe7b0') + P('M0 128q60-44 132-12t188-36v120H0z', '#d9854a') + P('M0 158q90-46 180-8t140-18v68H0z', '#c06a3a') + P('M0 180q80-22 170-2t150-10v32H0z', '#9d4f33') +
    [0, 1, 2].map(i => P(`M${150 + i * 34} ${70 - i * 9}q8-8 16 0t16 0`, 'none', 'stroke="#fff3d6" stroke-width="2" opacity=".7"')).join('') + [[150, 184], [164, 180], [178, 185], [192, 181]].map(([x, y]) => P(`M${x} ${y}l5-4 1 5z`, '#7c3a28')).join('') + goose(224, 172, 1.3) },
  peak: { sky: ['#161233', '#5a4a7c'], art: () => [[60, 34, 46], [112, 24, 38], [232, 30, 52], [180, 42, 30]].map(([x, y, r]) => E(x, y, r, r * 0.45, '#2a2348')).join('') + P('M236 46l-18 32h13l-16 34 38-44h-15l14-22z', '#ffe66b') + P('M76 48l-10 20h8l-9 20 24-26h-9l8-14z', '#ffe66b', 'opacity=".8"') +
    P('M0 200L86 108l40 34 42-68 74 90 30-30 48 66z', '#3b3358') + P('M168 74l-21 34 13-6 9 11 11-9 14 8z', '#e9e4f8') + P('M0 200q100-40 200-12t120-6v18z', '#241d3d') + goose(166, 66, 0.9, '#fff', false) + goose(264, 112, 0.8, '#dcd6f5', true) },
  isle: { sky: ['#0f1436', '#5b3a74'], art: () => starfield(40, 21) + water(130, '#1c2d55', '#ffb76b', 17) + [[52, 140, 46], [178, 132, 34], [276, 150, 40]].map(([x, y, w]) => E(x, y, w, 10, '#28303f') + P(`M${x - w + 8} ${y}q${w - 8}-30 ${2 * (w - 8)} 0z`, '#2d4a41')).join('') +
    [[40, 124], [66, 120], [180, 116], [268, 132], [292, 134], [112, 54], [212, 36], [146, 84]].map(([x, y], i) => C(x, y, 9, '#ffb347', 'opacity=".25"') + E(x, y, 3.6, 4.6, i % 2 ? '#ff7a45' : '#ffd36e')).join('') + goose(130, 172, 1.2) + goose(166, 180, 0.7, '#ffe9d6') },
  aurora: { sky: ['#050d24', '#123a4f'], art: () => starfield(60, 31, 150) + P('M-10 70q60-60 120-20t110-20t110-10v34q-60-4-110 22t-110 4t-120 34z', '#4dffb0', 'opacity=".35"') + P('M-10 96q70-44 130-16t100-24t110-6v22q-64 0-110 24t-104 6t-126 26z', '#c77dff', 'opacity=".3"') +
    P('M0 146q70-14 160-2t160-10v66H0z', '#cfeaf5') + P('M0 174q90-16 170 0t150-8v34H0z', '#eef9ff') + P('M44 146l14-34 14 34zM66 150l10-24 10 24z', '#1d4a55') + goose(212, 166, 1.3, '#fff') + goose(244, 172, 0.7) },
  rings: { sky: ['#07041a', '#2a1650'], art: () => starfield(70, 41, 200) + `<g transform="rotate(-16 206 96)">` + E(206, 96, 118, 26, 'none', 'stroke="#caa96a" stroke-width="9" opacity=".55"') + C(206, 96, 46, '#e8b56b') + [[-24, 9], [-6, 7], [16, 11], [34, 6]].map(([y, h]) => R(162, 96 + y, 88, h, '#c98d55', 'opacity=".55" rx="3"')).join('') + P('M88 96a118 26 0 0 0 236 0', 'none', 'stroke="#f0d49a" stroke-width="9"') + '</g>' +
    C(52, 44, 9, '#b9c6e8') + goose(64, 148, 1.5, '#fff', true) + goose(106, 170, 1, '#e9e0ff', true) },
  nebula: { sky: ['#150726', '#4a1547'], art: () => [[96, 78, 70, '#ff5c9d'], [178, 108, 80, '#8f5bff'], [236, 66, 54, '#ff8ab8'], [66, 132, 46, '#5b7bff']].map(([x, y, r, c]) => C(x, y, r, c, 'opacity=".2"') + C(x, y, r * 0.55, c, 'opacity=".22"')).join('') + starfield(80, 51, 200) +
    [0, 1, 2, 3, 4].map(i => E(160, 98, 9, 24, '#ffb3d1', `opacity=".75" transform="rotate(${i * 72} 160 118)"`)).join('') + C(160, 118, 10, '#ffe27a') + goose(70, 170, 1.1, '#ffe4f1', true) + goose(250, 150, 0.8, '#fff', true) + goose(276, 168, 0.6, '#fff', true) },
  home: { sky: ['#6b4a8e', '#ffd9a0'], art: () => C(160, 112, 38, '#fff0c2') + Array.from({ length: 9 }, (_, i) => P('M158 112L150 0h20z', '#fff0c2', `opacity=".14" transform="rotate(${-80 + i * 20} 160 112)"`)).join('') + P('M0 122q70-30 150-6t170-14v98H0z', '#4f7049') + E(160, 162, 128, 32, '#6fb3b8') + E(160, 160, 108, 24, '#9fd6d2') +
    P('M22 138q-6-40 16-58q26 6 22 34q-10 24-24 24z', '#345c3c') + R(34, 112, 5, 40, '#4a3226') + [[80, 186], [236, 188], [262, 178], [60, 172]].map(([x, y]) => C(x, y, 3, '#fff') + C(x, y, 1.2, '#ffc933')).join('') + goose(140, 156, 1.5) + goose(176, 166, 0.6, '#ffe58a') + goose(192, 162, 0.55, '#ffe58a') + goose(207, 167, 0.5, '#ffe58a') },
};
let n = 0;
// stars add to a postcard: a companion at two, a golden frame of sparkles at three
export function scene(id, stars = 1, fit = 'xMidYMid slice') {
  const s = SCENES[id]; if (!s) return ''; const g = `sky${++n}`;
  const extra = (stars >= 2 ? goose(286, 30, 0.8, '#fff', true) : '') + (stars >= 3 ? [[18, 18], [302, 66], [120, 16], [24, 92], [198, 14]].map(([x, y]) => P(`M${x} ${y - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z`, '#ffe27a')).join('') : '');
  return `<svg viewBox="0 0 320 200" preserveAspectRatio="${fit}" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.sky[0]}"/><stop offset=".75" stop-color="${s.sky[1]}"/></linearGradient></defs>${R(0, 0, 320, 200, `url(#${g})`)}${s.art()}${extra}</svg>`;
}
export const SCENE_IDS = Object.keys(SCENES);
