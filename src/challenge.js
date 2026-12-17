// Timed challenges: short optional events offered during active play. Pure rules.
export const CHALLENGES = [
  { id: 'rush', icon: '⏰', name: 'Rush Hour', goal: 60, secs: 30, text: 'Honk 60 times.' },
  { id: 'shower', icon: '🌧️', name: 'Egg Shower', goal: 10, secs: 22, text: 'Catch 10 falling golden eggs.' },
  { id: 'combo', icon: '🔥', name: 'Keep It Going', goal: 50, secs: 30, text: 'Reach a 50-honk combo.' },
  { id: 'spree', icon: '🛒', name: 'Shopping Spree', goal: 10, secs: 40, text: 'Buy 10 buildings.' },
];
export const OFFER_SECS = 25;
export const nextGap = r => 240 + r * 180; // seconds of visible play between offers
export const prizeOf = (cps, click, leader) => Math.max(500, cps * 180, click * 60) * (leader ? 1.5 : 1);
