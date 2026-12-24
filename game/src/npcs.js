// Townsfolk of Sunspire Vale: named wanderers with speech bubbles, plus the
// quest-givers (Elder Mara, Harbor Master Bram, Keeper Sella) who anchor the chain.
import { shadow } from './terrain.js';
import { rng } from './world-map.js';

const CAST = [
  ['Elder Mara', 900, 1395, '#9d4edd', 'The Sun Gem must shine again!', true],
  ['Baker Pip', 820, 1470, '#e07a5f', 'Fresh rolls, two coins!'],
  ['Smith Ada', 985, 1475, '#4361ee', 'Fine steel, fair prices.'],
  ['Fisher June', 865, 1560, '#2a9d8f', 'River trout are biting!'],
  ['Bard Theo', 950, 1565, '#ef476f', '♪ A song for the Vale ♪'],
  ['Miller Rosa', 1330, 1160, '#f4a261', 'Wind is perfect today.'],
  ['Innkeeper Hal', 1520, 1785, '#6a4c93', 'Beds, stew and stories!'],
  ['Harbor Master Bram', 2985, 1930, '#0077b6', 'Tide waits for no one.', true],
  ['Keeper Sella', 3260, 1660, '#e63946', 'My lamp went dark…', true],
  ['Guard Finn', 1750, 850, '#3d405b', 'Castle road is safe.'],
  ['Herbalist Wren', 700, 2050, '#588157', 'Berries ripen by the mill.'],
  ['Miner Cobb', 2520, 720, '#8d6e63', 'Ruins hide old gold.'],
  ['Child Lio', 790, 1380, '#ffd166', 'Race you to the fountain!'],
  ['Sailor Mae', 3080, 2020, '#118ab2', 'Sea breeze, best breeze.'],
];
export function makeNpcs() {
  const r = rng(77);
  return CAST.map(([name, x, y, color, line, quest], i) => ({
    name, x, y, homeX: x, homeY: y, color, line, quest: !!quest,
    tx: x, ty: y, wait: r() * 3, phase: r() * 9, face: 1, speed: 0, bubble: i % 3 === 0,
  }));
}
export function updateNpcs(npcs, dt, t) {
  for (const n of npcs) {
    const dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy);
    if (d < 8) { n.speed = 0; n.wait -= dt;
      if (n.wait <= 0) { const a = Math.random() * Math.PI * 2, rad = 40 + Math.random() * 110;
        n.tx = n.homeX + Math.cos(a) * rad; n.ty = n.homeY + Math.sin(a) * rad * .7;
        n.wait = 1.5 + Math.random() * 3; } }
    else { const sp = n.quest ? 26 : 52; n.speed = sp;
      n.x += dx / d * sp * dt; n.y += dy / d * sp * dt; n.face = dx >= 0 ? 1 : -1;
      n.phase += dt * 9; }
    n.bubble = ((t + n.phase) % 11) < 3.1;
  }
}
export function drawNpc(ctx, n, t) {
  shadow(ctx, n.x, n.y + 24, 22, 9);
  const bob = n.speed ? Math.abs(Math.sin(n.phase)) * 4 : Math.sin(t * 2 + n.phase) * 1.4;
  ctx.save(); ctx.translate(n.x, n.y - bob); ctx.scale(n.face, 1);
  const step = n.speed ? Math.sin(n.phase) * 10 : 0;
  ctx.strokeStyle = '#4a4238'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-5, 8); ctx.lineTo(-5 + step, 24);
  ctx.moveTo(6, 8); ctx.lineTo(6 - step, 24); ctx.stroke();
  ctx.fillStyle = n.color;
  ctx.beginPath(); ctx.moveTo(-17, 15); ctx.quadraticCurveTo(-20, -20, 0, -27);
  ctx.quadraticCurveTo(20, -20, 17, 15); ctx.quadraticCurveTo(0, 22, -17, 15); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(-17, 2, 34, 6);
  ctx.strokeStyle = '#f2c29b'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(13, -14); ctx.lineTo(20, 4 - step * .4);
  ctx.moveTo(-13, -14); ctx.lineTo(-20, 4 + step * .4); ctx.stroke();
  ctx.fillStyle = '#f2c29b'; ctx.beginPath(); ctx.arc(0, -39, 14.5, 0, 7); ctx.fill();
  ctx.fillStyle = n.quest ? '#e8e3d9' : '#4a3220';
  ctx.beginPath(); ctx.arc(0, -46, 14.5, Math.PI, 0); ctx.fill();
  if (n.quest) { ctx.fillStyle = '#ffd60a'; ctx.beginPath();
    ctx.moveTo(0, -78 + Math.sin(t * 3.4) * 4); ctx.lineTo(9, -62 + Math.sin(t * 3.4) * 4);
    ctx.lineTo(-9, -62 + Math.sin(t * 3.4) * 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a00'; ctx.font = '900 15px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('!', 0, -63 + Math.sin(t * 3.4) * 4); }
  ctx.fillStyle = '#263238';
  ctx.beginPath(); ctx.arc(5, -38, 2.2, 0, 7); ctx.arc(12, -38, 2.2, 0, 7); ctx.fill();
  ctx.restore();
  ctx.font = '800 15px system-ui,sans-serif'; ctx.textAlign = 'center';
  const w = ctx.measureText(n.name).width + 14;
  ctx.fillStyle = 'rgba(38,28,16,.72)';
  ctx.beginPath(); ctx.roundRect(n.x - w / 2, n.y - 92 - bob, w, 22, 7); ctx.fill();
  ctx.fillStyle = n.quest ? '#ffd166' : '#fff8e7';
  ctx.fillText(n.name, n.x, n.y - 76 - bob);
  if (n.bubble) {
    ctx.font = '700 15px system-ui,sans-serif';
    const bw = ctx.measureText(n.line).width + 20;
    ctx.fillStyle = 'rgba(255,253,245,.96)';
    ctx.beginPath(); ctx.roundRect(n.x - bw / 2, n.y - 128 - bob, bw, 27, 10); ctx.fill();
    ctx.beginPath(); ctx.moveTo(n.x - 7, n.y - 101 - bob); ctx.lineTo(n.x + 7, n.y - 101 - bob);
    ctx.lineTo(n.x, n.y - 90 - bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2e1c'; ctx.fillText(n.line, n.x, n.y - 109 - bob);
  }
}
