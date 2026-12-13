# Changelog – Alberich Mail Companion

## 1.0.21

- **Darstellung nach Markenstandard 1.2** (13.12.2026), wie die Web-App: Hauptaktion flach `#d97706` mit dunkler Schrift; Konturen von Feldern und Zweitbuttons mindestens 3 : 1 (Popup, Import-, Ergebnis- und Kurier-Fenster); Fußzeile und leere Sitzungswerte lesbar; einheitlicher Tastaturfokus (3 px Blau `#38bdf8`).
- Kopf: Sprache, Hilfe und Einfach/Profi mindestens 24 × 24 px, Schrift 12 px.
- Auswahl in der Aktionsfarbe; „Kurier an“ türkis wie im Web statt rot. Statusfarben und Links wie im Web.
- Import-Fenster: „Fertig“ ist Zweitaktion, „Datei wählen …“ bleibt die einzige gefüllte Aktion.
- Fußzeile ohne Kampagnen-Hashtag.
- **Replay wie Web 70 (Backlog 0p):** `shared/crypto/modern-v3.js` byte-gleich mit Web 70 (`replayed`-Flag statt Fehler `modern.replay`). `modern-ops.js`, `timebook-ops.js`, `timebook-search.js`, `timebook-session.js` reichen einen Replay-Cache durch, auch im Pfad „V3 gehärtet“ (Dateien gleich mit dem Browser-Companion, einzeln kopiert, `sync-shared.sh` nicht benutzt). Das Hintergrundskript hält die Liste im Arbeitsspeicher, solange Thunderbird läuft (Epoche | Message-ID, kein Text, höchstens 512); das Popup zeigt bei einer schon entschlüsselten Nachricht den Klartext plus Info-Zeile.
- Hinweis zum Vorstand: Vor 1.0.21 hat der Companion gar keinen Replay-Cache übergeben; der Fehler `modern.replay` trat nie auf. Die Angabe in 1.0.20 war insofern ungenau.
- Rundtest Companion ↔ Web 70 (gehärtete Tafel) grün. Keine Änderung an Nachrichtenformat, Schrittregel, MAC, HKDF oder Berechtigungen. `modern-session.js` bleibt außerhalb des XPI.

Folgt der lokalen **1.0.20** (nie hochgeladen); ATN bleibt **1.0.18**.

## 1.0.20

- Versionsspiegel zur Web-Revision 70 (12.12.2026). Keine Funktionsänderung gegenüber 1.0.19: Oberfläche Einfach | Profi, Tafel-Import (`.alb3cb2`/JSON), Nachrichtenformat und Cipher-Kern unverändert.
- `codebook-generate.js` gibt es im XPI nicht. `modern-v3.js` bleibt auf dem Stand von 1.0.19: Ein Replay einer bereits gelesenen Nachricht ist hier weiter ein Fehler (`modern.replay`), im Web seit Revision 70 nur noch ein Hinweis. Rundtest Web 70 ↔ TB offen.
- Store-Texte nennen jetzt Web-Revision 70.

Folgt der lokalen **1.0.19** (nie hochgeladen); ATN bleibt **1.0.18**.

## 1.0.19

