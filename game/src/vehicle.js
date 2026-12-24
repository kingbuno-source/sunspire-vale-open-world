// The horse-cart: press E to hitch up and cross the Vale at triple walking
// pace. Speedometer, dust, parcel cargo and a very patient horse included.
import { shadow } from './terrain.js';

export function makeCart() {
  return { x: 1085, y: 1620, angle: -.35, speed: 0, wheel: 0, hasParcel: false };
}
export function drawCart(ctx, cart, hero, t) {
  shadow(ctx, cart.x, cart.y + 34, 105, 22);
  ctx.save(); ctx.translate(cart.x, cart.y); ctx.rotate(cart.angle);
  // Horse ahead of the shafts.
  const trot = Math.abs(cart.speed) > 8 ? Math.sin(t * 11) * 13 : 0;
  ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(88, 8); ctx.lineTo(82 + trot, 34); ctx.moveTo(112, 8); ctx.lineTo(118 - trot, 34);
  ctx.moveTo(88, -8); ctx.lineTo(82 - trot, -32); ctx.moveTo(112, -8); ctx.lineTo(118 + trot, -32);
  ctx.stroke();
  ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.ellipse(100, 0, 44, 23, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#a06a3c'; ctx.beginPath(); ctx.ellipse(104, -4, 34, 16, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(140, -8); ctx.rotate(.5);
  ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.ellipse(16, 0, 26, 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3825'; ctx.beginPath(); ctx.ellipse(2, -10, 20, 8, .4, 0, 7); ctx.fill();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(22, -4, 3.4, 0, 7); ctx.arc(40, 3, 3, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-2, -12); ctx.lineTo(4, -26); ctx.lineTo(10, -12); ctx.closePath();
  ctx.fillStyle = '#8a5a34'; ctx.fill(); ctx.restore();
  ctx.strokeStyle = '#5a3825'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(58, -4); ctx.quadraticCurveTo(38, 4, 44, 26 + trot * .4); ctx.stroke();
  ctx.fillStyle = '#b23a48'; ctx.fillRect(82, -20, 38, 12); // saddle blanket
  // Shafts and wagon bed.
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(62, -16); ctx.lineTo(6, -24); ctx.moveTo(62, 16); ctx.lineTo(6, 24); ctx.stroke();
  ctx.fillStyle = '#a9743f'; ctx.fillRect(-86, -38, 104, 76);
  ctx.fillStyle = '#c98d54'; ctx.fillRect(-86, -38, 104, 12); ctx.fillRect(-86, 26, 104, 12);
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 3;
  for (let x = -70; x < 16; x += 17) { ctx.beginPath(); ctx.moveTo(x, -38); ctx.lineTo(x, 38); ctx.stroke(); }
  // Cargo: barrels, sacks, and the quest parcel when carried.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.arc(-62, -16, 16, 0, 7); ctx.arc(-62, 16, 16, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5a3825'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-62, -16, 16, 0, 7); ctx.arc(-62, 16, 16, 0, 7); ctx.stroke();
  ctx.fillStyle = '#e9dcc0'; ctx.beginPath(); ctx.ellipse(-28, 14, 19, 14, .4, 0, 7); ctx.fill();
  if (cart.hasParcel) {
    ctx.fillStyle = '#f4a261'; ctx.fillRect(-44, -30, 38, 30);
    ctx.strokeStyle = '#b23a48'; ctx.lineWidth = 4;
    ctx.strokeRect(-44, -30, 38, 30);
    ctx.beginPath(); ctx.moveTo(-25, -30); ctx.lineTo(-25, 0); ctx.moveTo(-44, -15); ctx.lineTo(-6, -15); ctx.stroke();
    ctx.fillStyle = '#fff8e7'; ctx.fillRect(-36, -26, 20, 12);
    ctx.fillStyle = '#7a4a00'; ctx.font = '900 10px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('HARBOR', -25, -16);
  }
  // Driver's bench; hero sits here while driving.
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(14, -34, 16, 68);
  if (hero.inCart) {
    ctx.fillStyle = '#2a9d8f'; ctx.beginPath(); ctx.arc(24, 0, 19, 0, 7); ctx.fill();
    ctx.fillStyle = '#e9c46a'; ctx.fillRect(10, -4, 28, 7);
    ctx.fillStyle = '#f2c29b'; ctx.beginPath(); ctx.arc(27, -2, 12.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a3825'; ctx.beginPath(); ctx.arc(24, -6, 12.5, Math.PI * .6, Math.PI * 1.7); ctx.fill();
    ctx.fillStyle = '#ffd60a'; ctx.fillRect(16, -15, 22, 5);
    ctx.strokeStyle = '#f2c29b'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(32, -10); ctx.lineTo(52, -16);
    ctx.moveTo(32, 8); ctx.lineTo(52, 14); ctx.stroke();
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(52, -16); ctx.lineTo(132, -18);
    ctx.moveTo(52, 14); ctx.lineTo(132, 8); ctx.stroke();
  }
  // Wheels with spokes, spinning with speed.
  for (const wy of [-44, 44]) {
    ctx.save(); ctx.translate(-34, wy); ctx.rotate(cart.wheel);
    ctx.fillStyle = '#5a3825'; ctx.beginPath(); ctx.arc(0, 0, 25, 0, 7); ctx.fill();
    ctx.fillStyle = '#c98d54'; ctx.beginPath(); ctx.arc(0, 0, 19, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * -18, Math.sin(a) * -18);
      ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); ctx.stroke(); }
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, 7); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // Floating prompt / speed tag.
  ctx.font = '900 17px system-ui,sans-serif'; ctx.textAlign = 'center';
  const text = hero.inCart ? `🐴 CART ${Math.abs(Math.round(cart.speed / 9))} km/h`
    : '🐴 HORSE-CART · E to drive';
  const w = ctx.measureText(text).width + 20;
  ctx.fillStyle = 'rgba(58,40,18,.85)';
  ctx.beginPath(); ctx.roundRect(cart.x - w / 2, cart.y - 104, w, 28, 9); ctx.fill();
  ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.fillText(text, cart.x, cart.y - 84);
}
