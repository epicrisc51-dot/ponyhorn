/* ============================================================
   PONYHORN v5 — Shop: Zubehör, Mähnen-Salon, Orte
   ============================================================ */
"use strict";

(() => {
  PH.SHOP = {
    acc: [
      { id: "schleife", name: "Schleife",     emoji: "🎀", price: 15 },
      { id: "halstuch", name: "Halstuch",     emoji: "🧣", price: 20 },
      { id: "hut",      name: "Strohhut",     emoji: "👒", price: 30 },
      { id: "kranz",    name: "Blumenkranz",  emoji: "🌸", price: 35 },
      { id: "brille",   name: "Sternenbrille", emoji: "🕶️", price: 40 },
      { id: "krone",    name: "Krone",        emoji: "👑", price: 80, minStage: 4 },
    ],
    manes: [
      { id: "blau",     name: "Himmelblau", swatch: "linear-gradient(135deg,#9BD4FF,#4B9BE8)", price: 25 },
      { id: "minze",    name: "Minze",      swatch: "linear-gradient(135deg,#A9F0C9,#4BC98E)", price: 25 },
      { id: "lavendel", name: "Lavendel",   swatch: "linear-gradient(135deg,#D7BCFA,#9A6FE8)", price: 25 },
      { id: "erdbeer",  name: "Erdbeere",   swatch: "linear-gradient(135deg,#FF9AA8,#E8455E)", price: 25 },
      { id: "gold",     name: "Sonnengold", swatch: "linear-gradient(135deg,#FFE9A8,#F2B42E)", price: 40 },
      { id: "ozean",    name: "Ozean",      swatch: "linear-gradient(135deg,#7FE8E0,#5CC8FF,#7C9DF7)", price: 40 },
    ],
    themes: [
      { id: "meadow",   name: "Blumenwiese", emoji: "🌼", price: 0 },
      { id: "beach",    name: "Strand",      emoji: "🏖️", price: 60 },
      { id: "mountain", name: "Berge",       emoji: "🏔️", price: 60 },
      { id: "clouds",   name: "Wolkenland",  emoji: "☁️", price: 120, minStage: 4 },
    ],
  };

  PH.buyOrToggle = (kind, id) => {
    const s = PH.state;
    const item = PH.SHOP[kind].find((i) => i.id === id);
    if (!item) return;

    if (item.minStage && s.stage < item.minStage) {
      PH.sfx.deny();
      PH.toast("🔒", "Noch verschlossen", `Erst ab Stufe „${PH.STAGES[item.minStage].name}“!`);
      return;
    }

    const ownedList = s.owned[kind === "acc" ? "acc" : kind === "manes" ? "manes" : "themes"];
    const owns = item.price === 0 || ownedList.includes(id);

    if (!owns) {
      if (!PH.spendCoins(item.price)) {
        PH.sfx.deny();
        PH.toast("🪙", "Zu wenig Taler", `Du brauchst ${item.price} Taler. Spiele Minispiele oder mach Aufgaben!`);
        return;
      }
      ownedList.push(id);
      PH.sfx.coin();
      PH.toast(item.emoji || "🛍️", "Gekauft!", `${item.name} gehört jetzt dir.`);
      PH.addDiary(`Im Shop gekauft: ${item.name}.`);
    }

    // Anlegen / Wechseln
    if (kind === "acc") {
      const idx = s.equippedAcc.indexOf(id);
      if (idx >= 0) s.equippedAcc.splice(idx, 1);
      else {
        s.equippedAcc.push(id);
        PH.sfx.magic();
        PH.spawnParticles(["✨"], 4, { small: true });
      }
    } else if (kind === "manes") {
      s.mane = s.mane === id ? "auto" : id;
      PH.sfx.magic();
      PH.spawnParticles(["💇", "✨"], 4, { small: true });
    } else if (kind === "themes") {
      s.theme = id;
      PH.sfx.magic();
      PH.applyThemeDeco();
      PH.setStatus(`Ausflug! Ihr seid jetzt hier: ${item.name} ${item.emoji}`, 5000);
    }
    PH.updateUI(); PH.save();
    PH.renderShop();
  };

  PH.renderShop = () => {
    const bodyEl = PH.$("panelBody");
    if (!bodyEl || PH.activeTab !== "shop") return;
    const s = PH.state;

    const section = (title, kind, items, isEquipped, swatch) => `
      <div class="shop-section">
        <h3>${title}</h3>
        <div class="shop-grid">
          ${items.map((i) => {
            const owns = i.price === 0 || s.owned[kind === "acc" ? "acc" : kind === "manes" ? "manes" : "themes"].includes(i.id);
            const locked = i.minStage && s.stage < i.minStage;
            const eq = isEquipped(i.id);
            return `<button class="shop-item ${owns ? "owned" : ""} ${eq ? "equipped" : ""} ${locked ? "locked" : ""}"
                      data-kind="${kind}" data-id="${i.id}">
              ${swatch && i.swatch ? `<span class="si-swatch" style="background:${i.swatch}"></span>` : `<span class="si-emoji">${i.emoji}</span>`}
              <span class="si-name">${i.name}</span>
              <span class="si-price">${locked ? "🔒 Stufe " + i.minStage : owns ? (eq ? "angelegt ✓" : "vorhanden") : "🪙 " + i.price}</span>
            </button>`;
          }).join("")}
        </div>
      </div>`;

    bodyEl.innerHTML =
      `<p style="font-weight:800;color:var(--ink-soft)">Dein Schatz: 🪙 ${s.coins} Taler</p>` +
      section("🎀 Zubehör zum Anziehen", "acc", PH.SHOP.acc, (id) => s.equippedAcc.includes(id)) +
      section("💇 Mähnen-Salon", "manes", PH.SHOP.manes, (id) => s.mane === id, true) +
      section("🗺️ Ausflugsorte", "themes", PH.SHOP.themes, (id) => s.theme === id);

    bodyEl.querySelectorAll(".shop-item").forEach((btn) => {
      btn.addEventListener("click", () => PH.buyOrToggle(btn.dataset.kind, btn.dataset.id));
    });
  };
})();
