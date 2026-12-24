// Particles and floating text: dust behind the cart, sparks on hits, coin
// glints, heal crosses, level-up stars and damage numbers that pop and fade.
export function makeParticles() { return { bits: [], texts: [] }; }
export function burst(p, x, y, n, color, speed = 130, life = .6, size = 4, grav = 0) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = speed * (.3 + Math.random());
    p.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30,
      life: life * (.6 + Math.random() * .7), max: life, color, size: size * (.6 + Math.random()), grav }); }
}
export function floatText(p, x, y, text, color = '#fff8e7', size = 22) {
  p.texts.push({ x, y, text, color, size, life: 1.25 });
}
export function updateParticles(p, dt) {
  for (const b of p.bits) { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
    b.vy += (b.grav || 0) * dt; b.vx *= .92; }
  p.bits = p.bits.filter(b => b.life > 0);
  for (const t of p.texts) { t.life -= dt; t.y -= 42 * dt; }
  p.texts = p.texts.filter(t => t.life > 0);
}
export function drawParticles(ctx, p) {
  for (const b of p.bits) { ctx.globalAlpha = Math.max(0, b.life / b.max);
    ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(b.x, b.y, b.size, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.textAlign = 'center';
  for (const t of p.texts) { ctx.globalAlpha = Math.min(1, t.life * 1.6);
    ctx.font = `900 ${t.size}px system-ui,sans-serif`;
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(38,28,16,.85)';
    ctx.strokeText(t.text, t.x, t.y); ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); }
  ctx.globalAlpha = 1;
}
