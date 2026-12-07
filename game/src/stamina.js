// stamina.js — the stamina system: sprinting drains it, a tired player
// runs slower and shoots weaker, and holding team shape recovers it.
// Shaping a move beats chasing the ball because the presser tires first.

export function updateStaminaSystem(player, moved, sprinting, inShape, dt) {
  if (sprinting && moved > 0.01) {
    player.stamina = Math.max(0, player.stamina - 26 * dt);
  } else if (moved > 0.01) {
    player.stamina = Math.max(0, player.stamina - 5 * dt);
  }
  if (inShape && moved < 0.4) {
    // Holding shape is rest: the legs come back while the team keeps its
    // spacing, which is what makes a shaped move stronger than a chase.
    player.stamina = Math.min(100, player.stamina + 11 * dt);
  }
  player.tired = player.stamina < 35;
  return player.stamina;
}

export function tiredSpeedFactor(player) {
  // Full legs at 100, heavy legs under 35: speed slides down smoothly so
  // the player feels stamina before the bar empties.
  const s = Math.max(0, Math.min(100, player.stamina));
  return 0.55 + 0.45 * (s / 100);
}

export function shotPowerFactor(player) {
  const s = Math.max(0, Math.min(100, player.stamina));
  return 0.6 + 0.4 * (s / 100);
}

export function staminaLabel(player) {
  if (player.stamina >= 70) return 'FRESH';
  if (player.stamina >= 35) return 'WORKING';
  return 'TIRED';
}
