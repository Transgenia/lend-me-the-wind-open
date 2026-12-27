const HALF_TURN_SECONDS = 0.26;

// Keep one instance per actor. A negative yaw carries +X through +Z to -X.
export function createTurn() {
  let lastTime, lastX;
  let towardLeft = false;
  let progress = 0;

  return function turn({ t, x, near, phase }) {
    const dt = lastTime === undefined ? 0 : t - lastTime;
    const dx = x - (lastX ?? x);
    lastTime = t;
    lastX = x;

    if (dt < 0 || near || phase === 'hold' || phase === 'sail' || phase === 'arrived') {
      towardLeft = false;
      progress = 0;
      return 0;
    }

    // A stop finishes the current turn. Reversing retraces the same arc.
    if (dt > 0) {
      if (dx !== 0) towardLeft = dx < 0;
      const delta = dt / HALF_TURN_SECONDS;
      progress += towardLeft ? delta : -delta;
      // Subtracting simulation timestamps can leave a fraction of a turn at either end.
      if (progress < 1e-12) progress = 0;
      if (progress > 1 - 1e-12) progress = 1;
    }
    if (progress === 0) return 0;
    return -Math.PI * progress * progress * (3 - 2 * progress);
  };
}
