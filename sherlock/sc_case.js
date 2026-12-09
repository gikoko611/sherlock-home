// sc_case.js: Watson bursts in with the news — the lucky birthday slipper is missing.
FILM.add({
  id: 'case',
  async init(el) { this.c = cv(); el.append(this.c); this.g = this.c.getContext('2d'); },
  sfx: {
    doorburst: { prompt: 'cartoon door slamming open with a bang, no music, no speech', dur: 1 },
    boing: { prompt: 'cartoon boing spring jump, no music, no speech', dur: 0.8 },
    sting: { prompt: 'short dramatic cartoon sting, mystery turn, no music, no speech', dur: 1.4 },
    sip: { prompt: 'cartoon tea sip and satisfied ahh, no music, no speech', dur: 1.2 },
    pop: { prompt: 'small cartoon pop bubble, no music, no speech', dur: 0.6 }
  },
  amb: { prompt: 'cosy living room tone, quiet afternoon, no music, no speech', gain: -27 },
  cues(S) { return [['doorburst', S.marks.burst], ['boing', S.lines[0].t0 + .4], ['sting', S.marks.gasp], ['pop', S.lines[2].t0, -3], ['sip', S.marks.sip]]; },
  draw(u, S) {
    const g = this.g, W = 1080, H = 1920, D = S.dur, t = Math.min(u, D);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = PAL.PAPER; g.fillRect(0, 0, W, H);
    g.save(); g.translate(Math.sin(t * .25) * 7, 0);
    // ---- living room ----
    const fl = 1560;   // floor line
    g.fillStyle = '#E9D5B0'; g.fillRect(0, fl, W, H - fl); ink(g, 6); g.beginPath(); g.moveTo(0, fl); g.lineTo(W, fl); g.stroke();
    halftoneRect(g, 0, 0, W, 300, 9);
    // window on the wall
    fillPath(g, () => { g.beginPath(); g.roundRect(700, 380, 300, 380, 12); }, '#BFE3E8', 8);
    ink(g, 5); g.beginPath(); g.moveTo(850, 380); g.lineTo(850, 760); g.moveTo(700, 570); g.lineTo(1000, 570); g.stroke();
    // picture frame
    fillPath(g, () => { g.beginPath(); g.roundRect(120, 420, 200, 160, 8); }, PAL.GOLD, 6);
    g.font = '700 44px "Noto Sans Myanmar", sans-serif'; g.textAlign = 'center'; g.fillStyle = PAL.INK; g.fillText('မွေးနေ့', 220, 510);
    // door (right side) that Watson bursts through
    const dk = Math.max(0, 1 - u * 2.2);   // swings open in the first .45 s
    g.save(); g.translate(1060, fl - 520); g.rotate(-1.3 * dk); fillPath(g, () => { g.beginPath(); g.rect(-16, -520, 16 + 0, 520); g.rect(-16, -520, 130, 520); }, PAL.HAT, 8); g.restore();
    fillPath(g, () => { g.beginPath(); g.rect(1044, fl - 540, 20, 540); }, PAL.HAT, 6);
    // ---- the armchair + Sherlock ----
    const shx = 330, shy = fl - 8;
    fillPath(g, () => { g.beginPath(); g.moveTo(shx - 130, shy); g.quadraticCurveTo(shx - 165, shy - 220, shx - 95, shy - 265); g.lineTo(shx + 95, shy - 265); g.quadraticCurveTo(shx + 165, shy - 220, shx + 130, shy); g.closePath(); }, PAL.RED, 8);
    fillPath(g, () => { g.beginPath(); g.rect(shx - 155, shy - 66, 310, 50); }, PAL.HAT, 6);
    const l2 = S.lines[1], l4 = S.lines[3];
    const stand = Math.min(1, Math.max(0, (u - S.marks.gasp) / .6)) - Math.min(1, Math.max(0, (u - (S.marks.sip - .5)) / .5));   // stands at the gasp, sits back to sip
    const shy2 = shy - 60 * stand;
    drawSherlock(g, shx, shy2 - 10, 160, { talk: talkAt(u, l2.t0, l2.dur) || talkAt(u, l4.t0, l4.dur), blink: blinkAt(t, 3), hold: u >= S.marks.sip ? 'cup' : 'pipe', lean: -.04 * stand });
    // ---- Watson: bursts in, then a comic double-jump while she talks ----
    const l1 = S.lines[0], l3 = S.lines[2];
    let wx = 860, wy = fl - 8;
    const enter = Math.min(1, u / .5); wx = 1160 - 300 * enter;
    const jt = talkAt(u, l1.t0, l1.dur) > 0 ? Math.abs(Math.sin((u - l1.t0) * 9)) * 46 : (talkAt(u, l3.t0, l3.dur) > 0 ? Math.abs(Math.sin((u - l3.t0) * 9)) * 30 : 0);
    wy -= jt;
    drawWatson(g, wx, wy - 10, 150, { talk: talkAt(u, l1.t0, l1.dur) || talkAt(u, l3.t0, l3.dur), blink: blinkAt(t, 4), jump: jt / 46 });
    // ---- the missing slipper question mark (at the gasp) ----
    if (u >= S.marks.gasp && u < S.marks.sip) {
      const k = Math.min(1, (u - S.marks.gasp) / .5);
      g.save(); g.globalAlpha = k; g.translate(shx + 150, shy2 - 360 - k * 20); g.rotate(Math.sin(t * 3) * .1);
      g.font = '900 130px "Noto Sans Myanmar", sans-serif'; g.textAlign = 'center'; g.fillStyle = PAL.RED; g.lineWidth = 10; g.strokeStyle = PAL.CREAM; g.strokeText('? ?', 0, 0); g.fillText('? ?', 0, 0); g.restore();
    }
    // ---- tea moment ----
    if (u >= S.marks.sip) {
      const k = Math.min(1, (u - S.marks.sip) / .5);
      g.save(); g.globalAlpha = k; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(shx + 140 + i * 14, shy2 - 170); g.quadraticCurveTo(shx + 140 + i * 14 + Math.sin(t * 2.4 + i) * 16, shy2 - 215, shx + 140 + i * 14, shy2 - 260); ink(g, 3.5, '#241A1266'); g.stroke(); }
      g.font = '900 54px "Noto Sans Myanmar", sans-serif'; g.fillStyle = PAL.INK; g.strokeStyle = PAL.CREAM; g.lineWidth = 8; g.textAlign = 'center'; const msg = 'အမှု စစ်ဆေးပြီးပြီ!'; g.strokeText(msg, 540, 980); g.fillText(msg, 540, 980); g.restore();
    }
    // ---- the carrier ----
    const A = FILM.ANCHOR; let mx = A.x, my = A.y, mr = A.r;
    if (u < S.marks.gasp) { mx = A.x - 220 + 440 * Math.min(1, u / 2); my = A.y - 60 + 50 * Math.sin(t * .9); }
    else if (u < S.marks.sip) { mx = A.x + 190; my = A.y + 30 * Math.sin(t * .8); }
    drawMagnifier(g, mx, my, mr, Math.sin(t * .7) * .05, t);
    g.restore();
  },
  glide(g_) {
    const g = this.g, W = 1080, H = 1920;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = PAL.PAPER; g.fillRect(0, 0, W, H);
    const fl = 1560; g.fillStyle = '#E9D5B0'; g.fillRect(0, fl, W, H - fl); ink(g, 6); g.beginPath(); g.moveTo(0, fl); g.lineTo(W, fl); g.stroke();
    drawHang(g, g_, 1);
  }
});
