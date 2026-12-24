// Terrain and architecture: biomes, river, roads, town, castle, lighthouse,
// windmill, harbor, shrine and ruin — all drawn in code, golden-hour palette.
import { WORLD, LANDMARKS, ROADS, RIVER, BRIDGES, HOUSES, STALLS, PINES, OAKS,
         ROCKS, FLOWERS, TUFTS, WHEAT, clamp } from './world-map.js';

export function shadow(ctx, x, y, rx, ry = rx * .32) {
  ctx.fillStyle = 'rgba(43,32,18,.28)';
  ctx.beginPath(); ctx.ellipse(x + rx * .35, y, rx, ry, 0, 0, 7); ctx.fill();
}
function blob(ctx, x, y, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath();
  for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2;
    const rr = r * (1 + .16 * Math.sin(a * 3 + x * .01));
    const px = x + Math.cos(a) * rr * 1.25, py = y + Math.sin(a) * rr * .8;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath(); ctx.fill();
}
export function drawGround(ctx, cam, t) {
  const g = ctx.createLinearGradient(0, cam.y, 0, cam.y + 720);
  g.addColorStop(0, '#7fb069'); g.addColorStop(.55, '#679e57'); g.addColorStop(1, '#588c4b');
  ctx.fillStyle = g; ctx.fillRect(cam.x, cam.y, 1280, 720);
  blob(ctx, 590, 430, 540, '#eef6fb'); blob(ctx, 590, 430, 420, '#e2eef7');       // snow hill
  blob(ctx, 2900, 420, 620, '#e9c46a'); blob(ctx, 2900, 420, 470, '#e3b959');     // desert
  blob(ctx, 420, 1900, 560, '#4e7d46'); blob(ctx, 2650, 1200, 420, '#5d9153');   // woods floor
  blob(ctx, 1750, 620, 330, '#8fbc72'); blob(ctx, 900, 1450, 360, '#86b468');    // castle/town lawns
  for (const f of WHEAT) {                                                        // wheat fields
    ctx.fillStyle = '#e9c46a'; ctx.fillRect(f.x, f.y, f.w, f.h);
    ctx.strokeStyle = 'rgba(176,125,32,.55)'; ctx.lineWidth = 3;
    for (let x = f.x + 14; x < f.x + f.w; x += 26) {
      ctx.beginPath(); ctx.moveTo(x, f.y + 8); ctx.lineTo(x + 8, f.y + f.h - 8); ctx.stroke(); }
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 6; ctx.strokeRect(f.x, f.y, f.w, f.h);
  }
  // Sea with drifting wave strokes.
  const sea = ctx.createLinearGradient(3150, 0, 3600, 0);
  sea.addColorStop(0, '#48cae4'); sea.addColorStop(1, '#0077b6');
  ctx.fillStyle = sea; ctx.fillRect(3150, -80, 530, WORLD.h + 160);
  ctx.fillStyle = '#f4e3b2'; ctx.fillRect(3136, -80, 26, WORLD.h + 160);
  ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 3;
  for (let i = 0; i < 46; i++) { const x = 3200 + (i * 173) % 360, y = (i * 211 + t * 14) % 2600;
    ctx.beginPath(); ctx.arc(x, y, 20, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); }
  // River: sandy bank, blue body, moving sparkle.
  for (const [w, c] of [[128, '#e6d29a'], [104, '#3aa7c9'], [70, '#55c2e0']]) {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath(); RIVER.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 4; ctx.setLineDash([26, 44]);
  ctx.lineDashOffset = -t * 60;
  ctx.beginPath(); RIVER.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  ctx.setLineDash([]);
  // Roads: packed earth with pale centre dashes.
  for (const road of ROADS) for (const [w, c, dash] of [[54, '#c9a86a', null], [40, '#dec08a', null], [4, '#fff3d6', [22, 30]]]) {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.setLineDash(dash || []);
    ctx.beginPath(); road.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  }
  ctx.setLineDash([]);
  // Town plaza.
  ctx.fillStyle = '#d8c49a'; ctx.beginPath(); ctx.ellipse(900, 1460, 205, 150, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#b39b6d'; ctx.lineWidth = 5;
  for (const r of [60, 115, 170]) { ctx.beginPath(); ctx.ellipse(900, 1460, r * 1.25, r * .92, 0, 0, 7); ctx.stroke(); }
  // Scatter detail inside the camera view only.
  const view = p => p.x > cam.x - 60 && p.x < cam.x + 1340 && p.y > cam.y - 60 && p.y < cam.y + 780;
  ctx.lineWidth = 2.4;
  for (const p of TUFTS) if (view(p)) { ctx.strokeStyle = p.v > .5 ? '#4c7a3f' : '#8fbc72';
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 5, p.y - 11 * p.s);
    ctx.moveTo(p.x + 4, p.y); ctx.lineTo(p.x + 8, p.y - 13 * p.s); ctx.stroke(); }
  const petal = ['#ff8fab', '#ffd166', '#ffffff', '#c77dff', '#ff9770'];
  for (const p of FLOWERS) if (view(p)) { ctx.fillStyle = petal[(p.v * 5) | 0];
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.4 * p.s, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, 7); ctx.fill(); }
  for (const p of ROCKS) if (view(p)) { shadow(ctx, p.x, p.y + 8, 22 * p.s);
    ctx.fillStyle = '#9aa5ad'; ctx.beginPath();
    ctx.moveTo(p.x - 24 * p.s, p.y + 10); ctx.lineTo(p.x - 10 * p.s, p.y - 18 * p.s);
    ctx.lineTo(p.x + 14 * p.s, p.y - 24 * p.s); ctx.lineTo(p.x + 26 * p.s, p.y + 10);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c3ccd2'; ctx.beginPath();
    ctx.moveTo(p.x - 10 * p.s, p.y - 18 * p.s); ctx.lineTo(p.x + 14 * p.s, p.y - 24 * p.s);
    ctx.lineTo(p.x + 8 * p.s, p.y - 2); ctx.closePath(); ctx.fill(); }
}
function pine(ctx, p) {
  shadow(ctx, p.x, p.y + 6, 30 * p.s);
  ctx.fillStyle = '#6b4226'; ctx.fillRect(p.x - 5 * p.s, p.y - 14 * p.s, 10 * p.s, 20 * p.s);
  const greens = ['#2d6a4f', '#40916c', '#52b788'];
  greens.forEach((c, i) => { const w = (46 - i * 11) * p.s, y = p.y - (18 + i * 30) * p.s;
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(p.x - w, y); ctx.lineTo(p.x, y - 52 * p.s); ctx.lineTo(p.x + w, y);
    ctx.closePath(); ctx.fill(); });
}
function oak(ctx, p, t) {
  shadow(ctx, p.x, p.y + 8, 38 * p.s);
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(p.x - 6 * p.s, p.y - 26 * p.s, 12 * p.s, 32 * p.s);
  const sway = Math.sin(t * 1.3 + p.x) * 2;
  for (const [dx, dy, r, c] of [[-26,-52,30,'#527a3a'],[26,-52,30,'#5d8a42'],[0,-82,38,'#679e4e'],[0,-56,30,'#7fb069']]) {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.arc(p.x + dx * p.s + sway, p.y + dy * p.s, r * p.s, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#e63946';
  for (let i = 0; i < 5; i++) { ctx.beginPath();
    ctx.arc(p.x + Math.sin(i * 2.4 + p.x) * 30 * p.s, p.y - (48 + (i * 13) % 42) * p.s, 4, 0, 7); ctx.fill(); }
}
export function drawTrees(ctx, cam, t) {
  const view = p => p.x > cam.x - 90 && p.x < cam.x + 1370 && p.y > cam.y - 60 && p.y < cam.y + 840;
  for (const p of PINES) if (view(p)) pine(ctx, p);
  for (const p of OAKS) if (view(p)) oak(ctx, p, t);
}
function house(ctx, [x, y, w, h, roof], t) {
  shadow(ctx, x + w / 2, y + h + 6, w * .62, 18);
  ctx.fillStyle = '#f7ead1'; ctx.fillRect(x, y + h * .32, w, h * .68);
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3; ctx.strokeRect(x, y + h * .32, w, h * .68);
  ctx.fillStyle = roof; ctx.beginPath();
  ctx.moveTo(x - 12, y + h * .38); ctx.lineTo(x + w / 2, y - h * .34); ctx.lineTo(x + w + 12, y + h * .38);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath();
  ctx.moveTo(x + w / 2, y - h * .34); ctx.lineTo(x + w + 12, y + h * .38); ctx.lineTo(x + w / 2, y + h * .38);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x + w * .42, y + h * .58, w * .17, h * .42);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x + w * .12, y + h * .5, w * .16, h * .2);
  ctx.fillRect(x + w * .72, y + h * .5, w * .16, h * .2);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2;
  ctx.strokeRect(x + w * .12, y + h * .5, w * .16, h * .2);
  ctx.strokeRect(x + w * .72, y + h * .5, w * .16, h * .2);
  // Chimney smoke puffs.
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 3; i++) { const ph = (t * .35 + i / 3 + x * .001) % 1;
    ctx.beginPath(); ctx.arc(x + w * .78 + ph * 16, y - h * .2 - ph * 44, 6 + ph * 9, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#9b6b4a'; ctx.fillRect(x + w * .72, y - h * .24, 13, 24);
}
function stall(ctx, [x, y, c]) {
  shadow(ctx, x, y + 34, 52, 14);
  ctx.fillStyle = '#a9743f'; ctx.fillRect(x - 46, y, 92, 34);
  ctx.fillStyle = '#c98d54'; ctx.fillRect(x - 46, y, 92, 9);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#fff8e7' : c;
    ctx.beginPath(); ctx.moveTo(x - 54 + i * 18, y - 6); ctx.lineTo(x - 36 + i * 18, y - 6);
    ctx.lineTo(x - 28 + i * 15, y - 44); ctx.lineTo(x - 44 + i * 15, y - 44); ctx.closePath(); ctx.fill(); }
  const goods = ['#e63946', '#ffd166', '#7fb069', '#f4845f'];
  for (let i = 0; i < 8; i++) { ctx.fillStyle = goods[i % 4];
    ctx.beginPath(); ctx.arc(x - 36 + i * 10, y + 18 + (i % 2) * 8, 5.5, 0, 7); ctx.fill(); }
}
function label(ctx, text, x, y, color = '#fff8e7', size = 21) {
  ctx.font = `900 ${size}px system-ui,sans-serif`; ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = 'rgba(38,28,16,.78)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - size - 8, w, size + 14, 9); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = color; ctx.fillText(text, x, y + 2);
}
export function drawStructures(ctx, cam, t, state) {
  for (const h of HOUSES) if (h[0] > cam.x - 260 && h[0] < cam.x + 1500) house(ctx, h, t);
  for (const s of STALLS) stall(ctx, s);
  // Bridges: planks and rails over the river.
  for (const b of BRIDGES) {
    shadow(ctx, b.x, b.y + 26, 120, 20);
    ctx.fillStyle = '#a9743f'; ctx.fillRect(b.x - 125, b.y - 34, 250, 68);
    ctx.fillStyle = '#c98d54';
    for (let x = b.x - 120; x < b.x + 120; x += 20) ctx.fillRect(x, b.y - 32, 15, 64);
    ctx.fillStyle = '#7a4a21'; ctx.fillRect(b.x - 125, b.y - 42, 250, 9); ctx.fillRect(b.x - 125, b.y + 33, 250, 9);
    for (let x = b.x - 118; x < b.x + 125; x += 34) { ctx.fillRect(x, b.y - 52, 8, 22); ctx.fillRect(x, b.y + 30, 8, 22); }
  }
  // Castle with twin flagged towers.
  const cx = 1750, cy = 620;
  shadow(ctx, cx, cy + 108, 190, 30);
  ctx.fillStyle = '#cfd4da'; ctx.fillRect(cx - 150, cy - 60, 300, 165);
  ctx.fillStyle = '#aeb6bf';
  for (let x = cx - 150; x < cx + 150; x += 38) ctx.fillRect(x, cy - 88, 24, 30);
  for (const dx of [-165, 165]) {
    ctx.fillStyle = '#dde3e8'; ctx.fillRect(cx + dx - 42, cy - 165, 84, 270);
    ctx.fillStyle = '#4361ee'; ctx.beginPath();
    ctx.moveTo(cx + dx - 56, cy - 165); ctx.lineTo(cx + dx, cy - 255); ctx.lineTo(cx + dx + 56, cy - 165);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx + dx, cy - 255); ctx.lineTo(cx + dx, cy - 292); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.beginPath();
    const wave = Math.sin(t * 5 + dx) * 5;
    ctx.moveTo(cx + dx, cy - 292); ctx.lineTo(cx + dx + 42, cy - 282 + wave); ctx.lineTo(cx + dx, cy - 270);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(cx + dx - 10, cy - 120, 20, 34);
  }
  ctx.fillStyle = '#5a4632'; ctx.beginPath(); ctx.arc(cx, cy + 105, 42, Math.PI, 0); ctx.fillRect(cx - 42, cy + 60, 84, 45); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(cx, cy - 18, 26, 0, 7); ctx.fill();
  ctx.fillStyle = '#b23a48'; ctx.font = '900 30px system-ui'; ctx.textAlign = 'center'; ctx.fillText('☀', cx, cy - 7);
  // Windmill with turning sails.
  const wx = 1330, wy = 1040;
  shadow(ctx, wx, wy + 92, 84, 20);
  ctx.fillStyle = '#f7ead1'; ctx.beginPath();
  ctx.moveTo(wx - 58, wy + 95); ctx.lineTo(wx - 34, wy - 105); ctx.lineTo(wx + 34, wy - 105); ctx.lineTo(wx + 58, wy + 95);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b23a48'; ctx.beginPath();
  ctx.moveTo(wx - 46, wy - 105); ctx.lineTo(wx, wy - 165); ctx.lineTo(wx + 46, wy - 105); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(wx, wy - 78); ctx.rotate(t * .7);
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#fff8e7'; ctx.fillRect(6, -13, 118, 26);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3; ctx.strokeRect(6, -13, 118, 26); }
  ctx.restore();
  ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.arc(wx, wy - 78, 13, 0, 7); ctx.fill();
  ctx.fillRect(wx - 15, wy + 42, 30, 53);
  // Lighthouse, lit beam sweeping once quest 5 is done (or staged).
  const lx = 3260, ly = 1520;
  shadow(ctx, lx, ly + 118, 90, 22);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#e63946';
    const wTop = 34 + i * 7, wBot = 41 + i * 7, y0 = ly - 150 + i * 54;
    ctx.beginPath(); ctx.moveTo(lx - wTop, y0); ctx.lineTo(lx + wTop, y0);
    ctx.lineTo(lx + wBot, y0 + 54); ctx.lineTo(lx - wBot, y0 + 54); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#333'; ctx.fillRect(lx - 42, ly - 176, 84, 28);
  ctx.fillStyle = state.lighthouseLit ? '#ffe45e' : '#ffe9a8';
  ctx.beginPath(); ctx.arc(lx, ly - 162, 17, 0, 7); ctx.fill();
  if (state.lighthouseLit) { ctx.save(); ctx.translate(lx, ly - 162); ctx.rotate(Math.sin(t * .5) * .9 - .4);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, 'rgba(255,228,94,.55)'); beam.addColorStop(1, 'rgba(255,228,94,0)');
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(560, -95); ctx.lineTo(560, 95);
    ctx.closePath(); ctx.fill(); ctx.restore(); }
  // Harbor docks, boats and crates.
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(3030, 1870, 220, 26); ctx.fillRect(3030, 1985, 220, 26);
  for (const [bx, by, c] of [[3120, 1830, '#e63946'], [3160, 2060, '#4361ee'], [3260, 1960, '#2a9d8f']]) {
    const bob = Math.sin(t * 2 + bx) * 4;
    shadow(ctx, bx, by + 24 + bob, 58, 13);
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(bx - 62, by + bob); ctx.lineTo(bx + 62, by + bob); ctx.lineTo(bx + 38, by + 28 + bob);
    ctx.lineTo(bx - 38, by + 28 + bob); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(bx, by + bob); ctx.lineTo(bx, by - 74 + bob); ctx.stroke();
    ctx.fillStyle = '#fff8e7'; ctx.beginPath();
    ctx.moveTo(bx + 4, by - 70 + bob); ctx.lineTo(bx + 46, by - 6 + bob); ctx.lineTo(bx + 4, by - 6 + bob);
    ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#c98d54' : '#a9743f';
    ctx.fillRect(2960 + (i % 3) * 42, 1860 + ((i / 3) | 0) * 42, 36, 36);
    ctx.strokeStyle = '#7a4a21'; ctx.strokeRect(2960 + (i % 3) * 42, 1860 + ((i / 3) | 0) * 42, 36, 36); }
  // Snow shrine: stone circle, pillars, glowing Sun Gem plinth.
  const sx = 590, sy = 430;
  ctx.fillStyle = '#cfe0ec'; ctx.beginPath(); ctx.ellipse(sx, sy + 30, 195, 112, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5d7d94'; ctx.lineWidth = 7; ctx.stroke();
  ctx.strokeStyle = '#8fb0c4'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(sx, sy + 30, 140, 78, 0, 0, 7); ctx.stroke();
  // Prayer flags strung between the pillars.
  for (let i = 0; i < 9; i++) { const fx = sx - 150 + i * 37;
    const fy = sy - 96 + Math.sin(i / 8 * Math.PI) * 26;
    ctx.fillStyle = ['#e63946', '#ffd166', '#4361ee', '#2a9d8f'][i % 4];
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 24, fy + 4); ctx.lineTo(fx + 12, fy + 26);
    ctx.closePath(); ctx.fill(); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2;
    const px = sx + Math.cos(a) * 150, py = sy + 24 + Math.sin(a) * 78;
    shadow(ctx, px, py + 16, 24, 9);
    ctx.fillStyle = '#7d99ad'; ctx.fillRect(px - 15, py - (i % 3 === 0 ? 58 : 92), 30, i % 3 === 0 ? 74 : 108);
    ctx.strokeStyle = '#4c6579'; ctx.lineWidth = 2.5;
    ctx.strokeRect(px - 15, py - (i % 3 === 0 ? 58 : 92), 30, i % 3 === 0 ? 74 : 108);
    ctx.fillStyle = '#e8f2f8'; ctx.fillRect(px - 19, py - (i % 3 === 0 ? 66 : 100), 38, 12); }
  ctx.fillStyle = '#8fa9ba'; ctx.fillRect(sx - 44, sy - 6, 88, 52);
  ctx.fillStyle = '#c7d9e4'; ctx.fillRect(sx - 56, sy - 20, 112, 18);
  if (!state.gemTaken) { const pulse = 1 + Math.sin(t * 4) * .12;
    const glow = ctx.createRadialGradient(sx, sy - 58, 4, sx, sy - 58, 74 * pulse);
    glow.addColorStop(0, 'rgba(255,228,94,.9)'); glow.addColorStop(1, 'rgba(255,228,94,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy - 58, 74 * pulse, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd60a'; ctx.save(); ctx.translate(sx, sy - 58); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-19, -19, 38, 38); ctx.fillStyle = '#fff3b0'; ctx.fillRect(-10, -10, 20, 20);
    ctx.restore(); }
  // Desert ruin: broken columns and a fallen arch.
  const rx = 2620, ry = 560;
  ctx.fillStyle = '#dcb26e'; ctx.beginPath(); ctx.ellipse(rx, ry + 55, 215, 110, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 7; i++) { const px = rx - 165 + i * 55, hgt = [120, 74, 138, 52, 128, 84, 112][i];
    shadow(ctx, px, ry + 62, 26, 9);
    ctx.fillStyle = '#d9c7a7'; ctx.fillRect(px - 17, ry + 58 - hgt, 34, hgt);
    ctx.fillStyle = '#bfa77f'; for (let y = ry + 40; y > ry + 58 - hgt; y -= 26) ctx.fillRect(px - 17, y, 34, 5);
    ctx.fillStyle = '#e9dcc0'; ctx.fillRect(px - 23, ry + 50 - hgt, 46, 13); }
  ctx.fillStyle = '#cbb489'; ctx.fillRect(rx - 40, ry + 84, 190, 30);
  // Inn signpost.
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(1598, 1660, 9, 78);
  ctx.fillStyle = '#f7ead1'; ctx.fillRect(1552, 1636, 104, 36);
  ctx.strokeStyle = '#7a4a21'; ctx.strokeRect(1552, 1636, 104, 36);
  ctx.fillStyle = '#7a4a21'; ctx.font = '900 20px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('☾ INN', 1604, 1661);
  // Fountain at the plaza heart.
  ctx.fillStyle = '#9fb8c8'; ctx.beginPath(); ctx.ellipse(900, 1460, 52, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#55c2e0'; ctx.beginPath(); ctx.ellipse(900, 1456, 44, 27, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) { ctx.beginPath();
    ctx.moveTo(900, 1418); ctx.quadraticCurveTo(900 + i * 18, 1400 - Math.abs(i) * 4, 900 + i * 24, 1452); ctx.stroke(); }
  ctx.fillStyle = '#b9c9d4'; ctx.fillRect(894, 1414, 12, 40);
  // Landmark name plates — readable in every frame they enter.
  const plateY = { market: 1268, castle: 330, windmill: 838, harbor: 1768, lighthouse: 1318,
                   shrine: 272, ruin: 386, inn: 1588 };
  for (const l of LANDMARKS)
    if (l.x > cam.x - 220 && l.x < cam.x + 1500 && l.y > cam.y - 320 && l.y < cam.y + 820)
      label(ctx, `${l.icon} ${l.name}`, l.x, plateY[l.id], l.color, 22);
}
export { label };
