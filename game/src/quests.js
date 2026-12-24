// The Sun Gem quest chain: six objectives that walk the player across the
// whole valley — town, windmill fields, pinewood, harbor road, lighthouse, shrine.
import { landmark } from './world-map.js';

export const QUESTS = [
  { title: 'A Vale in Shadow', objective: 'Talk to Elder Mara in Market Town',
    target: () => ({ x: 900, y: 1395 }), need: 1,
    dialogue: ['Elder Mara', 'The Sun Gem was stolen from the Snow Shrine, and the lighthouse has gone dark. Help us, ranger!'] },
  { title: 'Sunberries for the Road', objective: 'Collect sunberries by the Windmill',
    target: () => ({ x: 1330, y: 1010 }), need: 5,
    dialogue: ['Elder Mara', 'Gather 5 sunberries by the windmill — you will need your strength.'] },
  { title: 'Slimes in the Pinewood', objective: 'Defeat slimes south-west of town',
    target: () => ({ x: 660, y: 2080 }), need: 3,
    dialogue: ['Elder Mara', 'Slimes block the pinewood trail. Clear 3 of them!'] },
  { title: 'Parcel for the Harbor', objective: 'Drive the horse-cart parcel to the Harbor',
    target: () => landmark('harbor'), need: 1,
    dialogue: ['Elder Mara', 'Take this parcel by horse-cart to Harbor Master Bram — cross the south bridge!'] },
  { title: 'Light the Lighthouse', objective: 'Climb up and light the Lighthouse lamp',
    target: () => landmark('lighthouse'), need: 1,
    dialogue: ['Harbor Master Bram', 'The lamp oil is yours. Light the lighthouse so ships find home!'] },
  { title: 'The Sun Gem', objective: 'Recover the Sun Gem from the Snow Shrine',
    target: () => landmark('shrine'), need: 1,
    dialogue: ['Keeper Sella', 'The beam points north-west. The Sun Gem waits on the Snow Shrine!'] },
];
export function questState() { return { stage: 0, progress: 0, done: false, startedAt: 0 }; }
export function currentQuest(q) { return QUESTS[Math.min(q.stage, QUESTS.length - 1)]; }
export function objectivePoint(q) { return currentQuest(q).target(); }
export function advanceQuest(q) {
  q.stage++; q.progress = 0;
  if (q.stage >= QUESTS.length) { q.done = true; q.stage = QUESTS.length - 1; }
  return q.done;
}
