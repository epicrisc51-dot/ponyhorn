/* ============================================================
   PONYHORN v5 — Spielplatz: 5 Minispiele mit Highscores
   ============================================================ */
"use strict";

(() => {
  const overlay = PH.$("gameOverlay");
  const hub = PH.$("gameHub");
  const stage = PH.$("gameStage");
  const area = PH.$("gameArea");
  const endScreen = PH.$("gameEnd");

  let current = null;   // { id, cleanup() }
  let score = 0;
  let timeLeft = 0;
  let timerInt = 0;

  const setScore = (n) => { score = n; PH.$("gameScore").textContent = n; };
  const addScore = (n) => setScore(score + n);

  // ---------- Hub ----------
  PH.openGameHub = () => {
    overlay.hidden = false;
    hub.hidden = false;
    stage.hidden = true;
    endScreen.hidden = true;
    const hs = PH.state.highscores;
    for (const key of ["carrots", "bubbles", "run", "memory", "stars"]) {
      const el = PH.$(`hs-${key}`);
      if (el) el.textContent = hs[key] > 0 ? `Rekord: ${hs[key]}` : "Rekord: –";
    }
    PH.sfx.click();
  };

  PH.$("hubClose").addEventListener("click", () => { overlay.hidden = true; });

  hub.querySelectorAll(".hub-card").forEach((card) => {
    card.addEventListener("click", () => {
      const id = card.dataset.game;
      if (id === "romp") {
        overlay.hidden = true;
        PH.romp();
        PH.bumpToday("games");
        PH.state.counters.games++;
        PH.save();
        return;
      }
      startGame(id);
    });
  });

  // ---------- Framework ----------
  function startGame(id) {
    const game = GAMES[id];
    hub.hidden = true;
    endScreen.hidden = true;
    stage.hidden = false;
    area.innerHTML = "";
    area.style.background = game.bg || "linear-gradient(180deg,#a8e4ef,#fff1ce)";
    setScore(0);
    PH.$("gameTitle").textContent = game.title;
    PH.$("gameTime").textContent = game.dur ? game.dur : "–";
    timeLeft = game.dur || 0;

    // Countdown 3‑2‑1
    const cd = PH.$("gameCountdown");
    cd.hidden = false;
    let n = 3;
    cd.textContent = n;
    PH.sfx.click();
    const cdInt = setInterval(() => {
      n--;
      if (n > 0) { cd.textContent = n; PH.sfx.click(); }
      else {
        clearInterval(cdInt);
        cd.hidden = true;
        run();
      }
    }, 800);

    function run() {
      current = { id, cleanup: game.start(area, { addScore, end: () => endGame(id) }) };
      if (game.dur) {
        timerInt = setInterval(() => {
          timeLeft--;
          PH.$("gameTime").textContent = timeLeft;
          if (timeLeft <= 0) endGame(id);
        }, 1000);
      }
    }
  }

  function endGame(id) {
    if (!current) return;
    clearInterval(timerInt);
    if (current.cleanup) current.cleanup();
    current = null;

    const s = PH.state;
    const game = GAMES[id];
    const coins = Math.max(1, Math.round(game.coins(score)));
    const isRecord = score > (s.highscores[id] || 0);
    if (isRecord) s.highscores[id] = score;

    s.fun = PH.clamp(s.fun + 18);
    s.energy = PH.clamp(s.energy - 8);
    s.counters.games++;
    PH.bumpToday("games");
    PH.addCoins(coins);
    PH.addMagic(4);
    PH.fulfillWish("play");
    PH.checkAchievements();
    PH.save();

    stage.hidden = true;
    endScreen.hidden = false;
    PH.$("endEmoji").textContent = isRecord ? "🏆" : "🎉";
    PH.$("endTitle").textContent = isRecord ? "Neuer Rekord!" : "Super gespielt!";
    PH.$("endText").textContent = `${score} Punkte — du bekommst ${coins} Taler! ${PH.state.name} hatte großen Spaß. 💖`;
    PH.sfx.fanfare();
    if (isRecord) PH.confetti(50);
    PH._lastGame = id;
  }

  PH.$("endAgain").addEventListener("click", () => startGame(PH._lastGame));
  PH.$("endDone").addEventListener("click", () => {
    overlay.hidden = true;
    PH.updateUI(); PH.showThought();
  });

  // ============================================================
  //  Die Spiele
  // ============================================================
  const GAMES = {

    // ---------- 🥕 Möhren-Regen ----------
    carrots: {
      title: "🥕 Möhren-Regen",
      dur: 30,
      coins: (sc) => sc,
      bg: "linear-gradient(180deg,#a8e4ef,#d8f2d8)",
      start(areaEl, api) {
        const basket = document.createElement("div");
        basket.className = "basket";
        basket.textContent = "🧺";
        basket.style.left = "50%";
        areaEl.appendChild(basket);
        let basketX = areaEl.clientWidth / 2;

        const move = (e) => {
          basketX = e.clientX;
          basket.style.left = `${basketX}px`;
        };
        areaEl.addEventListener("pointermove", move);
        areaEl.addEventListener("pointerdown", move);

        const items = new Set();
        let speed = 2.4;
        const spawnInt = setInterval(() => {
          const it = document.createElement("div");
          it.className = "falling";
          const star = Math.random() < 0.12;
          it.textContent = star ? "⭐" : "🥕";
          it.dataset.val = star ? 3 : 1;
          it.style.left = `${PH.rand(6, 94)}%`;
          it.style.top = "-50px";
          it._y = -50;
          it._v = speed * PH.rand(0.8, 1.3);
          areaEl.appendChild(it);
          items.add(it);
          speed += 0.05;
        }, 650);

        let raf;
        const loop = () => {
          const catchY = areaEl.clientHeight - areaEl.clientHeight * 0.04 - 70;
          for (const it of items) {
            it._y += it._v;
            it.style.transform = `translateY(${it._y}px)`;
            if (it._y > catchY - 20 && it._y < catchY + 40) {
              const ix = it.getBoundingClientRect().left + 20;
              if (Math.abs(ix - basketX) < 55) {
                api.addScore(+it.dataset.val);
                PH.sfx.catch();
                PH.spawnAt("✨", ix, it.getBoundingClientRect().top);
                items.delete(it); it.remove();
              }
            } else if (it._y > areaEl.clientHeight) {
              items.delete(it); it.remove();
            }
          }
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);

        return () => {
          clearInterval(spawnInt);
          cancelAnimationFrame(raf);
          areaEl.removeEventListener("pointermove", move);
        };
      },
    },

    // ---------- 🫧 Seifenblasen ----------
    bubbles: {
      title: "🫧 Seifenblasen",
      dur: 30,
      coins: (sc) => sc / 2,
      bg: "linear-gradient(180deg,#cdeee2,#a8e4ef)",
      start(areaEl, api) {
        const bubbles = new Set();
        const spawnInt = setInterval(() => {
          const b = document.createElement("div");
          b.className = "bubble-el";
          const size = PH.rand(38, 92);
          b.style.width = b.style.height = `${size}px`;
          b.style.left = `${PH.rand(4, 90)}%`;
          b._y = areaEl.clientHeight + 60;
          b._v = PH.rand(1.4, 3.4) * (100 - size) / 40; // kleine sind schneller
          b.dataset.val = size < 58 ? 2 : 1;
          b.style.top = "0px";
          b.addEventListener("pointerdown", () => {
            if (b.classList.contains("pop")) return;
            b.classList.add("pop");
            api.addScore(+b.dataset.val);
            PH.sfx.pop();
            setTimeout(() => { bubbles.delete(b); b.remove(); }, 240);
          });
          areaEl.appendChild(b);
          bubbles.add(b);
        }, 550);

        let raf;
        const loop = () => {
          for (const b of bubbles) {
            if (b.classList.contains("pop")) continue;
            b._y -= b._v;
            b.style.transform = `translateY(${b._y - areaEl.clientHeight}px)`;
            if (b._y < -80) { bubbles.delete(b); b.remove(); }
          }
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);

        return () => { clearInterval(spawnInt); cancelAnimationFrame(raf); };
      },
    },

    // ---------- 🐎 Hüpf-Lauf ----------
    run: {
      title: "🐎 Hüpf-Lauf",
      dur: 0, // läuft bis zum Stolpern
      coins: (sc) => sc * 1.5,
      bg: "linear-gradient(180deg,#a8e4ef,#fff1ce)",
      start(areaEl, api) {
        const ground = document.createElement("div");
        ground.className = "runner-ground";
        areaEl.appendChild(ground);

        const pony = document.createElement("div");
        pony.className = "runner-pony";
        pony.textContent = PH.STAGES[PH.state.stage].emoji;
        areaEl.appendChild(pony);

        let vy = 0, y = 0, jumping = false, alive = true;
        const jump = (e) => {
          if (e && e.code && e.code !== "Space") return;
          if (jumping || !alive) return;
          jumping = true;
          vy = 17;
          PH.sfx.jumpS();
        };
        areaEl.addEventListener("pointerdown", jump);
        window.addEventListener("keydown", jump);

        const obstacles = new Set();
        let speed = 5.5;
        let spawnDelay = 1600;
        let spawnTO;
        const spawnObstacle = () => {
          if (!alive) return;
          const o = document.createElement("div");
          o.className = "runner-obstacle";
          o.textContent = PH.pick(["🪵", "🪨", "🌵"]);
          o._x = areaEl.clientWidth + 60;
          o.style.left = "0px";
          o._passed = false;
          areaEl.appendChild(o);
          obstacles.add(o);
          spawnDelay = Math.max(850, spawnDelay - 30);
          spawnTO = setTimeout(spawnObstacle, spawnDelay * PH.rand(0.8, 1.4));
        };
        spawnTO = setTimeout(spawnObstacle, 1200);

        let raf;
        const ponyX = () => areaEl.clientWidth * 0.12;
        const loop = () => {
          if (!alive) return;
          // Pony-Physik
          if (jumping) {
            y += vy; vy -= 0.9;
            if (y <= 0) { y = 0; jumping = false; }
            pony.style.transform = `translateY(${-y}px)`;
          }
          // Hindernisse
          for (const o of obstacles) {
            o._x -= speed;
            o.style.transform = `translateX(${o._x}px)`;
            if (!o._passed && o._x < ponyX() - 40) {
              o._passed = true;
              api.addScore(1);
              PH.sfx.flip();
              speed += 0.15;
            }
            if (o._x < -80) { obstacles.delete(o); o.remove(); }
            // Kollision
            if (Math.abs(o._x - ponyX()) < 44 && y < 52) {
              alive = false;
              PH.sfx.crash();
              pony.textContent = "💫";
              setTimeout(() => api.end(), 700);
              return;
            }
          }
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);

        return () => {
          alive = false;
          clearTimeout(spawnTO);
          cancelAnimationFrame(raf);
          areaEl.removeEventListener("pointerdown", jump);
          window.removeEventListener("keydown", jump);
        };
      },
    },

    // ---------- 🧠 Paar-Finder ----------
    memory: {
      title: "🧠 Paar-Finder",
      dur: 0,
      coins: (sc) => sc,
      bg: "linear-gradient(180deg,#e8ddf7,#fdeef5)",
      start(areaEl, api) {
        const symbols = ["🥕", "🍎", "⭐", "🌈", "🦋", "🍀"];
        const cards = PH.seededShuffle([...symbols, ...symbols], String(Math.floor(Date.now() / 1000)));
        const grid = document.createElement("div");
        grid.className = "memory-grid";
        areaEl.appendChild(grid);

        let open = [];
        let moves = 0;
        let matched = 0;
        PH.$("gameTime").textContent = "0";

        cards.forEach((sym) => {
          const c = document.createElement("button");
          c.className = "memory-card";
          c.textContent = sym;
          c.addEventListener("click", () => {
            if (open.length === 2 || c.classList.contains("open") || c.classList.contains("matched")) return;
            c.classList.add("open");
            PH.sfx.flip();
            open.push(c);
            if (open.length === 2) {
              moves++;
              PH.$("gameTime").textContent = moves;
              const [a, b] = open;
              if (a.textContent === b.textContent) {
                setTimeout(() => {
                  a.classList.add("matched"); b.classList.add("matched");
                  PH.sfx.match();
                  matched++;
                  open = [];
                  if (matched === symbols.length) {
                    // weniger Züge = mehr Punkte
                    api.addScore(Math.max(4, 22 - moves));
                    setTimeout(() => api.end(), 500);
                  }
                }, 420);
              } else {
                setTimeout(() => {
                  a.classList.remove("open"); b.classList.remove("open");
                  open = [];
                }, 750);
              }
            }
          });
          grid.appendChild(c);
        });

        return () => {};
      },
    },

    // ---------- 🌠 Sternschnuppen ----------
    stars: {
      title: "🌠 Sternschnuppen",
      dur: 25,
      coins: (sc) => sc,
      bg: "linear-gradient(180deg,#191d3f,#3a3f78)",
      start(areaEl, api) {
        // Sternenhimmel
        for (let i = 0; i < 30; i++) {
          const s = document.createElement("div");
          s.className = "star";
          s.style.position = "absolute";
          s.style.left = `${Math.random() * 100}%`;
          s.style.top = `${Math.random() * 100}%`;
          s.style.width = s.style.height = `${PH.rand(2, 4)}px`;
          s.style.animationDelay = `${Math.random() * 3}s`;
          areaEl.appendChild(s);
        }

        const stars = new Set();
        const spawnInt = setInterval(() => {
          const st = document.createElement("div");
          st.className = "shooting-star";
          st.textContent = "🌠";
          const fromLeft = Math.random() < 0.5;
          st._x = fromLeft ? -60 : areaEl.clientWidth + 60;
          st._y = PH.rand(0, areaEl.clientHeight * 0.4);
          st._vx = (fromLeft ? 1 : -1) * PH.rand(4, 8);
          st._vy = PH.rand(1.5, 3.5);
          st.style.left = "0px"; st.style.top = "0px";
          st.addEventListener("pointerdown", () => {
            api.addScore(2);
            PH.sfx.catch();
            PH.burstAt(st.getBoundingClientRect().left + 20, st.getBoundingClientRect().top + 20, ["✨", "⭐"], 8);
            stars.delete(st); st.remove();
          });
          areaEl.appendChild(st);
          stars.add(st);
        }, 900);

        let raf;
        const loop = () => {
          for (const st of stars) {
            st._x += st._vx; st._y += st._vy;
            st.style.transform = `translate(${st._x}px, ${st._y}px)`;
            if (st._x < -100 || st._x > areaEl.clientWidth + 100 || st._y > areaEl.clientHeight + 60) {
              stars.delete(st); st.remove();
            }
          }
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);

        return () => { clearInterval(spawnInt); cancelAnimationFrame(raf); };
      },
    },
  };
})();
