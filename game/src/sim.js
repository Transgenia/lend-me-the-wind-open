// Metres, radians and integer ticks. The renderer owns the camera and the accumulator.
const HZ = 60;
const REACH = -0.38;
const CROSS = Math.PI / 2;
const MAX_LAUNCH_ANGLE = Math.PI / 6;
const WALK_STEP = (REACH + 2.25) / 96;
const TURN_STEP = CROSS / 78;
const RETURN_TICKS = 144;
const BEATS = [[6, 24], [42, 26], [87, 80]];
export const GATES = [0.24, 0.50, 0.76];
export const GLASS_ANGLE = 36;
export const GLASS_TOLERANCE = 4;
export const LIFT_TARGET = 0.78;
export const LIFT_TOLERANCE = 0.12;
export const SKY_TOLERANCE = 0.08;

export function gateSide(s, i = s.gates) {
  if (i < 0 || i >= GATES.length) return 0;
  const side = i === 1 ? 1 : -1;
  if (s.phase === 'crossing') return side;
  if (s.phase === 'homebound') return -side;
  return 0;
}

export function echoes(s) {
  const found = s.found;
  let mask = found & 1;
  if ((found & 2) && (found & 1024)) mask |= 2;
  if ((found & 16) && (found & 2048)) mask |= 4;
  if ((found & 4) && (found & 256)) mask |= 8;
  return mask;
}

export function createSim() {
  return {
    t: 0, x: -2.25, phase: 'walk', angle: CROSS, boatX: 0, boatZ: 0,
    wind: 0, travel: 0, steer: 0, launches: 0, grabs: 0, misses: 0,
    releases: 0, near: false, gusts: 0, fan: 0,
    tick: 0, gripDown: false, returnTick: 0, speed: 0,
    age: 0, phaseTick: 0, bells: 0, slack: 0, pull: 0, freed: false,
    flight: 0, light: 0, breath: 0,
    cargo: 0, windMask: 0, targetBit: 0, firstGift: 0, drops: 0,
    lensMask: 0, lensSide: 0, aim: 0, goal: 0, lock: 0,
    area: '', z: 0, depthLatch: 0, found: 0, effort: 0, working: false,
    gates: 0, waiting: false, lit: 0,
    sail: 65, air: 0.35, mass: 1, lift: 0, liftV: 0, byWind: false,
    tilt: 0, byGlass: 0, skyAngle: -0.68, constellation: false,
    stable: 0, solvedTick: -1, glassHold: 0, backDown: false,
    lateralV: 0, gustForce: 0,
  };
}

function pulse(age, length) {
  return age > 0 && age < length ? Math.sin(Math.PI * age / length) ** 2 : 0;
}

function blow(s) {
  const beat = s.tick % 210;
  let started = false;
  s.fan = 0;
  // The fan leads the air at the hull by eight ticks.
  s.wind = 0.12;
  for (const [start, length] of BEATS) {
    if (beat === start) started = true;
    s.fan += pulse(beat - start, length);
    s.wind += 0.88 * pulse(beat - start - 8, length);
  }
  return started;
}

function release(s) {
  s.releases++;
  if (s.angle > MAX_LAUNCH_ANGLE) {
    s.misses++;
    s.phase = 'return';
    s.returnTick = s.tick;
  } else {
    s.phase = 'sail';
    s.launches++;
  }
}

function drift(s) {
  const u = (s.tick - s.returnTick) / RETURN_TICKS;
  if (u >= 1) {
    s.boatX = s.boatZ = 0;
    s.phase = 'walk';
    return;
  }
  // A smooth out-and-back eddy, with the greatest slip broadside to the gust.
  const arc = Math.sin(Math.PI * u) ** 2;
  s.boatX = 0.46 * arc * Math.sin(s.angle);
  s.boatZ = 0.16 * arc * Math.cos(Math.PI * u);
}

