// sc_end.js: sunset through the window, the moral, the credits.
FILM.add({
  id: 'end',
  async init(el) { this.c = cv(); el.append(this.c); this.g = this.c.getContext('2d'); },
  sfx: {
    sip: { prompt: 'cartoon tea sip and content ahh, no music, no speech', dur: 1.2 },
    ding: { prompt: 'warm cartoon end bell, single, no music, no speech', dur: 1.4 },
    whoosh: { prompt: 'soft cartoon whoosh, no music, no speech', dur: 0.8 }
  },
  amb: { prompt: 'warm evening room tone, distant crickets, no music, no speech', gain: -26 },
  cues(S) { return [['sip', S.lines[1].t0 + 1.6, -3], ['ding', S.marks.credits], ['whoosh', S.marks.credits + 1, -4]]; },
  draw(u, S) {
    const g = this.g, W = 1080, H = 1920, D = S.dur, t = Math.min(u, D);
    g.setTransform(1, 0, 0, 1, 0, 0);
    // ---- the sunset sky (whole frame, behind a big window) ----
    const sky = g.createLinearGradient(0, 0, 0, 1500); sky.addColorStop(0, '#F7C873'); sky.addColorStop(.6, '#EE8F5A'); sky.addColorStop(1, '#C4553A');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    // the sun sliding down
    const sy = 700 + Math.min(1, u / D) * 200;
    g.beginPath(); g.arc(540, sy, 130, 0, 7); g.fillStyle = '#FFE9A8'; g.fill(); ink(g, 6, '#FFFFFF66'); g.stroke();
    // rooftops silhouette
    g.fillStyle = '#3A2A20'; g.beginPath(); g.moveTo(0, 1500); [[0, 220], [140, 160], [300, 260], [470, 180], [640, 280], [820, 190], [1080, 240]].forEach(([x, h]) => { g.lineTo(x, 1500 - h); g.lineTo(x + 90, 1500 - h); }); g.lineTo(1080, 1500); g.closePath(); g.fill();
    // window frame over everything
    ink(g, 26); g.beginPath(); g.moveTo(40, 0); g.lineTo(40, H); g.moveTo(W - 40, 0); g.lineTo(W - 40, H); g.moveTo(0, 100); g.lineTo(W, 100); g.moveTo(0, 1500); g.lineTo(W, 1500); g.stroke();
    ink(g, 18); g.beginPath(); g.moveTo(540, 100); g.lineTo(540, 1500); g.stroke();
    // ---- the two detectives in front of the window (silhouette + warm rim light) ----
    const l1 = S.lines[0], l2 = S.lines[1], l3 = S.lines[2];
    const fl2 = 1700, st = Math.sin(t * .5) * 5;
    // armchair silhouette
    fillPath(g, () => { g.beginPath(); g.moveTo(210, fl2); g.quadraticCurveTo(170, fl2 - 260, 250, fl2 - 310); g.lineTo(430, fl2 - 310); g.quadraticCurveTo(510, fl2 - 260, 470, fl2); g.closePath(); }, '#3A2A20', 8);
    drawSherlock(g, 320, fl2 - 12 + st, 165, { talk: talkAt(u, l2.t0, l2.dur), blink: blinkAt(t, 14), hold: 'cup', lean: .04 });
    drawWatson(g, 760, fl2 - 4 - st, 150, { talk: talkAt(u, l3.t0, l3.dur), blink: blinkAt(t, 15) });
    // steam over both cups
    for (const cx of [430, 850]) for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(cx + i * 12, fl2 - 150); g.quadraticCurveTo(cx + i * 12 + Math.sin(t * 2 + i + cx) * 14, fl2 - 195, cx + i * 12, fl2 - 235); ink(g, 3, '#FFFFFF77'); g.stroke(); }
    // ---- the moral line after the narrator ----
    if (u > l2.t0) {
      const k = Math.min(1, (u - l2.t0) / .5);
      g.save(); g.globalAlpha = k;
      g.font = '900 64px "Noto Sans Myanmar", sans-serif'; g.textAlign = 'center'; g.fillStyle = '#FFF6E0'; g.strokeStyle = '#00000088'; g.lineWidth = 10;
      g.strokeText('အိမ်က ကျွန်တော့် ကမ္ဘာပါ', 540, 1150); g.fillText('အိမ်က ကျွန်တော့် ကမ္ဘာပါ', 540, 1150);
      g.restore();
    }
    // ---- the credits roll ----
    if (u >= S.marks.credits) {
      const k = (u - S.marks.credits) / Math.max(1, D - S.marks.credits);
      g.fillStyle = 'rgba(20,14,10,.82)'; g.fillRect(0, 0, W, H);
      g.textAlign = 'center';
      const rows = [['ရှားလော့ဟုမ်း', 76], ['အိမ်မထွက် စုံထောက်', 46], ['', 30], ['ဇာတ်ဆောင်များ', 40], ['ရှားလော့ဟုမ်း — ကိုယ်တိုင်', 34], ['ဝပ်ဆန် — ညီမလေး', 34], ['အမေ — အမေကြီး', 34], ['ခွေး — ခွေးငယ်', 34], ['', 30], ['အသံ — Edge TTS', 34], ['ပုံ — code သက်သက်', 34], ['စတိုင် — comic book', 34]];
      const y0 = 1500 + (1 - k) * 200 - k * 0;
      rows.forEach(([txt, sz], i) => { const y = y0 + i * 92 - 900; if (txt) { g.font = `900 ${sz}px "Noto Sans Myanmar", sans-serif`; g.fillStyle = i === 0 ? PAL.GOLD : '#F3E3C6'; g.fillText(txt, 540, y); } });
      // the magnifier holds the frame
      drawMagnifier(g, FILM.ANCHOR.x, FILM.ANCHOR.y, FILM.ANCHOR.r, Math.sin(t * .5) * .04, t);
    } else {
      const A = FILM.ANCHOR;
      drawMagnifier(g, A.x, A.y + 20 * Math.sin(t * .6), A.r, Math.sin(t * .5) * .04, t);
    }
  },
  glide(g_) {
    const g = this.g, W = 1080, H = 1920;
    const sky = g.createLinearGradient(0, 0, 0, 1500); sky.addColorStop(0, '#F7C873'); sky.addColorStop(.6, '#EE8F5A'); sky.addColorStop(1, '#C4553A');
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = '#3A2A20'; g.fillRect(0, 1500, W, 420);
    drawHang(g, g_, 1);
  }
});