- **Ansicht „Einfach | Profi“** wie Web-Revision 69. Regler oben im Popup, gespeichert als `alberichCompanion.uiLevel`. Erstinstallation → Einfach; vorhandene Tafel oder Kurier ohne Wahl → Profi mit einmaligem Hinweis.
- Einfach: Statuszeile (grün/gelb/rot) mit Countdown und Prüfwort, „Mail verschlüsseln“ / „Mail entschlüsseln“, Ort-Hinweis, Fehlertexte im Alltagston, Hilfe in drei Schritten. Kurier, Tag-Auswahl, Sitzungsblock, Demo-Tafel nur in Profi. Wechsel nach Einfach schaltet den Kurier aus; Tagesschlüssel folgt dem heutigen Tag (Alberich-Schlüsselzeit).
- Import-Fenster in Einfach: ein Dateiknopf für `.alb3cb2` und JSON (Erkennung am Inhalt), danach Monat und Prüfwort, „Tafel entfernen“, Link zum Erstellen auf alberich.pro. Ergebnis-Tab in Einfach ohne Spruchschlüssel/Kopfgruppe.
- **Prüfwort gehärteter Tafeln wie im Web:** `XXXX-XXXX-XXXX` (erste 12 Hex-Zeichen, groß). Vorher `xxxxxxxx…xxxx`.
- Eingabegrenzen aus Web 69 (`shared/crypto/limits.js`, `modern-v3.js`); `cipher-engine.js` auf Web-Stand (Ring der Griechenwalze). Nachrichtenformat unverändert, Rundtest Web ↔ TB grün.
- Badge: „!“ auch bei Demo-Tafel und Tafel aus anderem Monat; Text DE/EN statt fest „JSON laden“.
- „Codebook laden“ → „Schlüsseltafel laden“. Neues Logo im Kopf (Icon-Dateien schon in den Quellen). Manifest-Beschreibung neu.
- Fehlertexte für beschädigte Tafeln und Geheimtexte (vorher interne Namen wie `limits.cipher`, `timebook.err.month`, `cbqr2.err.packageDigest`); in Einfach ein Satz („Diese Datei ist keine gültige Schlüsseltafel …“, „Text noch unvollständig …“). Auch Import-Fehler laufen jetzt durch die Einfach-Zuordnung.
- Kurier-Rückfrage: Knöpfe zeigten „courier.confirmYes“ / „courier.confirmNo“ (Texte fehlten seit 1.0.18). Jetzt „Ja“ / „Nein“ (EN „Yes“ / „No“). Der Selbsttest prüft jetzt alle Text-Schlüssel aus HTML und JS.
- Neu: `shared/ui-level.js`, `tests/ui-level-selftest.mjs` (außerhalb des XPI).

Folgt der veröffentlichten **1.0.18**.

## 1.0.18

- Packaging: ungenutzte `shared/timebook/modern-session.js` nicht mehr im XPI (ATN 1.0.17)
- `sync-shared.sh` und `pack-xpi.sh` schließen die Datei aus; Packer prüft JS-Erreichbarkeit
- Funktion unverändert zu 1.0.17 (V3 gehärtet). Cipher-Kern unverändert.

Folgt der auf ATN abgelehnten **1.0.17**.


## 1.0.17

- V3 gehärtet: Import `.alb3cb2`, Slot folgt der Alberich-Schlüsselzeit (UTC+1)
- MAC-first beim Empfang; MK-Register und Sende-Wasserzeichen (fail-closed)
- JSON bleibt Tagesschlüssel. Kein Live-QR, kein Erzeugen.
- AGPL-3.0-only in Info, `LICENSE` im Paket

Folgt der veröffentlichten **1.0.16**.

## 1.0.16

- Add-on-Name vollständig auf **Alberich Mail Companion** vereinheitlicht.
- Alte Thunderbird-Nennung aus der Produktbezeichnung, UI-Tagline, Store- und Reviewer-Texten entfernt.
- Build-/Paketname auf `alberich-mail-companion-1.0.16.xpi` umgestellt.

## 1.0.15

- Add-on-Name: Alberich Mail Companion (Mozilla-Markenformat)
- XPI ohne ungenutzte Dateien (`shared/tests/`, `messages-de.js`, Legacy-`demo-codebook.json`)
- Permission `clipboardRead` entfernt; Einfügen bleibt ein Textfeld. `clipboardWrite` bleibt (Kopieren im Klartext-Tab)
- Statuszeile: Tafelwort und Monatsabweichung (fehlende i18n-Keys)

Folgt der auf ATN abgelehnten **1.0.14**.

## 1.0.14

- Tafeltags-`epoch` wie Web/Android — ALBV-Sprüche von der Website wieder entschlüsselbar

Folgt der veröffentlichten **1.0.13**.

## 1.0.13

- V3-Authentisierung bindet die Grundstellung (`ground:`); Endwalzen-Fallback ist ein 3-Zyklus
- Golden Vector wie Web Revision 47; ALBV-Sprüche von 1.0.12 scheitern am MAC

Folgt der veröffentlichten **1.0.12**.

## 1.0.12

- Modern nur noch mit freier Endwalze und Kerben auf der Tafel (ALBV)
- Kurier-Längenhinweis: ohne Kurier ignorierbar
- Tagesanzeige PERM statt Bruno/Caesar bei Format-3-Tafeln

Folgt der veröffentlichten **1.0.11**.

## 1.0.11

- Modern: Tafel formatVersion 3, Telegramm ALBV + Prüfgruppe
- Nur Modern-Pfad (keine Legacy-Tafel als Tagesschlüssel)

Folgt der veröffentlichten **1.0.10**.