function steer(s, move, progress) {
  // The helm drives a damped lateral spring. A crosswind can move the hull
  // even with the helm centred, without changing progress along the route.
  // The channel narrows toward the dock. Centre the rudder and damp residual
  // motion before arrival, rather than snapping the hull across the last gap.
  const room = Math.max(0, Math.min(1, (0.97 - progress) / 0.15));
  const damping = 1 - room;
  s.steer += (move * room - s.steer) * (0.095 + 0.2 * damping);
  const crosswind = 0.13 * s.wind * Math.sin(2.7 * s.t);
  const target = room * ((0.46 + 0.16 * s.wind) * s.steer + crosswind);
  const frequency = 5.3 + 10 * damping;
  s.lateralV += (frequency ** 2 * (target - s.boatZ) - 1.75 * frequency * s.lateralV) / HZ;
  s.boatZ += s.lateralV / HZ;
  if (progress === 1) s.boatZ = s.steer = s.lateralV = 0;
}

function sail(s, move) {
  // Wind projected along the bow accelerates the hull against linear drag.
  const drive = (0.05 + 0.17 * s.wind) * Math.cos(s.angle);
  s.speed += (drive - s.speed) * 0.042;
  s.travel = Math.min(1, s.travel + s.speed / HZ);
  steer(s, move, s.travel);
  if (s.travel === 1) {
    s.phase = 'arrived';
    s.speed = 0;
  }
}

function firstTrip(s, move, grip, pressed) {
  const started = blow(s);
  if (s.phase === 'walk' || s.phase === 'return') {
    // Test reach before moving so a press from outside never latches on arrival.
    if (s.phase === 'walk' && pressed && s.x === REACH) {
      s.phase = 'hold';
      s.grabs++;
    } else {
      s.x = Math.max(-2.65, Math.min(REACH, s.x + move * WALK_STEP));
      if (s.x > REACH - 1e-10) s.x = REACH;
      if (s.phase === 'return') drift(s);
    }
  }

  if (s.phase === 'hold') {
    if (!grip) {
      release(s);
    } else {
      s.angle = Math.max(0, Math.min(CROSS, s.angle - move * TURN_STEP));
      if (s.angle < 1e-10) s.angle = 0;
      // Keep the exact 30° hint and the release decision on the same side of rounding.
      if (Math.abs(s.angle - MAX_LAUNCH_ANGLE) < 1e-10) s.angle = MAX_LAUNCH_ANGLE;
    }
  } else if (s.phase === 'sail') {
    sail(s, move);
  }
  // A pulse coinciding with docking never leaves Nico's fan.
  if (started && s.phase !== 'arrived') s.gusts++;
  s.near = s.x === REACH && (s.phase === 'walk' || s.phase === 'hold');
}

const EDGE = 4.3;
const WALK_SPEED = 1.55;
const CONTACT = -0.32;
const LENS_X = 3.28;

function inRange(x, center, radius) {
  return Math.abs(x - center) <= radius + 1e-10;
}

export const SPOTS = [[-3.1, -1.45], [0, 0.05], [3.1, -1.45]];
export const WORKSHOP = [-1.85, 1.1];
export const AREAS = ['tiles', 'bakery', 'bridge', 'shade'];
const PORTALS = [-3.28, 2.67, -LENS_X, LENS_X];

export function portalAt(s) {
  if (s.gripDown || (s.phase !== 'roofs' && s.phase !== 'windows')) return '';
  const base = s.phase === 'roofs' ? 0 : 2;
  for (let i = base; i < base + 2; i++) {
    if (inRange(s.x, PORTALS[i], 0.64)) return AREAS[i];
  }
  return '';
}

export function spotAt(s) {
  if (s.phase !== 'roam') return -1;
  return SPOTS.findIndex(([x, z]) => Math.hypot(s.x - x, s.z - z) <= 0.87 + 1e-10);
}

