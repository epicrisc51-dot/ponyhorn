/* ============================================================
   PONYHORN v5 — Pony: Stimmung, UI, Streicheln, Wandern,
   Schmutz, Schnupfen, Wünsche, Träume, Augen
   ============================================================ */
"use strict";

(() => {
  const body = document.body;
  const wrap = () => PH.$("ponyWrap");

  // ---------- Stimmung ----------
  PH.lowestStat = () =>
    ["food", "clean", "fun", "energy", "love"]
      .map((k) => ({ k, v: PH.state[k] }))
      .sort((a, b) => a.v - b.v)[0];

  PH.mood = () => {
    if (PH.state.sick) return "sad";
    const v = PH.lowestStat().v;
    if (v > 62) return "happy";
    if (v > 32) return "neutral";
    return "sad";
  };

  const STATUS_LINES = {
    happy: [
      "{n} wiehert vergnügt!", "{n} tänzelt über die Wiese.",
      "{n} strahlt vor Glück! ✨", "{n} fühlt sich pudelwohl.",
      "{n} schnuppert an den Blumen.",
    ],
    neutral: [
      "{n} schaut dich erwartungsvoll an.", "{n} schnaubt leise.",
      "{n} könnte etwas Zuwendung gebrauchen.",
    ],
    sad: [
      "{n} lässt die Ohren hängen …", "{n} braucht dich jetzt wirklich!",
      "{n} seufzt traurig.",
    ],
    sleeping: ["{n} schläft tief und fest … 💤", "{n} träumt von Regenbögen."],
    sick: ["{n} hat Schnupfen … 🤧 Ein Kräutertee würde helfen!", "Hatschi! {n} braucht einen warmen Tee. 🍵"],
  };
  const THOUGHT_ICONS = { food: "🥕", clean: "🫧", fun: "⚽", energy: "😴", love: "🤗" };
  const DREAMS = ["🌈", "🥕", "⭐", "🦋", "🧁", "🌸", "🎈"];

  let statusTimer = 0;
  PH.setStatus = (text, holdMs = 4000) => {
    PH.$("statusText").textContent = text;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(PH.rotateStatus, holdMs);
  };
  PH.rotateStatus = () => {
    let pool;
    if (PH.state.sick && !PH.state.sleeping) pool = STATUS_LINES.sick;
    else if (PH.state.sleeping) pool = STATUS_LINES.sleeping;
    else pool = STATUS_LINES[PH.mood()];
    // Persönlichkeits-Sprüche einstreuen
    const p = PH.PERSONALITIES[PH.state.personality];
    if (p && Math.random() < 0.2 && !PH.state.sleeping) pool = [p.line];
    PH.setStatus(PH.pick(pool).replace("{n}", PH.state.name), 7000 + Math.random() * 5000);
  };

  PH.showThought = () => {
    const th = PH.$("thought");
    if (PH.state.sleeping || PH.state.wish) { th.hidden = true; return; }
    if (PH.state.sick) {
      PH.$("thoughtIcon").textContent = "🍵";
      th.hidden = false;
      return;
    }
    const low = PH.lowestStat();
    if (low.v <= 40) {
      PH.$("thoughtIcon").textContent = THOUGHT_ICONS[low.k];
      th.hidden = false;
    } else th.hidden = true;
  };

  // ---------- Haupt-UI-Update ----------
  PH.updateUI = () => {
    const s = PH.state;
    PH.$("ponyName").textContent = s.name;
    PH.$("stageBadge").textContent = PH.STAGES[s.stage].name;

    body.classList.remove("stage-1", "stage-2", "stage-3", "stage-4", "stage-5");
    body.classList.add(`stage-${s.stage}`);
    body.classList.remove("mood-happy", "mood-neutral", "mood-sad");
    body.classList.add(`mood-${PH.mood()}`);
    body.classList.toggle("sleeping", s.sleeping);
    body.classList.toggle("night", s.sleeping);
    body.classList.toggle("day", !s.sleeping);
    body.classList.toggle("sick", s.sick);
    body.dataset.mane = s.mane;
    body.classList.remove("theme-meadow", "theme-beach", "theme-mountain", "theme-clouds");
    body.classList.add(`theme-${s.theme}`);

    // Schmutz-Stufen
    body.classList.remove("dirty-1", "dirty-2", "dirty-3");
    if (s.clean < 25) body.classList.add("dirty-3");
    else if (s.clean < 45) body.classList.add("dirty-2");
    else if (s.clean < 65) body.classList.add("dirty-1");

    // Zubehör
    ["hut", "schleife", "halstuch", "kranz", "brille", "krone"].forEach((a) => {
      body.classList.toggle(`acc-${a}`, s.equippedAcc.includes(a));
    });

    // Statleisten
    for (const key of ["food", "clean", "fun", "energy", "love"]) {
      const chip = PH.$(`stat-${key === "love" ? "love" : key}`);
      chip.querySelector(".bar-fill").style.width = `${s[key]}%`;
      chip.classList.toggle("low", s[key] <= 25 && !(key !== "energy" && s.sleeping));
    }

    // Aktions-Hinweispunkte
    const dots = { btnFeed: s.food, btnClean: s.clean, btnPlay: s.fun, btnSleep: 100 };
    for (const [id, v] of Object.entries(dots)) {
      const d = PH.$(id).querySelector(".dot");
      if (d) d.hidden = !(v <= 30);
    }

    // Magie
    if (s.stage < 5) {
      const from = PH.STAGES[s.stage].at;
      const to = PH.STAGES[s.stage + 1].at;
      const pct = ((s.magic - from) / (to - from)) * 100;
      PH.$("magicFill").style.width = `${Math.min(100, Math.max(0, pct))}%`;
      PH.$("magicLabel").textContent = `${Math.floor(s.magic)} / ${to}`;
    } else {
      PH.$("magicFill").style.width = "100%";
      PH.$("magicLabel").textContent = "MAX ✨";
    }

    // Taler & Herz
    PH.$("coinLabel").textContent = s.coins;
    PH.$("heartLabel").textContent = PH.heartLevel ? PH.heartLevel() : 1;

    PH.$("sleepLabel").textContent = s.sleeping ? "Wecken" : "Schlafen";
    PH.$("btnSpell").hidden = s.stage < 4;

    for (const id of ["btnFeed", "btnClean", "btnPlay", "btnSpell"]) {
      const b = PH.$(id);
      if (!b.dataset.cooling) b.disabled = s.sleeping;
    }

    // Geschenk-Punkt
    const giftAvail = s.giftDate !== PH.dayKey();
    PH.$("giftDot").hidden = !giftAvail;

    // Quests-Punkt im Menü
    if (PH.questsClaimable) PH.$("menuDot").hidden = !PH.questsClaimable();
  };

  // ---------- Blinzeln & Augen folgen der Maus ----------
  PH.blink = () => {
    const eye = PH.$("eye");
    eye.classList.remove("blink");
    void eye.getBoundingClientRect();
    eye.classList.add("blink");
    setTimeout(() => eye.classList.remove("blink"), 250);
  };

  window.addEventListener("pointermove", (e) => {
    if (PH.state.sleeping) return;
    const r = wrap().getBoundingClientRect();
    const cx = r.left + r.width * 0.68, cy = r.top + r.height * 0.28;
    let dx = (e.clientX - cx) / window.innerWidth * 10;
    let dy = (e.clientY - cy) / window.innerHeight * 8;
    dx = Math.max(-4, Math.min(4, dx));
    dy = Math.max(-3, Math.min(3, dy));
    if (wrap().classList.contains("face-left")) dx = -dx;
    PH.$("eyeInner").style.transform = `translate(${dx}px, ${dy}px)`;
  });

  // ---------- Streicheln (aufs Pony tippen) ----------
  let lastPet = 0;
  PH.pet = (x, y) => {
    const now = Date.now();
    if (PH.state.sleeping) {
      PH.setStatus(`Psst … ${PH.state.name} schläft gerade.`);
      return;
    }
    if (now - lastPet < 1200) return;
    lastPet = now;
    const s = PH.state;
    s.love = PH.clamp(s.love + 10);
    s.fun = PH.clamp(s.fun + 3);
    s.lovePoints += 1;
    s.counters.pets++;
    PH.bumpToday("pets");
    PH.sfx.pet();
    PH.spawnAt("💗", x, y, { big: true });
    PH.spawnParticles(["💕", "💖"], 3, { small: true });
    if (Math.random() < 0.3) PH.setStatus(`${s.name} schmiegt sich an dich! 🥰`);
    PH.fulfillWish("pet");
    PH.checkHeartLevel();
    PH.checkAchievements();
    PH.updateUI(); PH.save();
  };

  // ---------- Gemütliches Wandern ----------
  let wanderTimer = 0;
  PH.wander = () => {
    if (PH.state.sleeping || body.classList.contains("scrubbing") || document.hidden) return;
    const w = wrap();
    const targetPct = PH.rand(28, 72); // Position in vw
    const currentLeft = parseFloat(w.style.left || "50");
    w.classList.toggle("face-left", targetPct < currentLeft);
    body.classList.add("walking");
    w.style.left = `${targetPct}%`;
    // Glitzerspur ab Glitzerpony
    if (PH.state.stage >= 3) {
      let steps = 0;
      const trail = setInterval(() => {
        if (++steps > 10) return clearInterval(trail);
        const r = w.getBoundingClientRect();
        PH.spawnAt("✨", r.left + r.width * PH.rand(0.3, 0.7), r.bottom - 30);
      }, 600);
    }
    setTimeout(() => {
      body.classList.remove("walking");
      w.classList.remove("face-left");
    }, 7200);
  };
  PH.scheduleWander = () => {
    clearTimeout(wanderTimer);
    wanderTimer = setTimeout(() => { PH.wander(); PH.scheduleWander(); }, PH.randInt(25, 55) * 1000);
  };

  // ---------- Schnupfen (kindgerechte "Krankheit") ----------
  PH.tickSickness = () => {
    const s = PH.state;
    const veryLow = PH.lowestStat().v <= 15;
    if (!s.sick) {
      if (veryLow) {
        if (!s.lowSince) s.lowSince = Date.now();
        // nach 2 Stunden Vernachlässigung: Schnupfen
        if (Date.now() - s.lowSince > 2 * 60 * 60 * 1000) {
          s.sick = true;
          PH.sfx.sneeze();
          PH.setStatus(`Hatschi! ${s.name} hat sich einen Schnupfen geholt. 🤧`, 6000);
          PH.addDiary(`${s.name} hat Schnupfen bekommen. Ein Kräutertee hilft!`);
        }
      } else s.lowSince = null;
    } else if (Math.random() < 0.06 && !s.sleeping) {
      PH.sfx.sneeze();
      PH.spawnParticles(["🤧", "💨"], 2, { small: true });
    }
  };

  PH.heal = () => {
    const s = PH.state;
    s.sick = false;
    s.lowSince = null;
    PH.sfx.heal();
    PH.spawnParticles(["💚", "✨", "🍵"], 8);
    PH.setStatus(`Der Tee wirkt! ${s.name} ist wieder gesund! 💚`, 6000);
    PH.addDiary(`${s.name} wurde mit Kräutertee gesund gepflegt.`);
    s.counters.teas++;
    PH.checkAchievements();
  };

  // ---------- Wünsche ----------
  const WISHES = {
    apple:  { icon: "🍎", text: "wünscht sich einen Apfel" },
    carrot: { icon: "🥕", text: "wünscht sich eine Karotte" },
    cake:   { icon: "🧁", text: "wünscht sich ein Küchlein" },
    pet:    { icon: "🤗", text: "möchte gestreichelt werden" },
    play:   { icon: "⚽", text: "möchte ein Spiel spielen" },
    clean:  { icon: "🫧", text: "möchte geputzt werden" },
  };

  PH.maybeWish = () => {
    const s = PH.state;
    if (s.wish || s.sleeping || s.sick || Math.random() < 0.5) return;
    const type = PH.pick(Object.keys(WISHES));
    s.wish = { type, until: Date.now() + 3 * 60 * 1000 };
    PH.$("wishIcon").textContent = WISHES[type].icon;
    PH.$("wishBubble").hidden = false;
    PH.setStatus(`${s.name} ${WISHES[type].text}! 💭`, 6000);
    PH.showThought();
  };

  PH.fulfillWish = (kind) => {
    const s = PH.state;
    if (!s.wish) return;
    const t = s.wish.type;
    const match = t === kind || (kind.startsWith("food-") && `food-${t}` === kind);
    if (!match) return;
    s.wish = null;
    PH.$("wishBubble").hidden = true;
    s.counters.wishes++;
    PH.bumpToday("wishes");
    PH.addMagic(8);
    PH.state.love = PH.clamp(PH.state.love + 8);
    PH.sfx.magic();
    PH.confetti(25);
    PH.setStatus(`Wunsch erfüllt! ${s.name} ist überglücklich! 🎉`, 5000);
    PH.checkAchievements();
  };

  PH.tickWish = () => {
    const s = PH.state;
    if (s.wish && Date.now() > s.wish.until) {
      s.wish = null;
      PH.$("wishBubble").hidden = true;
    }
  };

  // ---------- Träume ----------
  PH.tickDream = () => {
    const bubble = PH.$("dreamBubble");
    if (!PH.state.sleeping) { bubble.hidden = true; return; }
    if (Math.random() < 0.4) {
      PH.$("dreamIcon").textContent = PH.pick(DREAMS);
      bubble.hidden = false;
      setTimeout(() => { bubble.hidden = true; }, 3200);
    }
  };
})();
