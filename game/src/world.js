// The world: what spawns, when, and how the run's numbers move. The turkey
// runs in place while the world scrolls left; distance, speed and hazard
// density all grow with the run, and the farmyard gives way to the barn lane
// and then the kitchen as the turkey nears the woods.
import { GAME, stageFor, CORN_SCORE, GOLDEN_CORN_SCORE } from './config.js';
import { makeRng, pick, range } from './random.js';
import { makeHazard, hazardBox, boxesOverlap, makeCorn } from './hazards.js';

export class World {
  constructor(seed) {
    this.rng = makeRng(seed);
    this.reset(seed);
  }

  reset(seed) {
    this.rng = makeRng(seed);
    this.distance = 0;
    this.score = 0;
    this.hearts = GAME.startHearts;
    this.speed = GAME.baseSpeed;
    this.scrollX = 0;
    this.hazards = [];
    this.corns = [];
    this.floaters = [];
    this.spawnTimer = 1.1;
    this.boost = 0;
    this.time = 0;
    this.shake = 0;
    this.flash = 0;
    this.invuln = 0;
    this.warned = false;
  }

  get stage() { return stageFor(this.distance); }

  get difficulty() {
    return Math.min(1, this.distance / GAME.escapeDistance);
  }

  speedNow() {
    return GAME.baseSpeed + (GAME.maxSpeed - GAME.baseSpeed) * this.difficulty;
  }

  spawnPattern() {
    const d = this.difficulty;
    const roll = this.rng();
    const x = GAME.width + 60;
    if (roll < 0.42) {
      // A ground hazard the turkey must jump.
      const kind = pick(this.rng, this.distance >= 800 ? ['oven', 'oven', 'fence', 'pumpkin'] : ['fence', 'pumpkin', 'oven']);
      this.hazards.push(makeHazard(kind, x, this.rng));
      if (this.rng() < 0.35 + d * 0.3) {
        // A second hazard close behind, for a double jump.
        this.hazards.push(makeHazard(pick(this.rng, ['fence', 'pumpkin']), x + range(this.rng, 190, 260), this.rng));
      }
    } else if (roll < 0.62) {
      // A dangling carving knife: slide under it.
      this.hazards.push(makeHazard('knife', x, this.rng));
      if (this.rng() < d * 0.5) this.hazards.push(makeHazard('knife', x + range(this.rng, 220, 300), this.rng));
    } else {
      // A corn trail, low or in a jump arc, sometimes with a golden cob.
      const arc = this.rng() < 0.5;
      const goldenAt = Math.floor(this.rng() * 5);
      for (let i = 0; i < 5; i++) {
        const cx = x + i * 44;
        const cy = arc ? GAME.groundY - 40 - Math.sin((i / 4) * Math.PI) * 130 : GAME.groundY - 46;
        this.corns.push(makeCorn(cx, cy, i === goldenAt && this.rng() < 0.3, this.rng));
      }
      if (this.rng() < 0.25 + d * 0.25) {
        this.hazards.push(makeHazard(pick(this.rng, ['oven', 'fence']), x + 320, this.rng));
      }
    }
  }

  addFloater(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 1 });
  }

  update(dt, turkey, farmer, sounds) {
    this.time += dt;
    this.speed = this.speedNow();
    const step = this.speed * dt;
    this.scrollX += step;
    this.distance += step * 0.045;
    this.score += step * 0.02;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 3);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.5);
    if (this.invuln > 0) this.invuln = Math.max(0, this.invuln - dt);

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnPattern();
      const gap = 1.35 - this.difficulty * 0.55;
      this.spawnTimer = range(this.rng, gap * 0.75, gap * 1.25);
    }

    const turkeyBox = turkey.box();
    // Warn the player when a hazard is about to arrive.
    const near = this.hazards.some((h) => h.x - turkey.x > 0 && h.x - turkey.x < 260 && !h.hit);
    if (near && !this.warned) {
      this.warned = true;
      sounds.spotted();
    }
    if (!near) this.warned = false;

    for (const h of this.hazards) {
      h.x -= step;
      if (h.kind === 'pumpkin') h.spin += dt * 6;
      if (!h.passed && h.x + h.w < turkey.x - turkey.width / 2) {
        h.passed = true;
        this.score += 5;
      }
      if (!h.hit && this.invuln <= 0 && boxesOverlap(turkeyBox, hazardBox(h))) {
        h.hit = true;
        this.hearts -= 1;
        this.invuln = 1.2;
        this.shake = 1;
        this.flash = 1;
        farmer.lurch(GAME.hitFarmerLurch);
        this.addFloater(turkey.x, turkey.y - 110, 'OUCH!', '#c0392b');
        sounds.hit();
      }
    }
    this.hazards = this.hazards.filter((h) => h.x + h.w > -80);

    for (const c of this.corns) {
      c.x -= step;
      if (!c.taken && boxesOverlap(turkeyBox, { x: c.x - 14, y: c.y - 16, w: 28, h: 32 })) {
        c.taken = true;
        const pts = c.golden ? GOLDEN_CORN_SCORE : CORN_SCORE;
        this.score += pts;
        this.boost = 0.8;
        farmer.fallBehind(c.golden ? GAME.goldenCornFarmerPush : GAME.cornFarmerPush);
        this.addFloater(c.x, c.y - 24, `+${pts}`, c.golden ? '#b8860b' : '#8a6d1b');
        if (c.golden) sounds.golden();
        else sounds.corn();
      }
    }
    this.corns = this.corns.filter((c) => !c.taken && c.x > -40);

    for (const f of this.floaters) {
      f.y -= 42 * dt;
      f.life -= dt * 0.9;
    }
    this.floaters = this.floaters.filter((f) => f.life > 0);

    // The farmer gains slowly while the turkey just survives, and loses
    // ground in the moments after a corn is eaten.
    if (this.boost > 0) this.boost -= dt;
    farmer.update(dt, this.speed, this.boost > 0);

    if (this.distance >= GAME.escapeDistance) return 'escaped';
    if (this.hearts <= 0 || farmer.caught) return 'caught';
    return 'playing';
  }
}
