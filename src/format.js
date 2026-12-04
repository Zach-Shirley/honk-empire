const SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd'];
export function fmt(n, digits = 2) {
  if (!isFinite(n)) return '∞';
  if (n < 0) return '-' + fmt(-n, digits);
  if (n < 1000) return n < 10 && n % 1 ? n.toFixed(digits) : n >= 100 || n % 1 === 0 ? Math.floor(n).toString() : n.toFixed(1);
  const t = Math.floor(Math.log10(n) / 3);
  if (t >= SUF.length) return n.toExponential(2).replace('e+', 'e');
  const v = n / Math.pow(1000, t);
  return (v >= 100 ? v.toFixed(1) : v >= 10 ? v.toFixed(2) : v.toFixed(3)).replace(/\.?0+$/, '') + SUF[t];
}
export function fmtTime(s) {
  s = Math.floor(s);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h}h ${m}m` : m ? `${m}m ${s % 60}s` : `${s}s`;
}
