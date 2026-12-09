// sherlock/chars.js: shared comic-style drawing for ရှားလော့ဟုမ်း. Every function is a pure draw into ctx — no state, no clock.
// Palette of the whole film (comic book: cream paper, thick ink lines, warm gold).
const PAL = { PAPER: '#F3E3C6', CREAM: '#FAF1DC', INK: '#241A12', GOLD: '#E8A93C', RED: '#C4452E', TEAL: '#2E6E6A', SKIN: '#F2C9A0', HAT: '#8A5A2B', DOG: '#B98B5E', SHADOW: '#00000022' };
const INKW = 5;
function ink(ctx, w = INKW, c = PAL.INK) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
function fillPath(ctx, path, fill, lw = INKW) { path(); ctx.fillStyle = fill; ctx.fill(); ink(ctx, lw); ctx.stroke(); }

// ---- halftone dot pattern (comic shading) ----
const dotCache = {};
function dots(ctx, size = 8, col = PAL.INK, alpha = .18) {
  const key = size + col; if (!dotCache[key]) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.fillStyle = col; g.globalAlpha = alpha; g.beginPath(); g.arc(size / 2, size / 2, size * .18, 0, 7); g.fill(); dotCache[key] = c; }
  return ctx.createPattern(dotCache[key], 'repeat');
}
function halftoneRect(ctx, x, y, w, h, size = 8, col = PAL.INK, alpha = .18) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fillStyle = dots(ctx, size, col, alpha); ctx.fill(); ctx.restore(); }

// ---- the carrier: a golden magnifying glass, ANCHOR r = 70 ----
function drawMagnifier(ctx, x, y, r, rot = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  // handle below-right
  fillPath(ctx, () => { ctx.beginPath(); ctx.moveTo(r * .55, r * .55); ctx.lineTo(r * 1.75, r * 1.9); ctx.lineWidth = r * .34; ctx.strokeStyle = PAL.HAT; ctx.stroke(); }, null, 0);
  ctx.lineWidth = r * .34; ink(ctx, r * .13); ctx.beginPath(); ctx.moveTo(r * .5, r * .5); ctx.lineTo(r * 1.8, r * 1.95); ctx.stroke();
  // ring
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = PAL.GOLD; ctx.fill(); ink(ctx, r * .12); ctx.stroke();
  // glass
  ctx.beginPath(); ctx.arc(0, 0, r * .72, 0, 7); ctx.fillStyle = 'rgba(210,235,240,.55)'; ctx.fill(); ink(ctx, r * .08); ctx.stroke();
  // glass shine (gentle, seeded by t so it drifts)
  const a = -.9 + Math.sin(t * .8) * .12;
  ctx.beginPath(); ctx.arc(0, 0, r * .52, a, a + .8); ctx.lineWidth = r * .1; ctx.strokeStyle = '#FFFFFF88'; ctx.stroke();
  // sparkle
  const sp = (Math.sin(t * 2.1) + 1) / 2; ctx.save(); ctx.translate(r * .35, -r * .45); ctx.rotate(.785);
  ctx.fillStyle = `rgba(255,255,255,${.35 + .5 * sp})`; ctx.fillRect(-r * .16 * (0.4 + sp), -r * .045, r * .32 * (0.4 + sp), r * .09); ctx.fillRect(-r * .045, -r * .16 * (0.4 + sp), r * .09, r * .32 * (0.4 + sp)); ctx.restore();
  ctx.restore();
}

