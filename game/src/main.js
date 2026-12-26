// Sunspire Vale — a complete open-world quest in one valley. Explore on foot
// or by horse-cart, talk, gather, fight, deliver, light the lighthouse and
// recover the Sun Gem. Staged ?shot= scenes render real game state.
import { WORLD, LANDMARKS, BERRIES, clamp, dist, inWater, biomeAt } from './world-map.js';
import { drawGround, drawTrees, drawStructures } from './terrain.js';
import { makeHero, drawHero } from './hero.js';
import { makeNpcs, updateNpcs, drawNpc } from './npcs.js';
import { makeEnemies, updateEnemies, drawEnemy } from './enemies.js';
import { makeCart, drawCart } from './vehicle.js';
import { QUESTS, questState, currentQuest, objectivePoint, advanceQuest } from './quests.js';
import { drawHud, drawTitle, drawEndScreens } from './hud.js';
import { drawMinimap, drawFullMap } from './minimap.js';
import { makeParticles, burst, floatText, updateParticles, drawParticles } from './particles.js';
import { makeInput } from './input.js';
import { initAudio, toggleMute, sfx, ambientBirds } from './audio.js';
import { makeEvents, updateEvents, bumpCombo, drawFox, drawAtmosphere,
  drawEventTicker, EVENTS } from './events.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280; canvas.height = 720;
