// sc_deduce.js: the great mind at work — folding laundry, connecting clues, then the aha.
FILM.add({
  id: 'deduce',
  async init(el) { this.c = cv(); el.append(this.c); this.g = this.c.getContext('2d'); },
  sfx: {
    tick: { prompt: 'tiny cartoon thinking tick tock, no music, no speech', dur: 1.4 },
    fold: { prompt: 'soft fabric flump of folding laundry, cartoon, no music, no speech', dur: 0.8 },
    aha: { prompt: 'cartoon eureka ding with rising sparkle, no music, no speech', dur: 1.5 },
    whoosh: { prompt: 'short cartoon whoosh transition, no music, no speech', dur: 0.8 }
  },
  amb: { prompt: 'cosy living room tone, late afternoon, no music, no speech', gain: -28 },
  cues(S) { return [['tick', S.lines[0].t0, -4], ['fold', S.lines[1].t0, -2], ['tick', S.lines[3].t0 + 1.2, -2], ['aha', S.marks.aha], ['whoosh', S.lines[4].t0 - .1, -2]]; },
  draw(u, S) {
    const g = this.g, W = 1080, H = 1920, D = S.dur, t = Math.min(u, D);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = PAL.PAPER; g.fillRect(0, 0, W, H);
    g.save(); g.translate(Math.sin(t * .22) * 8, 0);
    const fl = 1620;
    g.fillStyle = '#E9D5B0'; g.fillRect(0, fl, W, H - fl); ink(g, 6); g.beginPath(); g.moveTo(0, fl); g.lineTo(W, fl); g.stroke();
    halftoneRect(g, 0, 0, W, 250, 9);
    // a clothesline of drying longyi across the room
    ink(g, 5); g.beginPath(); g.moveTo(-10, 620); g.quadraticCurveTo(540, 700, 1090, 620); g.stroke();
    const cloth = (x, col, k) => { g.save(); g.translate(x, 660 + 60 * k); fillPath(g, () => { g.beginPath(); g.moveTo(-90, 0); g.lineTo(90, 0); g.lineTo(104, 300 + 10 * Math.sin(t * 1.1 + x)); g.lineTo(-104, 300 - 10 * Math.sin(t * 1.1 + x)); g.closePath(); }, col, 6); g.restore(); };
    cloth(180, PAL.TEAL, 1); cloth(540, PAL.RED, .4); cloth(900, PAL.GOLD, 1);
    // pegs
    g.fillStyle = PAL.HAT; [-104, 104].forEach(o => [180, 540, 900].forEach(x => g.fillRect(x + o - 6, 650, 12, 26)));
    // ---- Sherlock in the armchair, folding laundry ----
    const shx = 400, shy = fl - 8;
    fillPath(g, () => { g.beginPath(); g.moveTo(shx - 130, shy); g.quadraticCurveTo(shx - 165, shy - 220, shx - 95, shy - 265); g.lineTo(shx + 95, shy - 265); g.quadraticCurveTo(shx + 165, shy - 220, shx + 130, shy); g.closePath(); }, PAL.RED, 8);
    fillPath(g, () => { g.beginPath(); g.rect(shx - 155, shy - 66, 310, 50); }, PAL.HAT, 6);
    const l1 = S.lines[0], l3 = S.lines[2], l4 = S.lines[3], l5 = S.lines[4];
    // the shirt he folds: lifts and flattens on the beat
    const fold = Math.min(1, Math.max(0, Math.sin((u - 4.9) * 2.2)));
    g.save(); g.translate(shx + 60, shy - 130 - fold * 40); g.rotate(-.15 + fold * .12);
    fillPath(g, () => { g.beginPath(); g.moveTo(-80, 0); g.lineTo(80, 0); g.lineTo(80, 70 - fold * 34); g.lineTo(-80, 70 - fold * 34); g.closePath(); }, PAL.CREAM, 5); g.restore();
    drawSherlock(g, shx, shy - 10, 165, { talk: talkAt(u, l1.t0, l1.dur) || talkAt(u, l3.t0, l3.dur) || talkAt(u, l4.t0, l4.dur) || talkAt(u, l5.t0, l5.dur), blink: blinkAt(t, 10), hold: 'pipe', lean: .05 });
    // ---- Watson at the right with the basket ----
    const l2 = S.lines[1];
    fillPath(g, () => { g.beginPath(); g.roundRect(800, fl - 190, 220, 190, 10); }, PAL.HAT, 7);
    g.fillStyle = PAL.CREAM; g.beginPath(); g.ellipse(910, fl - 195, 105, 26, 0, 0, 7); g.fill(); ink(g, 6); g.stroke();
    drawWatson(g, 880, fl - 8, 145, { talk: talkAt(u, l2.t0, l2.dur), blink: blinkAt(t, 11) });
    // ---- the thought web: three clues connect to the slipper ----
    const ay = 1000, ax = 540;
    const node = (x, y, k, draw) => { if (k <= 0) return; g.save(); g.globalAlpha = k; g.translate(x, y + (1 - k) * 40); g.scale(.7 + .3 * k, .7 + .3 * k); draw(); g.restore(); };
    const kN = i => Math.min(1, Math.max(0, (u - (1.5 + i * .8)) / .5));
    // dotted connective lines
    g.save(); g.setLineDash([12, 14]); ink(g, 4, '#241A1288');
    const pts = [[300, 830], [780, 830], [540, 700]]; const on = [talkAt(u, l1.t0, l1.dur) > 0, talkAt(u, l4.t0, l4.dur) > 0, u > S.marks.aha ? 1 : 0];
    pts.forEach((p, i) => { if (on[i]) { g.beginPath(); g.moveTo(p[0], p[1] + 40); g.lineTo(ax + (p[0] - ax) * .3, ay - 60); g.stroke(); } });
    g.restore();
    // clue 1: rice grains
    node(300, 830, kN(0), () => { for (let i = 0; i < 5; i++) fillPath(g, () => { g.beginPath(); g.ellipse(-40 + i * 20, 20 * Math.sin(i * 2), 10, 7, .4, 0, 7); }, PAL.CREAM, 3); label(g, 'ဆန်', 0, -44, 40); });
    // clue 2: paw
    node(780, 830, kN(1), () => { g.fillStyle = PAL.INK; g.beginPath(); g.ellipse(0, 10, 18, 13, 0, 0, 7); g.fill(); for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(-13 + j * 13, -14, 5.5, 0, 7); g.fill(); } label(g, 'ခွေး', 0, -58, 40); });
    // clue 3: the plant pot
    node(540, 700, kN(2), () => { fillPath(g, () => { g.beginPath(); g.moveTo(-30, 30); g.lineTo(-24, -24); g.lineTo(24, -24); g.lineTo(30, 30); g.closePath(); }, PAL.TEAL, 4); ink(g, 4, '#3E7A46'); g.beginPath(); g.moveTo(0, -24); g.quadraticCurveTo(-16, -60, 0, -78); g.quadraticCurveTo(16, -60, 0, -24); g.stroke(); label(g, 'အပင်', 0, -104, 40); });
    // the conclusion: a slipper in the middle, crowned at the aha
    const ks = Math.min(1, Math.max(0, (u - 3) / .6));
    node(ax, ay + 40, ks, () => {
      fillPath(g, () => { g.beginPath(); g.moveTo(-70, 30); g.quadraticCurveTo(-80, -20, -30, -26); g.lineTo(60, -20); g.quadraticCurveTo(86, 0, 70, 30); g.closePath(); }, PAL.RED, 6);
      label(g, 'ဖိနပ်', 0, -64, 44);
    });
    if (u >= S.marks.aha) {
      const k = Math.min(1, (u - S.marks.aha) / .5);
      g.save(); g.globalAlpha = k; burst(g, ax, ay - 130, 110 + 10 * Math.sin(t * 2.4), 12, t); g.restore();
    }
    g.restore();
    // ---- the carrier ----
    const A = FILM.ANCHOR;
    const mx = A.x + 40 * Math.sin(t * .6), my = A.y + 30 * Math.sin(t * .8);
    drawMagnifier(g, mx, my, A.r, Math.sin(t * .5) * .05, t);
  },
  glide(g_) {
    const g = this.g, W = 1080, H = 1920;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = PAL.PAPER; g.fillRect(0, 0, W, H);
    const fl = 1620; g.fillStyle = '#E9D5B0'; g.fillRect(0, fl, W, H - fl); ink(g, 6); g.beginPath(); g.moveTo(0, fl); g.lineTo(W, fl); g.stroke();
    drawHang(g, g_, 1);
  }
});
