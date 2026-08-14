/* ============================================================
   PONYHORN v5 — Hauptschleife, Entwicklung, Start
   ============================================================ */
"use strict";

(() => {
  // ---------- Entwicklung ----------
  const EVOLVE_TEXT = {
    2: "{n} ist gewachsen und jetzt ein richtiges Pony! Die Mähne glänzt schon ein bisschen rosa … weiter so!",
    3: "Wow! {n} ist jetzt ein Glitzerpony! Ein Stern funkelt auf der Flanke — da braut sich Magie zusammen …",
    4: "ES IST PASSIERT! {n} ist jetzt ein waschechtes EINHORN! 🦄 Regenbogenmähne, goldenes Horn, pure Magie. Aber Vorsicht: Einhörner locken freche Trolle an … zum Glück gibt es den Regenbogen-Laser!",
    5: "UNGLAUBLICH! {n} hat die allerhöchste Stufe erreicht: STERNEN-ALICORN! 💫 Mit funkelnden Flügeln und Sternenmähne. Du bist die beste Pony-Freundin / der beste Pony-Freund der Welt!",
  };

  PH.evolve = () => {
    const s = PH.state;
    s.stage = Math.min(5, s.stage + 1);
    PH.sfx.evolve();
    PH.evolutionBurst();
    PH.confetti(70);
    PH.$("evolveEmoji").textContent = PH.STAGES[s.stage].emoji;
    PH.$("evolveTitle").textContent = `${s.name} hat sich verwandelt!`;
    PH.$("evolveText").textContent = EVOLVE_TEXT[s.stage].replace(/\{n\}/g, s.name);
    setTimeout(() => { PH.$("evolveModal").hidden = false; }, 900);
    PH.addDiary(`✨ Verwandlung! ${s.name} ist jetzt: ${PH.STAGES[s.stage].name} ${PH.STAGES[s.stage].emoji}`);
    PH.checkAchievements();
    // Direkt nach der Einhorn-Verwandlung: der erste Troll traut sich ran
    if (s.stage === 4) setTimeout(() => PH.spawnTroll(), 25000);
    PH.save();
  };

  // ---------- Haupt-Loop (1 s) ----------
  let tick = 0;
  setInterval(() => {
    tick++;
    const s = PH.state;
    PH.applyDecay(1 / 60);

    // Passive Magie: alle 5 s, wenn alles über 60 (Herzlevel gibt Bonus)
    if (tick % 5 === 0 && !s.sleeping) {
      if (["food", "clean", "fun", "energy", "love"].every((k) => s[k] >= 60)) {
        PH.addMagic(PH.heartLevel() >= 5 ? 2 : 1);
        if (tick % 20 === 0) PH.spawnParticles(["✨"], 1, { small: true });
      }
    }
    if (tick % 10 === 0 && s.sleeping) PH.addMagic(1);

    // Blinzeln
    if (!s.sleeping && Math.random() < 0.22) PH.blink();

    // Ambiente
    if (s.sleeping && tick % 4 === 0) PH.spawnParticles(["💤"], 1, { small: true });
    if (!s.sleeping && s.stage >= 3 && tick % 6 === 0) {
      PH.spawnParticles(s.stage >= 4 ? ["✨", "💫", "⭐"] : ["✨"], 1, { small: true });
    }
    if (PH.season === "summer" && tick % 45 === 0 && Math.random() < 0.5) PH.spawnFlyer();

    // Fliegen bei sehr schmutzigem Pony
    if (!s.sleeping && s.clean < 22 && tick % 7 === 0) PH.spawnParticles(["🪰"], 1, { small: true });

    // Systeme
    PH.tickSickness();
    PH.tickWish();
    if (tick % 3 === 0) PH.tickDream();
    if (tick % 30 === 0) { PH.updateDayPhase(); PH.tickWeather(Date.now()); }
    if (tick % 60 === 0) { PH.updateSeason(); PH.checkBirthday(); PH.tickSeasonAmbient(); }

    if (tick % 10 === 0) { PH.save(); PH.showThought(); }
    PH.updateUI();
  }, 1000);

  // ---------- Zufalls-Ereignisse ----------
  const every = (minS, maxS, fn) => {
    const loop = () => { fn(); setTimeout(loop, PH.randInt(minS, maxS) * 1000); };
    setTimeout(loop, PH.randInt(minS, maxS) * 1000);
  };
  every(40, 110, () => PH.spawnFlyer());
  every(120, 300, () => PH.spawnVisitor());
  every(150, 420, () => PH.spawnClover());
  every(180, 420, () => PH.spawnTroll());
  every(240, 480, () => PH.maybeWish());
  PH.scheduleWander();

  // ---------- Start ----------
  const result = PH.load();
  PH.ensureToday();
  PH.ensureQuests();
  PH.updateStreak();
  PH.initHeartLevel();
  PH.updateSeason();
  PH.updateDayPhase();
  PH.setWeather("sunny");
  PH.applyThemeDeco();
  PH.updateUI();
  PH.rotateStatus();
  PH.showThought();

  if (!result.found) {
    PH.$("nameModal").hidden = false;
    PH.$("nameInput").focus();
    PH.save();
  } else {
    if (result.migrated) {
      PH.showInfo("🎉", "Willkommen zurück!",
        `Dein Spielstand wurde übernommen — ${PH.state.name} hat dich schon vermisst! Es gibt jetzt ganz viel Neues: Taler, Minispiele, einen Shop und mehr. Schau in die Pony-Fibel! 🧸`);
      PH.addDiary("Großes Update! Die Welt ist jetzt viel bunter. 🌈");
    } else if (result.awayMs > 5 * 60 * 1000) {
      // „Während du weg warst"-Zusammenfassung
      const mins = Math.round(Math.min(result.awayMs, PH.MAX_OFFLINE_MS) / 60000);
      const hours = Math.floor(mins / 60);
      const timeStr = hours > 0 ? `${hours} Stunde${hours > 1 ? "n" : ""}` : `${mins} Minuten`;
      const b = result.before;
      const diffs = [];
      const label = { food: "🍎 Futter", clean: "🫧 Pflege", fun: "💖 Freude", energy: "⚡ Energie", love: "❤️ Liebe" };
      for (const k of Object.keys(label)) {
        const d = Math.round(PH.state[k] - b[k]);
        if (d <= -8) diffs.push(`${label[k]} ${d}`);
        if (k === "energy" && d >= 8) diffs.push(`⚡ Energie +${d} (ausgeschlafen!)`);
      }
      PH.showInfo("👋", `${PH.state.name} hat dich vermisst!`,
        `Du warst ${timeStr} weg.${diffs.length ? ` In der Zwischenzeit: ${diffs.join(", ")}.` : ""} ${PH.state.sleeping ? "Dein Pony schlummert noch friedlich. 💤" : "Zeit für eine Kuschelrunde!"}`);
    }
    // Gibt es heute noch ein Geschenk?
    if (PH.state.giftDate !== PH.dayKey()) {
      setTimeout(() => PH.toast("🎁", "Ein Geschenk wartet!", "Tippe oben auf das Päckchen."), 4000);
    }
  }

  // Tab im Hintergrund: beim Zurückkommen sanft auffrischen
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      PH.updateDayPhase();
      PH.updateUI();
    }
  });
})();