const params = new URLSearchParams(location.search);
const WEATHERS = [
  { name: 'Golden hour', icon: '☀' }, { name: 'Soft breeze', icon: '🍃' },
  { name: 'Light drizzle', icon: '🌦' }, { name: 'Clear dawn', icon: '🌅' },
];
const G = {
  t: 0, mode: 'title', hero: makeHero(), npcs: makeNpcs(), enemies: makeEnemies(),
  cart: makeCart(), quest: questState(), particles: makeParticles(),
  cam: { x: 260, y: 1120 }, dialogue: null, prompt: null, toasts: [],
  selected: 0, clock: 17 * 60 + 24, weather: WEATHERS[0], weatherTimer: 45,
  lighthouseLit: false, gemTaken: false, kills: 0, elapsed: 0, mapOpen: false,
  projectiles: [], loot: [], stepTimer: 0, cartTimer: 0, shot: params.get('shot'),
  events: makeEvents(),
};
const hero = G.hero;
function toast(text) { G.toasts.push({ text, life: 3.4 }); if (G.toasts.length > 3) G.toasts.shift(); }
function say(who, text) { G.dialogue = { who, text }; sfx.talk(); }
function gainXp(n) {
  hero.xp += n; floatText(G.particles, hero.x, hero.y - 84, `+${n} XP`, '#ffd60a', 20);
  while (hero.xp >= hero.level * 100) {
    hero.xp -= hero.level * 100; hero.level++;
    hero.maxHp += 12; hero.hp = hero.maxHp; hero.maxMana += 6; hero.mana = hero.maxMana;
    toast(`★ LEVEL UP! You are now level ${hero.level}`);
    burst(G.particles, hero.x, hero.y - 40, 42, '#ffd60a', 190, .9, 5, 160);
    floatText(G.particles, hero.x, hero.y - 118, `LEVEL ${hero.level}!`, '#ffd60a', 34);
    sfx.level();
  }
}
function completeStage() {
  const finished = currentQuest(G.quest);
  const done = advanceQuest(G.quest);
  gainXp(60); sfx.quest();
  if (done) {
    G.mode = 'won'; sfx.win();
    burst(G.particles, hero.x, hero.y - 60, 90, '#ffd60a', 280, 1.4, 6, 200);
    burst(G.particles, hero.x, hero.y - 60, 60, '#80ed99', 220, 1.2, 5, 200);
  } else {
    toast(`⚑ Quest complete: ${finished.title}`);
    const next = currentQuest(G.quest);
    setTimeout(() => toast(`⚑ New quest: ${next.title}`), 900);
    if (G.quest.stage === 3) { G.cart.hasParcel = true; toast('📦 Parcel loaded on the horse-cart'); }
  }
}
function progressQuest(n = 1) {
  G.quest.progress += n;
  const q = currentQuest(G.quest);
  if (G.quest.progress >= q.need) completeStage();
  else toast(`⚑ ${q.objective} — ${G.quest.progress}/${q.need}`);
}
function hurtHero(dmg, from) {
  if (hero.hurt > .25 || G.mode !== 'play') return;
  hero.hp -= dmg; hero.hurt = .55; sfx.hurt();
  floatText(G.particles, hero.x, hero.y - 86, `-${dmg} HP`, '#ff8fab', 22);
  burst(G.particles, hero.x, hero.y - 30, 12, '#ef476f', 140, .5, 4);
  if (from) { const d = Math.max(1, dist(hero, from));
    hero.x += (hero.x - from.x) / d * 26; hero.y += (hero.y - from.y) / d * 26; }
  if (hero.hp <= 0) { hero.hp = 0; G.mode = 'dead'; }
}
function killEnemy(e) {
  e.dead = 26; e.hp = 0; G.kills++;
  burst(G.particles, e.x, e.y - 24, 30, e.kind === 'slime' ? '#57cc99' : '#e8e3d9', 180, .8, 5, 220);
  floatText(G.particles, e.x, e.y - 92, `${e.name} defeated!`, '#d8f3dc', 21);
  gainXp(e.xp); sfx.hit();
  G.loot.push({ x: e.x - 18, y: e.y + 16, kind: 'coin', value: e.coins, bob: Math.random() * 9 });
  if (Math.random() < .55) G.loot.push({ x: e.x + 22, y: e.y + 20, kind: 'heart', value: 22, bob: 2 });
  if (G.quest.stage === 2 && e.kind === 'slime') progressQuest();
}
function damageEnemy(e, dmg) {
  if (e.dead > 0) return;
  const combo = bumpCombo(G.events);
  if (combo >= 3) dmg = Math.round(dmg * (1 + combo * .08));
  e.hp -= dmg; e.hurt = .22; e.aggro = true; sfx.hit();
  if (combo >= 2) floatText(G.particles, e.x + 34, e.y - 116,
    `🔥 ×${combo}`, '#ffb703', 22);
  floatText(G.particles, e.x, e.y - 84, `-${dmg}`, '#ffe9a8', 23);
  burst(G.particles, e.x, e.y - 26, 10, '#ffd166', 150, .45, 4);
  const d = Math.max(1, dist(hero, e));
  e.x += (e.x - hero.x) / d * 18; e.y += (e.y - hero.y) / d * 18;
  if (e.hp <= 0) killEnemy(e);
}
function attack() {
  if (G.mode !== 'play' || hero.inCart || hero.swing > 0) return;
  hero.swing = .28; sfx.swing();
  for (const e of G.enemies) {
    if (e.dead > 0 || dist(hero, e) > 104) continue;
    const ang = Math.atan2(e.y - hero.y, e.x - hero.x);
    let diff = Math.abs(ang - hero.angle);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    if (diff < 1.25) damageEnemy(e, 16 + hero.level * 3);
  }
}
function castSpell() {
  if (G.mode !== 'play' || hero.inCart) return;
  if (hero.mana < 8) { toast('✦ Not enough mana for a sun spell'); return; }
  hero.mana -= 8; sfx.spell();
  G.projectiles.push({ x: hero.x + Math.cos(hero.angle) * 30, y: hero.y - 30 + Math.sin(hero.angle) * 30,
    vx: Math.cos(hero.angle) * 560, vy: Math.sin(hero.angle) * 560, life: .8 });
}
function nearestNpc() {
  let best = null, bd = 120;
  for (const n of G.npcs) { const d = dist(hero, n); if (d < bd) { bd = d; best = n; } }
  return best;
}
function interact() {
  if (G.dialogue) { G.dialogue = null; return; }
  if (G.mode !== 'play') return;
  const stage = G.quest.stage;
  // Cart first when close, so E always has one clear meaning.
  if (!hero.inCart && dist(hero, G.cart) < 125) {
    hero.inCart = true; hero.x = G.cart.x; hero.y = G.cart.y;
    sfx.neigh(); toast('🐴 Driving the horse-cart — WASD to go, E to hop off');
    if (stage === 3) toast('📦 Parcel aboard — cross the south bridge to the Harbor');
    return;
  }
  if (hero.inCart) {
    hero.inCart = false; G.cart.speed = 0;
    hero.x = G.cart.x + Math.cos(G.cart.angle + Math.PI / 2) * 74;
    hero.y = G.cart.y + Math.sin(G.cart.angle + Math.PI / 2) * 74;
    toast('You hop off the cart');
    return;
  }
  const npc = nearestNpc();
  const giver = name => G.npcs.find(n => n.name === name && dist(hero, n) < 150);
  if (stage === 0 && giver('Elder Mara')) {
    say(...QUESTS[1].dialogue); completeStage(); return;
  }
  if (stage === 3 && giver('Harbor Master Bram')) {
    say(...QUESTS[4].dialogue); G.cart.hasParcel = false; completeStage(); return;
  }
  if (stage === 4 && Math.hypot(hero.x - 3260, hero.y - 1520) < 190) {
    G.lighthouseLit = true; say(...QUESTS[5].dialogue); completeStage();
    burst(G.particles, 3260, 1360, 60, '#ffe45e', 240, 1.1, 6);
    toast('☀ The lighthouse beam sweeps the coast!');
    return;
  }
  if (stage === 5 && Math.hypot(hero.x - 590, hero.y - 430) < 200) {
    G.gemTaken = true;
    hero.inventory.find(i => i.id === 'gem').count = 1;
    hero.coins += 120; completeStage(); return;
  }
  // Sunberry bushes.
  for (const b of BERRIES) if (!b.taken && Math.hypot(hero.x - b.x, hero.y - b.y) < 78) {
    b.taken = true; hero.hp = Math.min(hero.maxHp, hero.hp + 8); sfx.pickup();
    burst(G.particles, b.x, b.y - 20, 18, '#ffd60a', 130, .7, 4);
    floatText(G.particles, b.x, b.y - 58, '☀ Sunberry +8 HP', '#ffd60a', 20);
    if (stage === 1) progressQuest(); else toast('☀ Sunberry gathered (+8 HP)');
    return;
  }
  if (npc) { say(npc.name, npc.line); return; }
  toast('Nothing to do here — follow the golden ◆ route');
}
function useItem(i) {
  G.selected = i;
  const item = hero.inventory[i];
  if (item.id === 'map') { G.mapOpen = !G.mapOpen; return; }
  if (item.count <= 0) { toast(`${item.icon} No ${item.name} left`); return; }
  if (item.id === 'potion') { item.count--; hero.hp = Math.min(hero.maxHp, hero.hp + 45);
    floatText(G.particles, hero.x, hero.y - 90, '+45 HP', '#80ed99', 24); sfx.pickup(); }
  else if (item.id === 'bread') { item.count--; hero.stamina = 100;
    hero.hp = Math.min(hero.maxHp, hero.hp + 14);
    floatText(G.particles, hero.x, hero.y - 90, '🍞 +14 HP, stamina full', '#ffe9a8', 20); sfx.pickup(); }
  else if (item.id === 'torch') toast('🔥 Torch lit — the shrine path glows');
  else if (item.id === 'key') toast('🗝 The brass key fits the castle gate');
  else if (item.id === 'gem') toast('◆ The Sun Gem hums with dawn light');
}
function startGame() {
  initAudio();
  if (G.mode === 'title') { G.mode = 'play'; G.quest.startedAt = G.t;
    say('Elder Mara', 'Ranger! The Sun Gem is stolen and the lighthouse dark. Come, speak with me in the plaza.');
    toast('⚑ Quest 1/6: Talk to Elder Mara'); }
  else if (G.mode === 'dead') {
    hero.hp = hero.maxHp; hero.mana = hero.maxMana; hero.x = 900; hero.y = 1585;
    hero.inCart = false; G.mode = 'play'; toast('♥ You rise again in Market Town');
  } else if (G.mode === 'won') { G.mode = 'play'; G.mapOpen = false;
    toast('☀ Free roam — the Vale is yours'); }
  else if (G.mode === 'paused' || G.mode === 'help') G.mode = 'play';
}
const input = makeInput(canvas, {
  key(k) {
    initAudio();
    if (k === 'enter') startGame();
    else if (G.mode === 'title' && (k === 'space')) startGame();
    else if (k === 'm' && G.mode === 'play') G.mapOpen = !G.mapOpen;
    else if (k === 'h') G.mode = G.mode === 'help' ? 'play' : 'help';
    else if (k === 'p' || k === 'escape') {
      if (G.mapOpen) G.mapOpen = false;
      else G.mode = G.mode === 'paused' ? 'play' : 'paused'; }
    else if (k === 'e') interact();
    else if (k === 'space' || k === 'j') attack();
    else if (k === 'f' || k === 'k') castSpell();
    else if (k === 'q') { if (hero.stamina >= 22 && !hero.inCart) {
      hero.stamina -= 22; hero.dash = .22;
      burst(G.particles, hero.x, hero.y, 14, '#a7f3ea', 110, .4, 4); sfx.swing(); } }
    else if (k === 'x') toast(toggleMute() ? '🔇 Sound off' : '🔊 Sound on');
    else if (k >= '1' && k <= '6') useItem(Number(k) - 1);
  },
  click(mx, my) {
    initAudio();
    if (G.mode !== 'play') { startGame(); return; }
    if (G.dialogue) { G.dialogue = null; return; }
    if (G.mapOpen) { G.mapOpen = false; return; }
    // Hotbar clicks.
    if (my > 612 && mx > 408 && mx < 872) { useItem(clamp(((mx - 418) / 74) | 0, 0, 5)); return; }
    const wx = mx + G.cam.x, wy = my + G.cam.y;
    hero.angle = Math.atan2(wy - hero.y, wx - hero.x);
    hero.face = wx >= hero.x ? 1 : -1;
    const nearEnemy = G.enemies.some(e => e.dead <= 0 && Math.hypot(e.x - wx, e.y - wy) < 80);
    if (nearEnemy && dist(hero, { x: wx, y: wy }) < 150) attack();
    else input.moveTarget = { x: wx, y: wy };
  },
});