function changeArea(s, area, depth) {
  const i = AREAS.indexOf(area || s.area);
  s.phase = area ? 'roam' : i < 2 ? 'roofs' : 'windows';
  s.area = area;
  s.x = area ? 0 : PORTALS[i];
  s.z = area ? 2.2 : 0;
  s.depthLatch = Math.sign(depth) || s.depthLatch;
  s.working = false;
  s.effort = 0;
}

function roam(s, move, depth, grip, pressed, back) {
  if (back) {
    changeArea(s, '', depth);
    return;
  }

  const i = spotAt(s);
  if (i >= 0 && (pressed || s.working)) {
    const bit = 1 << (AREAS.indexOf(s.area) * 3 + i);
    if (!(s.found & bit)) {
      if (!grip) {
        letGo(s);
        return;
      }
      if (i === 0) s.effort = 1;
      else s.effort = advance(s.effort, i === 1 ? 1 : move, i === 1 ? 1 : 0.8);
      s.working = s.effort < 1;
      if (!s.working) s.found |= bit;
      return;
    }
  }

  const distance = 2.3 / (HZ * Math.max(1, Math.hypot(move, depth)));
  s.x = Math.max(-EDGE, Math.min(EDGE, s.x + move * distance));
  s.z = Math.max(-2.55, Math.min(2.55, s.z + depth * distance));
  if (spotAt(s) !== i) s.effort = 0;
  if (Math.abs(s.x) < 0.8) {
    if (depth < 0 && s.z <= -2.5) {
      // Adjacent entries in AREAS share a back passage.
      changeArea(s, AREAS[AREAS.indexOf(s.area) ^ 1], depth);
    } else if (depth > 0 && s.z >= 2.5) {
      changeArea(s, '', depth);
    }
  }
}

function targetAt(s) {
  if (!(s.windMask & 1) && inRange(s.x, -3.28, 0.63)) return 1;
  if (!(s.windMask & 2) && inRange(s.x, 2.67, 0.63)) return 2;
  return 0;
}

function walkIsland(s, move) {
  s.x = Math.max(-EDGE, Math.min(EDGE, s.x + move * WALK_SPEED / HZ));
}

export function actionAt(s) {
  const within = (x, radius = 0.58) => inRange(s.x, x, radius);
  switch (s.phase) {
    case 'arrived': return 'land';
    case 'roofs':
      if (within(-2)) return 'bell';
      if (!s.freed && within(0)) return 'rope';
      if (s.freed && s.windMask !== 3 && within(0)) return 'catch';
      if (s.windMask && within(4)) return 'depart';
      break;
    case 'windows':
      if (within(-2)) return 'bell';
      if (!(s.lensMask & 1) && within(-LENS_X, 0.55)) return 'lens';
      if (!(s.lensMask & 2) && within(LENS_X, 0.55)) return 'lens';
      if (s.lensMask === 3 && within(0)) return 'map';
      break;
    case 'reveal': return s.age >= 7 ? 'return' : '';
    case 'home': return s.x <= -2.51 ? 'exchange' : '';
    case 'gift': return within(REACH, 0.10) ? 'fan' : '';
  }
  return '';
}

function advance(value, effort, seconds) {
  const next = value + Math.max(0, effort) / (seconds * HZ);
  return next >= 1 - 1e-10 ? 1 : next;
}

function letGo(s) {
  if (s.phase === 'roam') {
    s.working = false;
    s.effort = 0;
  }
  if (s.phase === 'hold') s.phase = 'walk';
  if (s.phase === 'rope') {
    s.phase = 'roofs';
    s.slack = s.pull = 0;
  }
  if (s.phase === 'carry') {
    s.phase = 'roofs';
    s.cargo = s.targetBit = 0;
  }
  if (s.phase === 'lens') {
    s.phase = 'windows';
    s.lensSide = s.aim = s.goal = s.lock = 0;
  }
  if (s.phase === 'map') {
    s.phase = 'windows';
    s.light = 0;
  }
  if (s.phase === 'gift') s.breath = 0;
}

