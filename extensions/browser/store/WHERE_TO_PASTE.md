# Wohin die Store-Texte kopieren?

Nutzer-Beschreibung (Chrome / Edge / Firefox Store-Eintrag):
- Kurz: [`listing-short-de-DE.txt`](listing-short-de-DE.txt) · [`listing-short-en-US.txt`](listing-short-en-US.txt) — Chrome-Zusammenfassung 132, AMO 250
- Lang: [`listing-full-de-DE.txt`](listing-full-de-DE.txt) · [`listing-full-en-US.txt`](listing-full-en-US.txt)
- What’s new kurz: [`whatsnew-de-DE.txt`](whatsnew-de-DE.txt) · [`whatsnew-en-US.txt`](whatsnew-en-US.txt)
- What’s new ausführlich: [`whatsnew-long-de-DE.txt`](whatsnew-long-de-DE.txt) · [`whatsnew-long-en-US.txt`](whatsnew-long-en-US.txt)
- Promo X: [`promo-x-de.txt`](promo-x-de.txt) · [`promo-x-en.txt`](promo-x-en.txt) — max. 280 Zeichen

Grafiken (Chrome Web Store und Edge; AMO nutzt keine Promo-Kacheln):
- Kleine Promo-Kachel 440×280: [`alberich-companion-small-440x280.png`](alberich-companion-small-440x280.png)
- Marquee 1400×560: [`alberich-companion-marquee-1400x560.png`](alberich-companion-marquee-1400x560.png)
- Screenshot 1280×800 (Edge, auch Chrome): [`alberich-companion-edge-screenshot-1280x800-de.png`](alberich-companion-edge-screenshot-1280x800-de.png) · [`…-en.png`](alberich-companion-edge-screenshot-1280x800-en.png) — neutrale Beispiel-Mailseite + echte Seitenleiste (Edge-Paket 1.0.26, Test-Tafel); `make_edge_screenshot.mjs`
- Sprachneutral (ohne Tagline). Erzeugt mit `python3 store/make_feature_graphics.py` aus der Play-Feature-Grafik der Android-App.

Reviewer-Notes (nicht öffentlich):
- `REVIEWER_NOTES_de.txt` — deutsch
- `REVIEWER_NOTES_en.txt` — englisch (Chrome / AMO)
- `REVIEWER_NOTES_edge-en.txt` — englisch, Edge-Zertifizierung (max. 2000 Zeichen)
- `REVIEWER_NOTES_edge-de.txt` — deutsch, Edge-Zertifizierung (1981 Zeichen)

---

## Firefox (addons.mozilla.org)

1. Einloggen auf https://addons.mozilla.org/developers/
2. Extension → **Version hochladen** / neue Version
3. Im Einreichungs-Wizard bzw. unter der Version:
   - **Notes for reviewers** / **Anmerkungen für Prüfer**
4. Inhalt von `REVIEWER_NOTES_en.txt` (oder DE) einfügen

Zusätzlich sinnvoll:
- **Privacy Policy:** kurze Seite oder Text „No data collection; all processing is local.“
- **Beschreibung** (DE): `listing-full-de-DE.txt`  
- **Kurzbeschreibung** (DE): `listing-short-de-DE.txt`

---

## Chrome Web Store (Chrome)

1. https://chrome.google.com/webstore/devconsole
2. Item auswählen → **Paket** / neue Version
3. Beim Einreichen bzw. unter **Store-Eintrag**:
   - **Notes from the developer** / **Anmerkungen für den Prüfer**  
     (engl. UI oft: *„Notes for reviewers“* im Submission-Flow)
4. `REVIEWER_NOTES_en.txt` einfügen

Falls das Feld nur bei **erster Einreichung** oder **Review-Rückfrage** sichtbar ist: in der Antwort-E-Mail an Google denselben Text verwenden.

---

## Microsoft Edge Add-ons

1. https://partner.microsoft.com/dashboard (Partner Center) → Edge-Erweiterungen
2. Produkt → **Pakete** / Submission
3. Bereich **Notes for certification** / **Notes to testers** / **Zertifizierungshinweise**
4. [`REVIEWER_NOTES_edge-en.txt`](REVIEWER_NOTES_edge-en.txt) einfügen (Englisch, unter 2000 Zeichen)

---

## Tipp

- **Englisch** für AMO + Chrome + Edge (Reviewer-Teams oft EN).
- Deutsch zusätzlich in die **deutsche Store-Beschreibung** für Nutzer, nicht zwingend in die Reviewer-Notes.
