// HUD: health/mana/stamina with numbers, level and XP, coins, day clock and
// weather, quest tracker, inventory hotbar, toasts, dialogue and overlays.
import { clamp } from './world-map.js';
import { currentQuest, objectivePoint } from './quests.js';

function panel(ctx, x, y, w, h, fill = 'rgba(26,32,28,.82)', stroke = 'rgba(255,209,102,.55)') {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
}
function bar(ctx, x, y, w, h, pct, color, label) {
  ctx.fillStyle = 'rgba(0,0,0,.55)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = color;
  if (pct > 0) { ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, Math.max(h - 4, (w - 4) * clamp(pct, 0, 1)), h - 4, (h - 4) / 2); ctx.fill(); }
  ctx.fillStyle = '#ffffff'; ctx.font = `900 ${h - 3}px system-ui,sans-serif`;
  ctx.textAlign = 'center'; ctx.fillText(label, x + w / 2, y + h - 4);
}
export function drawHud(ctx, G) {
  const h = G.hero;
  panel(ctx, 16, 14, 318, 132);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd166';
  ctx.font = '900 22px system-ui,sans-serif';
  ctx.fillText(`★ RANGER · LEVEL ${h.level}`, 32, 44);
  ctx.fillStyle = '#ffe9a8'; ctx.font = '800 17px system-ui';
  ctx.textAlign = 'right'; ctx.fillText(`🪙 ${h.coins}`, 320, 44); ctx.textAlign = 'left';
  bar(ctx, 32, 56, 286, 21, h.hp / h.maxHp, '#ef476f', `♥ HP ${Math.ceil(h.hp)} / ${h.maxHp}`);
  bar(ctx, 32, 82, 286, 19, h.mana / h.maxMana, '#4361ee', `✦ MP ${Math.floor(h.mana)} / ${h.maxMana}`);
  bar(ctx, 32, 106, 180, 17, h.stamina / 100, '#80ed99', `⚡ ${Math.floor(h.stamina)}`);
  const need = h.level * 100;
  bar(ctx, 220, 106, 98, 17, h.xp / need, '#ffd60a', `XP ${h.xp}/${need}`);
  // Clock and weather chip.
  panel(ctx, 16, 156, 196, 40);
  ctx.fillStyle = '#fff8e7'; ctx.font = '900 19px system-ui'; ctx.textAlign = 'left';
  const hh = Math.floor(G.clock / 60) % 24, mm = Math.floor(G.clock % 60);
  ctx.fillText(`${G.weather.icon} ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} · ${G.weather.name}`, 30, 183);
  // Quest tracker, top centre — the task is never off-screen.
  const q = currentQuest(G.quest), target = objectivePoint(G.quest);
  const metres = Math.round(Math.hypot(target.x - h.x, target.y - h.y) / 10);
  panel(ctx, 392, 14, 496, 86, 'rgba(43,32,16,.86)', '#ffd166');
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd166';
  ctx.font = '900 17px system-ui';
  ctx.fillText(`⚑ QUEST ${Math.min(G.quest.stage + 1, 6)}/6 · ${q.title.toUpperCase()}`, 640, 40);
  ctx.fillStyle = '#fff8e7'; ctx.font = '900 22px system-ui';
  const progress = q.need > 1 ? `  ${G.quest.progress}/${q.need}` : '';
  ctx.fillText(`${q.objective}${progress}`, 640, 68);
  ctx.fillStyle = '#a7f3ea'; ctx.font = '800 17px system-ui';
  ctx.fillText(`◆ objective ${metres} m away — follow the golden route`, 640, 90);
  // Inventory hotbar.
  const bw = 74, x0 = 640 - bw * 3 - 10;
  panel(ctx, x0 - 10, 612, bw * 6 + 26, 94);
  h.inventory.forEach((item, i) => {
    const x = x0 + i * bw;
    ctx.fillStyle = G.selected === i ? 'rgba(255,209,102,.35)' : 'rgba(255,255,255,.08)';
    ctx.beginPath(); ctx.roundRect(x, 622, 66, 66, 11); ctx.fill();
    ctx.strokeStyle = G.selected === i ? '#ffd166' : 'rgba(255,255,255,.3)';
    ctx.lineWidth = G.selected === i ? 3 : 1.5; ctx.stroke();
    ctx.font = '30px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(item.icon, x + 33, 656);
    ctx.fillStyle = '#fff8e7'; ctx.font = '800 13px system-ui';
    ctx.fillText(item.name, x + 33, 678);
    ctx.fillStyle = '#ffd166'; ctx.font = '900 16px system-ui'; ctx.textAlign = 'right';
    ctx.fillText(`×${item.count}`, x + 62, 640);
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = '800 12px system-ui'; ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), x + 6, 638);
  });
  // Controls hint, bottom left.
  panel(ctx, 16, 640, 330, 66);
  ctx.fillStyle = '#e8f2e4'; ctx.font = '700 15.5px system-ui'; ctx.textAlign = 'left';
  ctx.fillText(h.inCart ? 'WASD drive · Shift gallop · E hop off' : 'WASD move · Shift run · Space sword · F spell', 30, 666);
  ctx.fillText('E talk / cart · M map · H help · Q dash · 1–6 items', 30, 690);
  // Speedometer while driving.
  if (h.inCart) {
    panel(ctx, 1030, 612, 234, 94, 'rgba(58,40,18,.88)', '#e9c46a');
    const kmh = Math.abs(Math.round(G.cart.speed / 9));
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9a8';
    ctx.font = '900 40px system-ui'; ctx.fillText(`${kmh}`, 1147, 656);
    ctx.font = '900 17px system-ui'; ctx.fillText('km/h · HORSE-CART 🐴', 1147, 688);
    bar(ctx, 1052, 694, 190, 9, clamp(kmh / 42, 0, 1), '#ffd166', '');
  }
  // Toasts.
  G.toasts.forEach((toast, i) => {
    ctx.font = '900 21px system-ui'; ctx.textAlign = 'center';
    const w = ctx.measureText(toast.text).width + 44;
    ctx.globalAlpha = clamp(toast.life, 0, 1);
    panel(ctx, 640 - w / 2, 116 + i * 48, w, 40, 'rgba(20,60,50,.9)', '#80ed99');
    ctx.fillStyle = '#d8f3dc'; ctx.fillText(toast.text, 640, 144 + i * 48);
    ctx.globalAlpha = 1;
  });
  // Dialogue box.
  if (G.dialogue) {
    panel(ctx, 290, 478, 700, 118, 'rgba(255,250,235,.96)', '#b23a48');
    ctx.textAlign = 'left'; ctx.fillStyle = '#b23a48';
    ctx.font = '900 23px system-ui'; ctx.fillText(G.dialogue.who, 322, 516);
    ctx.fillStyle = '#3a2e1c'; ctx.font = '700 21px system-ui';
    wrapText(ctx, G.dialogue.text, 322, 548, 636, 27);
    ctx.fillStyle = '#8a5a2b'; ctx.font = '800 15px system-ui'; ctx.textAlign = 'right';
    ctx.fillText('E / click ▸', 958, 584);
  }
  if (G.prompt && !G.dialogue) {
    ctx.font = '900 20px system-ui'; ctx.textAlign = 'center';
    const w = ctx.measureText(G.prompt).width + 40;
    panel(ctx, 640 - w / 2, 556, w, 42, 'rgba(38,28,16,.9)', '#ffd166');
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(G.prompt, 640, 584);
  }
}
function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW) { ctx.fillText(line, x, yy); line = ''; yy += lh; }
    line += word + ' ';
  }
  ctx.fillText(line, x, yy);
}
export function drawTitle(ctx, G) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, 'rgba(27,38,59,.18)'); grad.addColorStop(1, 'rgba(27,38,59,.55)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 64, 84, 560, 500, 'rgba(24,34,30,.88)', '#ffd166');
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd166';
  ctx.font = '900 30px system-ui'; ctx.fillText('☀ AN OPEN-WORLD QUEST', 104, 146);
  ctx.fillStyle = '#fff8e7'; ctx.font = '900 74px Georgia,serif';
  ctx.fillText('SUNSPIRE', 100, 224); ctx.fillText('VALE', 100, 298);
  ctx.font = '700 21px system-ui'; ctx.fillStyle = '#d8f3dc';
  wrapText(ctx, 'Cross a living valley on foot and by horse-cart: market town, pinewood, harbor, lighthouse and the snowy shrine. Six quests, one stolen Sun Gem.', 104, 344, 478, 29);
  ctx.fillStyle = '#ffe9a8'; ctx.font = '800 19px system-ui';
  ctx.fillText('WASD move · Shift run · Space sword · F spell', 104, 452);
  ctx.fillText('E talk / drive cart · M full map · Q dash', 104, 482);
  const pulse = 1 + Math.sin(G.t * 4) * .03;
  ctx.save(); ctx.translate(344, 536); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.roundRect(-168, -30, 336, 60, 16); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 26px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('▶  CLICK OR PRESS ENTER', 0, 9); ctx.restore();
}
export function drawEndScreens(ctx, G) {
  if (G.mode === 'paused' || G.mode === 'help') {
    ctx.fillStyle = 'rgba(18,24,20,.62)'; ctx.fillRect(0, 0, 1280, 720);
    panel(ctx, 340, 110, 600, 470, 'rgba(24,34,30,.94)', '#ffd166');
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd166';
    ctx.font = '900 46px Georgia,serif';
    ctx.fillText(G.mode === 'help' ? 'HOW TO PLAY' : 'PAUSED', 640, 186);
    ctx.fillStyle = '#fff8e7'; ctx.font = '700 22px system-ui'; ctx.textAlign = 'left';
    const lines = ['WASD / arrows — move        Shift — run / gallop',
      'Space / J — sword swing      F / K — sun spell (8 MP)',
      'Q — dash        E — talk, gather, drive the cart',
      'M — full map    H — help    P / Esc — pause',
      '1–6 — use inventory (potion heals, bread restores)',
      'Click — walk there / strike toward cursor',
      '', 'Follow the golden route to each ◆ objective.',
      'Finish all 6 quests and recover the Sun Gem!'];
    lines.forEach((l, i) => ctx.fillText(l, 408, 248 + i * 36));
    ctx.textAlign = 'center'; ctx.fillStyle = '#a7f3ea'; ctx.font = '900 20px system-ui';
    ctx.fillText('Press P, H or click to return', 640, 548);
  }
  if (G.mode === 'dead') {
    ctx.fillStyle = 'rgba(60,10,16,.55)'; ctx.fillRect(0, 0, 1280, 720);
    panel(ctx, 390, 210, 500, 280, 'rgba(40,14,18,.94)', '#ef476f');
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffb3c1';
    ctx.font = '900 52px Georgia,serif'; ctx.fillText('YOU FELL', 640, 300);
    ctx.fillStyle = '#fff8e7'; ctx.font = '700 22px system-ui';
    ctx.fillText('The Vale carries you back to Market Town…', 640, 348);
    ctx.fillStyle = '#ffd166'; ctx.font = '900 24px system-ui';
    ctx.fillText('Press Enter to rise again', 640, 420);
  }
  if (G.mode === 'won') {
    ctx.fillStyle = 'rgba(58,40,4,.38)'; ctx.fillRect(0, 0, 1280, 720);
    panel(ctx, 652, 96, 600, 520, 'rgba(43,32,16,.93)', '#ffd60a');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd60a'; ctx.font = '70px system-ui'; ctx.fillText('◆', 952, 196);
    ctx.fillStyle = '#fff8e7'; ctx.font = '900 50px Georgia,serif';
    ctx.fillText('THE SUN GEM SHINES!', 952, 262);
    ctx.font = '700 23px system-ui'; ctx.fillStyle = '#ffe9a8';
    ctx.fillText('Lighthouse lit · Shrine restored · Vale saved', 952, 304);
    const mins = Math.floor(G.elapsed / 60), secs = Math.floor(G.elapsed % 60);
    const rows = [['⏱ Time', `${mins}:${String(secs).padStart(2, '0')}`],
      ['★ Level reached', G.hero.level], ['🪙 Coins', G.hero.coins],
      ['⚔ Enemies defeated', G.kills], ['⚑ Quests complete', '6 / 6'],
      ['🏆 Rank', G.elapsed < 420 ? 'S — Legend of the Vale' : G.elapsed < 720 ? 'A — Sun Ranger' : 'B — Vale Friend']];
    rows.forEach(([k, v], i) => { ctx.textAlign = 'left'; ctx.fillStyle = '#d8f3dc';
      ctx.font = '800 24px system-ui'; ctx.fillText(k, 716, 362 + i * 40);
      ctx.textAlign = 'right'; ctx.fillStyle = '#ffffff'; ctx.fillText(String(v), 1190, 362 + i * 40); });
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd166'; ctx.font = '900 23px system-ui';
    ctx.fillText('Press Enter to roam again', 952, 592);
  }
}