function carry(s, move, grip) {
  if (grip) {
    walkIsland(s, move);
    s.cargo = advance(s.cargo, 1, 0.6);
    s.targetBit = targetAt(s);
    return;
  }
  if (s.targetBit && s.cargo >= 0.5) {
    if (!s.windMask) s.firstGift = s.targetBit;
    s.windMask |= s.targetBit;
  } else {
    s.drops++;
  }
  letGo(s);
}

function aimLens(s, move) {
  const aligned = () => Math.abs(s.aim - s.goal) <= 0.13 + 1e-10;
  const rate = aligned() ? 0.25 : 1;
  s.aim = Math.max(-1, Math.min(1, s.aim + move * rate / (1.4 * HZ)));
  s.lock = aligned() ? advance(s.lock, 1, 0.48) : 0;
  if (s.lock === 1) {
    s.lensMask |= s.lensSide < 0 ? 1 : 2;
    letGo(s);
  }
}

function navigate(s, move, gentle) {
  const returning = s.phase === 'homebound';
  const mark = GATES[s.gates];
  const side = gateSide(s);
  // Integrate distance, never elapsed phase time. A wait cannot bank progress.
  const next = s.flight + 1 / (HZ * (returning ? 8 : 9));
  let progress = next >= 1 - 1e-12 ? 1 : next;
  // Keep the midpoint exact when repeated additions round just shy of 0.5.
  if (side && Math.abs(next - mark) < 1e-12) progress = mark;
  steer(s, move, progress);
  if (side && progress >= mark) {
    const assisted = returning ? s.byGlass === 3 || (s.found & 256) : s.byWind || (s.found & 2);
    if (!gentle && side * s.boatZ < (assisted ? 0.18 : 0.29)) {
      s.flight = mark;
      s.waiting = true;
      return;
    }
    s.waiting = false;
    s.gates++;
    s.lit++;
  }
  s.flight = progress;
  if (s.flight === 1) {
    s.phase = returning ? 'hands' : 'windowLanding';
    s.x = returning ? REACH : -EDGE;
  }
}

export function inspectAt(s) {
  if (s.phase === 'end') return 'sky';
  if (s.phase !== 'roam' || Math.hypot(s.x - WORKSHOP[0], s.z - WORKSHOP[1]) > 0.84 + 1e-10) return '';
  if (s.area === 'tiles' && !s.byWind) return 'winch';
  if (s.area === 'bridge' && s.byGlass !== 3) return 'optic';
  return '';
}

function equilibrium(s) {
  const flow = s.air * Math.cos(s.sail * Math.PI / 180);
  return Math.min(1.35, 1.7 * flow * flow / s.mass);
}

function winch(s, move, depth, pressed) {
  if (pressed) s.mass = s.mass === 1 ? 0.5 : s.mass === 0.5 ? 1.5 : 1;
  s.air = Math.max(0.2, Math.min(1, s.air - depth * 0.6 / HZ));
  const rate = inRange(equilibrium(s), LIFT_TARGET, LIFT_TOLERANCE + 0.08) ? 15 : 60;
  s.sail = Math.max(-75, Math.min(75, s.sail + move * rate / HZ));

  // A semi-implicit spring with near-critical damping. The actual load, not
  // its predicted equilibrium, has to stay inside the marked band.
  const omega = 8 / Math.sqrt(s.mass);
  const acceleration = omega ** 2 * (equilibrium(s) - s.lift) - 1.8 * omega * s.liftV;
  s.liftV += acceleration / HZ;
  s.lift = Math.max(0, Math.min(1.35, s.lift + s.liftV / HZ));
  if (s.lift === 0 || s.lift === 1.35) s.liftV = 0;
  s.stable = inRange(s.lift, LIFT_TARGET, LIFT_TOLERANCE) ? advance(s.stable, 1, 0.75) : 0;
  if (s.stable === 1) {
    s.liftV = 0;
    s.byWind = true;
    s.solvedTick = s.tick;
  }
}

