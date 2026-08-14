/* ============================================================
   PONYHORN v5 — Sound & Musik (WebAudio)
   ============================================================ */
"use strict";

(() => {
  let ctx = null;
  const getCtx = () => {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) {}
    }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  };

  function tone(freq, dur = 0.12, delay = 0, type = "sine", vol = 0.16, slideTo = null) {
    if (PH.state.muted) return;
    const c = getCtx();
    if (!c) return;
    try {
      const t = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain).connect(c.destination);
      osc.start(t); osc.stop(t + dur + 0.05);
    } catch (_) {}
  }

  PH.sfx = {
    feed:    () => { tone(520, 0.1); tone(660, 0.12, 0.09); },
    clean:   () => { tone(880, 0.2, 0, "sine", 0.1); tone(1180, 0.25, 0.12, "sine", 0.08); },
    play:    () => { tone(523, 0.1); tone(659, 0.1, 0.08); tone(784, 0.16, 0.16); },
    sleep:   () => { tone(392, 0.3, 0, "sine", 0.1); tone(294, 0.4, 0.2, "sine", 0.08); },
    wake:    () => { tone(523, 0.15); tone(784, 0.2, 0.1); },
    deny:    () => { tone(180, 0.2, 0, "square", 0.06); },
    magic:   () => { tone(784, 0.12); tone(988, 0.12, 0.08); tone(1319, 0.25, 0.16); },
    evolve:  () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.3, i * 0.12, "triangle", 0.14)),
    coin:    () => { tone(988, 0.09, 0, "square", 0.07); tone(1319, 0.14, 0.07, "square", 0.07); },
    pet:     () => { tone(660, 0.14, 0, "sine", 0.1); tone(880, 0.18, 0.1, "sine", 0.09); },
    pop:     () => tone(PH.rand(700, 1100), 0.08, 0, "sine", 0.12, 400),
    catch:   () => tone(740, 0.1, 0, "triangle", 0.12),
    miss:    () => tone(220, 0.18, 0, "sine", 0.08, 140),
    jumpS:   () => tone(440, 0.14, 0, "sine", 0.1, 700),
    crash:   () => { tone(160, 0.3, 0, "square", 0.08); tone(120, 0.35, 0.08, "square", 0.07); },
    flip:    () => tone(600, 0.07, 0, "sine", 0.08),
    match:   () => { tone(660, 0.1); tone(880, 0.14, 0.09); },
    laser:   () => { tone(1600, 0.22, 0, "sawtooth", 0.09, 300); tone(2200, 0.18, 0.02, "square", 0.05, 500); },
    trollFlee: () => { tone(300, 0.1, 0, "square", 0.07); tone(400, 0.1, 0.1, "square", 0.07); tone(520, 0.14, 0.2, "square", 0.07); },
    fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, i * 0.1, "triangle", 0.13)),
    sneeze:  () => { tone(880, 0.08, 0, "sine", 0.1); tone(240, 0.25, 0.1, "sine", 0.12, 160); },
    heal:    () => [392, 523, 659].forEach((f, i) => tone(f, 0.25, i * 0.14, "sine", 0.1)),
    click:   () => tone(500, 0.05, 0, "sine", 0.06),
  };

  // ---------- Sanfte generative Hintergrundmusik ----------
  // Pentatonik-Glöckchen über zwei Oktaven, langsamer Zufallslauf
  const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
  let musicTimer = null;
  let noteIdx = 4;

  function musicStep() {
    if (PH.state.muted || !PH.state.musicOn) return;
    const c = getCtx();
    if (!c) return;
    noteIdx = Math.max(0, Math.min(SCALE.length - 1, noteIdx + PH.randInt(-2, 2)));
    tone(SCALE[noteIdx], 1.4, 0, "triangle", 0.035);
    if (Math.random() < 0.3) tone(SCALE[Math.max(0, noteIdx - 3)], 1.8, 0.3, "sine", 0.02);
    if (Math.random() < 0.25) tone(SCALE[0] / 2, 2.2, 0, "sine", 0.03); // Bass
  }

  PH.startMusic = () => {
    if (musicTimer) return;
    musicTimer = setInterval(musicStep, 1100);
  };
  PH.stopMusic = () => { clearInterval(musicTimer); musicTimer = null; };

  // Musik erst nach der ersten Nutzer-Geste (Browser-Autoplay-Regel)
  const kick = () => {
    getCtx();
    if (PH.state.musicOn) PH.startMusic();
    window.removeEventListener("pointerdown", kick);
    window.removeEventListener("keydown", kick);
  };
  window.addEventListener("pointerdown", kick);
  window.addEventListener("keydown", kick);
})();
