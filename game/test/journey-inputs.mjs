// The same player inputs are sampled at both rates. Never write simulation fields.
import { createSim, step, actionAt } from '../src/sim.js';

export function controls(t, first = 1, both = true) {
  const during = (begin, end) => t >= begin && t < end;
  const key = (move = 0, grip = false) => ({ move, grip });
  if (t < 3.5) return key(1, t >= 2);
  if (during(14, 14.2) || during(22.5, 22.7)) return key(0, true);
  if (during(21, 22.5) || during(23, 24.3)) return key(1);
  if (during(24.5, 26.1)) return key(t < 25.1 ? -1 : 1, true);
  // Drop the first load beside the cloth, then retry from the same place.
  if (during(26.5, 27.3)) return key(0, true);
  const dir = first === 1 ? -1 : 1;
  const duration = dir < 0 ? 2 : 1.8;
  if (during(28, 28.7 + duration)) return key(t < 28.7 ? 0 : dir, true);
  if (during(31, 31 + duration)) return key(-dir);
  if (both && during(34, dir < 0 ? 36.5 : 36.7)) return key(t < 34.7 ? 0 : -dir, true);
  if (during(37, 42.5)) return key(1);
  if (during(43, 43.2)) return key(0, true);
  if (during(44, 45) || during(83, 84)) return key(1);
  if (during(46, 47) || during(81, 82)) return key(-1);
  if (during(59, 59 + 20 / 30) || during(62, 66 + 7 / 30)) return key(1);
  if (during(60, 61.5)) return key(t < 60.9 ? -1 : 0, true);
  if (during(66.5, 68)) return key(t < 67.4 ? 1 : 0, true);
  if (during(68.5, 70 + 19 / 30)) return key(-1);
  if (during(71, 72.7)) return key(1, true);
  if (during(80, 80.2) || during(90, 90.2) || during(92, 93.5)) return key(0, true);
  if (during(88.5, 90)) return key(-1);
  if (during(90.5, 92)) return key(1);
  return key();
}

export function route(fps, first = 1, both = true) {
  const s = createSim();
  const frames = [{ ...s }], changes = [];
  for (let i = 0; i < 104 * fps; i++) {
    const input = controls(i / fps, first, both);
    for (let j = 0; j < 60 / fps; j++) {
      const before = s.phase;
      step(s, input);
      if (before !== s.phase) {
        changes.push({ phase: s.phase, t: s.t, age: s.age, x: s.x, action: actionAt(s), gusts: s.gusts,
          drops: s.drops, firstGift: s.firstGift, windMask: s.windMask, lensMask: s.lensMask });
      }
    }
    frames.push({ ...s });
  }
  return { frames, changes };
}