function optic(s, move) {
  const rate = inRange(Math.abs(2 * s.tilt), GLASS_ANGLE, GLASS_TOLERANCE + 2) ? 7.5 : 30;
  s.tilt = Math.max(-32, Math.min(32, s.tilt + move * rate / HZ));
  const ray = 2 * s.tilt;
  const bit = ray < 0 ? 1 : 2;
  const onTarget = !(s.byGlass & bit) && inRange(Math.abs(ray), GLASS_ANGLE, GLASS_TOLERANCE);
  s.stable = onTarget ? advance(s.stable, 1, 0.6) : 0;
  if (s.stable === 1) {
    s.byGlass |= bit;
    if (s.byGlass === 3) s.solvedTick = s.tick;
    else s.stable = 0;
  }
}

function sky(s, move) {
  if (s.constellation) return;
  const rate = Math.abs(s.skyAngle) <= 2 * SKY_TOLERANCE ? 0.24 : 0.96;
  s.skyAngle = Math.max(-1, Math.min(1, s.skyAngle + move * rate / HZ));
  if (Math.abs(Math.abs(s.skyAngle) - SKY_TOLERANCE) < 1e-10) {
    s.skyAngle = Math.sign(s.skyAngle) * SKY_TOLERANCE;
  }
  s.stable = Math.abs(s.skyAngle) < SKY_TOLERANCE ? advance(s.stable, 1, 0.72) : 0;
  if (s.stable === 1) {
    s.constellation = true;
    s.skyAngle = 0;
  }
}

function instrument(s, move, depth, pressed, back) {
  if (back || (s.solvedTick >= 0 && s.tick - s.solvedTick >= 78)) {
    if (s.phase === 'optic' && s.byGlass !== 3) s.glassHold = s.stable;
    s.phase = s.phase === 'sky' ? 'end' : 'roam';
    s.solvedTick = -1;
    s.stable = 0;
    return;
  }
  if (s.solvedTick >= 0) return;
  if (s.phase === 'winch') winch(s, move, depth, pressed);
  else if (s.phase === 'optic') optic(s, move);
  else sky(s, move);
}

