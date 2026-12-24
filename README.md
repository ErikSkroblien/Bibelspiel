<div align="center">

# 📖✨ Bibelspiel – Leiterspiel mit Bibelfragen ✨📖

**Ein Brettspiel im Browser für Familie, Gemeinde, Jugendgruppe und Kinderstunde**

[![Jetzt spielen](https://img.shields.io/badge/▶️_Jetzt_spielen-GitHub_Pages-2ea44f?style=for-the-badge)](https://DEINNAME.github.io/bibelspiel/)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Kostenlos](https://img.shields.io/badge/Preis-kostenlos-blue?style=for-the-badge)

</div>

---

## 🎲 Worum geht's?

Würfeln, Felder hüpfen und Bibelfragen beantworten. Mit **Leitern** 🪜 geht es nach oben, auf **Rutschen** 🛝 geht es wieder zurück. Wer zuerst das Ziel auf **Feld 66** erreicht, gewinnt! 🏆

> 💡 66 Felder, so viele, wie die Bibel Bücher hat.

---

## ✨ Features

| | Funktion |
|---|---|
| 🧍‍♂️ | Mehrere Spielfiguren in 3D-Optik |
| 🦘 | Figuren hüpfen sichtbar Feld für Feld |
| 🪜 | Leitern bringen dich schnell nach vorne |
| 🛝 | Rutschen schicken dich zurück |
| ❓ | Bibelfragen bei jedem Zug |
| 🔁 | Bei richtiger Antwort darfst du nochmal würfeln |
| 👀 | Gesamtansicht: Alle Figuren sind immer zu sehen |
| 🎵 | Eigenkomponierte Lobpreis-Instrumentalmusik mit Ein/Aus-Schalter und Lautstärkeregler |
| 📱 | Läuft direkt im Browser, ohne Installation |

---

## 🚀 Spielen

### 🌐 Online
👉 **[DEINNAME.github.io/bibelspiel](https://DEINNAME.github.io/bibelspiel/)**

### 💻 Lokal
1. 📥 Repository herunterladen (**Code → Download ZIP**)
2. 📂 Entpacken
3. 🖱️ `index.html` doppelklicken, fertig!

---

## 🕹️ Spielanleitung

1. 👥 Spieler und Figuren auswählen
2. 🎲 Würfeln
3. 🦘 Die Figur hüpft vorwärts
4. ❓ Frage beantworten:
   - ✅ **Richtig:** nochmal würfeln
   - ❌ **Falsch:** der nächste Spieler ist dran
5. 🪜 Auf einer Leiter geht es nach oben, 🛝 auf einer Rutsche nach unten
6. 🏁 Wer zuerst das Ziel erreicht, gewinnt!

---

## 📁 Projektstruktur

```
bibelspiel/
├── 📄 index.html     # Das komplette Spiel
└── 📘 README.md      # Diese Datei
```

---

## 🧪 Browser-Test

Voraussetzungen: Node.js 20 oder neuer, npm, Python 3 und eine WebGL-fähige Umgebung.

```sh
npm ci
npx playwright install chromium
npm test
```

Der Test lädt Three.js wie das Spiel vom CDN, startet acht Spieler und prüft gerenderte WebGL-Bilder während und nach der Bewegung sowie den nächsten Spielzug. Video, Frame-Daten und Browsermeldungen liegen in `test-results/`. Für eine bereits installierte Chromium-Version kann `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` gesetzt werden. Bei fehlendem CDN-Zugriff kann mit `PLAYWRIGHT_LOCAL_THREE=1 npm test` dieselbe angepinnte Three.js-Version aus dem npm-Paket getestet werden; dies prüft **nicht** die CDN-Erreichbarkeit.

Ergebnis vom 24.12.2026 auf dem Merge-Commit `fcac3ea`: Der lokale Three.js-Lauf bestand (1 Test, Chromium mit Software-WebGL). Der reguläre CDN-Lauf schlug fehl, da `cdn.jsdelivr.net` nicht aufgelöst werden konnte; er wurde nicht als bestanden gewertet. Zusätzlich scheiterten die vorhandenen Cloudflare-Analytics-Anfragen an der DNS-Auflösung; der Browser meldete Three.js-Deprecation- und WebGL-ReadPixels-Warnungen.

---

## 🛠️ Selbst veröffentlichen (GitHub Pages)

1. 🍴 Repository forken oder neu anlegen
2. ⬆️ `index.html` hochladen
3. ⚙️ **Settings → Pages → Deploy from a branch → `main` / `root`**
4. ⏳ 1–2 Minuten warten, dann ist das Spiel online 🎉

---

## 🎼 Musik

Die Lobpreis-Instrumentalmelodie wird eigens für das Spiel direkt im Browser erzeugt. Es werden keine externen Musikdateien oder Aufnahmen eingebunden. Ein/Aus-Schalter und Lautstärke lassen sich im Spiel einstellen.

---

## 🙏 Mitmachen

Ideen für neue Fragen, Fehler gefunden oder Verbesserungsvorschläge?
👉 Erstelle gerne ein **[Issue](../../issues)** oder einen **Pull Request**!

---

<div align="center">

**Mit ❤️ gemacht – viel Spaß beim Spielen!** 🎲📖

*„Dein Wort ist meines Fußes Leuchte und ein Licht auf meinem Wege.“ – Psalm 119,105 (Luther 1912)*

</div>