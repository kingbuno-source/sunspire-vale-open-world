// Sunspire Vale v2 — living-world layer: companion fox, combo chain,
// rotating world events and atmosphere (birds, lanterns, pollen, rays).
export const EVENTS = [
  { icon: '🏮', name: 'Lantern Festival', text: 'Market Town lanterns lit — talk to townsfolk for +XP' },
  { icon: '☄', name: 'Dawn Comet', text: 'A comet streaks the Vale — spells cost half mana' },
  { icon: '🐺', name: 'Wolf Moon Rising', text: 'Wolves roam bolder — double coins from beasts' },
  { icon: '🌾', name: 'Harvest Fair', text: 'Bread and potions restore double at the fair' },
  { icon: '⚓', name: 'Harbor Market Day', text: 'Bram pays bonus coins for parcels today' },
];
export function makeEvents() {
  return { idx: 0, timer: 75, combo: 0, comboTimer: 0, bestCombo: 0,
    fox: { x: 830, y: 1540, angle: 0, phase: 0, hearts: 0 } };
}
export function updateEvents(ev, hero, dt, toast) {
  ev.timer -= dt;
  if (ev.timer <= 0) {
    ev.timer = 75; ev.idx = (ev.idx + 1) % EVENTS.length;
    const e = EVENTS[ev.idx];
    toast(`${e.icon} World event: ${e.name}`);
  }
  if (ev.comboTimer > 0) { ev.comboTimer -= dt; if (ev.comboTimer <= 0) ev.combo = 0; }
  // Fox companion trails the hero, darting to catch up, hearts when close.
  const f = ev.fox, dx = hero.x - 54 - f.x, dy = hero.y + 30 - f.y;
  const d = Math.hypot(dx, dy);
  if (d > 26) {
    const sp = Math.min(430, 130 + d * 2.2);
    f.x += dx / d * sp * dt; f.y += dy / d * sp * dt;
    f.angle = Math.atan2(dy, dx); f.phase += dt * 13;
  } else f.phase += dt * 2;
  f.hearts += dt;
}
export function bumpCombo(ev) {
  ev.combo++; ev.comboTimer = 3.2;
  ev.bestCombo = Math.max(ev.bestCombo, ev.combo);
  return ev.combo;
}
export function drawFox(ctx, ev, t) {
  const f = ev.fox, bob = Math.abs(Math.sin(f.phase)) * 5;
  ctx.save(); ctx.translate(f.x, f.y - bob);
  ctx.fillStyle = 'rgba(60,35,10,.28)';
  ctx.beginPath(); ctx.ellipse(0, 16 + bob, 26, 7, 0, 0, 7); ctx.fill();
  const flip = Math.cos(f.angle) < 0 ? -1 : 1; ctx.scale(flip, 1);
  // Tail with white tip, wagging.
  const wag = Math.sin(t * 7) * 6;
  ctx.strokeStyle = '#e76f51'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-20, -6); ctx.quadraticCurveTo(-42, -14 + wag, -50, -2 + wag); ctx.stroke();
  ctx.strokeStyle = '#fff3e2'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-44, -6 + wag); ctx.lineTo(-52, -1 + wag); ctx.stroke();
  // Body, legs, head, ears, muzzle.
  ctx.fillStyle = '#f4845f';
  ctx.beginPath(); ctx.ellipse(0, -8, 27, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3e2';
  ctx.beginPath(); ctx.ellipse(4, -2, 17, 9, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#d95d39'; ctx.lineWidth = 6;
  for (const lx of [-16, 14]) {
    const sw = Math.sin(f.phase + (lx > 0 ? 0 : Math.PI)) * 7;
    ctx.beginPath(); ctx.moveTo(lx, 4); ctx.lineTo(lx + sw, 17); ctx.stroke();
  }
  ctx.fillStyle = '#f4845f';
  ctx.beginPath(); ctx.arc(27, -20, 15, 0, 7); ctx.fill();
  for (const ex of [18, 33]) {
    ctx.beginPath(); ctx.moveTo(ex - 6, -30); ctx.lineTo(ex, -46); ctx.lineTo(ex + 7, -29);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a2e1d';
    ctx.beginPath(); ctx.moveTo(ex - 3, -31); ctx.lineTo(ex, -41); ctx.lineTo(ex + 4, -30);
    ctx.closePath(); ctx.fill(); ctx.fillStyle = '#f4845f';
  }
  ctx.fillStyle = '#fff3e2';
  ctx.beginPath(); ctx.ellipse(38, -15, 10, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2b1a12';
  ctx.beginPath(); ctx.arc(46, -17, 3.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(30, -23, 3, 0, 7); ctx.fill();
  // Teal scarf marking the companion.
  ctx.strokeStyle = '#2a9d8f'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(15, -12); ctx.quadraticCurveTo(24, -4, 33, -11); ctx.stroke();
  ctx.restore();
  if (f.hearts % 2.4 < .9) {
    ctx.font = '17px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('♥', f.x + 20, f.y - 52 - (f.hearts % 2.4) * 16);
  }
  ctx.font = '900 13px system-ui'; ctx.textAlign = 'center';
  const label = '🦊 Ember';
  const w = ctx.measureText(label).width + 16;
  ctx.fillStyle = 'rgba(58,30,10,.82)';
  ctx.beginPath(); ctx.roundRect(f.x - w / 2, f.y - 78, w, 21, 8); ctx.fill();
  ctx.fillStyle = '#ffd9b3'; ctx.fillText(label, f.x, f.y - 63);
}
export function drawAtmosphere(ctx, cam, t, eventIdx) {
  // Drifting pollen / fireflies across the viewport.
  for (let i = 0; i < 46; i++) {
    const x = cam.x + ((i * 197 + t * (14 + i % 5 * 6)) % 1340) - 30;
    const y = cam.y + ((i * 149 + Math.sin(t * .8 + i) * 26) % 760) - 20;
    const tw = .35 + .65 * Math.abs(Math.sin(t * 1.7 + i * 1.3));
    ctx.fillStyle = `rgba(255,224,130,${.5 * tw})`;
    ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
  }
  // Bird flock crossing the sky in a loose V.
  const bx = cam.x + ((t * 46) % 1700) - 220, by = cam.y + 96 + Math.sin(t * .6) * 22;
  ctx.strokeStyle = 'rgba(43,42,66,.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const ox = -Math.abs(i - 3) * 34, oy = Math.abs(i - 3) * 17;
    const flap = Math.sin(t * 9 + i * 1.4) * 6;
    ctx.beginPath();
    ctx.moveTo(bx + ox - 13, by + oy - flap);
    ctx.quadraticCurveTo(bx + ox, by + oy + 5, bx + ox + 13, by + oy - flap);
    ctx.stroke();
  }
  // Festival lanterns strung in the air during the lantern event.
  if (eventIdx === 0) {
    for (let i = 0; i < 14; i++) {
      const x = cam.x + 70 + i * 88, sway = Math.sin(t * 1.6 + i) * 9;
      const y = cam.y + 128 + (i % 3) * 34 + Math.cos(t * 1.3 + i) * 5;
      ctx.strokeStyle = 'rgba(90,55,20,.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y - 44); ctx.lineTo(x + sway, y - 14); ctx.stroke();
      const glow = ctx.createRadialGradient(x + sway, y, 2, x + sway, y, 34);
      glow.addColorStop(0, 'rgba(255,190,90,.8)'); glow.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x + sway, y, 34, 0, 7); ctx.fill();
      ctx.fillStyle = i % 2 ? '#ef476f' : '#ffb703';
      ctx.beginPath(); ctx.ellipse(x + sway, y, 13, 16, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.ellipse(x + sway, y, 6, 10, 0, 0, 7); ctx.fill();
    }
  }
  // Comet streak during the comet event.
  if (eventIdx === 1) {
    const cx = cam.x + 1180 - (t * 130 % 900), cy = cam.y + 70 + (t * 130 % 900) * .28;
    const grad = ctx.createLinearGradient(cx, cy, cx + 190, cy - 54);
    grad.addColorStop(0, 'rgba(255,255,255,.95)'); grad.addColorStop(1, 'rgba(140,220,255,0)');
    ctx.strokeStyle = grad; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 190, cy - 54); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 7); ctx.fill();
  }
}
export function drawEventTicker(ctx, ev) {
  const e = EVENTS[ev.idx];
  const mins = Math.max(0, Math.ceil(ev.timer));
  const text = `${e.icon} ${e.name} · ${e.text} · ${mins}s`;
  ctx.font = '800 16px system-ui'; ctx.textAlign = 'center';
  const w = Math.min(880, ctx.measureText(text).width + 44);
  ctx.fillStyle = 'rgba(38,26,54,.88)';
  ctx.beginPath(); ctx.roundRect(640 - w / 2, 158, w, 32, 16); ctx.fill();
  ctx.strokeStyle = '#c77dff'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#f3e8ff'; ctx.fillText(text, 640, 180);
  if (ev.combo >= 2) {
    const scale = 1 + Math.min(.35, ev.combo * .04);
    ctx.save(); ctx.translate(1108, 292); ctx.scale(scale, scale); ctx.rotate(-.06);
    ctx.font = '900 30px system-ui'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(90,30,0,.88)';
    ctx.beginPath(); ctx.roundRect(-86, -34, 172, 62, 16); ctx.fill();
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffe45e'; ctx.fillText(`🔥 ×${ev.combo} COMBO`, 0, 8);
    ctx.restore();
  }
}
