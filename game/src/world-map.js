// Sunspire Vale geography: one 3600x2600 valley, eight named landmarks,
// roads that join them, and seeded scatter so every visit matches the map.
export const WORLD = { w: 3600, h: 2600 };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a, b, t) => a + (b - a) * t;
// Deterministic RNG (mulberry32) so decor, trees and loot never reshuffle.
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const LANDMARKS = [
  { id:'market', name:'MARKET TOWN', icon:'⚖', x:900,  y:1450, color:'#ffd166' },
  { id:'castle', name:'SUNSPIRE CASTLE', icon:'♜', x:1750, y:620, color:'#f4f1de' },
  { id:'windmill', name:'WINDMILL', icon:'✿', x:1330, y:1040, color:'#ffb703' },
  { id:'harbor', name:'HARBOR', icon:'⚓', x:3020, y:1930, color:'#90e0ef' },
  { id:'lighthouse', name:'LIGHTHOUSE', icon:'☀', x:3260, y:1520, color:'#ffe45e' },
  { id:'shrine', name:'SNOW SHRINE', icon:'◆', x:590, y:430, color:'#caf0f8' },
  { id:'ruin', name:'DESERT RUIN', icon:'⌂', x:2620, y:560, color:'#f4a261' },
  { id:'inn', name:'WAYFARER INN', icon:'☾', x:1520, y:1700, color:'#e9c46a' },
];
export const landmark = id => LANDMARKS.find(l => l.id === id);
// Road graph: every leg is a polyline the route line and minimap reuse.
export const ROADS = [
  [[590,430],[760,820],[900,1180],[900,1450]],                 // shrine -> town
  [[900,1450],[1150,1280],[1330,1040],[1520,820],[1750,620]],  // town -> windmill -> castle
  [[1750,620],[2150,560],[2620,560]],                          // castle -> ruin (north bridge)
  [[900,1450],[1200,1580],[1520,1700],[1850,1760],[2120,1760],[2520,1840],[3020,1930]], // town -> inn -> south bridge -> harbor
  [[3020,1930],[3180,1760],[3260,1520]],                       // harbor -> lighthouse
  [[1750,620],[1900,1050],[2050,1450],[2120,1760]],            // castle -> river road
  [[900,1450],[700,1800],[620,2200]],                          // town -> pinewood trail
  [[2620,560],[2750,1050],[3020,1500],[3260,1520]],            // ruin -> coast
];
// The river the two bridges cross; boats and banks follow this spine.
export const RIVER = [[2280,-60],[2180,420],[2260,900],[2080,1300],[2120,1760],[2240,2200],[2180,2680]];
export const BRIDGES = [{x:2245,y:575},{x:2120,y:1760}];
// Houses of Market Town (x,y,w,h,roof) plus inn, harbor huts, farm cottages.
export const HOUSES = [
  [760,1310,120,92,'#b23a48'],[960,1300,130,96,'#e07a5f'],[700,1520,110,88,'#3d405b'],
  [1010,1540,124,90,'#81b29a'],[820,1620,116,86,'#f2cc8f'],[1460,1620,150,104,'#9d4edd'],
  [1180,1120,104,80,'#e07a5f'],[2900,1810,118,88,'#457b9d'],[2900,2020,118,88,'#e63946'],
  [1660,760,108,82,'#6d6875'],[560,620,96,76,'#90a4ae'],
];
// Market stalls ringing the plaza: striped awnings in the cover shot.
export const STALLS = [
  [790,1405,'#ef476f'],[880,1388,'#ffd166'],[975,1405,'#06d6a0'],
  [790,1510,'#118ab2'],[980,1510,'#f78c6b'],[885,1545,'#c77dff'],
];
function scatter(seed, n, box, minGap, avoid) {
  const r = rng(seed), out = [];
  for (let i = 0; i < 6000 && out.length < n; i++) {
    const p = { x: box[0] + r() * (box[2] - box[0]), y: box[1] + r() * (box[3] - box[1]), s: .7 + r() * .8, v: r() };
    if (avoid.some(a => Math.hypot(p.x - a.x, p.y - a.y) < (a.r || 150))) continue;
    if (out.some(q => Math.hypot(p.x - q.x, p.y - q.y) < minGap)) continue;
    out.push(p);
  }
  return out;
}
const clearings = LANDMARKS.map(l => ({ x: l.x, y: l.y, r: 210 }));
export const PINES = [
  ...scatter(11, 150, [80, 1150, 760, 2520], 62, clearings),      // south-west pinewood
  ...scatter(12, 70, [150, 700, 900, 1250], 66, clearings),       // west hills
  ...scatter(13, 46, [2350, 900, 3000, 1450], 70, clearings),     // east woods
  ...scatter(14, 34, [120, 120, 1150, 700], 78, clearings),       // snowy north-west
];
export const OAKS = scatter(21, 90, [300, 700, 3050, 2450], 120, clearings);
export const ROCKS = scatter(31, 70, [80, 80, 3400, 2500], 130, clearings);
export const FLOWERS = scatter(41, 420, [60, 60, 3380, 2540], 34, []);
export const TUFTS = scatter(51, 520, [60, 60, 3380, 2540], 30, []);
// Sunberry bushes for quest 2, clustered by the windmill and wheat fields.
export const BERRIES = [
  {x:1240,y:960},{x:1430,y:960},{x:1210,y:1140},{x:1460,y:1160},{x:1330,y:880},
  {x:1080,y:1980},{x:1260,y:2080},{x:1450,y:2000},{x:1150,y:2180},
].map((b, i) => ({ ...b, id: i, taken: false }));
export const WHEAT = [
  {x:1020,y:1900,w:520,h:360},{x:1620,y:2050,w:430,h:330},{x:1080,y:760,w:330,h:230},
];
export function biomeAt(x, y) {
  if (x > 3180) return 'sea';
  if (Math.hypot(x - 590, y - 430) < 520) return 'snow';
  if (x > 2250 && y < 950) return 'desert';
  if (WHEAT.some(f => x > f.x && x < f.x + f.w && y > f.y && y < f.y + f.h)) return 'wheat';
  if (x < 800 && y > 1150) return 'pinewood';
  return 'meadow';
}
export function inWater(x, y) {
  if (x > 3220) return true;
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [ax, ay] = RIVER[i], [bx, by] = RIVER[i + 1];
    const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx-ax)**2 + (by-ay)**2), 0, 1);
    if (Math.hypot(x - (ax + (bx-ax)*t), y - (ay + (by-ay)*t)) < 52
        && !BRIDGES.some(b => Math.hypot(x-b.x, y-b.y) < 105)) return true;
  }
  return false;
}
