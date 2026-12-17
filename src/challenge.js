// Timed challenges: short optional events offered during active play. Pure rules.
// `pay` is the prize in seconds of production: the harder the task, the more it is worth.
export const CHALLENGES = [
  { id: 'rush', icon: '⏰', name: 'Rush Hour', goal: 90, secs: 30, pay: 45, text: 'Honk 90 times.' },
  { id: 'shower', icon: '🌧️', name: 'Egg Shower', goal: 14, secs: 22, pay: 60, text: 'Catch 14 falling golden eggs.' },
  { id: 'combo', icon: '🔥', name: 'Keep It Going', goal: 75, secs: 35, pay: 60, text: 'Reach a 75-honk combo.' },
  { id: 'spree', icon: '🛒', name: 'Shopping Spree', goal: 8, secs: 25, pay: 20, text: 'Make 8 separate building purchases.' },
];
export const OFFER_SECS = 25;
export const nextGap = r => 240 + r * 180; // seconds of visible play between offers
export const prizeOf = (cps, click, leader, pay) => Math.max(500, cps * pay, click * pay / 3) * (leader ? 1.5 : 1);