// ---- Sherlock Home: deerstalker, shirt, longyi; feet at (x,y), w = shoulder width ----
function drawSherlock(ctx, x, y, w, o = {}) {
  const talk = o.talk || 0, blink = o.blink || 0, lean = o.lean || 0, hold = o.hold || 'pipe';
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.scale(w / 100, w / 100); // design space: 100 wide
  // longyi (checkered sarong)
  ctx.save(); ctx.beginPath(); ctx.moveTo(-38, -30); ctx.lineTo(38, -30); ctx.lineTo(46, 0); ctx.lineTo(-46, 0); ctx.closePath(); ctx.fillStyle = PAL.TEAL; ctx.fill(); ink(ctx, 4.5); ctx.stroke();
  ctx.clip(); for (let i = -5; i < 6; i++) { ctx.beginPath(); ctx.moveTo(i * 14, -34); ctx.lineTo(i * 14 + 8, 4); ink(ctx, 3, '#241A1255'); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-52, i * 6); ctx.lineTo(52, i * 6); ctx.stroke(); } ctx.restore();
  // feet
  fillPath(ctx, () => { ctx.beginPath(); ctx.ellipse(-24, 2, 13, 6, 0, 0, 7); ctx.ellipse(24, 2, 13, 6, 0, 0, 7); }, PAL.INK, 3);
  // shirt
  fillPath(ctx, () => { ctx.beginPath(); ctx.moveTo(-32, -34); ctx.quadraticCurveTo(0, -42, 32, -34); ctx.lineTo(26, -74); ctx.quadraticCurveTo(0, -82, -26, -74); ctx.closePath(); }, PAL.CREAM);
  // arms
  ink(ctx, 12); ctx.beginPath(); ctx.moveTo(-26, -66); ctx.quadraticCurveTo(-44, -52, -40, -34); ctx.stroke();
  if (hold === 'cup') { ink(ctx, 12); ctx.beginPath(); ctx.moveTo(26, -66); ctx.quadraticCurveTo(44, -56, 34, -40); ctx.stroke(); fillPath(ctx, () => { ctx.beginPath(); ctx.arc(34, -38, 9, 0, 7); }, PAL.CREAM, 3); }
  else if (hold === 'lens') { ink(ctx, 12); ctx.beginPath(); ctx.moveTo(26, -66); ctx.quadraticCurveTo(46, -58, 42, -42); ctx.stroke(); ctx.beginPath(); ctx.arc(44, -40, 11, 0, 7); ctx.fillStyle = 'rgba(210,235,240,.8)'; ctx.fill(); ink(ctx, 4); ctx.stroke(); }
  else { ink(ctx, 12); ctx.beginPath(); ctx.moveTo(26, -66); ctx.quadraticCurveTo(44, -52, 40, -34); ctx.stroke(); fillPath(ctx, () => { ctx.beginPath(); ctx.arc(40, -32, 8, 0, 7); }, PAL.HAT, 3); }
  // head
  fillPath(ctx, () => { ctx.beginPath(); ctx.arc(0, -104, 26, 0, 7); }, PAL.SKIN);
  // deerstalker hat
  fillPath(ctx, () => { ctx.beginPath(); ctx.moveTo(-30, -118); ctx.quadraticCurveTo(0, -142, 30, -118); ctx.lineTo(24, -134); ctx.quadraticCurveTo(0, -150, -24, -134); ctx.closePath(); }, PAL.HAT, 4);
  fillPath(ctx, () => { ctx.beginPath(); ctx.ellipse(-33, -108, 7, 12, .4, 0, 7); ctx.ellipse(33, -108, 7, 12, -.4, 0, 7); }, PAL.HAT, 4);
  // spectacles + eyes
  ink(ctx, 3.5); ctx.beginPath(); ctx.arc(-10, -104, 8, 0, 7); ctx.arc(10, -104, 8, 0, 7); ctx.moveTo(-2, -104); ctx.lineTo(2, -104); ctx.stroke();
  ctx.fillStyle = PAL.INK; if (blink > .5) { ink(ctx, 3.5); ctx.beginPath(); ctx.moveTo(-15, -104); ctx.lineTo(-6, -104); ctx.moveTo(6, -104); ctx.lineTo(15, -104); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(-10, -104, 3, 0, 7); ctx.arc(10, -104, 3, 0, 7); ctx.fill(); }
  // mustache + mouth
  ink(ctx, 5); ctx.beginPath(); ctx.moveTo(-12, -92); ctx.quadraticCurveTo(0, -86, 12, -92); ctx.stroke();
  if (talk > 0) { ctx.beginPath(); ctx.ellipse(0, -84, 7 + 4 * talk, 4 + 6 * talk, 0, 0, 7); ctx.fillStyle = '#5B2A22'; ctx.fill(); ink(ctx, 3.5); ctx.stroke(); }
  // pipe
  if (hold === 'pipe') { ink(ctx, 4); ctx.beginPath(); ctx.moveTo(2, -84); ctx.quadraticCurveTo(14, -80, 18, -74); ctx.stroke(); fillPath(ctx, () => { ctx.beginPath(); ctx.arc(20, -72, 6, 0, 7); }, PAL.HAT, 3); }
  ctx.restore();
}

