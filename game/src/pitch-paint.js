// pitch-paint.js — the marked pitch, two goals with nets, the crowd that
// reacts to a goal, and the floodlights. Everything the brief asks a
// screenshot to show is painted here first, big and readable.

export const VIEW = { width: 1280, height: 720, pitchX: 90, pitchY: 140, pitchW: 1100, pitchH: 470 };

export function pitchPoint(x, y) {
  return {
    px: VIEW.pitchX + (x / 100) * VIEW.pitchW,
    py: VIEW.pitchY + (y / 60) * VIEW.pitchH,
  };
}

export function paintMarkedPitch(ctx, state, t) {
  const { pitchX: x, pitchY: y, pitchW: w, pitchH: h } = VIEW;
  // Night sky behind the stadium bowl.
  ctx.fillStyle = '#0b1e3a';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  paintCrowdThatReacts(ctx, state, t);
  paintFloodlights(ctx);

  // Mowed stripes, alternating light and dark green.
  for (let i = 0; i < 10; i += 1) {
    ctx.fillStyle = i % 2 ? '#2f9e44' : '#37b24d';
    ctx.fillRect(x + (w / 10) * i, y, w / 10, h);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);

  // Halfway line and centre circle.
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 5, 0, Math.PI * 2);
  ctx.fill();

  // Penalty boxes, six-yard boxes and corner arcs, both ends.
  for (const side of [0, 1]) {
    const bx = side ? x + w - 150 : x;
    ctx.strokeRect(bx, y + h / 2 - 130, 150, 260);
    const sx = side ? x + w - 62 : x;
    ctx.strokeRect(sx, y + h / 2 - 70, 62, 140);
    const spot = pitchPoint(side ? 89 : 11, 30);
    ctx.beginPath();
    ctx.arc(spot.px, spot.py, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const [cx, cy, a0] of [[x, y, 0], [x + w, y, Math.PI / 2], [x + w, y + h, Math.PI], [x, y + h, -Math.PI / 2]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 18, a0, a0 + Math.PI / 2);
    ctx.stroke();
  }

  paintTwoGoalsWithNets(ctx, state, t);
}

export function paintTwoGoalsWithNets(ctx, state, t) {
  const goalTop = pitchPoint(0, 24).py;
  const goalBottom = pitchPoint(0, 36).py;
  const ripple = state.phase === 'goal' ? Math.sin(t * 18) * 4 : 0;
  for (const side of [0, 1]) {
    const gx = side ? VIEW.pitchX + VIEW.pitchW : VIEW.pitchX - 34;
    const gw = 34;
    // Net: pale box with a grid; it ripples when a goal goes in.
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(gx, goalTop, gw, goalBottom - goalTop);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.5;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(gx + (gw / 4) * i, goalTop);
      ctx.lineTo(gx + (gw / 4) * i + ripple, goalBottom);
      ctx.stroke();
    }
    for (let i = 1; i < 5; i += 1) {
      const yy = goalTop + ((goalBottom - goalTop) / 5) * i;
      ctx.beginPath();
      ctx.moveTo(gx, yy);
      ctx.lineTo(gx + gw, yy + ripple * 0.4);
      ctx.stroke();
    }
    // Posts and crossbar, thick enough to read at thumbnail size.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.strokeRect(side ? gx : gx + gw - 3, goalTop, 3, goalBottom - goalTop);
    ctx.beginPath();
    ctx.moveTo(gx, goalTop);
    ctx.lineTo(gx + gw, goalTop);
    ctx.moveTo(gx, goalBottom);
    ctx.lineTo(gx + gw, goalBottom);
    ctx.stroke();
  }
}

export function paintCrowdThatReacts(ctx, state, t) {
  // Two crowd bands. Excitement lifts the whole band: after a goal the
  // crowd jumps, in normal play it only sways.
  const jump = state.crowd > 0.7 ? Math.abs(Math.sin(t * 7)) * 7 : Math.sin(t * 2) * 1.5;
  const colors = ['#ffd23f', '#ef476f', '#06d6a0', '#f8f9fa', '#4cc9f0', '#ff8fa3'];
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 72; i += 1) {
      const cx = 18 + i * 17.4 + (row % 2) * 8;
      const cy = 96 + row * 15 - jump * ((i * 7 + row * 3) % 3) * 0.4;
      ctx.fillStyle = colors[(i * 5 + row * 2) % colors.length];
      ctx.beginPath();
      ctx.arc(cx, cy, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    state.phase === 'goal' ? 'CROWD: GOAL!!!' : state.shotInFlight ? 'CROWD: SHOT!!!' : 'CROWD',
    640, 90,
  );
}

export function paintFloodlights(ctx) {
  for (const fx of [46, 1234]) {
    ctx.fillStyle = '#dee2e6';
    ctx.fillRect(fx - 3, 84, 6, 56);
    ctx.fillStyle = '#fff3bf';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(fx - 12 + (i % 2) * 24, 78 + Math.floor(i / 2) * 14, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    const glow = ctx.createRadialGradient(fx, 84, 4, fx, 84, 90);
    glow.addColorStop(0, 'rgba(255,243,191,0.35)');
    glow.addColorStop(1, 'rgba(255,243,191,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(fx - 90, 0, 180, 180);
  }
}