function explore(s, move, grip, pressed, { skip, depth = 0, back: heldBack = false, gentle = false }) {
  const back = heldBack && !s.backDown;
  s.backDown = heldBack;
  const entry = pressed && !heldBack ? inspectAt(s) : '';
  if (entry) {
    s.phase = entry;
    s.stable = entry === 'optic' ? s.glassHold : Number(entry === 'sky' && s.constellation);
    if (entry === 'optic') s.glassHold = 0;
    return;
  }
  if (s.phase === 'winch' || s.phase === 'optic' || s.phase === 'sky') {
    instrument(s, move, depth, pressed, back);
    return;
  }
  if (Math.sign(depth) !== s.depthLatch) s.depthLatch = 0;
  if (s.depthLatch) depth = 0;
  const action = pressed ? actionAt(s) : '';
  switch (s.phase) {
    case 'arrived':
      if (action === 'land') s.phase = 'disembark';
      break;
    case 'disembark':
    case 'windowLanding':
      if (skip || s.age >= 6.5) {
        s.phase = s.phase === 'disembark' ? 'roofs' : 'windows';
        s.x = -EDGE;
      }
      break;
    case 'roam':
      roam(s, move, depth, grip, pressed, back);
      break;
    case 'roofs':
    case 'windows': {
      const area = depth < 0 && !heldBack ? portalAt(s) : '';
      if (area) changeArea(s, area, depth);
      else if (action === 'bell') s.bells++;
      else if (action === 'catch') s.phase = 'carry';
      else if (action === 'lens') {
        s.phase = 'lens';
        s.lensSide = s.x < 0 ? -1 : 1;
        s.goal = 0.63 * s.lensSide;
      } else if (action === 'rope' || action === 'map') {
        s.phase = action;
        s.x = CONTACT;
      } else if (action === 'depart') {
        s.phase = 'crossing';
        s.flight = 0;
        s.boatZ = s.steer = s.lateralV = 0;
      } else {
        walkIsland(s, move);
      }
      break;
    }
    case 'carry':
      carry(s, move, grip);
      break;
    case 'lens':
      if (!grip) letGo(s);
      else aimLens(s, move);
      break;
    case 'rope':
      if (!grip) letGo(s);
      else if (s.slack < 1) s.slack = advance(s.slack, -move, 0.55);
      else {
        s.pull = advance(s.pull, move, 0.85);
        if (s.pull === 1) {
          s.freed = true;
          s.phase = 'roofs';
        }
      }
      break;
    case 'map':
      if (!grip) letGo(s);
      else {
        s.light = advance(s.light, move, 1.5);
        if (s.light === 1) s.phase = 'reveal';
      }
      break;
    case 'reveal':
      if (action === 'return') {
        s.phase = 'homebound';
        s.flight = 0;
      }
      break;
    case 'crossing':
    case 'homebound':
      navigate(s, move, gentle);
      break;
    case 'hands':
      if (skip || s.age >= 9.8) {
        s.phase = 'home';
        s.x = -2.1;
      }
      break;
    case 'home':
    case 'gift':
      if (action === 'exchange') s.phase = 'gift';
      else if (action === 'fan' || (grip && s.breath > 0)) {
        s.breath = advance(s.breath, 1, 1.3);
        if (s.breath === 1) {
          s.phase = 'ending';
          s.flight = 0;
        }
      } else {
        s.breath = 0;
        s.x = Math.max(-2.65, Math.min(REACH, s.x + move * WALK_SPEED / HZ));
      }
      break;
    case 'ending':
      s.flight = Math.min(1, s.age / 9);
      if (s.flight === 1) s.phase = 'haven';
      break;
    case 'haven':
      if (s.age >= 7) s.phase = 'end';
      break;
  }
}

function localWind(s) {
  if ((s.phase === 'roofs' && s.freed) || s.phase === 'carry' || s.phase === 'crossing') {
    return 0.42 + 0.13 * Math.sin(2.4 * s.t) + 0.07 * Math.sin(4.1 * s.t);
  }
  if (s.phase === 'homebound') return 0.26 + 0.09 * Math.sin(2.1 * s.t);
  if (s.phase === 'ending') {
    // Lía answers with the same rhythm once. Nico's fan and pulse count stay still.
    const beat = s.tick - s.phaseTick;
    for (const [start, length] of BEATS) {
      const amplitude = pulse(beat - start, length);
      if (amplitude > 0) return amplitude;
    }
  }
  return 0;
}

export function step(s, input) {
  const { move = 0, grip = false, cancel = false } = input;
  if (cancel && (s.phase === 'winch' || s.phase === 'optic' || s.phase === 'sky')) return;
  const pressed = grip && !s.gripDown;
  const previous = s.phase;
  const previousArea = s.area;
  s.gripDown = grip;
  if (cancel) {
    letGo(s);
  } else {
    s.t = ++s.tick / HZ;
    s.age = (s.tick - s.phaseTick) / HZ;
    if (s.travel < 1) firstTrip(s, move, grip, pressed);
    else explore(s, move, grip, pressed, input);
  }
  if (previous !== s.phase || previousArea !== s.area) {
    s.phaseTick = s.tick;
    s.age = 0;
    if (s.phase === 'crossing' || s.phase === 'homebound') {
      s.gates = 0;
      s.waiting = false;
    }
  }
  if (s.travel === 1) {
    s.fan = 0;
    s.wind = localWind(s);
  }
  s.gustForce = Math.min(1, s.wind + 0.38 * s.cargo);
}
