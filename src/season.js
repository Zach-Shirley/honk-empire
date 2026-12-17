// The pond follows the real calendar: drifting weather and now and then something to tap.
// Looks and a counter only. No honks, so the season never changes the pace of the game.
export const SEASONS = {
  winter: { drift: 'snow', find: '🎁', name: 'A parcel in the snow', line: 'Wrapped badly, clearly by a goose.' },
  spring: { drift: 'petal', find: '🌷', name: 'A tulip', line: 'The goose sniffed it, then tried to eat it.' },
  summer: { drift: 'firefly', find: '🍉', name: 'A slice of melon', line: 'Cold, pink and gone in one bite.' },
  autumn: { drift: 'leaf', find: '🌰', name: 'A shiny conker', line: 'Added to the very important pile.' },
};
// month is 0 for January, as Date.getMonth gives it
export const seasonOf = month => (month < 2 || month === 11 ? 'winter' : month < 5 ? 'spring' : month < 8 ? 'summer' : 'autumn');
export const findGap = r => 75 + r * 90; // seconds between finds
