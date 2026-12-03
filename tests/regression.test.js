const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/init\(\);\s*$/, '');
function boot() {
  const listeners = {};
  const el = () => ({ style: {}, classList: {add(){}, remove(){}, toggle(){}}, querySelector: () => el(), addEventListener(){}, innerHTML: '' });
  const context = vm.createContext({ console, window: {addEventListener(){}, matchMedia:()=>({matches:false})}, document: {addEventListener(){}, getElementById:()=>el(), querySelectorAll:()=>[]}, addEventListener: (name, fn) => { listeners[name] = fn; }, localStorage:{setItem(){},getItem(){return null}}, setTimeout(){}, clearTimeout(){}, navigator:{} });
  vm.runInContext(code, context);
  return { run: text => vm.runInContext(text, context), listeners };
}
test('all inline game JavaScript compiles and definitions initialize', () => { boot(); });
test('pooled objects never inherit old projectile or particle flags', () => {
  const {run} = boot();
  assert.equal(run("const pool=makePool(()=>({})); const old=pool.obtain(); old.ring=true; old.hostile=true; pool.release(old); Object.keys(pool.obtain()).length"),0);
});
test('decorative particle budget is bounded', () => {
  const {run} = boot();
  assert.equal(run("spawnParticles(0,0,'red',1000); spawnRing(0,0,'red',10); game.particles.length"),600);
});
test('comfort preferences can disable particles without changing enemies', () => {
  const {run} = boot();
  assert.equal(run("SAVE.comfort={particles:false}; spawnParticles(0,0,'red',20); spawnRing(0,0,'red',10); game.particles.length"),0);
});
test('save snapshots retain colony and mutation state independently', () => {
  const {run} = boot();
  assert.equal(run("game.player=createPlayer(); game.swarm=[{x:2,y:3,hp:12}]; game.mutagen={cur:67,max:100}; game.mutagensApplied={shell:1}; const snap=serializeRun(); game.swarm[0].hp=0; snap.swarm[0].hp===12 && snap.mutagen.cur===67 && snap.mutagensApplied.shell===1"),true);
});
test('combat stops immediately when an objective opens a choice', () => {
  const {run} = boot();
  assert.equal(run("game.state='running'; buildQuadtree=()=>{}; updateDirector=()=>{}; updateEnvironment=()=>{}; updateBoostPads=()=>{}; updateObjective=()=>{game.state='mutation'}; let attacks=0; updateWeapons=()=>attacks++; stepGame(0.016); attacks"),0);
});
test('typing in a save field does not trigger movement or shortcuts', () => {
  const {run,listeners} = boot(); run('setupInput(); game.state="running";');
  listeners.keydown({key:'w', target:{closest:()=>true}, preventDefault(){throw Error('Text input intercepted');}});
  assert.equal(run('input.up'),false);
});
test('held pause key does not repeatedly toggle pause', () => {
  const {run,listeners} = boot(); run('setupInput(); let toggles=0; togglePause=()=>toggles++;');
  listeners.keydown({key:'Escape', repeat:true, target:{closest:()=>false}});
  assert.equal(run('toggles'),0);
});
test('leaving a running game clears input, pauses and saves', () => {
  const {run} = boot();
  assert.equal(run("game.state='running'; input.up=true; input.stick={x:1,y:0}; togglePause=()=>game.state='paused'; let saved=false; saveRunSnapshot=()=>saved=true; pauseOnLeave(); game.state==='paused' && !input.up && input.stick===null && saved"),true);
});
test('leaving a choice screen never resumes combat', () => {
  const {run} = boot();
  assert.equal(run("game.state='mutation'; saveRunSnapshot=()=>{}; pauseOnLeave(); game.state"),'mutation');
});
test('swarm resume restores mutation effects before deriving player stats', () => {
  const {run} = boot();
  assert.equal(run(`
    game.player=createPlayer(); game.mode='swarm'; game.swarm=[{x:2,y:3,hp:12}];
    game.mutagensApplied={shell:true}; game.mutagen={cur:67,max:100}; SAVE.suspended=serializeRun();
    let restoredBeforeStats=false;
    recomputeStats=()=>{ restoredBeforeStats=!!game.mutagensApplied.shell; game.player.maxHp=100; };
    refreshTray=()=>{}; hideAllOverlays=()=>{}; setHud=()=>{}; bigBanner=()=>{};
    Music.randomTrack=()=>{}; Music.setIntensity=()=>{}; Music.start=()=>{};
    resumeSavedRun();
    restoredBeforeStats && game.swarm[0].hp===12 && game.mutagen.cur===67
  `),true);
});
test('chests and every other drop land wholly inside the dish wall', () => {
  const {run} = boot();
  assert.equal(run(`
    game.pickups = []; let ok = true;
    for (const kind of ['chest','xp','coin','heal','power','nutrient','radical']) for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, pk = spawnPickup(kind, Math.cos(a) * (DISH_R + 600), Math.sin(a) * (DISH_R + 600), 1);
      const room = DISH_R - pk.r - (kind === 'chest' ? 30 : 0) - DISH_CLEAR;
      if (Math.hypot(pk.x, pk.y) > room + 1e-6) ok = false;
    }
    ok`), true);
});
test('objective zones started beside the wall fit inside the dish', () => {
  const {run} = boot();
  assert.equal(run(`
    game.player = createPlayer(); game.time = 0; bigBanner = () => {}; toast = () => {}; spawnGolden = () => null;
    let worst = -Infinity;
    for (let i = 0; i < 200; i++) {
      const a = i * 2.39996; game.player.x = Math.cos(a) * (DISH_R - 40); game.player.y = Math.sin(a) * (DISH_R - 40);
      startObjective(); const o = game.objective; worst = Math.max(worst, Math.hypot(o.x, o.y) + o.r - DISH_R);
    }
    worst <= 0`), true);
});
test('a stunned enemy shoved past the wall is pulled back inside', () => {
  const {run} = boot();
  assert.equal(run(`
    game.player = createPlayer(); game.director = createDirector(); game.state = 'running'; game.enemies = [];
    const e = spawnEnemy('virus', DISH_R + 300, 40, {}); e.paralyze = 2;
    buildQuadtree(); updateEnemies(0.016);
    Math.hypot(e.x, e.y) <= DISH_R - e.r + 1e-6`), true);
});
test('scattering pickups cannot slide out through the wall', () => {
  const {run} = boot();
  assert.equal(run(`
    game.player = createPlayer(); game.player.x = 0; game.player.y = 0; game.pickups = [];
    const pk = spawnPickup('xp', DISH_R - 20, 0, 3); pk.dx = 900; pk.dy = 0;
    updatePickups(0.1); Math.hypot(pk.x, pk.y) <= DISH_R - pk.r - DISH_CLEAR + 1e-6`), true);
});

