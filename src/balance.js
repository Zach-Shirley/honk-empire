// Prestige and scaling rules, shared by the game and the balance simulator.
// Everything here is sub-linear on purpose: eggs and crowns must never feed back into themselves faster than time passes.
export const BAL = {
  EGG_RUN0: 1.5e7,       // run honks needed for the first Golden Egg
  EGG_RUN_SEC: 600,    // a run must last this long (seconds) to earn its full egg payout
  EGG_CAP0: 4,         // a rebirth can give at most EGG_CAP0 + EGG_CAPPCT * eggsOwned (before Lucky Eggs)
  EGG_CAPPCT: 0.15,
  EGG_POW: 0.5,        // eggs gained ~ (run / EGG_RUN0) ^ EGG_POW
  EGG_BONUS: 0.2,     // each egg adds this fraction... of eggs^EGG_EXP
  EGG_EXP: 0.5,       // diminishing returns on eggs
  CROWN_EGGS: 1500,    // crowns gained = floor(cbrt(eggs / CROWN_EGGS))
  CROWN_BONUS: 0.25,   // honks x(1 + CROWN_BONUS * crowns)
  CAP: 1e300,          // hard ceiling so numbers can never become Infinity / NaN
};
export const eggMultOf = e => 1 + BAL.EGG_BONUS * Math.pow(Math.max(0, e), BAL.EGG_EXP);
// Eggs per rebirth: sqrt of run honks, slowed if the run is young (spamming rebirths does not pay),
// and capped relative to the eggs you already own so growth can never snowball faster than ~15% a rebirth.
export const eggGainOf = (run, luckyPct, eggsOwned = 0, runSec = 1e9) => {
  const raw = Math.pow(Math.max(0, run) / BAL.EGG_RUN0, BAL.EGG_POW) * Math.min(1, Math.max(0, runSec) / BAL.EGG_RUN_SEC);
  return Math.floor(Math.min(raw, BAL.EGG_CAP0 + BAL.EGG_CAPPCT * eggsOwned) * (1 + luckyPct));
};
export const crownGainOf = eggs => Math.floor(Math.cbrt(Math.max(0, eggs) / BAL.CROWN_EGGS));
export const crownMultOf = c => 1 + BAL.CROWN_BONUS * c;
export const clampNum = n => (Number.isFinite(n) ? Math.min(Math.max(n, 0), BAL.CAP) : n > 0 ? BAL.CAP : 0);
