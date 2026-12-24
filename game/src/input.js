// Keyboard and mouse: WASD/arrows move, Shift runs, Space/J sword, F/K spell,
// Q dash, E talk/drive, M map, H help, P pause, 1-6 use inventory, click to
// walk toward a point or strike toward the cursor.
export function makeInput(canvas, handlers) {
  const keys = new Set();
  const input = { keys, mouse: { x: 640, y: 360, down: false }, moveTarget: null,
    axis() {
      let x = 0, y = 0;
      if (keys.has('a') || keys.has('arrowleft')) x -= 1;
      if (keys.has('d') || keys.has('arrowright')) x += 1;
      if (keys.has('w') || keys.has('arrowup')) y -= 1;
      if (keys.has('s') || keys.has('arrowdown')) y += 1;
      const m = Math.hypot(x, y);
      return m ? { x: x / m, y: y / m } : { x: 0, y: 0 };
    },
    get running() { return keys.has('shift'); },
  };
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
    if (e.repeat) return;
    keys.add(k === ' ' ? 'space' : k);
    handlers.key(k === ' ' ? 'space' : k);
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase() === ' ' ? 'space' : e.key.toLowerCase()));
  const pos = e => { const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * 1280, y: (e.clientY - r.top) / r.height * 720 }; };
  canvas.addEventListener('pointermove', e => Object.assign(input.mouse, pos(e)));
  canvas.addEventListener('pointerdown', e => { Object.assign(input.mouse, pos(e));
    input.mouse.down = true; handlers.click(input.mouse.x, input.mouse.y); });
  addEventListener('pointerup', () => input.mouse.down = false);
  return input;
}
