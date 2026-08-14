# 🦄 Ponyhorn v5

Ein kindgerechtes Pflegespiel im modernen Flat-2D-Stil: Kümmere dich um dein Fohlen,
sammle **Magie ✦** und erlebe, wie es sich Schritt für Schritt verwandelt —
bis hin zum **Sternen-Alicorn mit Flügeln**. 💫

Kindgerecht heißt hier: Das Pony kann **nie sterben** und nichts geht kaputt.
Wird es vernachlässigt, wird es nur traurig (oder bekommt einen kleinen Schnupfen,
den ein Kräutertee sofort heilt).

## Starten (Docker)

```bash
docker compose up -d --build
```

Dann im Browser öffnen: **http://localhost:8090**

Ohne Docker (nur zum Ausprobieren):

```bash
python3 -m http.server 8090 --directory public
```

## Entwicklungsstufen

**Fohlen → Pony (120 ✦) → Glitzerpony (320 ✦) → Einhorn (640 ✦) → Sternen-Alicorn (1200 ✦)**

Magie gibt es für gute Pflege, erfüllte Wünsche, Minispiele und Tagesaufgaben —
passiv nur, solange alle fünf Bedürfnisse (Futter, Pflege, Freude, Energie, Liebe)
über 60 liegen. Button-Spammen bringt nichts.

## Was das Spiel alles kann (v5)

- **Pflege:** 5 Bedürfnisse, Streicheln per Tipp aufs Pony, Futter-Menü mit
  6 Futtersorten, geheimes Lieblingsfutter, Bauchweh bei zu viel Süßem,
  Putz-Minispiel (übers Pony wischen), sichtbare Matschflecken & Fliegen,
  Schnupfen + Kräutertee, Wünsche, Träume beim Schlafen
- **Welt:** echter Tag-Nacht-Zyklus nach Uhrzeit, Wetter (Sonne, Wolken, Regen,
  Schnee) mit Regenbogen nach dem Regen, Jahreszeiten nach Datum, Glühwürmchen,
  Schmetterlinge, Vögel, Besucher-Tiere, Glücksklee, gemütliches Umherwandern
  mit Glitzerspur
- **Trolle! 🧌** Ab Einhorn-Stufe schleichen freche Trolle heran und wollen Taler
  stibitzen — ein Tipp auf den Troll feuert einen **Regenbogen-Laser aus dem Horn**
- **Spielplatz:** 5 Minispiele mit Highscores (Möhren-Regen, Seifenblasen,
  Hüpf-Lauf, Paar-Finder, Sternschnuppen) + freies Toben
- **Sammeln:** Taler-Währung, Shop mit anziehbarem Zubehör (Hut, Schleife,
  Halstuch, Blumenkranz, Brille, Krone), Mähnen-Salon mit 6 Farben,
  4 Ausflugsorte (Wiese, Strand, Berge, Wolkenland), 21 Erfolge,
  12 Sticker, Tagebuch, Statistik-Seite
- **Jeden Tag:** Tagesgeschenk mit Streak-Bonus, 3 Tagesaufgaben,
  Geburtstagsfeier alle 7 Tage, „Während du weg warst“-Zusammenfassung
- **Extras:** Freundschafts-Herzlevel 1–10, Persönlichkeiten (verspielt /
  verfressen / verschlafen), Zauber-Aktion mit Talerregen, Foto-Knopf (PNG),
  Spielstand-Export/-Import als Code, Pony-Fibel (Anleitung für Kinder),
  Umbenennen, Vollbild, Sound & sanfte Musik einzeln schaltbar

Der Spielstand liegt im `localStorage` des Browsers (Werte sinken auch offline
weiter, gedeckelt auf 8 Stunden). Ein v1-Spielstand wird automatisch übernommen.

*Psst: Wer nicht warten will, tippt einfach `magie` auf der Tastatur …*
