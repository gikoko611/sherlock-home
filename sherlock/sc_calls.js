// sc_calls.js: the video-call interrogations — Mama and the dog, from the armchair.
FILM.add({
  id: 'calls',
  async init(el) { this.c = cv(); el.append(this.c); this.g = this.c.getContext('2d'); },
  sfx: {
    ring: { prompt: 'cartoon smartphone video-call ring tone, short, no music, no speech', dur: 1.6 },
    ding: { prompt: 'cartoon call connected ding, no music, no speech', dur: 0.7 },
    bark: { prompt: 'small dog barking twice, cartoon, no music, no speech', dur: 1.2 },
    pop: { prompt: 'small cartoon pop bubble, no music, no speech', dur: 0.6 },
    whoosh: { prompt: 'short cartoon whoosh, no music, no speech', dur: 0.8 }
  },
  amb: { prompt: 'cosy living room tone with a quiet fan, no music, no speech', gain: -27 },
  cues(S) { return [['ring', S.marks.ring], ['whoosh', S.marks.connect], ['ding', S.lines[1].t0 - .3], ['bark', S.lines[4].t0 + .2], ['pop', S.lines[4].t0 + 1.2, -3], ['whoosh', S.lines[5].t0 - .2, -4]]; },
  draw(u, S) {
    const g = this.g, W = 1080, H = 1920, D = S.dur, t = Math.min(u, D);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = PAL.PAPER; g.fillRect(0, 0, W, H);
    const fl = 1600;
    g.fillStyle = '#E9D5B0'; g.fillRect(0, fl, W, H - fl); ink(g, 6); g.beginPath(); g.moveTo(0, fl); g.lineTo(W, fl); g.stroke();
    halftoneRect(g, 0, 0, W, 260, 9);
    // ---- Sherlock centre-left with the phone ----
    const shx = 320, shy = fl - 8;
    const l1 = S.lines[0], l3 = S.lines[2], l5 = S.lines[4], l6 = S.lines[5];
    drawSherlock(g, shx, shy - 10, 170, { talk: talkAt(u, l1.t0, l1.dur) || talkAt(u, l3.t0, l3.dur) || talkAt(u, l5.t0, l5.dur) || talkAt(u, l6.t0, l6.dur), blink: blinkAt(t, 7), hold: 'lens', lean: .05 });
    // the phone he holds up
    g.save(); g.translate(shx + 150, shy - 300 + Math.sin(t * 1.4) * 8); g.rotate(-.2);
    fillPath(g, () => { g.beginPath(); g.roundRect(-70, -120, 140, 240, 16); }, PAL.INK, 5);
    fillPath(g, () => { g.beginPath(); g.roundRect(-58, -106, 116, 190, 8); }, '#BFE3E8', 3);
    g.font = '900 30px "Noto Sans Myanmar", sans-serif'; g.textAlign = 'center'; g.fillStyle = PAL.INK; g.fillText('ဗီဒီယို', 0, -80);
    g.restore();
    // ---- call panel 1: Mama (appears at the connect mark) ----
    const lM1 = S.lines[1], lM2 = S.lines[3];
    if (u >= S.marks.connect) {
      const k = Math.min(1, (u - S.marks.connect) / .45);
      g.save(); g.translate(820, 620); g.scale(.8 + .2 * k, .8 + .2 * k); g.globalAlpha = k;
      fillPath(g, () => { g.beginPath(); g.roundRect(-240, -420, 480, 840, 24); }, PAL.CREAM, 8);
      drawMama(g, 0, 330, 260, { talk: talkAt(u, lM1.t0, lM1.dur) || talkAt(u, lM2.t0, lM2.dur), blink: blinkAt(t, 8) });
      fillPath(g, () => { g.beginPath(); g.roundRect(-220, -398, 440, 74, 10); }, PAL.INK, 0);
      g.font = '900 44px "Noto Sans Myanmar", sans-serif'; g.textAlign = 'center'; g.fillStyle = PAL.CREAM; g.fillText('အမေ ခေါ်နေတယ်', 0, -340);
      // the classic shaky video-call wobble
      g.translate(Math.sin(t * 23) * 2.4, Math.cos(t * 19) * 2.4);
      // signal bars
      for (let i = 0; i < 3; i++) { g.fillStyle = i < 2 ? PAL.GOLD : '#241A1244'; g.fillRect(160 + i * 26, -380 - i * 0, 14, 12 + i * 10); }
      g.restore();
    }
    // ---- call panel 2: the dog (joins late) ----
    const lD = S.lines[4];
    if (u >= lD.t0) {
      const k = Math.min(1, (u - lD.t0) / .45);
      g.save(); g.translate(820, 1210); g.scale(.8 + .2 * k, .8 + .2 * k); g.globalAlpha = k;
      fillPath(g, () => { g.beginPath(); g.roundRect(-240, -330, 480, 660, 24); }, PAL.CREAM, 8);
      drawDog(g, 0, 240, 300, { talk: (Math.sin(t * 9) > .4 && u < lD.t0 + 2) ? 1 : 0, guilty: u > lD.t0 + 2 ? 1 : 0, tilt: Math.sin(t * .9) * .06, tail: (Math.sin(t * 3) + 1) / 2 });
      fillPath(g, () => { g.beginPath(); g.roundRect(-220, -308, 440, 70, 10); }, PAL.INK, 0);
      g.font = '900 42px "Noto Sans Myanmar", sans-serif'; g.textAlign = 'center'; g.fillStyle = PAL.CREAM; g.fillText('ခွေး ငြင်းနေတယ်', 0, -252);
      g.restore();
      // the ? over the silent dog
      if (u > lD.t0 + 2.2 && u < lD.t0 + 8) { g.save(); g.translate(820 + Math.sin(t * 2) * 8, 880); g.font = '900 90px "Noto Sans Myanmar", sans-serif'; g.fillStyle = PAL.RED; g.strokeStyle = PAL.CREAM; g.lineWidth = 8; g.textAlign = 'center'; g.strokeText('? ?', 0, 0); g.fillText('? ?', 0, 0); g.restore(); }
    }
    // ---- Watson pops in from the bottom right ----
    const l7 = S.lines[6];
    if (u >= l7.t0 - .3) {
      const k = Math.min(1, (u - (l7.t0 - .3)) / .4);
      g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 120);
      drawWatson(g, 880, fl - 8, 150, { talk: talkAt(u, l7.t0, l7.dur), blink: blinkAt(t, 9), jump: talkAt(u, l7.t0, l7.dur) > 0 ? Math.abs(Math.sin(u * 8)) * .6 : 0 });
      g.restore();
    }
    // ---- the carrier ----
    const A = FILM.ANCHOR;
    const mx = A.x - 60 + 60 * Math.sin(t * .7), my = A.y + 40 * Math.sin(t * .55);
    drawMagnifier(g, mx, my, A.r, Math.sin(t * .6) * .05, t);
  },
  glide(g_) {
    const g = this.g, W = 1080, H = 1920;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = PAL.PAPER; g.fillRect(0, 0, W, H);
    const fl = 1600; g.fillStyle = '#E9D5B0'; g.fillRect(0, fl, W, H - fl); ink(g, 6); g.beginPath(); g.moveTo(0, fl); g.lineTo(W, fl); g.stroke();
    drawHang(g, g_, 1);
  }
});
