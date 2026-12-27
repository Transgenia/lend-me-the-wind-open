import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim, step } from '../src/sim.js';
import { createSound } from '../src/sound.js';

function advance(s, frames, move = 0, grip = false) {
  for (let i = 0; i < frames; i++) step(s, { move, grip, cancel: false });
}

test('Distance, edges and both walk limits', () => {
  const s = createSim();
  assert.equal(s.x, -2.25);
  advance(s, 96, 1, true);
  assert.equal(s.x, -0.38);
  assert.equal(s.t, 1.6);
  assert.equal(s.near, true);
  assert.equal(s.grabs, 0);
  advance(s, 12, 1, true);
  assert.equal(s.phase, 'walk');
  advance(s, 1);
  advance(s, 1, 0, true);
  assert.equal(s.phase, 'hold');
  advance(s, 1);
  advance(s, 180, -1);
  assert.equal(s.x, -2.65);
  assert.equal(s.near, false);
  assert.equal(s.grabs, 1);
});

test('Switching views needs no input event. Holding freezes the bow pivot, not time.', () => {
  const s = createSim();
  advance(s, 96, 1);
  advance(s, 78, 1, true);
  assert.equal(s.angle, 0);
  const atSwitch = structuredClone(s);
  advance(s, 60, 0, true);
  assert.equal(s.grabs, atSwitch.grabs);
  assert.equal(s.releases, 0);
  assert.equal(s.phase, 'hold');
  assert.deepEqual([s.x, s.boatX, s.boatZ, s.angle], [-0.38, 0, 0, 0]);
  assert.equal(s.t, atSwitch.t + 1);
  advance(s, 78, -1, true);
  assert.ok(Math.abs(s.angle - Math.PI / 2) < 1e-10);
  advance(s, 1);
  assert.equal(s.phase, 'return');
  advance(s, 72);
  assert.ok(s.boatX > 0.3);
  advance(s, 72);
  assert.equal(s.phase, 'walk');
  assert.equal(s.near, true);
  assert.deepEqual([s.boatX, s.boatZ, s.releases, s.misses, s.launches], [0, 0, 1, 1, 0]);
});

test('Cancel prevails over release, with button up or still down. A new press works.', () => {
  for (const grip of [true, false]) {
    const s = createSim();
    advance(s, 96, 1);
    advance(s, 78, 1, true);
    const t = s.t;
    step(s, { move: 0, grip, cancel: true });
    assert.equal(s.phase, 'walk');
    assert.equal(s.t, t);
    advance(s, 5, 0, grip);
    advance(s, 1);
    assert.deepEqual([s.grabs, s.releases, s.misses, s.launches], [1, 0, 0, 0]);
    advance(s, 1, 0, true);
    advance(s, 1);
    assert.equal(s.phase, 'sail');
  }
});

test('The same wind and release time produce distinct outcomes, and steering is reversible', () => {
  const s = createSim();
  advance(s, 96, 1);
  const cross = structuredClone(s);
  advance(s, 78, 1, true);
  advance(cross, 78, 0, true);
  advance(s, 1);
  advance(cross, 1);
  assert.deepEqual([s.t, s.wind, s.gusts], [cross.t, cross.wind, cross.gusts]);
  assert.deepEqual([s.phase, cross.phase], ['sail', 'return']);
  advance(s, 45, 1);
  assert.ok(s.steer > 0.8 && s.boatZ > 0);
  advance(s, 60, -1);
  assert.ok(s.steer < -0.8 && s.boatZ < 0);
  assert.equal(s.launches, 1);
});

test('The 30 degree hint and the launch decision agree at the boundary', () => {
  for (const ticks of [51, 52]) {
    const s = createSim();
    advance(s, 96, 1);
    advance(s, ticks, 1, true);
    assert.equal(s.angle <= Math.PI / 6, ticks === 52);
    advance(s, 1);
    assert.equal(s.phase, ticks === 52 ? 'sail' : 'return');
  }
});

test('Repeated two short pulses then one long, with air lag at the bow', () => {
  const s = createSim();
  const spans = [];
  let active = false;
  let fanStart, windStart;
  for (let i = 0; i < 420; i++) {
    advance(s, 1);
    if (s.fan > 0 && !active) spans.push(0);
    active = s.fan > 0;
    if (active) {
      spans[spans.length - 1]++;
      fanStart ??= s.t;
    }
    if (s.wind > 0.13) windStart ??= s.t;
    assert.ok(s.wind >= 0 && s.wind <= 1 && s.fan >= 0 && s.fan <= 1);
  }
  assert.equal(s.gusts, 6);
  assert.ok(windStart > fanStart);
  assert.deepEqual(spans.slice(0, 3), spans.slice(3));
  assert.ok(spans[2] > 2 * Math.max(spans[0], spans[1]));
});

function take(fps) {
  const s = createSim();
  const trace = [];
  let arrived, drop, recovery, launch;
  for (let frame = 0; frame < 26 * fps; frame++) {
    for (let n = 0; n < 60 / fps; n++) {
      const t = s.t;
      const grip = t < 0.25 || (t >= 3 && t < 8) || (t >= 11 && t < 15);
      const move = t < 2 || (t >= 11.5 && t < 13) || (t >= 16 && t < 17) ? 1 :
        t >= 18 && t < 19 ? -1 : 0;
      const previous = s.travel;
      step(s, { grip, move, cancel: false });
      assert.ok(s.travel >= previous && s.travel <= 1);
      if (s.phase === 'return') drop ??= s.t;
      if (drop && s.phase === 'walk') recovery ??= s.t;
      if (s.phase === 'sail') launch ??= s.t;
      if (s.phase === 'arrived') arrived ??= s.t;
    }
    if ((frame + 1) % (fps / 30) === 0) trace.push({ ...s });
  }
  assert.ok(recovery - drop <= 3);
  assert.ok(arrived - launch > 8 && arrived - launch < 10);
  assert.deepEqual([s.grabs, s.releases, s.misses, s.launches, s.phase, s.travel], [2, 2, 1, 1, 'arrived', 1]);
  const at20 = trace[599];
  assert.equal(at20.phase, 'sail');
  assert.ok(at20.travel > 0.4 && at20.travel < 0.8);
  return { trace, drop, recovery, launch, arrived };
}

test('30 and 60 FPS give identical states at every common frame through arrival', () => {
  const a = take(30), b = take(60);
  assert.deepEqual(a, b);
  const { trace, ...times } = a;
  console.log(JSON.stringify({ commonFrames: trace.length, ...times, at20: trace[599] }));
});

test('Without Web Audio the controls remain usable and stream reports unavailability', () => {
  const sound = createSound();
  sound.update(createSim(), 0);
  sound.setMuted(true);
  sound.pause();
  sound.resume();
  assert.equal(sound.stream(), null);
  sound.dispose();
});
