// Gobble Run: the game loop, the state machine (title -> playing -> caught /
// escaped), and the deterministic screenshot modes (?shot=start|play|end
// &seed=N) the maker uses to capture the entry's screenshots.
import { GAME } from './config.js';
import { makeRng } from './random.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import { drawHazard, drawCorn } from './hazards.js';
import { drawBackground, drawHud, drawFloaters, drawTitle, drawEnd } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '7');

const sounds = new SoundBank();
const input = new Input(canvas);
const turkey = new Turkey();
const farmer = new Farmer();
const world = new World(seed);

let state = 'title';
let best = 0;
let time = 0;
let last = performance.now();
let shotDone = false;

function startRun() {
  world.reset(seed + Math.floor(time));
  turkey.reset();
  farmer.reset();
  state = 'playing';
  sounds.ensure();
}

function endRun(kind) {
  state = kind;
  best = Math.max(best, Math.floor(world.score));
  if (kind === 'caught') sounds.caught();
  else sounds.escaped();
}

// A simple auto-player used only for the play screenshot: jump ground
// hazards, slide under knives, so the shot shows a real mid-run moment.
function autoPlay(dt) {
  const ahead = world.hazards
    .filter((h) => h.x + h.w > turkey.x - 40 && !h.hit)
    .sort((a, b) => a.x - b.x)[0];
  if (!ahead) return;
  const gap = ahead.x - turkey.x;
  if (ahead.kind === 'knife') {
    if (gap < 130 && gap > -20) turkey.slide();
  } else if (gap < 170 && gap > -20 && turkey.onGround) {
    turkey.jump();
    sounds.jump();
  }
}

function step(dt) {
  time += dt;
  if (state === 'playing') {
    if (shot === 'play') autoPlay(dt);
    turkey.update(dt);
    const result = world.update(dt, turkey, farmer, sounds);
    if (result !== 'playing') endRun(result);
  }
}

function draw() {
  ctx.save();
  if (world.shake > 0) {
    const s = world.shake * 7;
    ctx.translate(Math.sin(time * 127.1) * s, Math.cos(time * 149.7) * s);
  }
  drawBackground(ctx, world.stage, world.scrollX, time);
  for (const c of world.corns) drawCorn(ctx, c, time);
  for (const h of world.hazards) drawHazard(ctx, h, time);
  if (world.invuln > 0 && state === 'playing' && Math.floor(time * 12) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }
  turkey.draw(ctx);
  ctx.globalAlpha = 1;
  farmer.draw(ctx, GAME.groundY);
  drawFloaters(ctx, world.floaters);
  if (state === 'playing' || state === 'caught' || state === 'escaped') {
    drawHud(ctx, world, farmer, sounds.muted);
  }
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(231, 76, 60, ${world.flash * 0.25})`;
    ctx.fillRect(0, 0, GAME.width, GAME.height);
  }
  if (state === 'title') {
    // The title screen shows the yard at rest, turkey waiting, farmer lurking.
    drawTitle(ctx, time);
  }
  if (state === 'caught' || state === 'escaped') drawEnd(ctx, state, world.score, world.distance, best);
  ctx.restore();
}

function handleIntents() {
  for (const intent of input.drain()) {
    if (intent === 'mute') {
      sounds.muted = !sounds.muted;
      continue;
    }
    if (state === 'title') {
      if (intent === 'jump' || intent === 'click' || intent === 'confirm') startRun();
    } else if (state === 'playing') {
      if (intent === 'jump' || intent === 'click') {
        if (turkey.jump()) sounds.jump();
      } else if (intent === 'slide') {
        turkey.slide();
      }
    } else if (intent === 'confirm' || intent === 'click' || intent === 'jump') {
      startRun();
    }
  }
  if (input.slideHeld && state === 'playing') turkey.slide();
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  handleIntents();
  step(dt);
  draw();
  if (!shotDone) requestAnimationFrame(frame);
}

// Screenshot modes: render one fixed scene, deterministically, then stop.
// ?shot=start shows the title. ?shot=play auto-plays 6 seconds of a seeded
// run. ?shot=end plays without input until the farmer catches the turkey.
function renderShot() {
  if (shot === 'start') {
    draw();
    shotDone = true;
    return;
  }
  if (shot === 'play') {
    startRun();
    for (let i = 0; i < 360; i++) step(1 / 60);
    if (state === 'playing') draw();
    else draw();
    shotDone = true;
    return;
  }
  if (shot === 'end') {
    startRun();
    for (let i = 0; i < 60 * 40 && state === 'playing'; i++) step(1 / 60);
    draw();
    shotDone = true;
    return;
  }
  requestAnimationFrame(frame);
}

if (shot) renderShot();
else requestAnimationFrame(frame);

// A read-only handle for automated play-testing (and nothing else): the
// entry never reads it, and it changes no game behaviour.
window.__gobble = {
  get state() { return state; },
  get score() { return Math.floor(world.score); },
  get distance() { return world.distance; },
  get hearts() { return world.hearts; },
  get farmerGap() { return farmer.gap; },
  get turkeyY() { return turkey.y; },
  get hazards() { return world.hazards.length; },
  world,
  turkey,
  farmer,
};
