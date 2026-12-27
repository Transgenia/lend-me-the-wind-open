import { GATES, gateSide, echoes, GLASS_ANGLE, GLASS_TOLERANCE,
  LIFT_TARGET, SKY_TOLERANCE } from './sim.js';
import {createAmbience} from './viento/ambience.js';

// The fountain, folded paper and wind are synthesised locally, with no samples or timers.
function textures(ctx) {
  let seed = 31;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // Only the noise textures need samples. Their filters cut off below 8 kHz.
  const rate = 16000;
  const buffer = (seconds, channels) => ctx.createBuffer(channels, Math.ceil(rate * seconds), rate);
  const water = buffer(5.3, 2);
  const air = buffer(3.7, 2);
  const paper = buffer(0.24, 1);

  // Reuse a small bank of rising droplets instead of synthesising every sample
  // of every bubble on the first input frame.
  const drops = Array.from({ length: 18 }, (_, n) => {
    const freq = 310 + 1410 * (n / 18) ** 2;
    const life = 0.012 + random() * 0.027;
    const drop = new Float32Array(Math.ceil(6 * rate * life));
    for (let i = 0; i < drop.length; i++) {
      const t = i / rate;
      const env = Math.min(1, t * 600) * Math.exp(-t / life);
      drop[i] = env * Math.sin(2 * Math.PI * freq * t * (1 + 2 * t));
    }
    return drop;
  });

  for (let channel = 0; channel < 2; channel++) {
    const wind = air.getChannelData(channel);
    for (let i = 0; i < wind.length; i++) wind[i] = (2 * random() - 1) * 0.58;

    const stream = water.getChannelData(channel);
    let ripple = 0;
    for (let i = 0; i < stream.length; i++) {
      ripple += (random() * 2 - 1 - ripple) * 0.27;
      stream[i] = ripple * 0.25;
    }
    // Bubbles rise in pitch as they shrink. Wrap the decay across the loop boundary.
    for (let n = 0; n < 138; n++) {
      const start = Math.floor(random() * stream.length);
      const drop = drops[Math.floor(random() * drops.length)];
      const amp = 0.045 + 0.26 * random() ** 3;
      for (let i = 0; i < drop.length; i++) {
        stream[(start + i) % stream.length] += amp * drop[i];
      }
    }
  }

  const fold = paper.getChannelData(0);
  for (let n = 0; n < 72; n++) {
    const start = Math.floor(rate * 0.17 * random() ** 1.6);
    const length = Math.ceil(rate * (0.002 + random() * 0.022));
    const amp = (0.12 + random() * 0.34) * (1 - start / fold.length);
    for (let i = 0; i < length; i++) {
      fold[start + i] += (random() - 0.5) * amp * Math.sin(Math.PI * i / length);
    }
  }
  return { water, air, paper };
}

