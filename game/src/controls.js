// controls.js — keyboard and mouse for Rian: WASD or arrows to move,
// Shift to sprint (stamina drains), J or a click to pass to the open
// teammate, Space or K to shoot toward the top corner Bara named.

export function createKeyboardMouseControls(canvas) {
  const keys = new Set();
  const queued = { pass: false, shoot: false };
  let aimTop = true;

  window.addEventListener('keydown', (e) => {
    keys.add(e.code);
    if (e.code === 'KeyJ') queued.pass = true;
    if (e.code === 'Space' || e.code === 'KeyK') { queued.shoot = true; e.preventDefault(); }
    if (e.code === 'ArrowUp' || e.code === 'KeyW') aimTop = true;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') aimTop = false;
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const y = ((e.clientY - rect.top) / rect.height) * 720;
    aimTop = y < 375;
    queued.pass = true;
  });

  return {
    readPlayerControls() {
      const input = {
        moveX: (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0),
        moveY: (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0),
        sprint: keys.has('ShiftLeft') || keys.has('ShiftRight'),
        pass: queued.pass,
        shoot: queued.shoot,
        aimTop,
      };
      queued.pass = false;
      queued.shoot = false;
      const len = Math.hypot(input.moveX, input.moveY);
      if (len > 1) { input.moveX /= len; input.moveY /= len; }
      return input;
    },
  };
}
