// sc_evidence.js: the floor of the flat — a rice-crumb trail leads straight to the doghouse.
FILM.add({
  id: 'evidence',
  async init(el) { this.c = cv(); el.append(this.c); this.g = this.c.getContext('2d'); },
  sfx: {
    zoom: { prompt: 'cartoon camera zoom whoosh, no music, no speech', dur: 0.9 },
    tick: { prompt: 'tiny cartoon tick tock clue marks, no music, no speech', dur: 1.2 },
    pop: { prompt: 'small cartoon pop bubble, no music, no speech', dur: 0.6 },
    aha: { prompt: 'cartoon eureka ding with sparkle, no music, no speech', dur: 1.2 }
  },
  amb: { prompt: 'quiet room floor tone, faint street outside, no music, no speech', gain: -28 },
  cues(S) { return [['zoom', S.marks.zoom], ['tick', S.lines[2].t0, -2], ['pop', S.lines[3].t0, -2], ['aha', S.lines[4].t0 + 1.6]]; },
  draw(u, S) {
    const g = this.g, W = 1080, H = 1920, D = S.dur, t = Math.min(u, D);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = PAL.PAPER; g.fillRect(0, 0, W, H);
    g.save();
    // a slow push-in on the trail
    const z = 1 + .12 * Math.min(1, Math.max(0, (u - S.marks.zoom) / 3));
    g.translate(540, 1250); g.scale(z, z); g.translate(-540, -1250);
    // ---- the floor ----
    const fl = 1250;
    g.fillStyle = '#E4CD9F'; g.fillRect(-100, fl, W + 200, 800); ink(g, 6); g.beginPath(); g.moveTo(-100, fl); g.lineTo(W + 100, fl); g.stroke();
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-100 + i * 220, fl + 20); g.lineTo(-40 + i * 220, 1900); ink(g, 3, '#241A1222'); g.stroke(); }
    // wall skirting
    g.fillStyle = '#E9D5B0'; g.fillRect(-100, 300, W + 200, fl - 300);
    halftoneRect(g, 0, 320, W, 180, 9);
    // door at the left
    fillPath(g, () => { g.beginPath(); g.rect(40, 430, 210, 820); }, PAL.HAT, 8); fillPath(g, () => { g.beginPath(); g.arc(220, 850, 12, 0, 7); }, PAL.GOLD, 3);
    // doghouse at the right end of the trail
    const dh = 880;
    fillPath(g, () => { g.beginPath(); g.moveTo(dh - 130, fl - 6); g.lineTo(dh, fl - 190); g.lineTo(dh + 130, fl - 6); g.closePath(); }, PAL.RED, 7);
    fillPath(g, () => { g.beginPath(); g.rect(dh - 95, fl - 150, 190, 144); }, '#8A6440', 7);
    g.font = '900 40px "Noto Sans Myanmar", sans-serif'; g.textAlign = 'center'; g.fillStyle = PAL.CREAM; g.fillText('ခွေး', dh, fl - 60);
    // ---- the trail: rice crumbs + paw prints from the door to the doghouse ----
    const crumb = (x, y, s, a) => { g.save(); g.globalAlpha = a; fillPath(g, () => { g.beginPath(); g.ellipse(x, y, s, s * .6, .4, 0, 7); }, PAL.CREAM, 2.5); g.restore(); };
    for (let i = 0; i < 26; i++) {
      const k = i / 25, x = 260 + k * 600 + Math.sin(i * 2.7) * 22, y = fl - 30 - Math.sin(k * 3.1) * 26;
      crumb(x, y, 7 + (i % 3) * 3, .55 + .4 * Math.sin(t * 3 + i));
    }
    for (let i = 0; i < 7; i++) {
      const k = i / 6, x = 300 + k * 520, y = fl - 55 - Math.sin(k * 3.1) * 26;
      g.fillStyle = '#241A1255'; g.beginPath(); g.ellipse(x, y, 14, 10, 0, 0, 7); g.fill();
      for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(x - 8 + j * 8, y - 16, 4, 0, 7); g.fill(); }
    }
    // a toppled potted plant by the door (mama's watering story)
    fillPath(g, () => { g.beginPath(); g.moveTo(300, fl - 8); g.lineTo(290, fl - 110); g.lineTo(370, fl - 110); g.lineTo(360, fl - 8); g.closePath(); }, PAL.TEAL, 6);
    ink(g, 6, '#3E7A46'); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(330, fl - 110); g.quadraticCurveTo(330 + i * 40, fl - 190, 330 + i * 52, fl - 150 - Math.abs(i) * 8); g.stroke(); }
    g.beginPath(); g.moveTo(370, fl - 40); g.quadraticCurveTo(430, fl - 20, 470, fl - 46); g.stroke();   // spilled water trail
    // ---- the two detectives at the top edge, pointing ----
    const l1 = S.lines[0], l2 = S.lines[1], l3 = S.lines[2], l4 = S.lines[3], l5 = S.lines[4];
    const st = Math.sin(t * .8) * 4;
    drawSherlock(g, 190, 300 + st, 130, { talk: talkAt(u, l1.t0, l1.dur) || talkAt(u, l3.t0, l3.dur) || talkAt(u, l5.t0, l5.dur), blink: blinkAt(t, 5), hold: 'lens', lean: .1 });
    drawWatson(g, 900, 300 - st, 130, { talk: talkAt(u, l2.t0, l2.dur) || talkAt(u, l4.t0, l4.dur), blink: blinkAt(t, 6), jump: 0 });
    // pointing arm lines
    ink(g, 10); g.beginPath(); g.moveTo(240, 250); g.lineTo(330, 300 + 20 * Math.sin(t * 2)); g.stroke();
    g.beginPath(); g.moveTo(850, 250); g.lineTo(770, 300 - 20 * Math.sin(t * 2)); g.stroke();
    // ---- clue labels that pop as they are spoken ----
    const tag = (txt, x, y, on, col = PAL.RED) => { if (!on) return; const k = Math.min(1, on); g.save(); g.globalAlpha = k; g.translate(x, y); g.scale(.8 + .2 * k, .8 + .2 * k); fillPath(g, () => { g.beginPath(); g.roundRect(-110, -34, 220, 68, 14); }, PAL.CREAM, 5); g.font = '900 38px "Noto Sans Myanmar", sans-serif'; g.fillStyle = col; g.fillText(txt, 0, 12); g.restore(); };
    tag('ဆန်စပြား', 480, fl - 130, Math.max(talkAt(u, l1.t0, l1.dur), talkAt(u, l3.t0, l3.dur) > 0 ? 1 : 0));
    tag('ခြေရာ', 660, fl - 210, talkAt(u, l3.t0, l3.dur) > 0 ? 1 : 0);
    tag('ခွေးမွှေး', 850, fl - 280, talkAt(u, l5.t0, l5.dur) > 0 ? 1 : 0);
    g.restore();
    // ---- the carrier dives to inspect the trail, then returns ----
    const A = FILM.ANCHOR;
    let mx = A.x, my = A.y, mr = A.r;
    const inT = S.marks.zoom, outT = 10;
    if (u < inT + 2.5) { const k = Math.min(1, u / 2.5); mx = A.x + (480 - A.x) * k; my = A.y + (1080 - A.y) * k; mr = A.r * (1 - .45 * k); }
    else if (u < outT + 2.5) { mx = 480 + 60 * Math.sin(t * 1.2); my = 1080 + 40 * Math.cos(t); mr = A.r * .55; }
    else { const k = Math.min(1, (u - outT - 2.5) / 2); mx = 480 + (A.x - 480) * k; my = 1080 + (A.y - 1080) * k; mr = A.r * (.55 + .45 * k); }
    drawMagnifier(g, mx, my, mr, Math.sin(t * .7) * .05, t);
  },
  glide(g_) {
    const g = this.g, W = 1080, H = 1920;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = PAL.PAPER; g.fillRect(0, 0, W, H);
    g.fillStyle = '#E4CD9F'; g.fillRect(0, 1250, W, 670); ink(g, 6); g.beginPath(); g.moveTo(0, 1250); g.lineTo(W, 1250); g.stroke();
    drawHang(g, g_, 1);
  }
});
