/* ============================================================
   PONYHORN v5 — Kern: State, Speichern, Utilities
   ============================================================ */
"use strict";

window.PH = {};

PH.SAVE_KEY = "ponyhorn-save-v5";
PH.OLD_KEY = "ponyhorn-save-v1";
PH.MAX_OFFLINE_MS = 8 * 60 * 60 * 1000;

PH.STAGES = [
  null,
  { name: "Fohlen",         at: 0,    emoji: "🐴" },
  { name: "Pony",           at: 120,  emoji: "🐎" },
  { name: "Glitzerpony",    at: 320,  emoji: "✨" },
  { name: "Einhorn",        at: 640,  emoji: "🦄" },
  { name: "Sternen-Alicorn", at: 1200, emoji: "💫" },
];

PH.PERSONALITIES = {
  verspielt:   { label: "verspielt",   emoji: "⚽", decay: { fun: 1.35 },   line: "{n} will am liebsten den ganzen Tag spielen!" },
  verfressen:  { label: "verfressen",  emoji: "🍎", decay: { food: 1.35 },  line: "{n} denkt eigentlich immer ans Futter." },
  verschlafen: { label: "verschlafen", emoji: "😴", decay: { energy: 1.3 }, line: "{n} macht gern ein Nickerchen mehr." },
};

PH.FOODS = {
  apple:  { name: "Apfel",       emoji: "🍎", food: 22, energy: 3,  sweet: 0 },
  carrot: { name: "Karotte",     emoji: "🥕", food: 20, energy: 5,  sweet: 0 },
  hay:    { name: "Heu",         emoji: "🌾", food: 30, energy: 2,  sweet: 0 },
  sugar:  { name: "Zuckerwürfel", emoji: "🍬", food: 10, energy: 10, fun: 8, sweet: 1 },
  cake:   { name: "Küchlein",    emoji: "🧁", food: 16, energy: 8,  fun: 12, sweet: 1 },
  tea:    { name: "Kräutertee",  emoji: "🍵", food: 4,  energy: 6,  sweet: 0, heals: true },
};

// Verfall pro Minute (wach)
PH.DECAY = { food: 1.6, clean: 0.9, fun: 1.9, energy: 1.1, love: 0.7 };
PH.SLEEP_ENERGY_PER_MIN = 9;
PH.MIN_STAT = 5; // kindgerecht: nie ganz auf null

PH.defaultState = () => ({
  v: 5,
  name: "Pony",
  stage: 1,
  magic: 0,
  food: 80, clean: 80, fun: 80, energy: 80, love: 80,
  sleeping: false,
  muted: false, musicOn: true,
  lastTs: Date.now(),
  born: Date.now(),
  personality: null,
  favFood: null,
  coins: 10,
  lovePoints: 0,
  sick: false, lowSince: null,
  sweets: 0,
  mane: "auto", theme: "meadow",
  owned: { acc: [], manes: [], themes: ["meadow"] },
  equippedAcc: [],
  wish: null,
  today: null,
  counters: {
    feeds: 0, cleans: 0, plays: 0, pets: 0, games: 0,
    coinsEarned: 0, teas: 0, wishes: 0, spells: 0, trolls: 0,
    questsDone: 0, gifts: 0,
  },
  quests: { date: null, ids: [], claimed: [] },
  achievements: [],
  diary: [],
  highscores: { carrots: 0, bubbles: 0, run: 0, memory: 0, stars: 0 },
  giftDate: null, streak: 0, lastPlayDate: null,
  lastSpellTs: 0, lastBday: 0,
});

PH.state = PH.defaultState();

// ---------- Utilities ----------
PH.$ = (id) => document.getElementById(id);
PH.clamp = (v, lo = PH.MIN_STAT, hi = 100) => Math.max(lo, Math.min(hi, v));
PH.rand = (a, b) => a + Math.random() * (b - a);
PH.randInt = (a, b) => Math.floor(PH.rand(a, b + 1));
PH.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
PH.dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

