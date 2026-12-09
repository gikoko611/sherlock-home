// sc_twist.js: the doghouse — the dog is asleep on the missing slipper. The culprit was home all along.
FILM.add({
  id: 'twist',
  async init(el) { this.c = cv(); el.append(this.c); this.g = this.c.getContext('2d'); },
  sfx: {
    walk: { prompt: 'comic tiptoe walk steps, two steps, no music, no speech', dur: 1.4 },
    whimper: { prompt: 'small guilty dog whimper, cartoon, no music, no speech', dur: 1.4 },
    bark: { prompt: 'one small high dog bark, cartoon, no music, no speech', dur: 0.7 },
    pop: { prompt: 'small cartoon pop bubble, no music, no speech', dur: 0.6 },
    sting: { prompt: 'short warm cartoon sting, case closed, no music, no speech', dur: 1.4 }
  },
  amb: { prompt: 'backyard afternoon, faint birds, no music, no speech', gain: -26 },
  cues(S) { return [['walk', S.marks.walk, -3], ['whimper', S.marks.whimper], ['bark', S.lines[2].t0 + 1.6, -4], ['pop', S.lines[2].t0, -3], ['sting', S.lines[3].t0 + 1.2]]; },
  draw(u, S) {
    const g = this.g, W = 1080, H = 1920, D = S.dur, t = Math.min(u, D);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = PAL.PAPER; g.fillRect(0, 0, W, H);
    // camera: a slow pan to the doghouse over the first 3 s
    const pan = Math.min(1, u / 3);
    g.save(); g.translate((1 - pan) * -160, 0);
    // ---- the yard ----
    const fl = 1500;
    g.fillStyle = '#CFE3B4'; g.fillRect(-200, fl, W + 400, H - fl); ink(g, 6); g.beginPath(); g.moveTo(-200, fl); g.lineTo(W + 200, fl); g.stroke();
    g.fillStyle = '#E9D5B0'; g.fillRect(-200, 260, W + 400, fl - 260);
    halftoneRect(g, 0, 280, W, 160, 9);
    // a fence line
    for (let i = 0; i < 9; i++) fillPath(g, () => { g.beginPath(); g.rect(30 + i * 125, 1050, 34, 440); }, PAL.HAT, 5);
    ink(g, 6); g.beginPath(); g.moveTo(0, 1130); g.lineTo(W, 1130); g.moveTo(0, 1330); g.lineTo(W, 1330); g.stroke();
    // ---- the doghouse (centre) ----
    const dh = 540, df = fl + 30;
    fillPath(g, () => { g.beginPath(); g.moveTo(dh - 240, df - 10); g.lineTo(dh, df - 330); g.lineTo(dh + 240, df - 10); g.closePath(); }, PAL.RED, 9);
    fillPath(g, () => { g.beginPath(); g.rect(dh - 180, df - 260, 360, 250); }, '#8A6440', 8);
    g.font = '900 56px "Noto Sans Myanmar", sans-serif'; g.textAlign = 'center'; g.fillStyle = PAL.CREAM; g.fillText('ခွေးအိမ်', dh, df - 90);
    // ---- the dog asleep WITH the slipper ----
    const l3 = S.lines[2];
    const dg = Math.min(1, Math.max(0, (u - S.marks.whimper) / .6));
    g.save(); g.translate(dh + 10, df - 10); g.scale(1 + .04 * Math.sin(t * 1.6), 1 - .04 * Math.sin(t * 1.6));
    // the slipper worn sideways on one paw, proud and guilty
    g.save(); g.translate(90, -6); g.rotate(.5);
    fillPath(g, () => { g.beginPath(); g.moveTo(-56, 22); g.quadraticCurveTo(-64, -16, -24, -20); g.lineTo(46, -16); g.quadraticCurveTo(68, 0, 54, 22); g.closePath(); }, PAL.RED, 5); g.restore();
    drawDog(g, 0, 0, 340, { talk: u > S.marks.whimper && u < S.marks.whimper + 1.2 ? 1 : 0, guilty: dg, tilt: .05 * Math.sin(t * .8), tail: (Math.sin(t * 3.2) + 1) / 2 * (u > S.lines[1].t0 ? 1 : .2) });
    g.restore();
    // zzz while asleep, ! when Watson shouts
    if (u < S.lines[0].t0) { g.font = '900 64px "Noto Sans Myanmar", sans-serif'; g.fillStyle = '#241A1288'; g.textAlign = 'center'; g.fillText('ဇီဇာ...ဇီဇာ...', dh + 150, df - 380 - 10 * Math.sin(t * 1.4)); }
    // ---- Sherlock + Watson arrive from the left ----
    const l1 = S.lines[0], l2 = S.lines[1], l4 = S.lines[3];
    const in2 = Math.min(1, u / 2.4);
    const sx = -260 + 480 * in2, sy = fl + 40 - 14 * Math.abs(Math.sin(u * 3)) * in2;
    drawSherlock(g, sx, sy, 150, { talk: talkAt(u, l2.t0, l2.dur) || talkAt(u, l4.t0, l4.dur), blink: blinkAt(t, 12), hold: u > S.lines[3].t0 ? 'cup' : 'lens', lean: -.06 });
    drawWatson(g, sx + 230, sy + 6, 135, { talk: talkAt(u, l1.t0, l1.dur), blink: blinkAt(t, 13), jump: talkAt(u, l1.t0, l1.dur) > 0 ? Math.abs(Math.sin(u * 9)) * .8 : 0 });
    // Watson's shock burst
    if (u > l1.t0 && u < l1.t0 + l1.dur) { const k = Math.min(1, (u - l1.t0) / .3); g.save(); g.globalAlpha = k; burst(g, sx + 260, sy - 330, 90, 10, t); g.font = '900 60px "Noto Sans Myanmar", sans-serif'; g.textAlign = 'center'; g.fillStyle = PAL.RED; g.fillText('!', sx + 260, sy - 310); g.restore(); }
    // case-closed tag
    if (u > l4.t0 + l4.dur - .4) {
      const k = Math.min(1, (u - (l4.t0 + l4.dur - .4)) / .5);
      g.save(); g.globalAlpha = k; fillPath(g, () => { g.beginPath(); g.roundRect(190, 620, 700, 130, 20); }, PAL.GOLD, 8);
      g.font = '900 62px "Noto Sans Myanmar", sans-serif'; g.textAlign = 'center'; g.fillStyle = PAL.INK; g.fillText('အမှု ပိတ်ပြီ!', 540, 705); g.restore();
    }
    g.restore();
    // ---- the carrier ----
    const A = FILM.ANCHOR;
    const mx = A.x + 30 * Math.sin(t * .6), my = A.y + 36 * Math.sin(t * .75);
    drawMagnifier(g, mx, my, A.r, Math.sin(t * .6) * .05, t);
  },
  glide(g_) {
    const g = this.g, W = 1080, H = 1920;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = PAL.PAPER; g.fillRect(0, 0, W, H);
    const fl = 1500; g.fillStyle = '#CFE3B4'; g.fillRect(0, fl, W, H - fl); ink(g, 6); g.beginPath(); g.moveTo(0, fl); g.lineTo(W, fl); g.stroke();
    drawHang(g, g_, 1);
  }
});
