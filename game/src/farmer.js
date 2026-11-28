// The farmer: he chases from the left, pitchfork in hand, and the gap
// between him and the turkey is the run's real health bar. He closes in on
// every stumble and falls behind on every corn the turkey grabs.
import { GAME } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = GAME.farmerStartGap; // pixels behind the turkey
    this.runPhase = 0;
    this.grumbling = 0;
  }

  get x() {
    return GAME.turkeyX - this.gap;
  }

  get caught() {
    return this.gap <= GAME.farmerCatchGap;
  }

  lurch(px) {
    this.gap = Math.max(0, this.gap - px);
    this.grumbling = 0.6;
  }

  fallBehind(px) {
    this.gap = Math.min(420, this.gap + px);
  }

  update(dt, speed, turkeyDoingWell) {
    this.runPhase += dt * 16;
    if (this.grumbling > 0) this.grumbling -= dt;
    // He never stops: he gains a little whenever the turkey is merely
    // surviving, and loses ground only while corn is being eaten.
    const drift = turkeyDoingWell ? -16 : 4;
    this.gap = Math.max(0, Math.min(430, this.gap + drift * dt));
  }

  draw(ctx, groundY) {
    const x = this.x;
    if (x < -140) return; // still off screen: only his shouts reach the yard
    const bob = Math.sin(this.runPhase) * 4;
    const legSwing = Math.sin(this.runPhase) * 12;
    ctx.save();
    ctx.translate(x, groundY + bob * 0.3);
    // Legs, pumping.
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -52);
    ctx.lineTo(-10 + legSwing, 0);
    ctx.moveTo(10, -52);
    ctx.lineTo(10 - legSwing, 0);
    ctx.stroke();
    // Overalls.
    ctx.fillStyle = '#2e5fa3';
    ctx.fillRect(-18, -96, 36, 48);
    ctx.fillStyle = '#274e86';
    ctx.fillRect(-18, -96, 36, 10);
    // Red shirt arms, one reaching forward.
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(14, -88);
    ctx.lineTo(34, -66);
    ctx.moveTo(-14, -88);
    ctx.lineTo(-30, -60);
    ctx.stroke();
    // Head, beard, straw hat.
    ctx.fillStyle = '#f0c08a';
    ctx.beginPath();
    ctx.arc(0, -112, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath();
    ctx.ellipse(2, -100, 12, 8, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(0, -122, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-14, -140, 28, 20);
    ctx.fillStyle = '#b07f2a';
    ctx.fillRect(-14, -126, 28, 4);
    // Angry eyes.
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(6, -114, 2.4, 0, Math.PI * 2);
    ctx.arc(13, -114, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2, -120);
    ctx.lineTo(10, -117);
    ctx.moveTo(17, -117);
    ctx.lineTo(10, -120);
    ctx.stroke();
    // Pitchfork, held high in the reaching hand.
    ctx.save();
    ctx.translate(38, -70);
    ctx.rotate(-0.5);
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.lineTo(0, -52);
    ctx.stroke();
    ctx.strokeStyle = '#b8c4cc';
    ctx.lineWidth = 3;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(dx, -52);
      ctx.lineTo(dx, -70);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-10, -52);
    ctx.lineTo(10, -52);
    ctx.stroke();
    ctx.restore();
    // Grumble bubble when he just closed in.
    if (this.grumbling > 0) {
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(18, -178, 92, 34, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c0392b';
      ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('COME BACK!', 64, -156);
    }
    ctx.restore();
  }
}