/* ---- 1.6.0 audio & effects ------------------------------------------------
 * A strict stand-in for Web Audio: it throws where a browser throws (non-finite
 * values, exponential ramps to zero) and records the silent failure a browser
 * won't report — an exponential ramp that starts from 0 never makes a sound. */
const MOCK_AUDIO = `
  var AUDIT = { events: 0, sources: 0, silent: [] };
  (function () {
    const chk = (x, t, what) => { if (!Number.isFinite(x) || !Number.isFinite(t)) throw new TypeError(what + ': non-finite ' + x + ' @ ' + t); };
    function param(v) {
      let last = v;
      return {
        get value() { return last; }, set value(x) { chk(x, 0, 'value'); last = x; },
        setValueAtTime(x, t) { chk(x, t, 'setValueAtTime'); last = x; AUDIT.events++; return this; },
        linearRampToValueAtTime(x, t) { chk(x, t, 'linearRamp'); last = x; AUDIT.events++; return this; },
        exponentialRampToValueAtTime(x, t) {
          chk(x, t, 'expRamp'); if (x === 0) throw new RangeError('exponential ramp to 0');
          if (last === 0 || Math.sign(last) !== Math.sign(x)) AUDIT.silent.push(AUDIT.tag + ': exp ramp from ' + last + ' to ' + x);
          last = x; AUDIT.events++; return this; },
        setTargetAtTime(x, t, k) { chk(x, t, 'setTarget'); if (!(k > 0)) throw new RangeError('time constant ' + k); last = x; AUDIT.events++; return this; },
        cancelScheduledValues(t) { chk(0, t, 'cancel'); return this; }, cancelAndHoldAtTime(t) { return this; },
      };
    }
    const node = extra => Object.assign({ connect(n) { return n; }, disconnect() {} }, extra);
    const src = extra => node(Object.assign({ start(t, off, dur) { chk(t || 0, off || 0, 'start'); if (dur != null) chk(dur, 0, 'start dur'); AUDIT.sources++; }, stop(t) { chk(t || 0, 0, 'stop'); } }, extra));
    class MockAudioContext {
      constructor() { this.currentTime = 0; this.sampleRate = 44100; this.state = 'running'; this.destination = node({}); }
      resume() { this.state = 'running'; return Promise.resolve(); } suspend() { this.state = 'suspended'; return Promise.resolve(); }
      createGain() { return node({ gain: param(1) }); }
      createOscillator() { return src({ type: 'sine', frequency: param(440), detune: param(0), setPeriodicWave() {} }); }
      createBufferSource() { return src({ buffer: null, loop: false, playbackRate: param(1), detune: param(0) }); }
      createBiquadFilter() { return node({ type: 'lowpass', frequency: param(350), Q: param(1), gain: param(0), detune: param(0) }); }
      createConvolver() { return node({ buffer: null, normalize: true }); }
      createDelay() { return node({ delayTime: param(0) }); }
      createDynamicsCompressor() { return node({ threshold: param(-24), knee: param(30), ratio: param(12), attack: param(0.003), release: param(0.25) }); }
      createStereoPanner() { return node({ pan: param(0) }); }
      createBuffer(ch, len, sr) { const d = Array.from({ length: ch }, () => new Float32Array(len)); return { length: len, sampleRate: sr, numberOfChannels: ch, duration: len / sr, getChannelData: i => d[i] }; }
    }
    window.AudioContext = MockAudioContext;
  })();
  Sound.on = true; Sound.ensure();
`;
test('every sound effect schedules valid Web Audio, and only silent placeholders make no sound', () => {
  const {run} = boot(); run(MOCK_AUDIO);
  const res = JSON.parse(run(`
    game.player = createPlayer(); game.camera = { x: 0, y: 0 };
    Math.random = () => 0.75;                    // chance-based voices (mucus bubbles) always fire here
    const quiet = [], out = {};
    for (const name of Object.keys(SFX)) for (const o of [{}, { x: 300, lvl: 9, apex: true, crit: true, size: 1.6, kind: 'weapon-new' }, { lvl: 1, kind: 'passive-up' }]) {
      AUDIT.tag = name; Sound.ctx.currentTime += 1; const before = AUDIT.sources;
      Sound.voices = 0; SFX[name](Sound, Sound.ctx.currentTime, o);
      if (AUDIT.sources === before) quiet.push(name);
    }
    JSON.stringify({ quiet: [...new Set(quiet)].sort(), silent: AUDIT.silent.slice(0, 5) })`));
  assert.deepEqual(res.silent, []);
  // continuous weapons speak through their hum instead of per-volley blips
  assert.deepEqual(res.quiet, ['w_field', 'w_mitosis', 'w_swarm', 'w_vortex']);
});
test('every weapon, plain and evolved, has a voice that resolves to the SFX table', () => {
  const {run} = boot(); run(MOCK_AUDIO);
  assert.deepEqual(JSON.parse(run(`
    let calls = []; const real = Sound.play; Sound.play = (n) => calls.push(n);
    for (const w of WEAPONS) weaponSfx({ id: w.id, level: 3 }, { x: 0 });
    for (const a of APEX) weaponSfx({ id: a.base, apexId: a.id, level: 8 }, { x: 0 });
    Sound.play = real; JSON.stringify(calls.filter(n => !SFX[n]))`)), []);
});
test('the score plays every track at every evolution stage, in boss fights and at low HP', () => {
  const {run} = boot(); run(MOCK_AUDIO);
  const res = JSON.parse(run(`
    game.state = 'running'; game.player = createPlayer(); Music.on = true; Music._bus(); Music.playing = true;
    const notes = [];
    for (let i = 0; i < Music.tracks.length; i++) for (const T of [0, 1, 2, 3, 4, 'boss']) {
      Music.setTrack(i); Music.tier = Music._wantTier = T === 'boss' ? 2 : T; Music.intensity = T === 'boss' ? 1 : 0;
      Music.lowHp = T === 3; Music.danger = T === 4 ? 1 : 0; Music.menu = false;
      AUDIT.tag = Music.cur.name + '/' + T; const before = AUDIT.sources;
      for (let ph = 0; ph < 4; ph++) { Music.phrase = ph; for (let s = 0; s < 64; s++) { Sound.ctx.currentTime += 0.1; Music._tick(s, Sound.ctx.currentTime); } }
      notes.push(AUDIT.sources - before);
    }
    JSON.stringify({ notes, silent: AUDIT.silent.slice(0, 5), tracks: Music.tracks.length })`));
  assert.deepEqual(res.silent, []);
  assert.equal(res.notes.length, res.tracks * 6);
  // each track gets denser as the organism evolves: stage 0 is sparse, apex is full
  for (let i = 0; i < res.tracks; i++) {
    const n = res.notes.slice(i * 6, i * 6 + 6);
    assert.ok(n[0] < n[2] && n[2] < n[4], 'track ' + i + ' density by stage ' + n.join(','));
  }
});
test('the music follows the organism through its five evolution stages', () => {
  const {run} = boot();
  assert.equal(run(`
    game.mode = 'timed'; game.player = createPlayer(); game.player.weapons = [{ id: 'cilia', level: 1 }];
    const seen = [];
    for (const lv of [1, 3, 8, 14, 21]) { game.player.level = lv; seen.push(evoTier()); }
    game.player.weapons.push({ id: 'vacuole', level: 8, apexId: 'caustic' }); seen.push(evoTier());   // one apex: at least stage 4 of 5
    game.player.weapons.push({ id: 'cilia', level: 8, apexId: 'vortex' }); seen.push(evoTier());      // two: apex lifeform
    game.player.level = 22; game.player.weapons.length = 1; seen.push(evoTier());
    seen.join(',')`), '0,1,2,3,3,3,4,4');
});
test('evolution stage changes are announced once each and never on resume', () => {
  const {run} = boot();
  assert.equal(run(`
    game.state = 'running'; game.player = createPlayer(); game.evoStage = 0; let shown = 0;
    stageFx = () => shown++; toast = () => {}; bigBanner = () => {}; sfx = () => {};
    for (const lv of [1, 3, 3, 8, 14, 14, 22]) { game.player.level = lv; checkEvolutionStage(); }
    const fresh = shown; game.evoStage = null; game.player.level = 22; checkEvolutionStage();
    fresh + ':' + shown + ':' + game.evoStage`), '4:4:4');
});
test('new particle kinds stay within the budget and expire cleanly', () => {
  const {run} = boot();
  assert.equal(run(`
    game.player = createPlayer();
    for (const type of ['mote', 'spark', 'shard', 'goo', 'bubble', 'flare']) spawnParticles(0, 0, '#fff', 200, { type, rise: 20, spin: 4 });
    helixFx(game.player, '#fff', '#0ff', 40, 0.6); spawnRing(0, 0, 'red', 10);
    const capped = game.particles.length;
    for (let i = 0; i < 400; i++) updateParticles(0.05);
    capped + ':' + game.particles.length`), PARTICLE_CAP_EXPECT + ':0');
});
const PARTICLE_CAP_EXPECT = 600;
test('the effect mix and priority tables only name effects that exist', () => {
  const {run} = boot();
  assert.equal(run("[...Object.keys(SFX_MIX), ...Object.keys(SFX_PRIORITY)].filter(n => !SFX[n]).join(',')"), '');
});
