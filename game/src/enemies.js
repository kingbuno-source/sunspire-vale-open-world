// Wild things of the Vale: slimes in the pinewood, wolves on the east road,
// skeletons guarding ruin and shrine. Aggro, HP bars, loot and respawn included.
import { shadow } from './terrain.js';
import { rng, clamp } from './world-map.js';

const KINDS = {
  slime:    { hp: 30, dmg: 6,  speed: 62,  xp: 18, coins: 6,  r: 26, name: 'Slime' },
  wolf:     { hp: 46, dmg: 10, speed: 118, xp: 30, coins: 10, r: 30, name: 'Wolf' },
  skeleton: { hp: 64, dmg: 13, speed: 78,  xp: 46, coins: 16, r: 26, name: 'Skeleton' },
};
const SPAWNS = [
  ['slime', 640, 1960], ['slime', 760, 2140], ['slime', 540, 2260], ['slime', 1180, 1240],
  ['slime', 1560, 980], ['wolf', 2380, 1620], ['wolf', 2560, 1180], ['wolf', 1960, 2100],
  ['wolf', 820, 900], ['skeleton', 2520, 470], ['skeleton', 2730, 660], ['skeleton', 2620, 760],
  ['skeleton', 430, 330], ['skeleton', 760, 320], ['wolf', 2900, 1560], ['slime', 2050, 1180],
];
export function makeEnemies() {
  const r = rng(99);
  return SPAWNS.map(([kind, x, y], i) => ({ kind, x, y, homeX: x, homeY: y, id: i,
    ...KINDS[kind], maxHp: KINDS[kind].hp, tx: x, ty: y, wait: r() * 2,
    phase: r() * 9, face: 1, hurt: 0, attackCd: 0, dead: 0, aggro: false }));
}
export function updateEnemies(enemies, hero, dt, onHitHero) {
  for (const e of enemies) {
    if (e.dead > 0) { e.dead -= dt;
      if (e.dead <= 0) { e.hp = e.maxHp; e.x = e.homeX; e.y = e.homeY; e.aggro = false; }
      continue; }
    e.hurt = Math.max(0, e.hurt - dt); e.attackCd -= dt;
    const dh = Math.hypot(hero.x - e.x, hero.y - e.y);
    e.aggro = dh < 300 && !hero.inCart || (e.aggro && dh < 460);
    let tx, ty, sp;
    if (e.aggro) { tx = hero.x; ty = hero.y; sp = e.speed; }
    else { tx = e.tx; ty = e.ty; sp = e.speed * .35;
      if (Math.hypot(tx - e.x, ty - e.y) < 10) { e.wait -= dt;
        if (e.wait <= 0) { e.tx = e.homeX + (Math.random() - .5) * 260;
          e.ty = e.homeY + (Math.random() - .5) * 190; e.wait = 1 + Math.random() * 2.5; } } }
    const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
    if (d > (e.aggro ? 44 : 6)) { e.x += dx / d * sp * dt; e.y += dy / d * sp * dt;
      e.face = dx >= 0 ? 1 : -1; e.phase += dt * (e.kind === 'slime' ? 7 : 11); }
    if (e.aggro && dh < 58 && e.attackCd <= 0) { e.attackCd = .95; onHitHero(e); }
  }
}
function hpBar(ctx, e) {
  const w = 58, pct = clamp(e.hp / e.maxHp, 0, 1);
  ctx.fillStyle = 'rgba(20,16,10,.75)';
  ctx.beginPath(); ctx.roundRect(e.x - w / 2 - 2, e.y - 76, w + 4, 15, 5); ctx.fill();
  ctx.fillStyle = pct > .45 ? '#80ed99' : pct > .2 ? '#ffd166' : '#ef476f';
  ctx.fillRect(e.x - w / 2, e.y - 73, w * pct, 9);
  ctx.fillStyle = '#fff'; ctx.font = '900 11px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(`${e.name} ${Math.ceil(e.hp)}/${e.maxHp}`, e.x, e.y - 80);
}
export function drawEnemy(ctx, e, t) {
  if (e.dead > 0) return;
  shadow(ctx, e.x, e.y + 22, e.r, 10);
  const flash = e.hurt > 0;
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(e.face, 1);
  if (e.kind === 'slime') {
    const squash = 1 + Math.sin(e.phase) * .14;
    ctx.scale(2 - squash > 1.2 ? 1.1 : 1 / squash, squash);
    ctx.fillStyle = flash ? '#ffffff' : 'rgba(87,204,153,.92)';
    ctx.beginPath(); ctx.arc(0, -6, 30, Math.PI, 0);
    ctx.quadraticCurveTo(30, 18, 0, 18); ctx.quadraticCurveTo(-30, 18, -30, -6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.ellipse(-11, -24, 10, 6, -.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#17301f';
    ctx.beginPath(); ctx.arc(7, -12, 4, 0, 7); ctx.arc(19, -12, 4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#17301f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(13, -2, 6, .2, Math.PI - .6); ctx.stroke();
  } else if (e.kind === 'wolf') {
    const run = Math.sin(e.phase) * 12;
    ctx.strokeStyle = flash ? '#fff' : '#5d6874'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-18, 8); ctx.lineTo(-24 + run, 26);
    ctx.moveTo(16, 8); ctx.lineTo(22 - run, 26); ctx.stroke();
    ctx.fillStyle = flash ? '#ffffff' : '#77828e';
    ctx.beginPath(); ctx.ellipse(0, -6, 40, 21, 0, 0, 7); ctx.fill();
    ctx.fillStyle = flash ? '#fff' : '#98a4ae';
    ctx.beginPath(); ctx.ellipse(2, 2, 30, 13, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = flash ? '#fff' : '#5d6874'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-38, -14); ctx.quadraticCurveTo(-62, -26, -58, -2 + run * .5); ctx.stroke();
    ctx.fillStyle = flash ? '#ffffff' : '#77828e';
    ctx.beginPath(); ctx.arc(38, -20, 19, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(28, -34); ctx.lineTo(34, -52); ctx.lineTo(42, -36);
    ctx.moveTo(44, -36); ctx.lineTo(52, -52); ctx.lineTo(56, -32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = flash ? '#fff' : '#aeb8c0';
    ctx.beginPath(); ctx.ellipse(56, -12, 15, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(68, -15, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.arc(42, -24, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(54, -5); ctx.lineTo(58, 3); ctx.lineTo(62, -5); ctx.closePath(); ctx.fill();
  } else {
    const step = Math.sin(e.phase) * 10;
    ctx.strokeStyle = flash ? '#fff' : '#e8e3d9'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-5, 6); ctx.lineTo(-5 + step, 26);
    ctx.moveTo(6, 6); ctx.lineTo(6 - step, 26);
    ctx.moveTo(0, -24); ctx.lineTo(0, 8); ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) { ctx.beginPath();
      ctx.arc(0, -18 + i * 9, 15, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-4, -20); ctx.lineTo(-22, 0 + step * .5);
    ctx.moveTo(5, -20); ctx.lineTo(24, -8 - step * .5); ctx.stroke();
    ctx.strokeStyle = '#cfd4da'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(24, -8); ctx.lineTo(52, -26); ctx.stroke();
    ctx.fillStyle = flash ? '#ffffff' : '#f4f1de';
    ctx.beginPath(); ctx.arc(0, -42, 16, 0, 7); ctx.fill();
    ctx.fillRect(-9, -32, 18, 9);
    ctx.fillStyle = '#1b263b';
    ctx.beginPath(); ctx.arc(6, -43, 4.6, 0, 7); ctx.arc(-6, -43, 4.6, 0, 7); ctx.fill();
    ctx.fillStyle = '#ef476f';
    ctx.beginPath(); ctx.arc(6, -43, 2, 0, 7); ctx.arc(-6, -43, 2, 0, 7); ctx.fill();
    ctx.strokeStyle = '#9aa5ad'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) { ctx.beginPath();
      ctx.moveTo(i * 6, -32); ctx.lineTo(i * 6, -24); ctx.stroke(); }
  }
  ctx.restore();
  if (e.hp < e.maxHp || e.aggro) hpBar(ctx, e);
  if (e.aggro) { ctx.fillStyle = '#ef476f'; ctx.font = '900 24px system-ui';
    ctx.textAlign = 'center'; ctx.fillText('!', e.x, e.y - 88 + Math.sin(t * 6) * 3); }
}
