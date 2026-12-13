# Changelog – Alberich Companion (Chrome / Edge / Firefox)

## 1.0.28

- **Darstellung nach Markenstandard 1.2** (13.12.2026), wie die Web-App: Hauptaktion flach `#d97706` mit dunkler Schrift; Konturen von Feldern und Zweitbuttons mindestens 3 : 1; Fußzeile und leere Sitzungswerte lesbar (vorher 2,1–2,5 : 1); einheitlicher Tastaturfokus (3 px Blau `#38bdf8`, vorher am Textfeld unterdrückt).
- Kopf: Sprache, Hilfe und Einfach/Profi mindestens 24 × 24 px, Schrift 12 px. Titel „Alberich“, darunter „Alberich Companion“.
- Auswahl (Senden/Empfangen, Kurier aus) in der Aktionsfarbe; „Kurier an“ türkis wie im Web statt rot. Statusfarben und Links wie im Web.
- Einfach: „Schlüsseltafel laden“ ist gefüllt, solange keine gültige Tafel geladen ist (wie im Mail Companion).
- Fußzeile ohne Kampagnen-Hashtag.
- **Replay wie Web 70 (Backlog 0p):** `shared/crypto/modern-v3.js` byte-gleich mit Web 70 (`replayed`-Flag statt Fehler `modern.replay`). `modern-ops.js`, `timebook-ops.js`, `timebook-search.js`, `timebook-session.js` reichen einen Replay-Cache durch, auch im Pfad „V3 gehärtet“. Die Seitenleiste hält den Cache im Arbeitsspeicher, solange sie offen ist (Epoche | Message-ID, kein Text), und zeigt bei einer schon entschlüsselten Nachricht den Klartext plus Info-Zeile (Profi `modern.replay`, Einfach `simple.error.replay`). Rechtsklick-Entschlüsseln bleibt ohne Hinweis.
- Hinweis zum Vorstand: Vor 1.0.28 hat der Companion gar keinen Replay-Cache übergeben; der Fehler `modern.replay` war im Kern vorhanden, trat aber nie auf. Die Angabe in 1.0.27 („Replay ist hier weiter ein Fehler“) war insofern ungenau.
- Tests: Selbsttest um Replay-Fall ergänzt; Rundtest Companion ↔ Web 70 (Tagesschlüssel über Goldvektor, gehärtete Tafel über Web-Suche und Web-Kern) grün.
- Keine Änderung an Nachrichtenformat, Schrittregel, MAC, HKDF oder Berechtigungen.

Folgt der lokalen **1.0.27** (nie hochgeladen); öffentlich bleibt **1.0.25**.

## 1.0.27

- Versionsspiegel zur Web-Revision 70 (12.12.2026). Keine Funktionsänderung gegenüber 1.0.26: Oberfläche Einfach | Profi, Tafel-Import (`.alb3cb2`/JSON), Nachrichtenformat und Cipher-Kern unverändert.
- `codebook-generate.js` gibt es im Companion nicht. `modern-v3.js` bleibt auf dem Stand von 1.0.26: Ein Replay einer bereits in der Sitzung gelesenen Nachricht ist hier weiter ein Fehler (`modern.replay`), im Web seit Revision 70 nur noch ein Hinweis. Rundtest Web 70 ↔ Browser offen.
- Store-Texte nennen jetzt Web-Revision 70.

Chrome, Edge, Firefox.

Folgt der lokalen **1.0.26** (nie hochgeladen); öffentlich bleibt **1.0.25**.

## 1.0.26

- **Ansicht „Einfach | Profi“** wie Web-Revision 69 und Mail Companion 1.0.19. Regler oben in der Seitenleiste, gespeichert als `alberichCompanion.uiLevel`. Erstinstallation → Einfach; vorhandene Tafel oder Kurier ohne Wahl → Profi mit einmaligem Hinweis.
- Einfach: Statuszeile (grün/gelb/rot) mit Countdown und Prüfwort, „Schlüsseltafel laden“ (ein Knopf für `.alb3cb2` und JSON, Erkennung am Inhalt), „Entfernen“, ein Textfeld mit „Verschlüsseln“ / „Entschlüsseln“, Beschriftung nach Inhalt, Alltagstexte bei Fehlern, Hilfe in vier Schritten. Kurier, Tag-Auswahl, Rollen, Sitzungsblock, Demo-Tafel nur in Profi. Wechsel nach Einfach schaltet den Kurier aus; Tagesschlüssel folgt dem heutigen Tag.
- **Rechtsklick:** Fehler nicht mehr als „Err“/„Key?“/„Kur?“, sondern Badge „!“ und Meldung im Klartext in der Seitenleiste (Ereignis ohne Text in `storage.session`). Ergebnistext wird nicht mehr in `storage.session` abgelegt (`lastResult`); Firefox legt bei gescheiterter Zwischenablage nichts mehr ab (`lastClipboardFallback`, notfalls `storage.local`).
- **Prüfwort gehärteter Tafeln wie im Web:** `XXXX-XXXX-XXXX`.
- Kern an Web 69 angeglichen: Eingabegrenzen (`shared/crypto/limits.js`, `modern-v3.js`), `cipher-engine.js`. Nachrichtenformat unverändert, Rundtest Web ↔ Browser grün.
- Fehlertexte für beschädigte Tafeln und Geheimtexte (vorher interne Namen wie `limits.cipher`, `timebook.err.month`). Der Selbsttest prüft alle Text-Schlüssel aus HTML und JS.
- Altes, nirgends verknüpftes `popup/` (Chrome/Edge) und `shared/messages-de.js` entfernt; `pack-zips.sh` verweigert Reste.
- „Info“ → „Hilfe“. Neues Logo im Kopf. Toolbar-Titel DE/EN über `_locales` (`actionTitle`). Manifest-Beschreibung neu. Überzähliges „>“ im Info-Text entfernt.
- Neu: `shared/ui-level.js`, `shared/tests/ui-level-selftest.mjs` (nicht im ZIP).

Chrome, Edge, Firefox.

Folgt der veröffentlichten **1.0.25**.

## 1.0.25

- V3 gehärtet: Import `.alb3cb2`, Slot folgt der Alberich-Schlüsselzeit (UTC+1), Pin vor Uhr
- MAC-first beim Empfang; MK-Register und Sende-Wasserzeichen (fail-closed)
- JSON bleibt Tagesschlüssel. Kein Live-QR, kein Erzeugen.
- AGPL-3.0-only in Info, `LICENSE` im Paket, `THIRD_PARTY.md` ohne OSS-Absage

Chrome, Edge, Firefox.

Folgt der veröffentlichten **1.0.24**.

## 1.0.24

- Tafeltags-`epoch` wie Web/Android — ALBV-Sprüche von der Website wieder entschlüsselbar

Folgt der veröffentlichten **1.0.23**.

## 1.0.23

- V3-Authentisierung bindet die Grundstellung (`ground:`); Endwalzen-Fallback ist ein 3-Zyklus
- Golden Vector wie Web Revision 47; ALBV-Sprüche von 1.0.22 scheitern am MAC

Folgt der veröffentlichten **1.0.22**.

## 1.0.22

- Modern: Tafel formatVersion 3, Telegramm ALBV + Prüfgruppe, Golden Vector wie Web
- Nur Modern-Pfad (keine Legacy-Tafel als Tagesschlüssel)

Folgt der veröffentlichten **1.0.21**.
