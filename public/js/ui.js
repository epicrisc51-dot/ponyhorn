/* ============================================================
   PONYHORN v5 — UI: Menü-Panel, Einstellungen, Foto,
   Export/Import, Fibel, Modale
   ============================================================ */
"use strict";

(() => {
  const panel = PH.$("panel");
  const panelBody = PH.$("panelBody");
  PH.activeTab = "shop";

  // ---------- Panel öffnen/schließen ----------
  PH.$("menuBtn").addEventListener("click", () => {
    panel.hidden = false;
    PH.sfx.click();
    renderTab(PH.activeTab);
  });
  PH.$("panelClose").addEventListener("click", () => { panel.hidden = true; PH.updateUI(); });
  panel.addEventListener("pointerdown", (e) => { if (e.target === panel) { panel.hidden = true; PH.updateUI(); } });

  PH.$("tabs").querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      PH.$("tabs").querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderTab(tab.dataset.tab);
    });
  });

  const TAB_TITLES = {
    shop: "🛍️ Pony-Shop", quests: "📋 Tagesaufgaben", badges: "🏆 Erfolge",
    stickers: "🌟 Sticker-Album", diary: "📔 Tagebuch", statsp: "📊 Zahlen & Fakten",
    help: "🧸 Pony-Fibel", settings: "⚙️ Einstellungen",
  };

  function renderTab(tab) {
    PH.activeTab = tab;
    PH.$("panelTitle").textContent = TAB_TITLES[tab];
    if (tab === "shop") return PH.renderShop();
    if (tab === "quests") return renderQuests();
    if (tab === "badges") return renderBadges();
    if (tab === "stickers") return renderStickers();
    if (tab === "diary") return renderDiary();
    if (tab === "statsp") return renderStats();
    if (tab === "help") return renderFibel();
    if (tab === "settings") return renderSettings();
  }

  // ---------- Aufgaben ----------
  function renderQuests() {
    const q = PH.ensureQuests();
    const streak = PH.state.streak;
    panelBody.innerHTML = `
      <div class="streak-banner">🔥 Spiele-Serie: <b>${streak} Tag${streak === 1 ? "" : "e"}</b> in Folge${streak >= 3 ? " — stark!" : ""}</div>
      <div class="quest-list">
        ${q.ids.map((id) => {
          const def = PH.QUEST_DEFS[id];
          const prog = PH.questProgress(id);
          const done = prog >= def.target;
          const claimed = q.claimed.includes(id);
          return `<div class="quest ${done && !claimed ? "done" : ""} ${claimed ? "claimed" : ""}">
            <span class="q-emoji">${def.emoji}</span>
            <span class="q-info">
              <span class="q-text">${def.text}</span>
              <span class="q-bar"><span class="q-fill" style="width:${(prog / def.target) * 100}%"></span></span>
            </span>
            <button class="q-claim" data-id="${id}" ${claimed ? "disabled" : ""}>
              ${claimed ? "Erledigt ✓" : done ? "Abholen! 🪙" : `${prog}/${def.target}`}
            </button>
          </div>`;
        }).join("")}
      </div>
      <p style="margin-top:0.9rem;font-size:0.8rem;color:var(--ink-soft);font-weight:700;text-align:center">
        Jeden Tag gibt es 3 neue Aufgaben. Belohnung: je 10 Taler + 5 Magie ✦</p>`;
    panelBody.querySelectorAll(".q-claim").forEach((btn) => {
      btn.addEventListener("click", () => { if (PH.claimQuest(btn.dataset.id)) renderQuests(); });
    });
  }

  // ---------- Erfolge ----------
  function renderBadges() {
    panelBody.innerHTML = `<div class="badge-grid">
      ${PH.BADGES.map((b) => {
        const got = PH.state.achievements.includes(b.id);
        return `<div class="badge ${got ? "" : "locked"}">
          <div class="b-emoji">${got ? b.emoji : "❓"}</div>
          <div class="b-name">${b.name}</div>
          <div class="b-desc">${b.desc}</div>
        </div>`;
      }).join("")}
    </div>`;
  }

  // ---------- Sticker ----------
  function renderStickers() {
    const stickers = PH.stickers();
    const got = (b) => PH.state.achievements.includes(b.id);
    const count = stickers.filter(got).length;
    panelBody.innerHTML = `
      <p style="text-align:center;font-weight:800;color:var(--ink-soft);margin-bottom:0.8rem">
        ${count} von ${stickers.length} Stickern gesammelt${count === stickers.length ? " — ALLE! 🎉" : ""}</p>
      <div class="sticker-grid">
        ${stickers.map((b) => `
          <div class="sticker ${got(b) ? "unlocked" : "locked"}">
            <span class="s-emoji">${b.sticker}</span>
            <span class="s-name">${got(b) ? b.name : "???"}</span>
          </div>`).join("")}
      </div>`;
  }

  // ---------- Tagebuch ----------
  function renderDiary() {
    const entries = PH.state.diary;
    panelBody.innerHTML = entries.length === 0
      ? `<p style="text-align:center;color:var(--ink-soft);font-weight:700">Noch keine Einträge — erlebt zusammen etwas! 🐴</p>`
      : `<div class="diary-list">
          ${entries.map((e) => `<div class="diary-entry">
            <time>${new Date(e.t).toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</time>
            <p>${e.text}</p>
          </div>`).join("")}
        </div>`;
  }

  // ---------- Statistik ----------
  function renderStats() {
    const c = PH.state.counters;
    const p = PH.PERSONALITIES[PH.state.personality];
    const tiles = [
      [PH.ageDays(), "Tage alt"],
      [PH.heartLevel(), "Freundschafts-Stufe"],
      [Math.floor(PH.state.magic), "Magie gesammelt ✦"],
      [c.feeds, "Mal gefüttert"],
      [c.cleans, "Mal geputzt"],
      [c.pets, "Mal gestreichelt"],
      [c.games, "Minispiele gespielt"],
      [c.coinsEarned, "Taler verdient"],
      [c.questsDone, "Aufgaben geschafft"],
      [c.wishes, "Wünsche erfüllt"],
      [c.trolls, "Trolle verscheucht"],
      [c.spells, "Zauber gewirkt"],
    ];
    panelBody.innerHTML = `
      <p style="text-align:center;font-weight:800;margin-bottom:0.8rem">
        ${PH.state.name} ist ${p ? p.emoji + " " + p.label : ""} und liebt ${PH.FOODS[PH.state.favFood]?.emoji || ""} ${PH.FOODS[PH.state.favFood]?.name || "…"} am allermeisten!</p>
      <div class="stats-grid">
        ${tiles.map(([v, l]) => `<div class="stat-tile"><b>${v}</b><span>${l}</span></div>`).join("")}
      </div>`;
  }

  // ---------- Fibel ----------
  const FIBEL_PAGES = [
    { e: "🐴", t: "Willkommen!", x: "Das ist dein eigenes Pony! Es hat Hunger, will geputzt werden, spielen, schlafen und ganz viel Liebe. Die bunten Balken unten zeigen dir, wie es ihm geht." },
    { e: "🤗", t: "Streicheln", x: "Tippe einfach auf dein Pony, um es zu streicheln! Das macht euch beide glücklich und eure Freundschaft 💗 wächst." },
    { e: "🥕", t: "Füttern", x: "Beim Füttern kannst du auswählen: Apfel, Karotte, Heu und mehr. Jedes Pony hat ein geheimes Lieblingsfutter! Aber Achtung: zu viel Süßes gibt Bauchweh." },
    { e: "🧽", t: "Putzen", x: "Drücke auf Putzen und wische dann mit dem Finger oder der Maus über dein Pony, bis alle Matschflecken weg sind!" },
    { e: "🎪", t: "Spielplatz", x: "Unter „Spielen“ findest du 5 Minispiele: Möhren fangen, Seifenblasen zerplatzen, über Baumstämme hüpfen und mehr. Du verdienst dabei Taler! 🪙" },
    { e: "✦", t: "Magie", x: "Wenn es deinem Pony richtig gut geht, sammelt es Magie. Mit genug Magie verwandelt es sich: vom Fohlen zum Pony, zum Glitzerpony, zum EINHORN — und dann…? 💫" },
    { e: "🧌", t: "Trolle", x: "Wenn dein Pony ein Einhorn ist, schleichen manchmal freche Trolle heran und wollen Taler stibitzen! Tippe schnell auf den Troll — dann verscheucht ihn dein Einhorn mit einem Regenbogen-Laser!" },
    { e: "🛍️", t: "Shop", x: "Im Shop kannst du für Taler tolle Sachen kaufen: Hüte, Schleifen, neue Mähnenfarben und sogar Ausflüge zum Strand oder in die Berge!" },
    { e: "💭", t: "Wünsche", x: "Manchmal hat dein Pony einen Wunsch (rosa Blase!). Erfüllst du ihn, gibt es Extra-Magie und dein Pony ist überglücklich." },
    { e: "🌙", t: "Schlafen", x: "Müde Ponys brauchen Schlaf! Beim Schlafen wird es Nacht, die Sterne funkeln und die Energie kommt zurück. Dein Pony träumt sogar!" },
    { e: "🍵", t: "Schnupfen", x: "Wenn du dein Pony lange vergisst, bekommt es Schnupfen. 🤧 Keine Sorge: Ein warmer Kräutertee aus dem Futter-Menü macht es schnell wieder gesund." },
    { e: "🎁", t: "Jeden Tag", x: "Schau jeden Tag vorbei: Es wartet ein Geschenk, 3 neue Aufgaben und dein Pony freut sich riesig. Alle 7 Tage feiert ihr sogar Geburtstag! 🎂" },
  ];
  let fibelPage = 0;

  function renderFibel() {
    const p = FIBEL_PAGES[fibelPage];
    panelBody.innerHTML = `
      <div class="fibel">
        <div class="fb-emoji">${p.e}</div>
        <h3>${p.t}</h3>
        <p>${p.x}</p>
        <div class="fibel-nav">
          <button class="primary ghost" id="fbPrev" ${fibelPage === 0 ? "disabled" : ""}>← Zurück</button>
          <span class="pageno">Seite ${fibelPage + 1} / ${FIBEL_PAGES.length}</span>
          <button class="primary" id="fbNext" ${fibelPage === FIBEL_PAGES.length - 1 ? "disabled" : ""}>Weiter →</button>
        </div>
      </div>`;
    PH.$("fbPrev").addEventListener("click", () => { fibelPage--; PH.sfx.flip(); renderFibel(); });
    PH.$("fbNext").addEventListener("click", () => { fibelPage++; PH.sfx.flip(); renderFibel(); });
  }

  // ---------- Einstellungen ----------
  function renderSettings() {
    const s = PH.state;
    panelBody.innerHTML = `
      <div class="settings-list">
        <div class="setting-row">
          <span class="s-label">🔊 Geräusche<span class="s-sub">Blubb, Mampf und Fanfaren</span></span>
          <label class="switch"><input type="checkbox" id="setSound" ${s.muted ? "" : "checked"}><span class="knob"></span></label>
        </div>
        <div class="setting-row">
          <span class="s-label">🎵 Musik<span class="s-sub">Sanfte Glöckchen-Melodie</span></span>
          <label class="switch"><input type="checkbox" id="setMusic" ${s.musicOn ? "checked" : ""}><span class="knob"></span></label>
        </div>
        <div class="setting-row">
          <span class="s-label">✏️ Name ändern<span class="s-sub">Aktuell: ${s.name}</span></span>
          <button class="setting-btn" id="setRename">Umbenennen</button>
        </div>
        <div class="setting-row">
          <span class="s-label">🖥️ Vollbild<span class="s-sub">Das ganze Fenster fürs Pony</span></span>
          <button class="setting-btn" id="setFullscreen">Umschalten</button>
        </div>
        <div class="setting-row">
          <span class="s-label">💾 Spielstand-Code<span class="s-sub">Zum Mitnehmen auf ein anderes Gerät</span></span>
          <button class="setting-btn" id="setExport">Anzeigen</button>
        </div>
        <div id="exportArea"></div>
        <div class="setting-row">
          <span class="s-label">↺ Neu anfangen<span class="s-sub">Alles wird gelöscht!</span></span>
          <button class="setting-btn danger" id="setReset">Zurücksetzen</button>
        </div>
      </div>`;

    PH.$("setSound").addEventListener("change", (e) => {
      s.muted = !e.target.checked;
      if (!s.muted) PH.sfx.magic();
      PH.save();
    });
    PH.$("setMusic").addEventListener("change", (e) => {
      s.musicOn = e.target.checked;
      if (s.musicOn) PH.startMusic(); else PH.stopMusic();
      PH.save();
    });
    PH.$("setRename").addEventListener("click", () => {
      const name = prompt("Wie soll dein Pony heißen?", s.name);
      if (name && name.trim()) {
        const old = s.name;
        s.name = name.trim().slice(0, 16);
        PH.addDiary(`${old} heißt jetzt ${s.name}!`);
        PH.updateUI(); PH.save();
        renderSettings();
      }
    });
    PH.$("setFullscreen").addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else document.documentElement.requestFullscreen().catch(() => {});
    });
    PH.$("setExport").addEventListener("click", () => {
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(s))));
      PH.$("exportArea").innerHTML = `
        <textarea class="export-box" id="exportBox" readonly>${code}</textarea>
        <div style="display:flex;gap:0.5rem;margin-top:0.4rem">
          <button class="setting-btn" id="copyExport">Kopieren</button>
          <button class="setting-btn" id="doImport">Code einfügen…</button>
        </div>`;
      PH.$("copyExport").addEventListener("click", () => {
        navigator.clipboard?.writeText(code).then(() => PH.toast("💾", "Kopiert!", "Der Code ist in der Zwischenablage."));
      });
      PH.$("doImport").addEventListener("click", () => {
        const pasted = prompt("Füge hier deinen Spielstand-Code ein:");
        if (!pasted) return;
        try {
          const obj = JSON.parse(decodeURIComponent(escape(atob(pasted.trim()))));
          if (!obj || typeof obj.magic !== "number") throw new Error("bad");
          localStorage.setItem(PH.SAVE_KEY, JSON.stringify(obj));
          location.reload();
        } catch (_) {
          PH.toast("😕", "Das hat nicht geklappt", "Der Code scheint nicht zu stimmen.");
        }
      });
    });
    PH.$("setReset").addEventListener("click", () => {
      if (confirm(`Wirklich ganz neu anfangen? ${s.name} und aller Fortschritt gehen verloren!`) &&
          confirm("Ganz sicher? Das kann man nicht rückgängig machen.")) {
        localStorage.removeItem(PH.SAVE_KEY);
        location.reload();
      }
    });
  }

  // ---------- Foto-Knopf ----------
  PH.$("photoBtn").addEventListener("click", () => {
    PH.sfx.click();
    try {
      const svg = PH.$("ponySvg");
      const clone = svg.cloneNode(true);
      clone.setAttribute("width", "880");
      clone.setAttribute("height", "760");
      // Body-Klassen bestimmen die Optik → als Wrapper-Style einbetten
      const css = Array.from(document.styleSheets).map((sheet) => {
        try { return Array.from(sheet.cssRules).map((r) => r.cssText).join("\n"); }
        catch (_) { return ""; }
      }).join("\n");
      const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
      style.textContent = css;
      clone.insertBefore(style, clone.firstChild);
      clone.classList.add("photo-clone");

      const wrapper = document.createElement("div");
      wrapper.className = document.body.className;
      wrapper.appendChild(clone);

      const data = new XMLSerializer().serializeToString(clone);
      const svgBlob = new Blob(
        [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 380" width="880" height="760" class="${document.body.className}">${data.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</svg>`],
        { type: "image/svg+xml;charset=utf-8" }
      );
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 880; canvas.height = 760;
        const g = canvas.getContext("2d");
        const grad = g.createLinearGradient(0, 0, 0, 760);
        if (document.body.classList.contains("night")) {
          grad.addColorStop(0, "#2a2f63"); grad.addColorStop(1, "#4a3f7d");
        } else {
          grad.addColorStop(0, "#a8e4ef"); grad.addColorStop(0.7, "#fff1ce"); grad.addColorStop(1, "#63c481");
        }
        g.fillStyle = grad;
        g.fillRect(0, 0, 880, 760);
        g.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        const a = document.createElement("a");
        a.download = `${PH.state.name.toLowerCase()}-foto.png`;
        a.href = canvas.toDataURL("image/png");
        a.click();
        PH.toast("📷", "Klick!", `Ein Foto von ${PH.state.name} wurde gespeichert.`);
        PH.spawnParticles(["📷", "✨"], 4, { small: true });
      };
      img.onerror = () => PH.toast("😕", "Foto fehlgeschlagen", "Versuch es gleich nochmal.");
      img.src = url;
    } catch (_) {
      PH.toast("😕", "Foto fehlgeschlagen", "Versuch es gleich nochmal.");
    }
  });

  // ---------- Geschenk ----------
  PH.$("giftBtn").addEventListener("click", () => PH.openGift());

  // ---------- Modale ----------
  PH.$("infoConfirm").addEventListener("click", () => {
    PH.$("infoModal").hidden = true;
    if (PH._infoCb) { PH._infoCb(); PH._infoCb = null; }
  });

  PH.$("nameConfirm").addEventListener("click", confirmName);
  PH.$("nameInput").addEventListener("keydown", (e) => { if (e.key === "Enter") confirmName(); });
  function confirmName() {
    const name = PH.$("nameInput").value.trim();
    PH.state.name = name || "Keks";
    PH.$("nameModal").hidden = true;
    const p = PH.PERSONALITIES[PH.state.personality];
    PH.setStatus(`Willkommen, ${PH.state.name}! Kümmere dich gut um dein Fohlen.`, 6000);
    PH.addDiary(`${PH.state.name} ist eingezogen! Ein ${p ? p.label + "es" : "süßes"} Fohlen. 🐴`);
    PH.updateUI(); PH.save();
    setTimeout(() => {
      PH.showInfo("🧸", "Kleiner Tipp", "Öffne die Pony-Fibel im Menü 📖 oben rechts — dort steht alles, was du wissen musst!");
    }, 2500);
  }

  PH.$("evolveConfirm").addEventListener("click", () => {
    PH.$("evolveModal").hidden = true;
    PH.spawnParticles(["✨"], 6, { small: true });
  });

  // ---------- Cheat: „magie" tippen ----------
  let cheatBuffer = "";
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    cheatBuffer = (cheatBuffer + e.key.toLowerCase()).slice(-5);
    if (cheatBuffer === "magie") {
      PH.sfx.magic();
      PH.spawnParticles(["✨", "💫"], 10);
      PH.setStatus("✨ Geheime Magie strömt herbei! ✨");
      PH.addMagic(50);
      PH.save();
    }
  });
})();
