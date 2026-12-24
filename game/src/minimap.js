// Minimap and full-map overlay: the same geography as the world — biomes,
// river, roads, landmark icons, route line, legend and live dots for hero,
// townsfolk and monsters. If it is on the map, you can walk to it.
import { WORLD, LANDMARKS, ROADS, RIVER, WHEAT, clamp } from './world-map.js';
import { objectivePoint } from './quests.js';

function paintLand(ctx, x, y, w, h) {
  const sx = v => x + v / WORLD.w * w, sy = v => y + v / WORLD.h * h;
  ctx.fillStyle = '#679e57'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#eef6fb'; ctx.beginPath();
  ctx.ellipse(sx(590), sy(430), w * .15, h * .19, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9c46a'; ctx.beginPath();
  ctx.ellipse(sx(2900), sy(420), w * .18, h * .23, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#4e7d46'; ctx.beginPath();
  ctx.ellipse(sx(420), sy(1900), w * .16, h * .21, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#d9a441';
  for (const f of WHEAT) ctx.fillRect(sx(f.x), sy(f.y), f.w / WORLD.w * w, f.h / WORLD.h * h);
  ctx.fillStyle = '#0077b6'; ctx.fillRect(sx(3150), y, w - (sx(3150) - x), h);
  ctx.strokeStyle = '#3aa7c9'; ctx.lineWidth = Math.max(3, w * .014);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath(); RIVER.forEach(([px, py], i) =>
    i ? ctx.lineTo(sx(px), sy(py)) : ctx.moveTo(sx(px), sy(py))); ctx.stroke();
  ctx.strokeStyle = '#e8d5a3'; ctx.lineWidth = Math.max(2, w * .007);
  for (const road of ROADS) { ctx.beginPath();
    road.forEach(([px, py], i) => i ? ctx.lineTo(sx(px), sy(py)) : ctx.moveTo(sx(px), sy(py)));
    ctx.stroke(); }
  return { sx, sy };
}
function routeAndDots(ctx, G, sx, sy, big) {
  const target = objectivePoint(G.quest);
  ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = big ? 5 : 3.4;
  ctx.setLineDash([10, 8]); ctx.lineDashOffset = -G.t * 40;
  ctx.beginPath(); ctx.moveTo(sx(G.hero.x), sy(G.hero.y));
  ctx.lineTo(sx(target.x), sy(target.y)); ctx.stroke(); ctx.setLineDash([]);
  const pulse = 1 + Math.sin(G.t * 5) * .25;
  ctx.fillStyle = '#ffd60a'; ctx.save();
  ctx.translate(sx(target.x), sy(target.y)); ctx.rotate(Math.PI / 4);
  const s = (big ? 13 : 9) * pulse; ctx.fillRect(-s / 2, -s / 2, s, s); ctx.restore();
  ctx.fillStyle = '#80ed99';
  for (const n of G.npcs) { ctx.beginPath(); ctx.arc(sx(n.x), sy(n.y), big ? 4.5 : 3, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ef476f';
  for (const e of G.enemies) if (e.dead <= 0) {
    ctx.beginPath(); ctx.arc(sx(e.x), sy(e.y), big ? 5 : 3.4, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#f4a261'; ctx.beginPath();
  ctx.arc(sx(G.cart.x), sy(G.cart.y), big ? 6 : 4, 0, 7); ctx.fill();
  // Hero arrow.
  ctx.save(); ctx.translate(sx(G.hero.x), sy(G.hero.y));
  ctx.rotate(G.hero.inCart ? G.cart.angle : G.hero.angle);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1b4332'; ctx.lineWidth = 2;
  const r = big ? 15 : 11;
  ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(-r * .75, -r * .62);
  ctx.lineTo(-r * .4, 0); ctx.lineTo(-r * .75, r * .62); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.restore();
}
export function drawMinimap(ctx, G) {
  const x = 984, y = 14, w = 280, h = 202;
  ctx.fillStyle = 'rgba(26,32,28,.88)';
  ctx.beginPath(); ctx.roundRect(x - 8, y - 8, w + 16, h + 44, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.clip();
  const { sx, sy } = paintLand(ctx, x, y, w, h);
  for (const l of LANDMARKS) { ctx.fillStyle = 'rgba(38,28,16,.85)';
    ctx.beginPath(); ctx.arc(sx(l.x), sy(l.y), 10, 0, 7); ctx.fill();
    ctx.fillStyle = l.color; ctx.font = '900 12px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(l.icon, sx(l.x), sy(l.y) + 4); }
  routeAndDots(ctx, G, sx, sy, false);
  ctx.restore();
  ctx.fillStyle = '#ffe9a8'; ctx.font = '900 16px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('🗺 SUNSPIRE VALE', x + 2, y + h + 26);
  ctx.textAlign = 'right'; ctx.fillStyle = '#a7f3ea';
  ctx.fillText('M = full map', x + w - 2, y + h + 26);
}
export function drawFullMap(ctx, G) {
  ctx.fillStyle = 'rgba(20,28,24,.72)'; ctx.fillRect(0, 0, 1280, 720);
  const x = 90, y = 58, w = 830, h = 600;
  ctx.fillStyle = '#f3e5c3';
  ctx.beginPath(); ctx.roundRect(x - 18, y - 18, w + 36, h + 36, 18); ctx.fill();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip();
  const { sx, sy } = paintLand(ctx, x, y, w, h);
  routeAndDots(ctx, G, sx, sy, true);
  ctx.restore();
  for (const l of LANDMARKS) {
    ctx.fillStyle = 'rgba(38,28,16,.88)';
    ctx.beginPath(); ctx.arc(sx(l.x), sy(l.y), 17, 0, 7); ctx.fill();
    ctx.strokeStyle = l.color; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = l.color; ctx.font = '900 18px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(l.icon, sx(l.x), sy(l.y) + 6);
    ctx.font = '900 17px system-ui';
    const tw = ctx.measureText(l.name).width + 16;
    const lx = clamp(sx(l.x), x + tw / 2, x + w - tw / 2);
    ctx.fillStyle = 'rgba(255,250,235,.94)';
    ctx.beginPath(); ctx.roundRect(lx - tw / 2, sy(l.y) + 20, tw, 25, 8); ctx.fill();
    ctx.fillStyle = '#3a2e1c'; ctx.fillText(l.name, lx, sy(l.y) + 38);
  }
  // Legend panel.
  const lx = 962, ly = 58;
  ctx.fillStyle = 'rgba(26,32,28,.94)';
  ctx.beginPath(); ctx.roundRect(lx, ly, 256, 600, 16); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd166';
  ctx.font = '900 27px Georgia,serif'; ctx.fillText('VALE MAP', lx + 24, ly + 46);
  ctx.font = '700 17px system-ui'; ctx.fillStyle = '#d8f3dc';
  ctx.fillText('Golden route = quest', lx + 24, ly + 78);
  const rows = [['▶', '#ffffff', 'You'], ['◆', '#ffd60a', 'Objective'],
    ['●', '#80ed99', 'Townsfolk'], ['●', '#ef476f', 'Monsters'],
    ['●', '#f4a261', 'Horse-cart'], ['〰', '#3aa7c9', 'River + bridges'],
    ['═', '#e8d5a3', 'Roads'], ['♜', '#f4f1de', 'Castle'],
    ['⚓', '#90e0ef', 'Harbor'], ['☀', '#ffe45e', 'Lighthouse'],
    ['◆', '#caf0f8', 'Snow Shrine'], ['⌂', '#f4a261', 'Desert Ruin']];
  rows.forEach(([icon, color, text], i) => {
    ctx.fillStyle = color; ctx.font = '900 21px system-ui';
    ctx.fillText(icon, lx + 26, ly + 122 + i * 37);
    ctx.fillStyle = '#fff8e7'; ctx.font = '700 19px system-ui';
    ctx.fillText(text, lx + 64, ly + 122 + i * 37);
  });
  ctx.fillStyle = '#a7f3ea'; ctx.font = '900 18px system-ui';
  ctx.fillText('Press M to close', lx + 24, ly + 582);
}