// deterministischer Zufall aus String (für Tagesquests)
PH.seededShuffle = (arr, seedStr) => {
  let seed = 0;
  for (const c of seedStr) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const j = seed % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ---------- Speichern / Laden ----------
PH.save = () => {
  PH.state.lastTs = Date.now();
  try { localStorage.setItem(PH.SAVE_KEY, JSON.stringify(PH.state)); } catch (_) {}
};

PH.load = () => {
  let raw = localStorage.getItem(PH.SAVE_KEY);
  let migrated = false;

  if (!raw) {
    // Migration aus v1: Fortschritt bleibt erhalten!
    const old = localStorage.getItem(PH.OLD_KEY);
    if (old) {
      try {
        const o = JSON.parse(old);
        const s = PH.defaultState();
        s.name = o.name || s.name;
        s.stage = Math.min(4, o.stage || 1);
        s.magic = o.magic || 0;
        s.food = o.food ?? 80; s.clean = o.clean ?? 80;
        s.fun = o.fun ?? 80; s.energy = o.energy ?? 80;
        s.sleeping = !!o.sleeping; s.muted = !!o.muted;
        s.lastTs = o.lastTs || Date.now();
        PH.state = s;
        migrated = true;
        localStorage.removeItem(PH.OLD_KEY);
      } catch (_) {}
    }
    if (!migrated) return { found: false };
  } else {
    try {
      const parsed = JSON.parse(raw);
      PH.state = Object.assign(PH.defaultState(), parsed);
      // verschachtelte Objekte robust mergen
      PH.state.counters = Object.assign(PH.defaultState().counters, parsed.counters || {});
      PH.state.owned = Object.assign(PH.defaultState().owned, parsed.owned || {});
      PH.state.highscores = Object.assign(PH.defaultState().highscores, parsed.highscores || {});
    } catch (_) { return { found: false }; }
  }

  const s = PH.state;
  if (!s.personality) s.personality = PH.pick(Object.keys(PH.PERSONALITIES));
  if (!s.favFood) s.favFood = PH.pick(["apple", "carrot", "hay", "sugar", "cake"]);

  const elapsedMs = Math.min(Math.max(Date.now() - s.lastTs, 0), PH.MAX_OFFLINE_MS);
  const before = { food: s.food, clean: s.clean, fun: s.fun, energy: s.energy, love: s.love };
  PH.applyDecay(elapsedMs / 60000);
  return { found: true, migrated, awayMs: Date.now() - s.lastTs, before };
};

PH.applyDecay = (minutes) => {
  if (minutes <= 0) return;
  const s = PH.state;
  const p = PH.PERSONALITIES[s.personality] || { decay: {} };
  const mult = (k) => (p.decay && p.decay[k]) || 1;
  const slow = s.sleeping ? 0.5 : 1;
  s.food  = PH.clamp(s.food  - PH.DECAY.food  * mult("food")  * minutes * slow);
  s.clean = PH.clamp(s.clean - PH.DECAY.clean * mult("clean") * minutes * slow);
  s.fun   = PH.clamp(s.fun   - PH.DECAY.fun   * mult("fun")   * minutes * slow);
  s.love  = PH.clamp(s.love  - PH.DECAY.love  * minutes * slow);
  if (s.sleeping) {
    s.energy = PH.clamp(s.energy + PH.SLEEP_ENERGY_PER_MIN * minutes);
  } else {
    s.energy = PH.clamp(s.energy - PH.DECAY.energy * mult("energy") * minutes);
  }
};

// ---------- Heute-Zähler (für Tagesaufgaben) ----------
PH.freshToday = () => ({ date: PH.dayKey(), feeds: 0, cleans: 0, games: 0, pets: 0, sleeps: 0, wishes: 0, coins: 0, trolls: 0 });
PH.ensureToday = () => {
  if (!PH.state.today || PH.state.today.date !== PH.dayKey()) PH.state.today = PH.freshToday();
  return PH.state.today;
};
PH.bumpToday = (key, n = 1) => { const t = PH.ensureToday(); t[key] = (t[key] || 0) + n; };

// ---------- Fehleranzeige (Debug) ----------
window.addEventListener("error", (e) => {
  const b = document.getElementById("errBanner");
  if (b) { b.hidden = false; b.textContent += `${e.message} @ ${(e.filename || "").split("/").pop()}:${e.lineno}\n`; }
});
