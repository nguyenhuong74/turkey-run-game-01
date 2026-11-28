// Hazards and collectibles: the oven and the carving knife the bounty names,
// plus a fence and a rolling pumpkin for variety, and the corn that keeps
// the farmer at bay. Each knows its own box, its own draw and its own dodge.
import { GAME } from './config.js';

export function makeHazard(kind, x, rng) {
  const base = { kind, x, passed: false, hit: false, t: rng ? rng() * Math.PI * 2 : 0 };
  if (kind === 'oven') return { ...base, w: 116, h: 96, y: GAME.groundY - 96 };
  if (kind === 'fence') return { ...base, w: 44, h: 72, y: GAME.groundY - 72 };
  if (kind === 'pumpkin') return { ...base, w: 52, h: 52, y: GAME.groundY - 52, spin: 0 };
  // knife: a carving knife dangling on a rope at head height — slide under it.
  return { ...base, w: 96, h: 30, y: GAME.groundY - 108, swing: 0 };
}

export function hazardBox(h) {
  if (h.kind === 'knife') return { x: h.x + 8, y: h.y + 4, w: h.w - 16, h: h.h - 8 };
  if (h.kind === 'pumpkin') return { x: h.x + 6, y: h.y + 6, w: h.w - 12, h: h.h - 6 };
  return { x: h.x, y: h.y, w: h.w, h: h.h };
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function drawHazard(ctx, h, time) {
  ctx.save();
  if (h.kind === 'oven') {
    // A squat iron oven, door glowing, chimney puffing.
    ctx.fillStyle = '#3a3f44';
    ctx.fillRect(h.x, h.y, h.w, h.h);
    ctx.fillStyle = '#2b2f33';
    ctx.fillRect(h.x, h.y, h.w, 12);
    const flicker = 0.75 + Math.sin(time * 9 + h.t) * 0.25;
    ctx.fillStyle = `rgba(255, ${Math.floor(120 + 60 * flicker)}, 20, ${flicker})`;
    ctx.fillRect(h.x + 18, h.y + 30, h.w - 36, 44);
    ctx.strokeStyle = '#1c1e20';
    ctx.lineWidth = 4;
    ctx.strokeRect(h.x + 18, h.y + 30, h.w - 36, 44);
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(h.x + h.w / 2, h.y + 52, 9, 0, Math.PI * 2);
    ctx.fill();
    // Chimney and smoke.
    ctx.fillStyle = '#4a4f54';
    ctx.fillRect(h.x + h.w - 30, h.y - 26, 18, 26);
    ctx.fillStyle = 'rgba(220, 220, 220, 0.7)';
    const sy = h.y - 30 - ((time * 22 + h.t * 40) % 46);
    ctx.beginPath();
    ctx.arc(h.x + h.w - 21, sy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f5f5';
    ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', h.x + h.w / 2, h.y - 34);
  } else if (h.kind === 'fence') {
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(h.x, h.y, 8, h.h);
    ctx.fillRect(h.x + h.w - 8, h.y, 8, h.h);
    ctx.fillRect(h.x - 6, h.y + 12, h.w + 12, 9);
    ctx.fillRect(h.x - 6, h.y + 38, h.w + 12, 9);
    ctx.fillStyle = '#a06a35';
    ctx.beginPath();
    ctx.moveTo(h.x, h.y);
    ctx.lineTo(h.x + 4, h.y - 10);
    ctx.lineTo(h.x + 8, h.y);
    ctx.moveTo(h.x + h.w - 8, h.y);
    ctx.lineTo(h.x + h.w - 4, h.y - 10);
    ctx.lineTo(h.x + h.w, h.y);
    ctx.fill();
  } else if (h.kind === 'pumpkin') {
    h.spin += 0.12;
    ctx.translate(h.x + h.w / 2, h.y + h.h / 2);
    ctx.rotate(h.spin * 0.15);
    ctx.fillStyle = '#e67e22';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#2e7d32';
    ctx.fillRect(-3, -30, 6, 10);
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.moveTo(-12, -6);
    ctx.lineTo(-4, -6);
    ctx.lineTo(-8, 2);
    ctx.closePath();
    ctx.moveTo(4, -6);
    ctx.lineTo(12, -6);
    ctx.lineTo(8, 2);
    ctx.closePath();
    ctx.fill();
  } else if (h.kind === 'knife') {
    // Rope from the top of the screen, blade swinging at head height.
    const swing = Math.sin(time * 2.4 + h.t) * 0.16;
    const topX = h.x + h.w / 2;
    const bladeY = h.y + h.h / 2 + Math.sin(time * 2.4 + h.t) * 6;
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(topX, 0);
    ctx.lineTo(topX + Math.sin(swing) * 20, bladeY - 14);
    ctx.stroke();
    ctx.save();
    ctx.translate(topX, bladeY);
    ctx.rotate(swing);
    // Handle.
    ctx.fillStyle = '#5d3413';
    ctx.fillRect(-46, -7, 26, 14);
    // Blade with a glint.
    ctx.fillStyle = '#dfe6ea';
    ctx.beginPath();
    ctx.moveTo(-20, -11);
    ctx.lineTo(44, -9);
    ctx.lineTo(52, 0);
    ctx.lineTo(44, 9);
    ctx.lineTo(-20, 11);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#95a5a6';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -5);
    ctx.lineTo(36, -5);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function makeCorn(x, y, golden, rng) {
  return { x, y, golden: !!golden, taken: false, bob: rng ? rng() * Math.PI * 2 : 0 };
}

export function drawCorn(ctx, c, time) {
  const bobY = Math.sin(time * 4 + c.bob) * 4;
  ctx.save();
  ctx.translate(c.x, c.y + bobY);
  if (c.golden) {
    ctx.fillStyle = 'rgba(255, 215, 0, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.rotate(-0.25);
  ctx.fillStyle = c.golden ? '#ffd700' : '#f7d54d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.golden ? '#e6b800' : '#d9a92c';
  for (let row = -1; row <= 1; row++) {
    ctx.fillRect(-6, row * 8 - 1, 12, 2);
  }
  ctx.fillStyle = '#2e7d32';
  ctx.beginPath();
  ctx.moveTo(-4, 12);
  ctx.lineTo(4, 12);
  ctx.lineTo(0, 22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
