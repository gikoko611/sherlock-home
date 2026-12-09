// sc_title.js: the opening — Yangon skyline, the apartment cross-section, the title card.
FILM.add({
  id: 'title',
  async init(el) { this.c = cv(); el.append(this.c); this.g = this.c.getContext('2d'); },
  sfx: {
    sting: { prompt: 'short dramatic cartoon sting, detective theme, no music, no speech', dur: 1.6 },
    pop: { prompt: 'cartoon pop, comic title card slam, no music, no speech', dur: 0.8 },
    city: { prompt: 'distant city traffic hum, calm morning, no music, no speech', dur: 2 }
  },
  amb: { prompt: 'quiet apartment room tone with a slow ceiling fan, no music, no speech', gain: -26 },
  cues(S) { return [['city', .2, -6], ['pop', S.marks.title + .1, 2], ['sting', S.marks.title + .5], ['boing', S.lines[3].t0, -4]]; },
  draw(u, S) {
    const g = this.g, W = 1080, H = 1920, D = S.dur, t = Math.min(u, D);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = PAL.PAPER; g.fillRect(0, 0, W, H);
    const cam = Math.sin(t * .3) * 8;
    g.save(); g.translate(cam, Math.sin(t * .21) * 5);
    // ---- city skyline (bottom band, behind the apartment) ----
    g.fillStyle = '#B9A98C';
    const bl = [[0, 300], [70, 380], [150, 340], [240, 430], [330, 350], [430, 470], [520, 380], [620, 460], [730, 360], [840, 440], [940, 330], [1080, 420]];
    g.beginPath(); g.moveTo(-40, 700); bl.forEach(([x, h]) => { g.lineTo(x, 700 - h); g.lineTo(x + 60, 700 - h); }); g.lineTo(1120, 700); g.closePath(); g.fill(); ink(g, 5); g.stroke();
    // little windows
    g.fillStyle = '#241A1233'; for (let i = 0; i < 40; i++) { const x = 30 + (i * 97) % 1000, y = 480 + (i * 53) % 160; g.fillRect(x, y, 22, 30); }
    // ---- the apartment cross-section: a big framed window into the living room ----
    const fx = 120, fy = 760, fw = 840, fh = 640;
    g.fillStyle = PAL.CREAM; g.fillRect(fx, fy, fw, fh); ink(g, 14); g.strokeRect(fx, fy, fw, fh);
    // room: floor line + wall pattern + small window inside
    g.fillStyle = '#E9D5B0'; g.fillRect(fx, fy + fh - 120, fw, 120); ink(g, 4); g.beginPath(); g.moveTo(fx, fy + fh - 120); g.lineTo(fx + fw, fy + fh - 120); g.stroke();
    halftoneRect(g, fx + 14, fy + 14, fw - 28, 150, 9);
    // armchair + Sherlock sitting (upper body above the subtitle band)
    const shx = fx + 300, shy = fy + fh - 116;
    fillPath(g, () => { g.beginPath(); g.moveTo(shx - 120, shy); g.quadraticCurveTo(shx - 150, shy - 200, shx - 90, shy - 250); g.lineTo(shx + 90, shy - 250); g.quadraticCurveTo(shx + 150, shy - 200, shx + 120, shy); g.closePath(); }, PAL.RED, 8);
    fillPath(g, () => { g.beginPath(); g.rect(shx - 140, shy - 60, 280, 46); }, PAL.HAT, 6);
    const tt = S.lines[2].t0, td = S.lines[2].dur, tw = S.lines[3].t0, tdw = S.lines[3].dur;
    drawSherlock(g, shx, shy - 10, 150, { talk: talkAt(u, tt, td) || talkAt(u, tw, tdw), blink: blinkAt(t, 1), hold: u < tw ? 'pipe' : 'cup' });
    // Watson small at the window edge
    drawWatson(g, fx + 700, shy - 6, 120, { talk: talkAt(u, tw, tdw), blink: blinkAt(t, 2) });
    // steam from the teacup after the last line
    if (u > tw + tdw) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(shx + 130 + i * 12, shy - 160); g.quadraticCurveTo(shx + 130 + i * 12 + Math.sin(t * 2 + i) * 14, shy - 200, shx + 130 + i * 12, shy - 240); ink(g, 3, '#241A1266'); g.stroke(); }
    // ---- the carrier: the magnifying glass ----
    const A = FILM.ANCHOR, m = S.marks.title;
    let mx, my, mr;
    if (u < m) { const k = u / m; mx = A.x; my = A.y - 40 + 60 * Math.sin(t * .8); mr = A.r; }   // hovers above, bobs
    else { const k = Math.min(1, (u - m) / .8); mx = A.x + Math.sin(t * .6) * 10; my = A.y; mr = A.r; }
    drawMagnifier(g, mx, my, mr, Math.sin(t * .7) * .06, t);
    // ---- the title card ----
    if (u >= m) {
      const k = Math.min(1, (u - m) / .6);
      g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 60);
      fillPath(g, () => { g.beginPath(); g.roundRect(90, 1060, 900, 240, 26); }, PAL.GOLD, 10);
      g.font = '900 108px "Noto Sans Myanmar", sans-serif'; g.textAlign = 'center'; g.fillStyle = PAL.INK; g.fillText('ရှားလော့ဟုမ်း', 540, 1215);
      fillPath(g, () => { g.beginPath(); g.roundRect(230, 1330, 620, 100, 18); }, PAL.INK, 0);
      g.font = '900 52px "Noto Sans Myanmar", sans-serif'; g.fillStyle = PAL.CREAM; g.fillText('အိမ်မထွက် စုံထောက်', 540, 1396);
      burst(g, 540, 1180 + (1 - k) * 0, 130 + 8 * Math.sin(t * 2), 12, t); g.restore();
    }
    g.restore();
  },
  glide(g_) {
    const g = this.g, W = 1080, H = 1920;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = PAL.PAPER; g.fillRect(0, 0, W, H);
    g.fillStyle = '#B9A98C'; g.beginPath(); g.moveTo(-40, 1400); [[0, 300], [70, 380], [150, 340], [240, 430], [330, 350], [430, 470], [520, 380], [620, 460], [730, 360], [840, 440], [940, 330], [1080, 420]].forEach(([x, h]) => { g.lineTo(x, 1400 - h); g.lineTo(x + 60, 1400 - h); }); g.lineTo(1120, 1400); g.closePath(); g.fill(); ink(g, 5); g.stroke();
    drawHang(g, g_, 1);
  }
});