// ---- Watson: the young assistant with glasses and a bun ----
function drawWatson(ctx, x, y, w, o = {}) {
  const talk = o.talk || 0, blink = o.blink || 0, jump = o.jump || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(w / 100, w / 100);
  // longyi (red)
  ctx.save(); ctx.beginPath(); ctx.moveTo(-34, -34); ctx.lineTo(34, -34); ctx.lineTo(42, 0); ctx.lineTo(-42, 0); ctx.closePath(); ctx.fillStyle = PAL.RED; ctx.fill(); ink(ctx, 4.5); ctx.stroke(); ctx.clip(); for (let i = -4; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-52, i * 8 - 4); ctx.lineTo(52, i * 8 - 4); ink(ctx, 3, '#241A1244'); ctx.stroke(); } ctx.restore();
  fillPath(ctx, () => { ctx.beginPath(); ctx.ellipse(-20, 2, 11, 5, 0, 0, 7); ctx.ellipse(20, 2, 11, 5, 0, 0, 7); }, PAL.INK, 3);
  fillPath(ctx, () => { ctx.beginPath(); ctx.moveTo(-26, -38); ctx.quadraticCurveTo(0, -46, 26, -38); ctx.lineTo(22, -76); ctx.quadraticCurveTo(0, -82, -22, -76); ctx.closePath(); }, PAL.GOLD);
  ink(ctx, 11); ctx.beginPath(); ctx.moveTo(-22, -68); ctx.quadraticCurveTo(-36, -56, -34, -40); ctx.moveTo(22, -68); ctx.quadraticCurveTo(36, -56, 34, -40); ctx.stroke();
  fillPath(ctx, () => { ctx.beginPath(); ctx.arc(0, -106, 24, 0, 7); }, PAL.SKIN);
  fillPath(ctx, () => { ctx.beginPath(); ctx.arc(0, -128, 12, 0, 7); }, PAL.INK, 3.5);   // hair bun
  ctx.beginPath(); ctx.arc(0, -106, 24, Math.PI * 1.08, Math.PI * 1.92); ink(ctx, 5); ctx.stroke();
  ink(ctx, 3.5); ctx.beginPath(); ctx.arc(-9, -106, 7, 0, 7); ctx.arc(9, -106, 7, 0, 7); ctx.moveTo(-2, -106); ctx.lineTo(2, -106); ctx.stroke();
  ctx.fillStyle = PAL.INK; if (blink > .5) { ink(ctx, 3); ctx.beginPath(); ctx.moveTo(-13, -106); ctx.lineTo(-5, -106); ctx.moveTo(5, -106); ctx.lineTo(13, -106); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(-9, -106, 2.6, 0, 7); ctx.arc(9, -106, 2.6, 0, 7); ctx.fill(); }
  if (talk > 0) { ctx.beginPath(); ctx.ellipse(0, -92, 5 + 3 * talk, 3 + 4 * talk, 0, 0, 7); ctx.fillStyle = '#5B2A22'; ctx.fill(); ink(ctx, 3); ctx.stroke(); } else { ink(ctx, 3); ctx.beginPath(); ctx.moveTo(-6, -92); ctx.quadraticCurveTo(0, -88, 6, -92); ctx.stroke(); }
  ctx.restore();
}