// ---- Simulation -----------------------------------------------------------
function update(dt) {
  G.t += dt;
  updateNpcs(G.npcs, dt, G.t);
  updateParticles(G.particles, dt);
  for (const toastItem of G.toasts) toastItem.life -= dt;
  G.toasts = G.toasts.filter(t => t.life > 0);
  if (G.mode !== 'play' || G.mapOpen) { updateCamera(dt); return; }
  G.elapsed += dt;
  G.clock += dt * 1.6; // a Vale day in about fifteen minutes
  G.weatherTimer -= dt;
  if (G.weatherTimer <= 0) { G.weatherTimer = 55;
    G.weather = WEATHERS[(Math.random() * WEATHERS.length) | 0];
    toast(`${G.weather.icon} Weather: ${G.weather.name}`); }
  ambientBirds(dt);
  updateEvents(G.events, hero, dt, toast);
  hero.swing = Math.max(0, hero.swing - dt);
  hero.hurt = Math.max(0, hero.hurt - dt);
  hero.mana = Math.min(hero.maxMana, hero.mana + dt * 3.2);
  const axis = input.axis();
  if (hero.inCart) updateCart(dt, axis); else updateHero(dt, axis);
  updateEnemies(G.enemies, hero, dt, e => hurtHero(e.dmg, e));
  // Projectiles.
  for (const p of G.projectiles) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    burst(G.particles, p.x, p.y, 1, '#ffd60a', 24, .3, 4);
    for (const e of G.enemies)
      if (e.dead <= 0 && Math.hypot(e.x - p.x, e.y - 24 - p.y) < 44) {
        damageEnemy(e, 22 + hero.level * 3); p.life = 0; break; } }
  G.projectiles = G.projectiles.filter(p => p.life > 0);
  // Loot magnet.
  for (const l of G.loot) { const d = dist(hero, l);
    if (d < 150) { l.x += (hero.x - l.x) * dt * 5; l.y += (hero.y - l.y) * dt * 5; }
    if (d < 44 && !l.got) { l.got = true;
      if (l.kind === 'coin') { hero.coins += l.value; sfx.coin();
        floatText(G.particles, hero.x, hero.y - 88, `+${l.value} 🪙`, '#ffd60a', 21); }
      else { hero.hp = Math.min(hero.maxHp, hero.hp + l.value); sfx.pickup();
        floatText(G.particles, hero.x, hero.y - 88, `+${l.value} HP`, '#80ed99', 21); } } }
  G.loot = G.loot.filter(l => !l.got);
  // Context prompt.
  G.prompt = null;
  if (!G.dialogue) {
    const npc = nearestNpc();
    if (!hero.inCart && dist(hero, G.cart) < 125) G.prompt = 'E — drive the horse-cart 🐴';
    else if (hero.inCart) G.prompt = 'E — hop off the cart';
    else if (G.quest.stage === 4 && Math.hypot(hero.x - 3260, hero.y - 1520) < 190)
      G.prompt = 'E — light the lighthouse lamp ☀';
    else if (G.quest.stage === 5 && Math.hypot(hero.x - 590, hero.y - 430) < 200)
      G.prompt = 'E — take the Sun Gem ◆';
    else if (BERRIES.some(b => !b.taken && Math.hypot(hero.x - b.x, hero.y - b.y) < 78))
      G.prompt = 'E — gather sunberry ☀';
    else if (npc) G.prompt = `E — talk to ${npc.name}`;
  }
  updateCamera(dt);
}
function tryMove(ent, nx, ny, radius = 20) {
  nx = clamp(nx, 50, WORLD.w - 50); ny = clamp(ny, 60, WORLD.h - 40);
  if (!inWater(nx, ny)) { ent.x = nx; ent.y = ny; return; }
  if (!inWater(nx, ent.y)) ent.x = nx;
  else if (!inWater(ent.x, ny)) ent.y = ny;
}
function updateHero(dt, axis) {
  let mx = axis.x, my = axis.y;
  if (!mx && !my && input.moveTarget) {
    const dx = input.moveTarget.x - hero.x, dy = input.moveTarget.y - hero.y;
    const d = Math.hypot(dx, dy);
    if (d < 16) input.moveTarget = null; else { mx = dx / d; my = dy / d; }
  } else if (mx || my) input.moveTarget = null;
  const wantRun = input.running && hero.stamina > 1 && (mx || my);
  hero.stamina = clamp(hero.stamina + (wantRun ? -26 : 17) * dt, 0, 100);
  let speed = wantRun ? 338 : 218;
  if (biomeAt(hero.x, hero.y) === 'snow') speed *= .88;
  if (hero.dash > 0) { hero.dash -= dt; speed = 640;
    if (!mx && !my) { mx = Math.cos(hero.angle); my = Math.sin(hero.angle); } }
  hero.speed = (mx || my) ? speed : 0;
  if (mx || my) {
    hero.angle = Math.atan2(my, mx);
    if (mx) hero.face = mx > 0 ? 1 : -1;
    hero.walkPhase += dt * (wantRun ? 15 : 11);
    tryMove(hero, hero.x + mx * speed * dt, hero.y + my * speed * dt);
    G.stepTimer -= dt;
    if (G.stepTimer <= 0) { G.stepTimer = wantRun ? .24 : .34; sfx.step();
      burst(G.particles, hero.x, hero.y + 24, 2, 'rgba(220,200,160,.8)', 34, .45, 3); }
  }
}
function updateCart(dt, axis) {
  const cart = G.cart;
  const throttle = G.shot === 'cart' ? 1 : axis.y !== 0 ? -axis.y : (axis.x !== 0 ? 1 : 0);
  const steer = axis.x !== 0 && axis.y !== 0 ? axis.x : 0;
  const maxSpeed = input.running ? 470 : 330;
  if (throttle) cart.speed += throttle * 300 * dt;
  else cart.speed -= cart.speed * 1.5 * dt;
  cart.speed = clamp(cart.speed, -150, maxSpeed);
  if (steer && Math.abs(cart.speed) > 20)
    cart.angle += steer * 1.55 * dt * Math.sign(cart.speed);
  else if (axis.x && axis.y === 0) {
    // A/D alone turns the cart toward east/west and rolls.
    const target = axis.x > 0 ? 0 : Math.PI;
    let diff = target - cart.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    cart.angle += clamp(diff, -2.2 * dt, 2.2 * dt);
  }
  const nx = cart.x + Math.cos(cart.angle) * cart.speed * dt;
  const ny = cart.y + Math.sin(cart.angle) * cart.speed * dt;
  if (!inWater(nx, ny)) { cart.x = clamp(nx, 90, WORLD.w - 90); cart.y = clamp(ny, 90, WORLD.h - 70); }
  else cart.speed *= .4;
  cart.wheel += cart.speed * dt / 25;
  hero.x = cart.x; hero.y = cart.y; hero.speed = Math.abs(cart.speed);
  hero.angle = cart.angle; hero.face = Math.cos(cart.angle) >= 0 ? 1 : -1;
  if (Math.abs(cart.speed) > 60) {
    burst(G.particles, cart.x - Math.cos(cart.angle) * 80, cart.y - Math.sin(cart.angle) * 80 + 26,
      2, 'rgba(222,192,138,.85)', 52, .7, 5);
    G.cartTimer -= dt;
    if (G.cartTimer <= 0) { G.cartTimer = .3; sfx.cart(); }
  }
  // Delivering by cart: rolling into the harbor yard completes the leg's
  // arrival; talking to Bram seals it (prompted on screen).
  if (G.quest.stage === 3 && Math.hypot(cart.x - 3020, cart.y - 1930) < 230
      && !G.harborToasted) {
    G.harborToasted = true;
    toast('⚓ Harbor reached! Hop off (E) and give Bram the parcel');
  }
}
function updateCamera(dt) {
  const tx = clamp(hero.x - 640, 0, WORLD.w - 1280);
  const ty = clamp(hero.y - 360, 0, WORLD.h - 720);
  const k = G.shot ? 1 : Math.min(1, dt * 5.5);
  G.cam.x += (tx - G.cam.x) * k; G.cam.y += (ty - G.cam.y) * k;
}
// ---- Rendering ------------------------------------------------------------
function drawRoute(ctx) {
  if (G.mode === 'title') return;
  const target = objectivePoint(G.quest);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,214,10,.9)'; ctx.lineWidth = 6;
  ctx.setLineDash([20, 16]); ctx.lineDashOffset = -G.t * 90; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hero.x, hero.y - 8); ctx.lineTo(target.x, target.y - 8); ctx.stroke();
  ctx.setLineDash([]);
  // Bouncing objective diamond with distance.
  const bob = Math.sin(G.t * 4) * 10;
  ctx.translate(target.x, target.y - 118 + bob); ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#ffd60a'; ctx.fillRect(-17, -17, 34, 34);
  ctx.fillStyle = '#fff3b0'; ctx.fillRect(-9, -9, 18, 18);
  ctx.restore();
  const metres = Math.round(dist(hero, target) / 10);
  ctx.font = '900 19px system-ui'; ctx.textAlign = 'center';
  const text = `◆ ${metres} m`;
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = 'rgba(58,40,4,.86)';
  ctx.beginPath(); ctx.roundRect(target.x - w / 2, target.y - 168 + bob, w, 30, 9); ctx.fill();
  ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe45e'; ctx.fillText(text, target.x, target.y - 147 + bob);
  // Edge arrow when the objective is off-screen.
  const sx = target.x - G.cam.x, sy = target.y - G.cam.y;
  if (sx < 30 || sx > 1250 || sy < 30 || sy > 690) {
    const ex = clamp(sx, 56, 1224), ey = clamp(sy, 120, 650);
    const ang = Math.atan2(sy - 360, sx - 640);
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang);
    ctx.fillStyle = '#ffd60a'; ctx.beginPath();
    ctx.moveTo(26, 0); ctx.lineTo(-14, -17); ctx.lineTo(-6, 0); ctx.lineTo(-14, 17);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
    ctx.font = '900 17px system-ui'; ctx.textAlign = 'center';
    ctx.fillStyle = '#3a2e1c';
    ctx.fillText(`${metres} m`, ex, ey + 42);
  }
}
function drawBerries(ctx) {
  for (const b of BERRIES) {
    if (b.x < G.cam.x - 80 || b.x > G.cam.x + 1360) continue;
    ctx.fillStyle = '#2d6a4f'; ctx.beginPath(); ctx.arc(b.x, b.y, 30, 0, 7); ctx.fill();
    ctx.fillStyle = '#40916c'; ctx.beginPath(); ctx.arc(b.x - 9, b.y - 10, 20, 0, 7); ctx.fill();
    if (!b.taken) {
      const glow = ctx.createRadialGradient(b.x, b.y - 8, 2, b.x, b.y - 8, 46);
      glow.addColorStop(0, 'rgba(255,214,10,.75)'); glow.addColorStop(1, 'rgba(255,214,10,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(b.x, b.y - 8, 46, 0, 7); ctx.fill();
      for (let i = 0; i < 7; i++) { ctx.fillStyle = '#ffd60a';
        ctx.beginPath();
        ctx.arc(b.x + Math.sin(i * 2.3) * 19, b.y - 8 + Math.cos(i * 1.9) * 15, 6, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#7a4a00'; ctx.font = '900 15px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('☀ sunberry', b.x, b.y - 44);
    }
  }
}
function drawLoot(ctx) {
  for (const l of G.loot) {
    const bob = Math.sin(G.t * 5 + l.bob) * 5;
    if (l.kind === 'coin') { ctx.fillStyle = '#ffd60a';
      ctx.beginPath(); ctx.arc(l.x, l.y + bob, 11, 0, 7); ctx.fill();
      ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#7a4a00'; ctx.font = '900 13px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('¢', l.x, l.y + bob + 5); }
    else { ctx.font = '24px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('♥', l.x, l.y + bob + 8); }
  }
}
function render() {
  ctx.clearRect(0, 0, 1280, 720);
  ctx.save(); ctx.translate(-Math.round(G.cam.x), -Math.round(G.cam.y));
  drawGround(ctx, G.cam, G.t);
  drawBerries(ctx);
  drawTrees(ctx, G.cam, G.t);
  drawStructures(ctx, G.cam, G.t, G);
  drawRoute(ctx);
  // Depth-sorted actors so trees and townsfolk overlap naturally.
  const actors = [
    ...G.npcs.map(n => ({ y: n.y, draw: () => drawNpc(ctx, n, G.t) })),
    ...G.enemies.map(e => ({ y: e.y, draw: () => drawEnemy(ctx, e, G.t) })),
    { y: G.cart.y + 10, draw: () => drawCart(ctx, G.cart, hero, G.t) },
    { y: G.events.fox.y + 8, draw: () => drawFox(ctx, G.events, G.t) },
    { y: hero.y + 12, draw: () => drawHero(ctx, hero, G.t) },
  ].sort((a, b) => a.y - b.y);
  for (const a of actors) a.draw();
  drawLoot(ctx);
  for (const p of G.projectiles) {
    const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 30);
    glow.addColorStop(0, 'rgba(255,240,170,1)'); glow.addColorStop(1, 'rgba(255,160,40,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y, 30, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, 7); ctx.fill();
  }
  drawParticles(ctx, G.particles);
  drawAtmosphere(ctx, G.cam, G.t, G.events.idx);
  ctx.restore();
  // Golden-hour vignette.
  const vig = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  vig.addColorStop(0, 'rgba(255,180,80,0)'); vig.addColorStop(1, 'rgba(90,40,10,.28)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, 1280, 720);
  if (G.weather.name === 'Light drizzle' && G.mode === 'play') {
    ctx.strokeStyle = 'rgba(180,220,255,.5)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 70; i++) { const x = (i * 173 + G.t * 260) % 1280;
      const y = (i * 211 + G.t * 620) % 720;
      ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 18); }
    ctx.stroke();
  }
  if (G.mode !== 'title') { drawHud(ctx, G); drawMinimap(ctx, G);
    if (!G.mapOpen) drawEventTicker(ctx, G.events); }
  if (G.mode === 'title') drawTitle(ctx, G);
  if (G.mapOpen) drawFullMap(ctx, G);
  drawEndScreens(ctx, G);
  document.getElementById('status').textContent =
    `Sunspire Vale, quest ${Math.min(G.quest.stage + 1, 6)} of 6: ${currentQuest(G.quest).objective}. Health ${Math.ceil(hero.hp)}.`;
}
// ---- Staged screenshot scenes (real state, never composited) --------------
function stageShot(name) {
  G.mode = 'play';
  if (name === 'cover') {
    G.quest.stage = 1; G.quest.progress = 3;
    hero.x = 872; hero.y = 1496; hero.level = 3; hero.xp = 64; hero.coins = 137;
    hero.hp = 92; hero.maxHp = 124; hero.mana = 41;
    BERRIES.slice(0, 3).forEach(b => b.taken = true);
    G.cart.x = 1085; G.cart.y = 1620;
    say('Elder Mara', 'Gather 5 sunberries by the windmill — 3 found already. The golden route will guide you!');
    toast('⚑ Sunberries 3/5 · +18 XP');
    G.events.combo = 5; G.events.comboTimer = 3; G.events.bestCombo = 5;
    G.events.fox.x = 806; G.events.fox.y = 1566;
    const slime = G.enemies.find(e => e.kind === 'slime');
    slime.x = 1010; slime.y = 1436; slime.hp = 14;
  } else if (name === 'map') {
    G.quest.stage = 3; G.cart.hasParcel = true; G.cart.hasParcel = true;
    hero.x = 1520; hero.y = 1760; hero.level = 4; hero.xp = 30; hero.coins = 208;
    hero.inCart = true; G.cart.x = 1520; G.cart.y = 1760; G.cart.angle = .12;
    G.mapOpen = true;
  } else if (name === 'cart') {
    G.quest.stage = 3; G.cart.hasParcel = true;
    hero.inCart = true; hero.level = 4; hero.xp = 52; hero.coins = 208;
    hero.hp = 116; hero.maxHp = 136;
    G.cart.x = 1975; G.cart.y = 1760; G.cart.angle = 0; G.cart.speed = 300;
    hero.x = 1975; hero.y = 1760;
    const wolf = G.enemies.find(e => e.kind === 'wolf');
    wolf.x = 2380; wolf.y = 1640; wolf.hp = 31;
    const slime = G.enemies.find(e => e.kind === 'slime');
    slime.x = 1900; slime.y = 1900; slime.hp = 18;
    toast('📦 Parcel aboard — south bridge crossed, Harbor 90 m');
  } else if (name === 'shrine') {
    G.quest.stage = 5; G.quest.progress = 1; G.quest.done = true;
    G.lighthouseLit = true; G.gemTaken = true;
    hero.x = 452; hero.y = 512; hero.level = 6; hero.xp = 18; hero.coins = 342;
    hero.hp = 128; hero.maxHp = 148; hero.mana = 62; hero.maxMana = 68;
    hero.inventory.find(i => i.id === 'gem').count = 1;
    G.kills = 14; G.elapsed = 512; G.mode = 'won';
    const skel = G.enemies.find(e => e.kind === 'skeleton');
    skel.x = 430; skel.y = 470; skel.hp = 22;
  }
  updateCamera(1);
}
if (G.shot) stageShot(G.shot);
else updateCamera(1);
// Debug/test hooks: scripted play in headless Chrome drives the real game.
window.__vale = { G, hero, startGame, interact, attack, castSpell, useItem,
  teleport: (x, y) => { hero.x = x; hero.y = y; updateCamera(1); },
  setStage: n => { G.quest.stage = n; G.quest.progress = 0; } };
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  update(dt); render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
