// Everything drawn that is not an entity: the scrolling farm and kitchen
// scenery, the HUD (score, distance, hearts, stage, farmer meter), and the
// title and end screens. All art is flat canvas shapes in an autumn palette.
import { GAME } from './config.js';

export function drawBackground(ctx, stage, scrollX, time) {
  const W = GAME.width;
  const H = GAME.height;
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 540);
  sky.addColorStop(0, stage.sky);
  sky.addColorStop(1, '#ffe6b0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 560);
  // Low autumn sun.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(1060, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 196, 0.45)';
  ctx.beginPath();
  ctx.arc(1060, 110, 78, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 360 - scrollX * 0.08 + time * 6) % 1500 + 1500) % 1500 - 120;
    const cy = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 64, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Far hills and trees.
  ctx.fillStyle = stage.far;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= W; x += 80) {
    ctx.lineTo(x, 500 + Math.sin((x + scrollX * 0.15) * 0.006) * 34);
  }
  ctx.lineTo(W, 560);
  ctx.closePath();
  ctx.fill();
  drawTreeLine(ctx, scrollX * 0.3, 520, '#8a5a24');
  // Near field with a fence and hay.
  ctx.fillStyle = stage.near;
  ctx.fillRect(0, 560, W, 100);
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GAME.groundY, W, H - GAME.groundY);
  // Dirt road.
  ctx.fillStyle = '#b97e3e';
  ctx.fillRect(0, GAME.groundY, W, 26);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 10; i++) {
    const px = ((i * 173 - scrollX) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.ellipse(px, GAME.groundY + 40 + (i % 3) * 26, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawFence(ctx, scrollX, 566);
  drawHay(ctx, scrollX);
  // Kitchen stage: a table edge and hanging pots creep in from the top.
  if (stage.name === 'THE KITCHEN') {
    ctx.fillStyle = '#6b3a1a';
    ctx.fillRect(0, 0, W, 26);
    ctx.fillStyle = '#8b5a2b';
    for (let i = 0; i < 5; i++) {
      const px = 140 + i * 240;
      ctx.fillRect(px, 26, 6, 44);
      ctx.fillStyle = '#3a3f44';
      ctx.beginPath();
      ctx.arc(px + 3, 92, 26, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#8b5a2b';
    }
  }
}

function drawTreeLine(ctx, offset, baseY, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 9; i++) {
    const x = ((i * 190 - offset) % 1500 + 1500) % 1500 - 100;
    ctx.beginPath();
    ctx.moveTo(x, baseY - 64);
    ctx.lineTo(x + 26, baseY - 110);
    ctx.lineTo(x + 52, baseY - 64);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x + 22, baseY - 64, 8, 14);
  }
}

function drawFence(ctx, scrollX, y) {
  ctx.fillStyle = '#7d4f22';
  const spacing = 130;
  for (let x = -((scrollX * 1) % spacing); x < GAME.width + spacing; x += spacing) {
    ctx.fillRect(x, y, 10, 34);
    ctx.fillRect(x + spacing / 2 - 5, y, 10, 34);
  }
  ctx.fillRect(0, y + 6, GAME.width, 6);
  ctx.fillRect(0, y + 22, GAME.width, 6);
}

function drawHay(ctx, scrollX) {
  ctx.fillStyle = '#d9a441';
  for (let i = 0; i < 3; i++) {
    const x = ((i * 520 - scrollX * 0.6) % 1600 + 1600) % 1600 - 80;
    ctx.beginPath();
    ctx.arc(x, 600, 42, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#b07f2a';
    ctx.lineWidth = 2;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(x + k * 14, 600);
      ctx.lineTo(x + k * 10, 566);
      ctx.stroke();
    }
  }
}

export function drawHud(ctx, world, farmer, muted) {
  const W = GAME.width;
  // Top bar.
  ctx.fillStyle = 'rgba(43, 26, 16, 0.82)';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#ffe6b0';
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${Math.floor(world.score)}`, 24, 42);
  ctx.fillText(`DISTANCE  ${Math.floor(world.distance)}m / ${GAME.escapeDistance}m`, 330, 42);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd27a';
  ctx.fillText(world.stage.name, 760, 42);
  // Hearts.
  for (let i = 0; i < GAME.startHearts; i++) {
    const hx = 900 + i * 42;
    ctx.fillStyle = i < world.hearts ? '#e74c3c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(hx, 30, 12, 0, Math.PI * 2);
    ctx.arc(hx + 16, 30, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 10, 32);
    ctx.lineTo(hx + 8, 52);
    ctx.lineTo(hx + 26, 32);
    ctx.closePath();
    ctx.fill();
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = muted ? '#c0392b' : '#ffe6b0';
  ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(muted ? 'MUTED (M)' : 'SOUND ON (M)', W - 24, 40);
  // Farmer proximity meter, bottom left: the red bar is how close he is.
  const frac = 1 - farmer.gap / 430;
  ctx.fillStyle = 'rgba(43, 26, 16, 0.82)';
  ctx.fillRect(20, 712, 340, 56);
  ctx.fillStyle = '#ffe6b0';
  ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 34, 736);
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(120, 722, 210, 16);
  ctx.fillStyle = frac > 0.75 ? '#e74c3c' : frac > 0.45 ? '#e67e22' : '#f1c40f';
  ctx.fillRect(120, 722, Math.max(6, 210 * frac), 16);
  ctx.strokeStyle = '#ffe6b0';
  ctx.lineWidth = 2;
  ctx.strokeRect(120, 722, 210, 16);
  // Distance progress to the woods, bottom right.
  const prog = Math.min(1, world.distance / GAME.escapeDistance);
  ctx.fillStyle = 'rgba(43, 26, 16, 0.82)';
  ctx.fillRect(W - 360, 712, 340, 56);
  ctx.fillStyle = '#ffe6b0';
  ctx.fillText('TO THE WOODS', W - 346, 736);
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(W - 220, 722, 180, 16);
  ctx.fillStyle = '#7fae4c';
  ctx.fillRect(W - 220, 722, Math.max(6, 180 * prog), 16);
  ctx.strokeStyle = '#ffe6b0';
  ctx.strokeRect(W - 220, 722, 180, 16);
}

export function drawFloaters(ctx, floaters) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
  for (const f of floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(43, 26, 16, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawTitle(ctx, time) {
  ctx.fillStyle = 'rgba(43, 26, 16, 0.45)';
  ctx.fillRect(0, 0, GAME.width, GAME.height);
  panel(ctx, 290, 130, 700, 470);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 74px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('GOBBLE RUN', 640, 240);
  ctx.fillStyle = '#ffe6b0';
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('A Thanksgiving Escape', 640, 292);
  ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('Thanksgiving is coming — and you are the main course.', 640, 350);
  ctx.fillText('Outrun the farmer, leap the oven, slide under the knife,', 640, 384);
  ctx.fillText('grab the corn and reach the woods 1200m away.', 640, 418);
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('SPACE / CLICK — jump      DOWN — slide      M — mute', 640, 472);
  const pulse = 0.65 + Math.sin(time * 4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('CLICK OR PRESS SPACE TO RUN', 640, 540);
  ctx.globalAlpha = 1;
}

export function drawEnd(ctx, kind, score, distance, best) {
  ctx.fillStyle = 'rgba(43, 26, 16, 0.5)';
  ctx.fillRect(0, 0, GAME.width, GAME.height);
  panel(ctx, 290, 150, 700, 440);
  ctx.textAlign = 'center';
  if (kind === 'escaped') {
    ctx.fillStyle = '#7fae4c';
    ctx.font = 'bold 76px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('ESCAPED!', 640, 260);
    ctx.fillStyle = '#ffe6b0';
    ctx.font = '26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('You made it to the woods. No turkey dinner this year!', 640, 316);
  } else {
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 76px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('CAUGHT!', 640, 260);
    ctx.fillStyle = '#ffe6b0';
    ctx.font = '26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('The farmer got you. The oven was already warm...', 640, 316);
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`SCORE  ${Math.floor(score)}      DISTANCE  ${Math.floor(distance)}m`, 640, 392);
  ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffd27a';
  ctx.fillText(`BEST  ${Math.floor(best)}`, 640, 434);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', 640, 510);
}