// ---- Mama: apron, rolled hair, hands on hips ----
function drawMama(ctx, x, y, w, o = {}) {
  const talk = o.talk || 0, blink = o.blink || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(w / 100, w / 100);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-36, -30); ctx.lineTo(36, -30); ctx.lineTo(44, 0); ctx.lineTo(-44, 0); ctx.closePath(); ctx.fillStyle = '#6B7FB5'; ctx.fill(); ink(ctx, 4.5); ctx.stroke(); ctx.clip(); for (let i = -4; i < 5; i++) { ctx.beginPath(); ctx.moveTo(i * 16, -34); ctx.lineTo(i * 16 + 6, 4); ink(ctx, 3, '#241A1244'); ctx.stroke(); } ctx.restore();
  fillPath(ctx, () => { ctx.beginPath(); ctx.moveTo(-24, -66); ctx.lineTo(24, -66); ctx.lineTo(20, -28); ctx.lineTo(-20, -28); ctx.closePath(); }, PAL.CREAM, 4);
  fillPath(ctx, () => { ctx.beginPath(); ctx.ellipse(-20, 2, 11, 5, 0, 0, 7); ctx.ellipse(20, 2, 11, 5, 0, 0, 7); }, PAL.INK, 3);
  ink(ctx, 11); ctx.beginPath(); ctx.moveTo(-24, -68); ctx.lineTo(-40, -46); ctx.moveTo(24, -68); ctx.lineTo(40, -46); ctx.stroke();   // hands on hips
  fillPath(ctx, () => { ctx.beginPath(); ctx.arc(0, -100, 25, 0, 7); }, PAL.SKIN);
  fillPath(ctx, () => { ctx.beginPath(); ctx.arc(0, -118, 15, 0, 7); }, '#4A342A', 3.5);
  ctx.fillStyle = PAL.INK; if (blink > .5) { ink(ctx, 3); ctx.beginPath(); ctx.moveTo(-14, -100); ctx.lineTo(-6, -100); ctx.moveTo(6, -100); ctx.lineTo(14, -100); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(-10, -100, 2.8, 0, 7); ctx.arc(10, -100, 2.8, 0, 7); ctx.fill(); }
  if (talk > 0) { ctx.beginPath(); ctx.ellipse(0, -86, 6 + 3 * talk, 3 + 4 * talk, 0, 0, 7); ctx.fillStyle = '#5B2A22'; ctx.fill(); ink(ctx, 3); ctx.stroke(); } else { ink(ctx, 3); ctx.beginPath(); ctx.moveTo(-6, -86); ctx.quadraticCurveTo(0, -82, 6, -86); ctx.stroke(); }
  ctx.restore();
}

