/* ============================================================
   PONYHORN v5 — Meta: Taler, Herzlevel, Magie, Quests,
   Erfolge, Sticker, Tagebuch, Streak, Geschenk, Geburtstag
   ============================================================ */
"use strict";

(() => {
  // ---------- Taler ----------
  PH.addCoins = (n, x, y) => {
    PH.state.coins += n;
    PH.state.counters.coinsEarned += n;
    PH.bumpToday("coins", n);
    if (x !== undefined) PH.spawnAt("🪙", x, y);
    PH.checkAchievements();
    PH.updateUI();
  };

  PH.spendCoins = (n) => {
    if (PH.state.coins < n) return false;
    PH.state.coins -= n;
    PH.updateUI(); PH.save();
    return true;
  };

  // ---------- Magie & Herzlevel ----------
  PH.addMagic = (amount) => {
    if (PH.state.sick) amount = Math.ceil(amount * 0.5); // krank = halbe Magie
    PH.state.magic += amount;
    const next = PH.STAGES[PH.state.stage + 1];
    if (next && PH.state.magic >= next.at) PH.evolve();
    PH.updateUI();
  };

  const HEART_THRESHOLDS = [0, 10, 25, 50, 90, 140, 210, 300, 420, 600];
  PH.heartLevel = () => {
    let lvl = 1;
    for (let i = 0; i < HEART_THRESHOLDS.length; i++) {
      if (PH.state.lovePoints >= HEART_THRESHOLDS[i]) lvl = i + 1;
    }
    return Math.min(10, lvl);
  };
  let knownHeartLevel = null;
  PH.checkHeartLevel = () => {
    const lvl = PH.heartLevel();
    if (knownHeartLevel === null) { knownHeartLevel = lvl; return; }
    if (lvl > knownHeartLevel) {
      knownHeartLevel = lvl;
      const reward = lvl * 5;
      PH.state.coins += reward;
      PH.sfx.fanfare();
      PH.confetti(40);
      PH.toast("💗", `Freundschaft Stufe ${lvl}!`, `+${reward} Taler Belohnung`);
      PH.addDiary(`Eure Freundschaft hat Stufe ${lvl} erreicht!`);
      PH.checkAchievements();
    }
  };
  PH.initHeartLevel = () => { knownHeartLevel = PH.heartLevel(); };

  // ---------- Tagebuch ----------
  PH.addDiary = (text) => {
    PH.state.diary.unshift({ t: Date.now(), text });
    if (PH.state.diary.length > 60) PH.state.diary.length = 60;
  };

  // ---------- Toasts ----------
  PH.toast = (emoji, title, sub) => {
    const box = document.createElement("div");
    box.className = "toast";
    box.innerHTML = `<span class="t-emoji"></span><span><span class="t-title"></span><br><span class="t-sub"></span></span>`;
    box.querySelector(".t-emoji").textContent = emoji;
    box.querySelector(".t-title").textContent = title;
    box.querySelector(".t-sub").textContent = sub || "";
    PH.$("toasts").appendChild(box);
    setTimeout(() => box.remove(), 4300);
  };

  // ---------- Tagesaufgaben ----------
  PH.QUEST_DEFS = {
    feed3:  { emoji: "🍎", text: "Füttere dein Pony 3×", key: "feeds", target: 3 },
    clean2: { emoji: "🫧", text: "Putze dein Pony 2×", key: "cleans", target: 2 },
    games2: { emoji: "🎪", text: "Spiele 2 Minispiele", key: "games", target: 2 },
    pets5:  { emoji: "💗", text: "Streichle dein Pony 5×", key: "pets", target: 5 },
    sleep1: { emoji: "🌙", text: "Bring dein Pony 1× ins Bett", key: "sleeps", target: 1 },
    coins15:{ emoji: "🪙", text: "Verdiene 15 Taler", key: "coins", target: 15 },
    wish1:  { emoji: "💭", text: "Erfülle einen Wunsch", key: "wishes", target: 1 },
  };

  PH.ensureQuests = () => {
    const q = PH.state.quests;
    const today = PH.dayKey();
    if (q.date !== today) {
      q.date = today;
      q.ids = PH.seededShuffle(Object.keys(PH.QUEST_DEFS), today + "ponyhorn").slice(0, 3);
      q.claimed = [];
    }
    return q;
  };

  PH.questProgress = (id) => {
    const def = PH.QUEST_DEFS[id];
    const t = PH.ensureToday();
    return Math.min(def.target, t[def.key] || 0);
  };

  PH.questsClaimable = () => {
    const q = PH.ensureQuests();
    return q.ids.some((id) => !q.claimed.includes(id) && PH.questProgress(id) >= PH.QUEST_DEFS[id].target);
  };

  PH.claimQuest = (id) => {
    const q = PH.ensureQuests();
    if (q.claimed.includes(id) || PH.questProgress(id) < PH.QUEST_DEFS[id].target) return false;
    q.claimed.push(id);
    PH.state.counters.questsDone++;
    PH.state.coins += 10;
    PH.addMagic(5);
    PH.sfx.fanfare();
    PH.confetti(30);
    PH.toast("📋", "Aufgabe geschafft!", "+10 Taler, +5 Magie");
    PH.checkAchievements();
    PH.updateUI(); PH.save();
    return true;
  };

  // ---------- Tägliches Geschenk & Streak ----------
  PH.updateStreak = () => {
    const s = PH.state;
    const today = PH.dayKey();
    if (s.lastPlayDate === today) return;
    const yesterday = PH.dayKey(new Date(Date.now() - 86400000));
    s.streak = s.lastPlayDate === yesterday ? s.streak + 1 : 1;
    s.lastPlayDate = today;
    PH.checkAchievements();
  };

  PH.openGift = () => {
    const s = PH.state;
    if (s.giftDate === PH.dayKey()) {
      PH.showInfo("🎁", "Schon ausgepackt!", "Dein nächstes Geschenk wartet morgen auf dich.");
      return;
    }
    s.giftDate = PH.dayKey();
    s.counters.gifts++;
    const base = PH.randInt(8, 18);
    const bonus = Math.min(20, s.streak * 2);
    s.coins += base + bonus;
    PH.sfx.fanfare();
    PH.confetti(50);
    PH.showInfo("🎁", "Tagesgeschenk!",
      `Du bekommst ${base} Taler${bonus > 0 ? ` + ${bonus} Streak-Bonus (${s.streak} Tage in Folge!)` : ""}. Komm morgen wieder!`);
    PH.addDiary(`Tagesgeschenk geöffnet: ${base + bonus} Taler.`);
    PH.checkAchievements();
    PH.updateUI(); PH.save();
  };

  // ---------- Geburtstag (alle 7 Tage) ----------
  PH.ageDays = () => Math.floor((Date.now() - PH.state.born) / 86400000);
  PH.checkBirthday = () => {
    const s = PH.state;
    const age = PH.ageDays();
    if (age > 0 && age % 7 === 0 && s.lastBday !== age) {
      s.lastBday = age;
      s.coins += 25;
      PH.sfx.fanfare();
      PH.confetti(80);
      PH.spawnParticles(["🎂", "🎈", "🎉"], 10);
      PH.showInfo("🎂", `${s.name} feiert Geburtstag!`,
        `${s.name} ist heute ${age} Tage alt! Es gibt Kuchen für alle und 25 Taler als Geschenk. 🎈`);
      PH.addDiary(`${s.name} ist ${age} Tage alt geworden — große Party! 🎂`);
      PH.checkAchievements();
    }
  };

  // ---------- Erfolge & Sticker ----------
  PH.BADGES = [
    { id: "feed1",    emoji: "🍎", name: "Erster Happen",   desc: "Füttere dein Pony zum ersten Mal", test: (c) => c.feeds >= 1, sticker: "🍎" },
    { id: "feed25",   emoji: "🥕", name: "Futterprofi",     desc: "25× gefüttert", test: (c) => c.feeds >= 25 },
    { id: "feed100",  emoji: "🌾", name: "Futtermeister",   desc: "100× gefüttert", test: (c) => c.feeds >= 100, sticker: "🌾" },
    { id: "clean1",   emoji: "🫧", name: "Erstes Bad",      desc: "Putze dein Pony zum ersten Mal", test: (c) => c.cleans >= 1 },
    { id: "clean25",  emoji: "🧼", name: "Blitzblank",      desc: "25× geputzt", test: (c) => c.cleans >= 25, sticker: "🫧" },
    { id: "pets50",   emoji: "💗", name: "Kuschelfreund",   desc: "50× gestreichelt", test: (c) => c.pets >= 50, sticker: "💗" },
    { id: "games10",  emoji: "🎪", name: "Spielkamerad",    desc: "10 Minispiele gespielt", test: (c) => c.games >= 10, sticker: "⚽" },
    { id: "coins100", emoji: "🪙", name: "Sparschwein",     desc: "100 Taler verdient", test: (c) => c.coinsEarned >= 100 },
    { id: "coins500", emoji: "💰", name: "Talerberg",       desc: "500 Taler verdient", test: (c) => c.coinsEarned >= 500, sticker: "🪙" },
    { id: "stage2",   emoji: "🐎", name: "Großes Pony",     desc: "Erreiche die Pony-Stufe", test: () => PH.state.stage >= 2 },
    { id: "stage3",   emoji: "✨", name: "Glitzerwunder",   desc: "Werde ein Glitzerpony", test: () => PH.state.stage >= 3, sticker: "✨" },
    { id: "stage4",   emoji: "🦄", name: "Einhorn!",        desc: "Werde ein echtes Einhorn", test: () => PH.state.stage >= 4, sticker: "🦄" },
    { id: "stage5",   emoji: "💫", name: "Sternen-Alicorn", desc: "Die allerhöchste Stufe!", test: () => PH.state.stage >= 5, sticker: "💫" },
    { id: "heart5",   emoji: "💞", name: "Beste Freunde",   desc: "Freundschaft Stufe 5", test: () => PH.heartLevel() >= 5 },
    { id: "heart10",  emoji: "💖", name: "Seelenverwandt",  desc: "Freundschaft Stufe 10", test: () => PH.heartLevel() >= 10, sticker: "💖" },
    { id: "quests10", emoji: "📋", name: "Fleißig!",        desc: "10 Tagesaufgaben geschafft", test: (c) => c.questsDone >= 10 },
    { id: "streak7",  emoji: "🔥", name: "Treue Seele",     desc: "7 Tage in Folge gespielt", test: () => PH.state.streak >= 7, sticker: "🔥" },
    { id: "heal1",    emoji: "🍵", name: "Ponydoktor",      desc: "Heile einen Schnupfen", test: (c) => c.teas >= 1 },
    { id: "trolls5",  emoji: "🧌", name: "Trollschreck",    desc: "Verscheuche 5 Trolle mit dem Regenbogen-Laser", test: (c) => c.trolls >= 5, sticker: "🌈" },
    { id: "spells10", emoji: "🪄", name: "Zauberkünstler",  desc: "Wirke 10 Zauber", test: (c) => c.spells >= 10 },
    { id: "wish5",    emoji: "💭", name: "Wunscherfüller",  desc: "Erfülle 5 Wünsche", test: (c) => c.wishes >= 5, sticker: "🌟" },
    { id: "bday1",    emoji: "🎂", name: "Partytier",       desc: "Feiere einen Geburtstag", test: () => PH.state.lastBday > 0, sticker: "🎂" },
  ];

  PH.checkAchievements = () => {
    const c = PH.state.counters;
    for (const b of PH.BADGES) {
      if (!PH.state.achievements.includes(b.id) && b.test(c)) {
        PH.state.achievements.push(b.id);
        PH.sfx.fanfare();
        PH.toast(b.emoji, `Erfolg: ${b.name}`, b.desc + (b.sticker ? " — Neuer Sticker! 🌟" : ""));
        PH.addDiary(`Erfolg freigeschaltet: ${b.name} ${b.emoji}`);
      }
    }
  };

  PH.stickers = () => PH.BADGES.filter((b) => b.sticker);

  // ---------- Info-Modal ----------
  PH.showInfo = (emoji, title, text, cb) => {
    PH.$("infoEmoji").textContent = emoji;
    PH.$("infoTitle").textContent = title;
    PH.$("infoText").textContent = text;
    PH.$("infoModal").hidden = false;
    PH._infoCb = cb || null;
  };
})();