export function createSound() {
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
  let ctx;
  try {
    ctx = new Context();
  } catch {
    // Gameplay and the visual cues still work if audio is unavailable.
    const silent = () => {};
    return { update: silent, ambience: silent, setMuted: silent, pause: silent, resume: silent, dispose: silent, stream: () => null, voiceBus: () => null };
  }

  let muted = false;
  let paused = false;
  let disposed = false;
  let previous;
  let recording;
  const loops = [];
  const accents = new Set();
  const now = () => ctx.currentTime;
  const smooth = (param, value, time = 0.035) => param.setTargetAtTime(value, now(), time);

  function gain(value, out) {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(out);
    return node;
  }

  function filter(type, hz, q, out) {
    const node = ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = hz;
    node.Q.value = q;
    node.connect(out);
    return node;
  }

  function keepAccent(source) {
    accents.add(source);
    source.onended = () => accents.delete(source);
  }

  function play(buffer, out, rate, loop = false, delay = 0) {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    source.playbackRate.value = rate;
    source.connect(out);
    source.start(now() + delay);
    if (loop) loops.push(source);
    else keepAccent(source);
  }

  const master = gain(0, ctx.destination);
  const bus = { ctx, master };
  const ambienceBed=createAmbience(ctx,master)
  let ambienceState={},lastAmbience={}
  const voiceBus = () => disposed ? null : bus;
  function panner(pan) {
    const node = ctx.createStereoPanner();
    node.pan.value = pan;
    node.connect(master);
    return node;
  }

  const spatial = panner(0);
  // Direction cues stay on the steering side even as the camera orbits.
  const left = panner(-0.78);
  const right = panner(0.78);
  const { water, air, paper } = textures(ctx);
  const fountain = gain(0.21, master);
  const wind = gain(0, spatial);
  const breeze = filter('lowpass', 490, 0.78, wind);
  const rustle = filter('highpass', 1000, 0.5, filter('lowpass', 5600, 0.65, gain(0.24, spatial)));
  const fanFold = filter('bandpass', 2100, 0.65, gain(0.074, spatial));
  const splash = filter('bandpass', 720, 0.65, gain(0.32, spatial));
  const pulley = filter('bandpass', 370, 2.2, gain(0.27, spatial));
  const cloth = filter('bandpass', 1150, 0.58, gain(0.17, spatial));
  play(water, filter('highpass', 165, 0.6, fountain), 1, true);
  play(air, filter('highpass', 105, 0.58, breeze), 1, true);

  // The carried current whistles higher as it fills. Each mirror has two
  // resonances whose beating slows as their images line up.
  const current = gain(0, spatial);
  const whistle = filter('bandpass', 410, 5, current);
  play(air, whistle, 0.77, true);
  const room = gain(0, spatial);
  const roomTone = filter('bandpass', 500, 1.4, room);
  play(air, roomTone, 0.57, true);
  const roomPitch = { tiles: 530, bakery: 230, bridge: 820, shade: 1350 };
  const reflection = gain(0, spatial);
  const reference = ctx.createOscillator();
  const image = ctx.createOscillator();
  for (const tone of [reference, image]) {
    tone.connect(reflection);
    tone.start();
    loops.push(tone);
  }

  function tune(s) {
    const carrying = s.phase === 'carry';
    const aiming = s.phase === 'lens';
    const winch = s.phase === 'winch';
    const optic = s.phase === 'optic';
    const sky = s.phase === 'sky' && !s.constellation;
    const sway = 0.5 + 0.5 * Math.sin(1.7 * s.t + Math.sin(s.t * 0.64));
    const passage = s.phase === 'crossing' || s.phase === 'homebound';
    const swell = passage ? (0.048 + 0.038 * sway) * (s.waiting ? 0.38 : 1) : 0;
    smooth(room.gain, s.area ? 0.047 + 0.043 * sway : swell, 0.18);
    if (s.area) smooth(roomTone.frequency, roomPitch[s.area] * (1 + 0.2 * sway), 0.18);
    if (passage) smooth(roomTone.frequency, (s.phase === 'crossing' ? 235 : 310) + 120 * s.wind, 0.25);
    if (winch) {
      // Air across the sail and the motion of the load have separate timbres.
      const pressure = (s.air * Math.cos(s.sail * Math.PI / 180)) ** 2;
      smooth(current.gain, 0.025 + 0.19 * pressure + 0.018 * Math.abs(s.liftV), 0.07);
      smooth(whistle.frequency, 280 + 375 * s.air + 110 * s.lift, 0.08);
    } else {
      smooth(current.gain, carrying ? 0.035 + 0.16 * s.cargo : 0, 0.06);
      if (carrying) smooth(whistle.frequency, 370 + 350 * s.cargo + 70 * s.wind, 0.075);
    }
    if (winch || optic || sky) {
      const error = winch ? s.lift - LIFT_TARGET : optic ?
        (Math.abs(s.tilt * 2) - GLASS_ANGLE) / GLASS_TOLERANCE : s.skyAngle / SKY_TOLERANCE;
      const hz = winch ? 220 / Math.sqrt(s.mass) : optic ? (s.tilt < 0 ? 440 : 659.26) : 587.33;
      const distance = winch ? 6 * error : error;
      const level = 0.013 / (1 + Math.abs(distance)) + 0.005 * s.stable;
      smooth(reflection.gain, s.stable === 1 ? 0 : level, 0.055);
      smooth(reference.frequency, hz);
      smooth(image.frequency, hz + 4 * distance * (1 - s.stable));
    } else if (aiming) {
      smooth(reflection.gain, 0.013 + 0.009 * s.lock, 0.025);
      const hz = s.lensSide < 0 ? 440 : 659.26;
      smooth(reference.frequency, hz);
      smooth(image.frequency, hz + 18 * (s.aim - s.goal) * (1 - s.lock));
    } else {
      smooth(reflection.gain, 0, 0.025);
    }
  }

  // A short bent note for animal calls, the oven hinge and the boat's reply.
  function call(from, peak, to, duration, level, delay = 0) {
    const at = now() + delay;
    const osc = ctx.createOscillator();
    const env = gain(0, spatial);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(peak, at + duration * 0.35);
    osc.frequency.exponentialRampToValueAtTime(to, at + duration);
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(level, at + duration * 0.12);
    env.gain.exponentialRampToValueAtTime(0.00001, at + duration);
    osc.connect(env);
    osc.start(at);
    osc.stop(at + duration + 0.01);
    keepAccent(osc);
  }

  function discovery(index) {
    switch (index) {
      case 0: // Cat.
        call(295, 512, 247, 0.87, 0.065);
        call(147, 255, 123, 0.87, 0.022);
        break;
      case 1: // Kite.
        play(paper, cloth, 0.55);
        chime(0.042, [[440, 0], [659.26, 0.22], [880, 0.48]]);
        break;
      case 2: // Weather vane.
        play(paper, pulley, 1.08);
        chime(0.037, [[987.77, 0], [739.99, 0.12], [587.33, 0.34]]);
        break;
      case 3: // Bakery bell.
        chime(0.06, [[830.61, 0], [1108.73, 0.17]]);
        break;
      case 4: // Dough.
        for (const delay of [0, 0.19, 0.48]) {
          call(160, 116, 82, 0.19, 0.09, delay);
          play(paper, splash, 0.84, false, delay);
        }
        break;
      case 5: // Oven door.
        call(156, 254, 130, 0.65, 0.044);
        play(paper, cloth, 0.23);
        break;
      case 6: // Crystal.
        chime(0.045, [[1174.66, 0], [1760, 0.28]]);
        break;
      case 7: // Ferry.
        call(213, 220, 216, 1.5, 0.061);
        call(319, 330, 324, 1.5, 0.038);
        play(paper, splash, 0.37, false, 0.45);
        break;
      case 8: // Prism.
        chime(0.04, [[659.26, 0], [880, 0.13], [1108.73, 0.26], [1318.51, 0.39]]);
        break;
      case 9: // Moth.
        for (const delay of [0, 0.09, 0.23, 0.39]) play(paper, fanFold, 1.55, false, delay);
        break;
      case 10: // Shadow rabbit.
        call(392, 587.33, 440, 0.29, 0.042);
        call(493.88, 739.99, 587.33, 0.31, 0.042, 0.28);
        break;
      case 11: // Dawn shutters.
        play(paper, pulley, 0.42);
        chime(0.044, [[369.99, 0.17], [554.37, 0.54], [739.99, 0.88]]);
        break;
    }
  }

  function chime(level, notes = [[587.33, 0], [659.26, 0.29], [880, 0.82]], out = spatial) {
    const start = now() + 0.075;
    // D5, E5 and A5 with a quiet, slightly inharmonic rim.
    for (const [hz, delay] of notes) {
      for (const [ratio, strength, decay] of [[1, 1, 1.6], [2.01, 0.24, 0.68], [3.93, 0.09, 0.24]]) {
        const at = start + delay;
        const tone = ctx.createOscillator();
        const env = gain(0, out);
        tone.frequency.value = hz * ratio;
        env.gain.setValueAtTime(0, at);
        env.gain.linearRampToValueAtTime(level * strength, at + 0.009);
        env.gain.exponentialRampToValueAtTime(0.00001, at + decay);
        tone.connect(env);
        tone.start(at);
        tone.stop(at + decay + 0.01);
        keepAccent(tone);
      }
    }
  }

  function lanterns(s, last) {
    if (s.lit > last.lit) {
      const side = gateSide(s, s.gates - 1);
      const pitch = side < 0 ? 1046.5 : 1567.98;
      chime(0.059, [[pitch, 0], [pitch * 1.25, 0.14]], side < 0 ? left : right);
    }
    const side = gateSide(s);
    if (!side) return;
    const cue = GATES[s.gates] - 0.12;
    const approaching = last.flight < cue && s.flight >= cue;
    if (approaching || (s.waiting && !last.waiting)) {
      const pitch = side < 0 ? 523.25 : 783.99;
      const notes = s.waiting ? [[pitch, 0], [pitch, 0.3]] : [[pitch, 0]];
      chime(0.049, notes, side < 0 ? left : right);
    }
  }

  function memories(s, last, mask) {
    // Let the immediate discovery speak first, then recall its counterpart.
    const fresh = mask & ~last.echoes;
    if (fresh & 2) chime(0.032, [[440, 0.81], [659.26, 1.07], [880, 1.37]], left);
    if (fresh & 4) chime(0.036, [[277.18, 1.31], [415.3, 1.63]], right);
    if (fresh & 8) {
      chime(0.035, [[987.77, 0.82], [587.33, 1.32]], right);
      chime(0.035, [[739.99, 1.07]], left);
    }
    if ((mask & 1) && s.phase === 'haven' && last.phase !== 'haven') {
      call(295, 512, 247, 0.87, 0.053, 2.45);
      call(147, 255, 123, 0.87, 0.018, 2.45);
    }
  }

  function accentsAfterLanding(s, last) {
    if (s.constellation && !last.constellation) {
      // Six lanterns resolving together, spread gently across the stereo field.
      chime(0.038, [[293.66, 0], [440, 0.064], [587.33, 0.128]], left);
      chime(0.038, [[369.99, 0.032], [493.88, 0.096], [659.26, 0.16]], right);
    }
    if (s.phase === last.phase) {
      if (s.phase === 'winch') {
        if (s.mass !== last.mass) {
          play(paper, pulley, 0.55 / Math.sqrt(s.mass));
          call(195, 139, 95, 0.24, 0.054 * Math.sqrt(s.mass));
        }
        if (Math.round(s.sail / 15) !== Math.round(last.sail / 15)) play(paper, cloth, 0.67);
      } else if (s.phase === 'optic' && Math.round(s.tilt / 10) !== Math.round(last.tilt / 10)) {
        call(660, 880, 660, 0.14, 0.022);
      } else if (s.phase === 'sky' && Math.round(s.skyAngle * 5) !== Math.round(last.skyAngle * 5)) {
        call(440, 494, 587, 0.17, 0.02);
      }
    }
    const newBits = s.found & ~last.found;
    for (let bits = newBits; bits; bits &= bits - 1) {
      discovery(31 - Math.clz32(bits & -bits));
    }
    if (s.area && s.area !== last.area) play(paper, cloth, 0.49);
    if (s.working && (!last.working || Math.floor(4 * s.effort) > Math.floor(4 * last.effort))) {
      play(paper, pulley, 0.48 + 0.39 * s.effort);
    }
    if (s.drops > last.drops) {
      play(paper, cloth, 0.54);
      chime(0.037, [[329.63, 0], [246.94, 0.16]]);
    }
    if (s.windMask !== last.windMask) {
      const mill = (s.windMask ^ last.windMask) === 1;
      play(paper, cloth, mill ? 0.43 : 0.62);
      chime(0.059, mill ? [[293.66, 0], [440, 0.24], [587.33, 0.55]]
        : [[369.99, 0], [493.88, 0.24], [739.99, 0.55]]);
    }
    if (s.lensMask !== last.lensMask) {
      const left = (s.lensMask ^ last.lensMask) === 1;
      chime(0.052, [[left ? 440 : 659.26, 0], [left ? 880 : 987.77, 0.23]]);
    }
    if (s.byGlass !== last.byGlass) {
      const first = (s.byGlass ^ last.byGlass) === 1;
      chime(0.044, first ? [[523.25, 0], [783.99, 0.18]] : [[659.26, 0], [1046.5, 0.18]],
        first ? left : right);
      if (s.byGlass === 3) chime(0.032, [[1318.51, 0.48]]);
    }
    if (s.bells > last.bells) {
      chime(0.085, [[s.phase === 'roofs' ? 739.99 : 987.77, 0]]);
    }
    if (s.phase === 'rope' && (last.phase !== 'rope' ||
        Math.floor(4 * s.slack) > Math.floor(4 * last.slack) ||
        Math.floor(6 * s.pull) > Math.floor(6 * last.pull))) {
      play(paper, pulley, 0.46 + 0.35 * s.pull);
    }
    if (s.freed && !last.freed) {
      play(paper, cloth, 0.28);
      chime(0.045, [[369.99, 0], [440, 0.32]]);
    }
    if (s.byWind && !last.byWind) chime(0.045, [[293.66, 0], [440, 0.16], [880, 0.42]]);
    if (s.phase === 'map' && (last.phase !== 'map' ||
        Math.floor(3 * s.light) > Math.floor(3 * last.light))) {
      play(paper, cloth, 0.48 + 0.28 * s.light);
    }
    if (last.phase === s.phase) return;
    switch (s.phase) {
      case 'arrived': chime(0.063); break;
      case 'disembark': play(paper, splash, 0.65); break;
      case 'windowLanding': play(paper, splash, 0.48); break;
      case 'carry': play(paper, fanFold, 0.58); break;
      case 'crossing':
        play(paper, cloth, 0.38);
        chime(0.05, [[440, 0], [587.33, 0.32], [739.99, 0.92]]);
        break;
      case 'reveal':
        chime(0.048, [[587.33, 0], [880, 0.55], [1174.66, 1.28], [1318.51, 2.18]]);
        break;
      case 'homebound':
        chime(0.05, [[293.66, 0], [440, 0.58], [493.88, 1.16], [369.99, 2.05],
          [329.63, 3.1], [440, 3.64], [587.33, 4.46], [293.66, 5.48]]);
        break;
      case 'hands': play(paper, cloth, 0.51); break;
      case 'gift': play(paper, rustle, 0.94); break;
      case 'ending': play(paper, fanFold, 0.8); break;
      case 'haven':
        play(paper, splash, 0.32);
        chime(0.046, [[293.66, 0.4], [329.63, 0.83], [440, 1.66], [587.33, 3.25]]);
        break;
      case 'end':
        if (last.phase === 'haven') chime(0.045);
        break;
    }
  }

  function update(s, pan = 0) {
    if (disposed || paused) return;
    const sailing = s.phase === 'sail';
    // Restart keeps the same mixer and recording track. Retire the previous launch.
    if (previous && s.t < previous.t) {
      for (const sound of accents) sound.stop();
      accents.clear();
      previous = null;
    }
    const last = previous;
    const mask = echoes(s);
    const landed = s.travel === 1;
    tune(s);
    const atHome = ['hands', 'home', 'gift', 'ending', 'haven', 'end', 'sky'].includes(s.phase);
    smooth(spatial.pan, Math.max(-1, Math.min(1, pan)) * 0.62, 0.065);
    smooth(breeze.frequency, 390 + 540 * s.wind + (sailing ? 230 : 0));
    const windLevel = s.phase === 'winch' ? 0.025 + 0.22 * s.air ** 2 :
      landed ? s.wind * (s.phase === 'ending' ? 0.36 : 0.23)
      : 0.012 + 0.37 * s.wind + (sailing ? 0.095 : 0);
    smooth(wind.gain, windLevel + 0.035 * Math.abs(s.lateralV));
    const waterLevel = landed ? (atHome || s.area === 'bridge' ? 0.14 : 0.035) : 0.21 - 0.14 * s.travel;
    smooth(fountain.gain, waterLevel + (s.phase === 'return' ? 0.09 : 0), 0.16);
    const sceneMode=typeof s.phase==='number'?'play':s.phase
    lastAmbience={
      mode:sceneMode,
      world:s.i,
      zone:s.area||(atHome?'patio':'plaza'),
      medium:s.phase==='homebound'||s.phase==='sky'?'stars':
        s.phase==='crossing'||s.phase==='winch'?'air':'water',
      speed:Math.max(0,Math.min(1,.4*s.wind+.6*Math.abs(s.lateralV||0))),
      turn:pan,
      story:!!(s.storyActive||ambienceState.story),
      still:!!s.still,
      task:s.phase,
      volume:s.phase==='title' ? .045 : .083,
      muted
    }
    ambienceBed.update({...lastAmbience,...ambienceState,muted})
    if (!muted) {
      if (!landed && last && s.gusts > last.gusts) play(paper, fanFold, 0.72 + 0.09 * Math.sin(2.4 * s.gusts));
      if (s.grabs > (last?.grabs ?? 0) && s.phase === 'hold') play(paper, rustle, 1.14);
      if (last && s.releases > last.releases) play(paper, splash, sailing ? 0.39 : 0.52);
      if (last && s.launches > last.launches) chime(0.102);
      if (landed && last) {
        accentsAfterLanding(s, last);
        lanterns(s, last);
        memories(s, last, mask);
      }
    }
    // Copy the counters. The simulation mutates the same object between frames.
    previous = { t: s.t, phase: s.phase, gusts: s.gusts, grabs: s.grabs, releases: s.releases,
      launches: s.launches, bells: s.bells, slack: s.slack, pull: s.pull, freed: s.freed, light: s.light,
      drops: s.drops, windMask: s.windMask, lensMask: s.lensMask, area: s.area, found: s.found,
      working: s.working, effort: s.effort, waiting: s.waiting, lit: s.lit,
      flight: s.flight, echoes: mask, mass: s.mass, sail: s.sail, tilt: s.tilt,
      skyAngle: s.skyAngle, constellation: s.constellation, byWind: s.byWind, byGlass: s.byGlass };
  }

  function setMuted(value) {
    if (disposed) return;
    muted = value;
    const at = now();
    master.gain.cancelAndHoldAtTime(at);
    master.gain.linearRampToValueAtTime(muted ? 0 : 0.84, at + 0.018);
    ambienceBed.update({...lastAmbience,...ambienceState,muted})
  }

  // Optional live controls from the page: story ducking, reduced motion and
  // an explicit mode can be updated without rebuilding any nodes.
  function ambience(options={}){
    if(disposed)return
    ambienceState={...ambienceState,...options}
    ambienceBed.update({...lastAmbience,...ambienceState,muted})
  }

  function stream() {
    if (disposed || !ctx.createMediaStreamDestination) return null;
    if (!recording) {
      recording = ctx.createMediaStreamDestination();
      master.connect(recording);
    }
    return recording.stream;
  }

  function pause() {
    if (disposed || paused) return;
    paused = true;
    return ctx.suspend().catch(() => {});
  }

  function resume() {
    if (disposed) return;
    paused = false;
    return ctx.resume().catch(() => {});
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    ambienceBed.dispose();
    for (const source of loops) source.stop();
    if (recording) {
      for (const track of recording.stream.getTracks()) track.stop();
    }
    master.disconnect();
    return ctx.close().catch(() => {});
  }

  setMuted(false);
  resume();
  return { update, setMuted, ambience, pause, resume, dispose, stream, voiceBus };
}
