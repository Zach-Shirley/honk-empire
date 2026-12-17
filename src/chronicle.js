// The Honk Chronicle: twelve chapters that walk the whole game. Story only, no bonuses.
import { fmt } from './format.js';
const own = s => s.b.reduce((x, y) => x + y, 0);
const places = s => Object.keys(s.mig.stars).length;
const kept = s => Object.values(s.mig.stars).filter(n => n >= 3).length;
const g = (text, get, goal) => ({ text, get, goal });
const earned = n => g(`Earn ${fmt(n)} honks in total`, s => s.lifetime, n);
const have = (i, n, text) => g(text, s => s.b[i], n);

export const CHAPTERS = [
  { title: 'A Goose Alone', goals: [g('Honk 50 times', s => s.clicks, 50), have(0, 1, 'Set out a Crumb Bucket'), earned(1000)],
    page: 'It began with one goose, one pond and no audience. The goose honked anyway. Somewhere, a bucket of bread appeared.' },
  { title: 'Help Arrives', goals: [have(1, 1, 'Hire a Pond Intern'), g('Own 25 buildings at once', own, 25), earned(1e4)],
    page: 'The intern asked about pay. The goose honked at length. The intern, unsure what had been agreed, started on Monday.' },
  { title: 'The Neighbours Complain', goals: [have(2, 10, 'Own 10 Mega-Honk Horns'), g('Own 10 upgrades at once', s => s.upg.size, 10), earned(1e6)],
    page: 'A petition arrived with forty signatures. The goose ate it, then ordered nine more horns.' },
  { title: 'Wanderlust', goals: [g('Bring a flock home', s => s.mig.flown, 1), g('Catch a Golden Goose', s => s.golds, 1), g('Win a timed challenge', s => s.chalWon, 1)],
    page: 'The first flock came back muddy and pleased, talking about reeds. Everyone who had stayed home pretended not to be curious.' },
  { title: 'The Golden Egg', goals: [g('Rebirth once', s => s.rebirths, 1), g('Buy an Egg Shop perk', s => Object.values(s.perks).filter(v => v > 0).length, 1), g('Visit 2 places', places, 2)],
    page: 'Starting over sounded sad until the egg turned up. It was warm, it hummed, and it was very obviously worth it.' },
  { title: 'A Proper Flock', goals: [g('Own 500 buildings at once', own, 500), g('Rebirth 5 times', s => s.rebirths, 5), g('Visit 4 places', places, 4)],
    page: 'There were now more geese than pond. A committee was formed to discuss this. It was mostly honking.' },
  { title: 'Industry', goals: [have(6, 25, 'Own 25 Goose Rockets'), g('Own 100 Golden Eggs', s => s.eggs, 100), earned(1e15)],
    page: 'Feathers by the tonne, rockets by the dozen. The original goose was seen looking at the old bucket for a long while.' },
  { title: 'Crowned', goals: [g('Ascend once', s => s.ascensions, 1), g('Visit 6 places', places, 6), g('Hold 75 trophies', s => s.ach.size, 75)],
    page: 'The crown did not fit and the goose refused to take it off. A second flock was appointed to look for a better mirror.' },
  { title: 'Things Brought Home', goals: [g('Keep 2 souvenirs', kept, 2), g('Hold a Celestial Crown', s => s.crowns, 1), earned(1e21)],
    page: 'Caps, apples, a lamp nobody asked about. The shelf by the pond filled up, and each thing came with a story told twice.' },
  { title: 'Far Shores', goals: [g('Visit 9 places', places, 9), have(14, 1, 'Open a Nebula Nursery'), g('Win 25 timed challenges', s => s.chalWon, 25)],
    page: 'The newest goslings had never seen the first pond. They asked what it was like. Nobody could quite remember.' },
  { title: 'The Cosmic Egg', goals: [g('Visit 11 places', places, 11), g('Hold 3 Celestial Crowns', s => s.crowns, 3), g('Keep 3 souvenirs', kept, 3)],
    page: 'Past the last nebula lay one enormous egg. It tapped from the inside. The goose leaned close, listened, and for once said nothing at all.' },
  { title: 'Home', goals: [g('Visit all 12 places', places, 12), g('Keep 4 souvenirs', kept, 4), g('Hold 6 Celestial Crowns', s => s.crowns, 6)],
    page: 'The first pond was still there. Small, quiet, a little bread on the water. The goose sat down, fluffed up, and honked once, softly. Every goose everywhere heard it.' },
];
// The picture above each written page: somewhere the flock has already been by then.
export const ART = ['reed', 'reed', 'reed', 'reed', 'mill', 'orchard', 'orchard', 'dune', 'dune', 'aurora', 'aurora', 'home'];
export const goalDone = (x, s) => x.get(s) >= x.goal;
// How many chapters are finished, counting on from `done`. Finished chapters stay finished.
export function advance(done, s) {
  let n = Math.max(0, Math.min(CHAPTERS.length, Math.floor(done) || 0));
  while (n < CHAPTERS.length && CHAPTERS[n].goals.every(x => goalDone(x, s))) n++;
  return n;
}