// ---- the dog (the real culprit) ----
function drawDog(ctx, x, y, w, o = {}) {
  const talk = o.talk || 0, tilt = o.tilt || 0, tail = o.tail || 0, guilty = o.guilty || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(w / 100, w / 100);
  ink(ctx, 10); ctx.beginPath(); ctx.moveTo(-40, -14); ctx.quadraticCurveTo(-60, -20 - 14 * tail, -66, -30 - 16 * tail); ctx.stroke();   // tail
  fillPath(ctx, () => { ctx.beginPath(); ctx.ellipse(0, -26, 40, 26, 0, 0, 7); }, PAL.DOG);
  fillPath(ctx, () => { ctx.beginPath(); ctx.ellipse(-16, 0, 11, 6, 0, 0, 7); ctx.ellipse(16, 0, 11, 6, 0, 0, 7); }, PAL.INK, 3);
  fillPath(ctx, () => { ctx.beginPath(); ctx.arc(-34, -44, 20, 0, 7); }, PAL.DOG);
  fillPath(ctx, () => { ctx.beginPath(); ctx.moveTo(-46, -58); ctx.lineTo(-52, -78); ctx.lineTo(-34, -64); ctx.closePath(); }, '#8A6440', 4);
  fillPath(ctx, () => { ctx.beginPath(); ctx.moveTo(-26, -62); ctx.lineTo(-18, -80); ctx.lineTo(-12, -60); ctx.closePath(); }, '#8A6440', 4);
  ctx.fillStyle = PAL.INK; ctx.beginPath(); ctx.arc(-42, -46, 2.6, 0, 7); ctx.arc(-26, -46, 2.6, 0, 7); ctx.fill();
  if (guilty > .5) { ink(ctx, 3.5); ctx.beginPath(); ctx.arc(-34, -46, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }   // sad brows
  ctx.beginPath(); ctx.arc(-40, -36, 3.4, 0, 7); ctx.fillStyle = PAL.INK; ctx.fill();
  if (talk > 0) { fillPath(ctx, () => { ctx.beginPath(); ctx.ellipse(-34, -30, 7, 4 + 6 * talk, 0, 0, 7); }, '#C9553F', 3.5); }
  ctx.restore();
}

// ---- comic props ----
function burst(ctx, x, y, r, n = 10, t = 0) {   // comic action star
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * .2);
  ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, rr = i % 2 ? r * .55 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath();
  ctx.fillStyle = PAL.GOLD; ctx.fill(); ink(ctx, 4); ctx.stroke(); ctx.restore();
}
function label(ctx, text, x, y, size = 46, col = PAL.INK, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `900 ${size}px "Noto Sans Myanmar", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = size * .16; ctx.strokeStyle = PAL.CREAM; ctx.strokeText(text, 0, 0); ctx.fillStyle = col; ctx.fillText(text, 0, 0); ctx.restore();
}
// blink helper: deterministic per line time
function blinkAt(t, seed = 3) { const p = (t * .7 + seed * .13) % 2.4; return p < .12 ? 1 : 0; }
// talk amount from a line window [t0,dur] with a little wobble
function talkAt(u, t0, dur) { const k = (u - t0) / Math.max(.4, dur); return k < 0 || k > 1 ? 0 : (.5 + .5 * Math.sin(k * 26)) * (k < .9 ? 1 : (1 - k) * 10); }

// ---- the finale: Sherlock hangs from the magnifier string and drifts home ----
function drawHang(ctx, g, t) {
  drawMagnifier(ctx, g.bx, g.by, g.br, Math.sin(t * .9) * .05, t);
  ink(ctx, 4); ctx.beginPath(); ctx.moveTo(g.bx - g.br * .45, g.by + g.br * .95); ctx.quadraticCurveTo(g.x - 10, g.y - 190, g.x + 14, g.y - 152); ctx.stroke();
  ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.rot); ctx.scale(g.w / 100, g.w / 100);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-38, -30); ctx.lineTo(38, -30); ctx.lineTo(46, 0); ctx.lineTo(-46, 0); ctx.closePath(); ctx.fillStyle = PAL.TEAL; ctx.fill(); ink(ctx, 4.5); ctx.stroke(); ctx.restore();
  fillPath(ctx, () => { ctx.beginPath(); ctx.moveTo(-30, -34); ctx.quadraticCurveTo(0, -42, 30, -34); ctx.lineTo(26, -74); ctx.quadraticCurveTo(0, -82, -26, -74); ctx.closePath(); }, PAL.CREAM);
  ink(ctx, 12); ctx.beginPath(); ctx.moveTo(-26, -66); ctx.quadraticCurveTo(-42, -52, -38, -36); ctx.stroke();
  ink(ctx, 12); ctx.beginPath(); ctx.moveTo(26, -66); ctx.lineTo(20, -118); ctx.stroke();   // the raised arm that holds the string
  fillPath(ctx, () => { ctx.beginPath(); ctx.arc(0, -104, 26, 0, 7); }, PAL.SKIN);
  fillPath(ctx, () => { ctx.beginPath(); ctx.moveTo(-30, -118); ctx.quadraticCurveTo(0, -142, 30, -118); ctx.lineTo(24, -134); ctx.quadraticCurveTo(0, -150, -24, -134); ctx.closePath(); }, PAL.HAT, 4);
  ink(ctx, 3.5); ctx.beginPath(); ctx.arc(-10, -104, 8, 0, 7); ctx.arc(10, -104, 8, 0, 7); ctx.stroke();
  ctx.fillStyle = PAL.INK; ctx.beginPath(); ctx.arc(-10, -104, 3, 0, 7); ctx.arc(10, -104, 3, 0, 7); ctx.fill();
  ink(ctx, 5); ctx.beginPath(); ctx.moveTo(-12, -92); ctx.quadraticCurveTo(0, -86, 12, -92); ctx.stroke();
  ctx.restore();
}
