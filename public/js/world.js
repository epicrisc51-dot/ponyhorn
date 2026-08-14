/* ============================================================
   PONYHORN v5 — Welt: Tageszeit, Wetter, Jahreszeiten,
   Tiere, Trolle & Regenbogen-Laser, Partikel, Konfetti
   ============================================================ */
"use strict";

(() => {
  const body = document.body;

  // ---------- Partikel ----------
  PH.spawnParticles = (emojis, count, opts = {}) => {
    const wrap = PH.$("ponyWrap");
    const fx = PH.$("fx");
    const rect = wrap.getBoundingClientRect();
    const scene = PH.$("scene").getBoundingClientRect();
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "particle";
      p.textContent = PH.pick(emojis);
      const x = rect.left - scene.left + rect.width * (0.25 + Math.random() * 0.5);
      const y = rect.top - scene.top + rect.height * (0.15 + Math.random() * 0.45);
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.setProperty("--dx", `${(Math.random() - 0.5) * 90}px`);
      p.style.setProperty("--dy", `${-(90 + Math.random() * 110)}px`);
      p.style.setProperty("--rot", `${(Math.random() - 0.5) * 60}deg`);
      p.style.setProperty("--dur", `${1.4 + Math.random() * 0.9}s`);
      if (opts.small) p.style.fontSize = "1.1rem";
      fx.appendChild(p);
      setTimeout(() => p.remove(), 2600);
    }
  };

  PH.spawnAt = (emoji, x, y, opts = {}) => {
    const fx = PH.$("fx");
    const p = document.createElement("span");
    p.className = "particle";
    p.textContent = emoji;
    p.style.left = `${x}px`; p.style.top = `${y}px`;
    p.style.setProperty("--dx", `${(Math.random() - 0.5) * 60}px`);
    p.style.setProperty("--dy", `-90px`);
    if (opts.big) p.style.fontSize = "2.2rem";
    fx.appendChild(p);
    setTimeout(() => p.remove(), 2200);
  };

  // sanft herabfallende Saison-Partikel (Blüten, Laub, Schmetterlinge fliegen extra)
  PH.spawnFalling = (emoji) => {
    const fx = PH.$("fx");
    const p = document.createElement("span");
    p.className = "fall-particle";
    p.textContent = emoji;
    p.style.left = `${PH.rand(2, 96)}vw`;
    p.style.setProperty("--dur", `${PH.rand(7, 13)}s`);
    fx.appendChild(p);
    setTimeout(() => p.remove(), 14000);
  };

  PH.burstAt = (cx, cy, emojis = ["✨", "⭐", "💫", "🌟"], n = 36) => {
    const fx = PH.$("fx");
    const scene = PH.$("scene").getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const p = document.createElement("span");
      p.className = "burst";
      p.textContent = emojis[i % emojis.length];
      const angle = (i / n) * Math.PI * 2;
      const dist = 120 + Math.random() * 160;
      p.style.left = `${cx - scene.left}px`;
      p.style.top = `${cy - scene.top}px`;
      p.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      p.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      fx.appendChild(p);
      setTimeout(() => p.remove(), 1400);
    }
  };

  PH.evolutionBurst = () => {
    const rect = PH.$("ponyWrap").getBoundingClientRect();
    PH.burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
    const flash = document.createElement("div");
    flash.className = "flash go";
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 1500);
  };

  PH.confetti = (n = 60) => {
    const colors = ["#ff6f91", "#ffc24b", "#7ed957", "#5cc8ff", "#b07cf7", "#f4506e"];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("div");
      c.className = "confetto";
      c.style.left = `${PH.rand(0, 100)}vw`;
      c.style.background = PH.pick(colors);
      c.style.setProperty("--dx", `${PH.rand(-80, 80)}px`);
      c.style.setProperty("--rot", `${PH.rand(300, 900)}deg`);
      c.style.setProperty("--dur", `${PH.rand(2, 3.6)}s`);
      c.style.borderRadius = Math.random() < 0.5 ? "50%" : "3px";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 4000);
    }
  };

  // ---------- Sterne & Glühwürmchen ----------
  const starsEl = PH.$("stars");
  for (let i = 0; i < 40; i++) {
    const s = document.createElement("div");
    s.className = "star";
    s.style.left = `${Math.random() * 100}%`;
    s.style.top = `${Math.random() * 100}%`;
    s.style.animationDelay = `${Math.random() * 3}s`;
    const size = 2 + Math.random() * 3;
    s.style.width = s.style.height = `${size}px`;
    starsEl.appendChild(s);
  }
  const ff = PH.$("fireflies");
  for (let i = 0; i < 7; i++) {
    const f = document.createElement("div");
    f.className = "firefly";
    f.style.left = `${PH.rand(5, 92)}%`;
    f.style.top = `${PH.rand(10, 90)}%`;
    f.style.animationDelay = `${PH.rand(0, 6)}s, ${PH.rand(0, 2)}s`;
    f.style.animationDuration = `${PH.rand(5, 10)}s, ${PH.rand(1.6, 3)}s`;
    ff.appendChild(f);
  }

  // ---------- Regen & Schnee vorbereiten ----------
  const rainLayer = PH.$("rainLayer");
  for (let i = 0; i < 55; i++) {
    const d = document.createElement("div");
    d.className = "drop";
    d.style.left = `${Math.random() * 100}%`;
    d.style.animationDuration = `${PH.rand(0.7, 1.3)}s`;
    d.style.animationDelay = `${PH.rand(0, 1.3)}s`;
    rainLayer.appendChild(d);
  }
  const snowLayer = PH.$("snowLayer");
  for (let i = 0; i < 40; i++) {
    const f = document.createElement("div");
    f.className = "flake";
    const size = PH.rand(4, 9);
    f.style.width = f.style.height = `${size}px`;
    f.style.left = `${Math.random() * 100}%`;
    f.style.animationDuration = `${PH.rand(5, 11)}s`;
    f.style.animationDelay = `${PH.rand(0, 8)}s`;
    snowLayer.appendChild(f);
  }

  // ---------- Tageszeit nach echter Uhrzeit ----------
  PH.updateDayPhase = () => {
    const h = new Date().getHours();
    let phase = "day";
    if (h >= 6 && h < 9) phase = "morning";
    else if (h >= 9 && h < 18) phase = "day";
    else if (h >= 18 && h < 21) phase = "evening";
    else phase = "night";
    body.classList.remove("phase-morning", "phase-day", "phase-evening", "phase-night");
    body.classList.add(`phase-${phase}`);
    PH.isNightNow = phase === "night" || PH.state.sleeping;
  };

  // ---------- Jahreszeit nach echtem Datum ----------
  PH.updateSeason = () => {
    const m = new Date().getMonth() + 1;
    let season = "summer";
    if (m >= 3 && m <= 5) season = "spring";
    else if (m >= 6 && m <= 8) season = "summer";
    else if (m >= 9 && m <= 11) season = "autumn";
    else season = "winter";
    body.classList.remove("season-spring", "season-summer", "season-autumn", "season-winter");
    body.classList.add(`season-${season}`);
    PH.season = season;
  };

  // ---------- Wetter ----------
  PH.weather = "sunny";
  let weatherUntil = 0;
  let rainbowUntil = 0;

  PH.setWeather = (w) => {
    PH.weather = w;
    body.classList.remove("weather-sunny", "weather-cloudy", "weather-rain", "weather-snow");
    body.classList.add(`weather-${w}`);
  };

  PH.tickWeather = (now) => {
    if (now >= weatherUntil) {
      const winter = PH.season === "winter";
      const pool = winter
        ? ["sunny", "cloudy", "snow", "snow", "cloudy"]
        : ["sunny", "sunny", "sunny", "cloudy", "cloudy", "rain"];
      const prev = PH.weather;
      const next = PH.pick(pool.filter((x) => x !== prev)) || "sunny";
      // Regenbogen nach dem Regen!
      if (prev === "rain" && next !== "rain") rainbowUntil = now + 120000;
      PH.setWeather(next);
      weatherUntil = now + PH.randInt(4, 10) * 60000;
    }
    const wantRainbow = (now < rainbowUntil || PH.state.stage >= 4) && !PH.isNightNow && PH.weather === "sunny";
    body.classList.toggle("show-rainbow", wantRainbow);
  };

  // Saison-Ambiente (gelegentlich fallende Blüten/Blätter)
  PH.tickSeasonAmbient = () => {
    if (document.hidden) return;
    if (PH.season === "spring" && Math.random() < 0.5) PH.spawnFalling("🌸");
    if (PH.season === "autumn" && Math.random() < 0.6) PH.spawnFalling("🍂");
  };

  // ---------- Theme-Deko ----------
  const THEME_DECO = {
    meadow: [],
    beach: [{ e: "🌴", left: "6%", bottom: "22vh", size: "12vmin" }, { e: "🐚", left: "80%", bottom: "8vh", size: "4vmin" }],
    mountain: [{ e: "🏔️", left: "4%", bottom: "34vh", size: "14vmin" }, { e: "🌲", left: "84%", bottom: "20vh", size: "9vmin" }, { e: "🌲", left: "12%", bottom: "18vh", size: "7vmin" }],
    clouds: [{ e: "🌈", left: "6%", bottom: "30vh", size: "9vmin" }, { e: "⭐", left: "86%", bottom: "36vh", size: "5vmin" }],
  };
  PH.applyThemeDeco = () => {
    const deco = PH.$("themeDeco");
    deco.innerHTML = "";
    (THEME_DECO[PH.state.theme] || []).forEach((d) => {
      const s = document.createElement("span");
      s.textContent = d.e;
      s.style.left = d.left; s.style.bottom = d.bottom; s.style.fontSize = d.size;
      deco.appendChild(s);
    });
  };

  // ---------- Tiere: Schmetterlinge, Vögel, Besucher, Glücksklee ----------
  const critters = PH.$("critters");

  PH.spawnFlyer = () => {
    if (document.hidden || PH.state.sleeping) return;
    const kind = Math.random() < 0.6 ? "🦋" : "🐦";
    const c = document.createElement("span");
    c.className = "critter fly-lr";
    c.textContent = kind;
    c.style.left = "-6vmin";
    c.style.top = `${PH.rand(18, 45)}%`;
    c.style.setProperty("--dur", `${PH.rand(10, 18)}s`);
    c.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      PH.sfx.coin();
      PH.addCoins(1, e.clientX, e.clientY);
      PH.spawnAt("✨", e.clientX, e.clientY);
      c.remove();
    }, { once: true });
    critters.appendChild(c);
    setTimeout(() => c.remove(), 19000);
  };

  PH.spawnVisitor = () => {
    if (document.hidden || PH.state.sleeping) return;
    const c = document.createElement("span");
    c.className = "critter hop";
    c.textContent = PH.pick(["🐰", "🐿️", "🦔"]);
    const left = Math.random() < 0.5;
    c.style.left = left ? "12%" : "78%";
    c.style.bottom = `${PH.rand(6, 16)}vh`;
    c.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      PH.sfx.pet();
      PH.state.fun = PH.clamp(PH.state.fun + 8);
      PH.state.love = PH.clamp(PH.state.love + 4);
      PH.setStatus(`${PH.state.name} freut sich riesig über den Besuch!`);
      PH.spawnAt("💖", e.clientX, e.clientY);
      c.remove();
    }, { once: true });
    critters.appendChild(c);
    setTimeout(() => c.remove(), 22000);
  };

  PH.spawnClover = () => {
    if (document.hidden) return;
    const c = document.createElement("span");
    c.className = "critter clover";
    c.textContent = "🍀";
    c.style.left = `${PH.rand(8, 88)}%`;
    c.style.bottom = `${PH.rand(4, 20)}vh`;
    c.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      const coins = PH.randInt(2, 5);
      PH.sfx.coin();
      PH.addCoins(coins, e.clientX, e.clientY);
      PH.setStatus(`Ein Glücksklee! +${coins} Taler 🍀`);
      c.remove();
    }, { once: true });
    critters.appendChild(c);
    setTimeout(() => c.remove(), 25000);
  };

  // ---------- Trolle & Regenbogen-Laser (ab Einhorn) ----------
  PH.trollActive = false;

  PH.spawnTroll = () => {
    if (PH.state.stage < 4 || PH.trollActive || PH.state.sleeping || document.hidden) return;
    PH.trollActive = true;
    const t = document.createElement("span");
    t.className = "troll";
    t.textContent = "🧌";
    const fromLeft = Math.random() < 0.5;
    let x = fromLeft ? 2 : 92;
    const targetX = 50 + (fromLeft ? -14 : 14);
    t.style.left = `${x}%`;
    t.style.bottom = "8vh";
    PH.setStatus("Ein frecher Troll schleicht heran! Tippe ihn an! 🧌");
    PH.sfx.deny();

    let gone = false;
    const step = setInterval(() => {
      if (gone) return;
      x += (fromLeft ? 1 : -1) * 1.6;
      t.style.left = `${x}%`;
      // Troll erreicht das Pony: stibitzt Taler und flieht
      if ((fromLeft && x >= targetX) || (!fromLeft && x <= targetX)) {
        gone = true;
        clearInterval(step);
        const stolen = Math.min(PH.state.coins, 2);
        PH.state.coins -= stolen;
        PH.sfx.trollFlee();
        PH.setStatus(stolen > 0 ? `Der Troll hat ${stolen} Taler stibitzt und kichert davon!` : "Der Troll zieht kichernd weiter.");
        t.classList.add("zapped");
        setTimeout(() => { t.remove(); PH.trollActive = false; }, 1300);
        PH.updateUI(); PH.save();
      }
    }, 1000);

    t.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (gone) return;
      gone = true;
      clearInterval(step);
      PH.fireLaser(e.clientX, e.clientY, () => {
        t.classList.add("zapped");
        PH.burstAt(e.clientX, e.clientY, ["🌈", "✨", "⭐"], 16);
        const coins = PH.randInt(3, 6);
        PH.addCoins(coins, e.clientX, e.clientY);
        PH.addMagic(3);
        PH.state.counters.trolls++;
        PH.bumpToday("trolls");
        PH.sfx.trollFlee();
        PH.setStatus(`Zisch! Der Troll purzelt lachend davon. +${coins} Taler! 🌈`);
        PH.checkAchievements();
        setTimeout(() => { t.remove(); PH.trollActive = false; }, 1300);
        PH.save();
      });
    }, { once: true });

    critters.appendChild(t);
  };

  // Regenbogen-Laser aus dem Horn
  PH.fireLaser = (tx, ty, onHit) => {
    const rect = PH.$("ponyWrap").getBoundingClientRect();
    const flipped = PH.$("ponyWrap").classList.contains("face-left");
    // Hornspitze liegt bei ca. (300/440, 10/380) im SVG
    const hx = rect.left + rect.width * (flipped ? 1 - 0.68 : 0.68);
    const hy = rect.top + rect.height * 0.04;
    const dx = tx - hx, dy = ty - hy;
    const len = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    const beam = document.createElement("div");
    beam.className = "laser";
    beam.style.left = `${hx}px`;
    beam.style.top = `${hy}px`;
    beam.style.width = `${len}px`;
    beam.style.transform = `rotate(${ang}rad)`;
    document.body.appendChild(beam);
    PH.sfx.laser();
    setTimeout(() => { if (onHit) onHit(); }, 180);
    setTimeout(() => beam.remove(), 600);
  };
})();
