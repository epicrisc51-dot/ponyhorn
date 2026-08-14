/* ============================================================
   PONYHORN v5 — Aktionen: Füttern, Schrubben, Schlafen, Zauber
   ============================================================ */
"use strict";

(() => {
  const body = document.body;

  const cooldown = (btn, ms = 2200) => {
    btn.dataset.cooling = "1";
    btn.disabled = true;
    setTimeout(() => {
      delete btn.dataset.cooling;
      btn.disabled = PH.state.sleeping && btn.id !== "btnSleep";
      PH.updateUI();
    }, ms);
  };

  // ---------- Futter-Menü ----------
  const feedMenu = PH.$("feedMenu");

  PH.$("btnFeed").addEventListener("click", () => {
    if (PH.state.sleeping) return;
    feedMenu.hidden = !feedMenu.hidden;
    PH.sfx.click();
  });

  document.addEventListener("pointerdown", (e) => {
    if (!feedMenu.hidden && !feedMenu.contains(e.target) && !PH.$("btnFeed").contains(e.target)) {
      feedMenu.hidden = true;
    }
  });

  feedMenu.querySelectorAll(".food-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      feedMenu.hidden = true;
      PH.feed(btn.dataset.food);
    });
  });

  PH.feed = (foodId) => {
    const s = PH.state;
    const f = PH.FOODS[foodId];
    if (!f || s.sleeping) return;

    // Kräutertee: heilt Schnupfen
    if (f.heals) {
      s.energy = PH.clamp(s.energy + f.energy);
      if (s.sick) PH.heal();
      else {
        PH.sfx.feed();
        PH.setStatus(`${s.name} schlürft gemütlich einen Tee. 🍵`);
      }
      PH.spawnParticles(["🍵", "💚"], 4);
      PH.updateUI(); PH.save();
      cooldown(PH.$("btnFeed"));
      return;
    }

    // zu viele Süßigkeiten → Bauchweh (kindgerecht, kurz)
    if (f.sweet) {
      s.sweets = (s.sweets || 0) + 1;
      if (s.sweets >= 3) {
        s.sweets = 0;
        s.fun = PH.clamp(s.fun - 12);
        s.food = PH.clamp(s.food + 5);
        PH.sfx.deny();
        PH.$("ponyWrap").classList.remove("shiver"); void PH.$("ponyWrap").offsetWidth;
        PH.$("ponyWrap").classList.add("shiver");
        PH.spawnParticles(["😖", "🍬"], 3);
        PH.setStatus(`Autsch, Bauchweh! Zu viel Süßes ist nichts für ${s.name} …`, 6000);
        PH.updateUI(); PH.save();
        cooldown(PH.$("btnFeed"));
        return;
      }
    } else if (s.sweets > 0) s.sweets--;

    const isFav = foodId === s.favFood;
    const magicGain = (s.food < 88 ? 6 : 1) + (isFav ? 4 : 0);
    s.food = PH.clamp(s.food + f.food + (isFav ? 6 : 0));
    s.energy = PH.clamp(s.energy + (f.energy || 0));
    if (f.fun) s.fun = PH.clamp(s.fun + f.fun);
    s.counters.feeds++;
    PH.bumpToday("feeds");

    PH.sfx.feed();
    const w = PH.$("ponyWrap");
    w.classList.remove("nom"); void w.offsetWidth; w.classList.add("nom");
    PH.spawnParticles([f.emoji, "😋"], 5);
    if (isFav) {
      PH.spawnParticles(["💖", "💕"], 6);
      PH.setStatus(`${f.name}?! Das ist ${s.name}s Lieblingsfutter! 😍`, 5000);
    } else {
      PH.setStatus(`${s.name} mampft ${f.name === "Heu" ? "das" : "den leckeren"} ${f.name}!`);
    }
    PH.fulfillWish(`food-${foodId}`);
    PH.addMagic(magicGain);
    PH.checkAchievements();
    PH.updateUI(); PH.save(); PH.showThought();
    cooldown(PH.$("btnFeed"));
  };

  // ---------- Putzen: Schrubb-Minispiel ----------
  let scrubProgress = 0;
  let scrubbing = false;

  PH.$("btnClean").addEventListener("click", () => {
    if (PH.state.sleeping || scrubbing) return;
    scrubbing = true;
    scrubProgress = 0;
    body.classList.add("scrubbing");
    PH.$("scrubHint").hidden = false;
    PH.sfx.click();
    PH.setStatus("Zeit für die Wäsche! 🧽");
  });

  const wrap = PH.$("ponyWrap");
  let lastScrubPos = null;

  wrap.addEventListener("pointermove", (e) => {
    if (!scrubbing || e.buttons === 0 && e.pointerType === "mouse") {
      // Maus muss gedrückt sein, Touch reicht Bewegung
      if (e.pointerType === "mouse") return;
    }
    if (!scrubbing) return;
    if (lastScrubPos) {
      const dist = Math.hypot(e.clientX - lastScrubPos.x, e.clientY - lastScrubPos.y);
      scrubProgress += dist;
      if (Math.random() < 0.3) PH.spawnAt("🫧", e.clientX + PH.rand(-14, 14), e.clientY + PH.rand(-14, 14));
      if (scrubProgress > 400 && scrubProgress % 90 < 20) PH.sfx.clean();
      if (scrubProgress >= 1400) PH.finishScrub();
    }
    lastScrubPos = { x: e.clientX, y: e.clientY };
  });
  wrap.addEventListener("pointerleave", () => { lastScrubPos = null; });
  wrap.addEventListener("pointerup", () => { lastScrubPos = null; });

  PH.finishScrub = () => {
    if (!scrubbing) return;
    scrubbing = false;
    lastScrubPos = null;
    body.classList.remove("scrubbing");
    PH.$("scrubHint").hidden = true;
    const s = PH.state;
    const magicGain = s.clean < 88 ? 7 : 1;
    s.clean = PH.clamp(s.clean + 40);
    s.love = PH.clamp(s.love + 4);
    s.counters.cleans++;
    PH.bumpToday("cleans");
    PH.sfx.clean();
    PH.spawnParticles(["🫧", "💧", "✨"], 10);
    PH.setStatus(`Blitzeblank! ${s.name} glänzt wie neu! ✨`);
    PH.fulfillWish("clean");
    PH.addMagic(magicGain);
    PH.checkAchievements();
    PH.updateUI(); PH.save(); PH.showThought();
    cooldown(PH.$("btnClean"), 3000);
  };

  // Abbrechen bei Klick woanders
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && scrubbing) {
      scrubbing = false;
      body.classList.remove("scrubbing");
      PH.$("scrubHint").hidden = true;
    }
  });

  // ---------- Streicheln: direkt aufs Pony tippen ----------
  wrap.addEventListener("pointerdown", (e) => {
    if (scrubbing) return;
    PH.pet(e.clientX, e.clientY);
  });

  // ---------- Spielen: öffnet den Spielplatz ----------
  PH.$("btnPlay").addEventListener("click", () => {
    if (PH.state.sleeping) return;
    if (PH.state.energy < 12) {
      PH.sfx.deny();
      PH.setStatus(`${PH.state.name} ist zu müde zum Spielen … 😴 Erst mal schlafen!`);
      return;
    }
    PH.openGameHub();
  });

  // ---------- Schlafen ----------
  PH.setSleeping = (sleeping, silent = false) => {
    PH.state.sleeping = sleeping;
    if (!silent) (sleeping ? PH.sfx.sleep : PH.sfx.wake)();
    if (sleeping) {
      PH.bumpToday("sleeps");
      PH.setStatus(`Gute Nacht, ${PH.state.name} … 💤`);
      PH.$("feedMenu").hidden = true;
    } else {
      PH.setStatus(`${PH.state.name} ist ausgeschlafen und munter!`);
    }
    PH.updateUI(); PH.save(); PH.showThought();
  };

  PH.$("btnSleep").addEventListener("click", () => {
    PH.setSleeping(!PH.state.sleeping);
    cooldown(PH.$("btnSleep"), 1500);
  });

  // ---------- Zaubern (ab Einhorn) ----------
  const SPELL_COOLDOWN = 10 * 60 * 1000;

  PH.$("btnSpell").addEventListener("click", () => {
    const s = PH.state;
    if (s.sleeping) return;
    const remaining = SPELL_COOLDOWN - (Date.now() - s.lastSpellTs);
    if (remaining > 0) {
      PH.sfx.deny();
      const min = Math.ceil(remaining / 60000);
      PH.setStatus(`Das Horn muss sich noch aufladen … (${min} Min.) 🪄`);
      return;
    }
    s.lastSpellTs = Date.now();
    s.counters.spells++;
    PH.sfx.evolve();
    body.classList.add("show-rainbow");
    const rect = PH.$("ponyWrap").getBoundingClientRect();
    PH.burstAt(rect.left + rect.width * 0.68, rect.top + rect.height * 0.1, ["🌈", "✨", "⭐", "💫"], 28);
    const coins = PH.randInt(5, 15);
    let dropped = 0;
    const rain = setInterval(() => {
      PH.spawnFalling("🪙");
      if (++dropped >= coins) clearInterval(rain);
    }, 150);
    PH.addCoins(coins);
    PH.addMagic(2);
    PH.setStatus(`${s.name} wirkt einen Glitzerzauber! Es regnet ${coins} Taler! 🌈`, 6000);
    PH.checkAchievements();
    PH.save();
    cooldown(PH.$("btnSpell"), 4000);
  });

  // ---------- Toben (aus dem Spielplatz, wie v1) ----------
  PH.romp = () => {
    const s = PH.state;
    const magicGain = s.fun < 88 ? 6 : 1;
    s.fun = PH.clamp(s.fun + 28);
    s.energy = PH.clamp(s.energy - 10);
    s.clean = PH.clamp(s.clean - 5);
    s.counters.plays++;
    PH.sfx.play();
    const w = PH.$("ponyWrap");
    w.classList.remove("jump"); void w.offsetWidth; w.classList.add("jump");
    PH.spawnParticles(["💖", "⚽", "🎉"], 6);
    PH.setStatus(`${s.name} tobt ausgelassen herum!`);
    PH.fulfillWish("play");
    PH.addMagic(magicGain);
    PH.checkAchievements();
    PH.updateUI(); PH.save(); PH.showThought();
  };
})();
