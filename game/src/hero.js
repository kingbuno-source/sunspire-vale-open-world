// The hero of Sunspire Vale: a cloaked ranger drawn in code, with walk cycle,
// sword swing arc, dash trail and a name plate so frames always read clearly.
import { shadow } from './terrain.js';

export function makeHero() {
  return { x: 900, y: 1585, vx: 0, vy: 0, face: 1, angle: -Math.PI / 2,
    hp: 100, maxHp: 100, mana: 50, maxMana: 50, stamina: 100, level: 1, xp: 0,
    coins: 24, speed: 0, walkPhase: 0, swing: 0, hurt: 0, dash: 0, inCart: false,
    inventory: [
      { id: 'potion', name: 'Potion', icon: '🧪', count: 3 },
      { id: 'key', name: 'Brass Key', icon: '🗝', count: 1 },
      { id: 'map', name: 'Vale Map', icon: '🗺', count: 1 },
      { id: 'gem', name: 'Sun Gem', icon: '◆', count: 0 },
      { id: 'bread', name: 'Bread', icon: '🍞', count: 2 },
      { id: 'torch', name: 'Torch', icon: '🔥', count: 1 },
    ] };
}
export function drawHero(ctx, h, t) {
  if (h.inCart) return; // seated in the cart, drawn by vehicle.js
  shadow(ctx, h.x, h.y + 26, 26, 10);
  const moving = h.speed > 12, bob = moving ? Math.abs(Math.sin(h.walkPhase)) * 5 : Math.sin(t * 2.4) * 1.6;
  const flash = h.hurt > 0 && (t * 18 | 0) % 2 === 0;
  ctx.save(); ctx.translate(h.x, h.y - bob); ctx.scale(h.face, 1);
  // Legs and boots.
  const step = moving ? Math.sin(h.walkPhase) * 13 : 0;
  ctx.strokeStyle = '#3d405b'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(-6 + step, 26);
  ctx.moveTo(7, 8); ctx.lineTo(7 - step, 26); ctx.stroke();
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(-13 + step, 23, 15, 7); ctx.fillRect(1 - step, 23, 15, 7);
  // Cloak and tunic.
  ctx.fillStyle = flash ? '#ffffff' : '#2a9d8f';
  ctx.beginPath(); ctx.moveTo(-19, 16); ctx.quadraticCurveTo(-24, -22, 0, -30);
  ctx.quadraticCurveTo(24, -22, 19, 16); ctx.quadraticCurveTo(0, 24, -19, 16); ctx.fill();
  ctx.fillStyle = flash ? '#ffe9a8' : '#e9c46a'; ctx.fillRect(-19, 4, 38, 7);
  ctx.fillStyle = '#264653'; ctx.fillRect(-4, -26, 8, 30);
  // Shield arm.
  ctx.fillStyle = '#4361ee'; ctx.beginPath();
  ctx.moveTo(-24, -18); ctx.lineTo(-10, -22); ctx.lineTo(-11, 8); ctx.lineTo(-24, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(-17, -8, 5, 0, 7); ctx.fill();
  // Sword arm; swing sweeps a bright arc.
  const swingA = h.swing > 0 ? -2.1 + (1 - h.swing / .28) * 2.6 : .55;
  ctx.save(); ctx.translate(15, -16); ctx.rotate(swingA);
  ctx.strokeStyle = '#f2c29b'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, 4); ctx.stroke();
  ctx.strokeStyle = '#dfe6ec'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(13, 4); ctx.lineTo(52, 4); ctx.stroke();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(15, -6); ctx.lineTo(15, 14); ctx.stroke();
  ctx.restore();
  if (h.swing > 0) { ctx.strokeStyle = 'rgba(255,240,170,.85)'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(8, -14, 62, -1.9 + (1 - h.swing / .28) * 2.2,
      -1.1 + (1 - h.swing / .28) * 2.2); ctx.stroke(); }
  // Head, hair, circlet.
  ctx.fillStyle = flash ? '#ffffff' : '#f2c29b';
  ctx.beginPath(); ctx.arc(0, -42, 16, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3825'; ctx.beginPath(); ctx.arc(0, -50, 16, Math.PI, 0); ctx.fill();
  ctx.fillRect(-16, -52, 7, 22);
  ctx.fillStyle = '#ffd60a'; ctx.fillRect(-15, -54, 30, 6);
  ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(0, -51, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#263238';
  ctx.beginPath(); ctx.arc(6, -41, 2.4, 0, 7); ctx.arc(13, -41, 2.4, 0, 7); ctx.fill();
  ctx.restore();
  // Name plate.
  ctx.font = '900 17px system-ui,sans-serif'; ctx.textAlign = 'center';
  const label = `★ YOU · Lv ${h.level}`;
  const w = ctx.measureText(label).width + 18;
  ctx.fillStyle = 'rgba(20,40,38,.82)';
  ctx.beginPath(); ctx.roundRect(h.x - w / 2, h.y - 98 - bob, w, 26, 8); ctx.fill();
  ctx.strokeStyle = '#2a9d8f'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#a7f3ea'; ctx.fillText(label, h.x, h.y - 79 - bob);
}
