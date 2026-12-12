# Changelog – Alberich Web

Format: Version **X.Y (Revision N)**

## 1.0 (Revision 70) — lokal, 12. Dezember 2026

- **`V3_WEAK_CYCLE_CLASS_V1`** (Generatorregel V1, kein Protokollwechsel): Jedes neu gezogene Lückenfüller-Tripel (Monatstafel, V3 gehärtet, „Zufällig“, Endwalze ohne gültige Kerben) wird geprüft. Ein `WEAK`-Tripel (kleinste Vierwalzenperiode ≤ 4096) wird als Ganzes neu gezogen, höchstens 64 Versuche, dann fail-closed (`modern.weakCycleExhausted`, DE/EN). Von Hand eingegebene Kerben, Import, Ver- und Entschlüsseln prüfen nicht; alte Tafeln bleiben gültig. Neu: `js/v3-weak-cycle-class.js` und `js/tests/v3-weak-cycle-class-selftest.js` (2000 Laborvektoren, Referenzbeispiele, Abbruch, alte `WEAK`-Tafeln) in `run-all.sh`. Golden-Hashes in `reference/cbqr2-golden.json` und der Timebook-Fingerprint März 2026 neu erzeugt, identisch mit Android.
- **Replay nur noch als Hinweis** (kein Protokollwechsel): Eine bereits in dieser Sitzung entschlüsselte Message-ID wird nicht mehr blockiert. Der Klartext kommt wie gewünscht, dazu erscheint eine Info-Zeile (Profi: `modern.replay`, Einfach: Alltagstext). Der Sitzungscache (max. 512, nur RAM) wird jetzt auch im Tafelpfad „V3 gehärtet“ verwendet. Eigenes letztes Telegramm und derselbe Text im Feld zählen weiter nicht als Wiederholung. `js/modern-v3.js` liefert dafür `replayed` statt eines Fehlers; Schrittregel, MAC, HKDF und Formate unverändert. Tests in `modern-v3-selftest.js` und `timebook-selftest.js` angepasst.
- Revisionssprung **69 → 70**: Die beiden Punkte oben lagen am 12.12. bereits im Quellbaum, aber noch unter der 69er-Kennung. Oberfläche (Einfach | Profi), Tafeln, Formate und Cipher-Kern unverändert. Cache-Bust `styles.css?v=70` / `js/app.js?v=70` / i18n `?v=22`, Icon `assets/icon.png?v=70`. Nicht hochgeladen.

## 1.0 (Revision 69) — lokal, 6. Dezember 2026

- Neuer Regler **Einfach | Profi** oben rechts. Erstbesuch startet in Einfach. Wer schon Einstellungen hat, bleibt in Profi und bekommt einmal einen Hinweis. Die Wahl wird gespeichert, `?simple` und `?pro` setzen sie per Link.
- **Einfach** ist reines Modern V3: Statuszeile zur Schlüsseltafel, Verschlüsseln/Entschlüsseln, „Dein Text“, Ergebnis mit Kopieren und Teilen, „So geht's“ und ein Hinweis auf das Thunderbird-Add-on. Kurier, historische Enigma, Walzen, Steckerbrett, Sitzungsblock (ALBV bis Prüfgruppe) und alle Tafel-Optionen sind ausgeblendet, nicht entfernt.
- Ohne eigene Schlüsseltafel warnt Einfach sichtbar: Der öffentliche Demo-Schlüssel ist für jeden lesbar. Verschlüsseln bleibt zum Ausprobieren erlaubt.
- Schlüsseltafel-Dialog in Einfach: erstellen (fest V3 gehärtet, 4 Stunden), als Datei speichern, QR zeigen, laden (Datei, Kamera), Prüfwort zum Vergleichen, Not-Aus. Volle Textfelder werden nach Rückfrage geleert statt den Dialog zu sperren. Mehrere Netze heißen dort „Kontaktgruppe“.
- Einfache Fehlermeldungen in Einfach (andere Tafel, unvollständiger Text, kein Alberich-Text). Profi behält die genauen Meldungen.
- Kurzanleitung in Einfach: drei Schritte. Die sieben Kapitel bleiben in Profi.
- Einfach zeigt die aktive **Kontaktgruppe** oben in der Statuszeile („wechseln“ öffnet die Auswahl). Im Tafel-Dialog lassen sich Gruppen wählen, hinzufügen und umbenennen. Erstellen und Laden nennen die Zielgruppe („Wird gespeichert in: …“). Eine leere Gruppe fällt auf den Demo-Schlüssel mit Warnung zurück, nicht auf den Schlüssel einer anderen Gruppe. Tafel entfernen und Gruppe löschen bleiben in Profi.
- Netze/Kontaktgruppen: höchstens **10** statt 5 (`MAX_NETWORKS`, beide Ebenen). Android bleibt vorerst bei 5.
- Beide Ebenen: „Als Datei speichern“ statt „JSON speichern“/„Binärdatei speichern“ (Tooltip nennt Format und Zweck), „Schlüsseltafel erstellen“, „Modern (empfohlen)“ und „Traditionell (historische Enigma)“. Profi hat im Kopf den Knopf „Einstellungen“; der Dialog ist nicht mehr nur über die Walzenstellung erreichbar.
- Neu: `js/ui-level.js` (ohne DOM) und `js/tests/ui-level-selftest.js` in `run-all.sh`.
- Cache-Bust `styles.css?v=69` / `js/app.js?v=69` / i18n `?v=21`, Icon `assets/icon.png?v=69` (neues Logo). Cipher-Kern, Formate und Speicherstruktur unverändert. Nicht hochgeladen.

## 1.0 (Revision 68) — lokal, 14. November 2026

- Manuelle Ringstellung: der erste Buchstabe (Zusatzwalze) geht in die Maschine, nicht nur in Anzeige und Export.
- Dieselbe Ringstellung speist Verschlüsselung und Prüfgruppe. Beim Laden gewinnt die sichtbare Ringstellung, wenn sie einem gespeicherten Zusatzwalzen-Ring widerspricht.
- Ältere Nachrichten, die mit einem stillen anderen ersten Buchstaben entstanden sind (meist E), öffnen sich mit der angezeigten Ringstellung nicht mehr. Diesen Buchstaben einsetzen. Keine automatische Rückrechnung.
- Schlüsseltafel, Schlüssel-QR, Timebook, Zufällig und Grundstellung waren nicht betroffen.
- Cache-Bust `styles.css?v=68` / `js/app.js?v=68` / i18n `?v=20`. Cipher-Kern unverändert. Nicht hochgeladen.

## 1.0 (Revision 67) — lokal, 26. September 2026

- Codebook-Korrekturen: leere Netze sperren Ausgabe; Copy/Share bindet die angeklickte Nachricht vor asynchroner Speicherung; keine Geheimtext-QR-Ausgabe von Klartext.
- `hidden` bleibt trotz Flex/Grid wirksam. Gehärtete Tafeln zeigen ihren Vergleichswert. Import/Heute verwenden UTC+1 ganzjährig.
- „Kurzes Intervall“ und sachliche Modern-Beschreibung in DE/EN; keine pauschale Sicherheitsgarantie.
- Eigenständige Browser-/Android-Austauschprozeduren, öffentliche Fixtures, Familienanleitung, README und Produktionsreview.
- Cache-URLs: App/CSS 67, i18n 19. Gefüllten Cache mit erhaltener Tafel lokal simuliert geprüft; Host-Header vor echtem Upload separat prüfen.
- Cipher/Codecs und Drittanbieterbibliotheken unverändert. Keine Veröffentlichung. Details: [Produktionsreview](docs/PRODUCTION_REVIEW_2026-09-26.md).

Die frühere NKB-Prüfung ist separat als historischer Nachweis dokumentiert.

## 1.0 (Revision 66)

- Schlüsseleinstellung exportieren und Schlüssel kopieren folgen dem gerade gesetzten V3-Satz, auch beim Stundenwechsel
- Heute neben Tag der Tafel; der Umschalter folgt der Tafel des gewählten Netzes
- Tag der Tafel zeigt den Tag des gesetzten V3-Satzes
- Cache-Bust `styles.css?v=66` / `js/app.js?v=66` / i18n `?v=18`

Folgt **1.0 (Revision 65)**.

## 1.0 (Revision 65)

- Kurz erklärt: 24 Stunden · Einfach vs. V3 · Tagesschlüssel (gleicher Takt, Live-QR/MEZ vs. JSON/Standbild)
- Netze: gehärtete Tafel zeigt Monat + Fingerprint (nicht Legacy-Tafelwort); Scan setzt fehlendes Monatslabel
- Live-QR: während MUR-Empfang voller Frame und kürzerer Takt (1-Stunden-Tafeln)
- Speichern: Quota-/Schreibfehler sichtbar statt still
- Gehärtete Tafeln: Binärdatei (.alb3cb2) importieren und speichern, analog JSON beim Tagesschlüssel
- Cache-Bust `styles.css?v=65` / `js/app.js?v=65` / i18n `?v=17`

Folgt **1.0 (Revision 64)**.

## 1.0 (Revision 64)

- V3 gehärtet: Aktuelle Walzenstellung folgt dem Zeitslot (Walzen, Endwalze, Lagecode, Kerben, Stecker)
- Begonnene Nachricht bleibt auf dem gepinnten Slot; neue Nachrichten nutzen den Uhr-Schlüssel
- Endwalze zeigt die 26-Buchstaben-Verdrahtung statt PERM
- Cache-Bust `styles.css?v=64` / `js/app.js?v=64`

Folgt **1.0 (Revision 63)**.

## 1.0 (Revision 63)

- Walzenstellung: Hinweis auf aktive Lückenfüller-Kerben L/M/R, wenn V3-Kerben gesetzt sind
- Cache-Bust `styles.css?v=63` / `js/app.js?v=63`

Folgt **1.0 (Revision 62)**.

## 1.0 (Revision 62)

- Hauptseite: Badge „V3 gehärtet“ mit laufender Restzeit bis zum Schlüsselwechsel
- Cache-Bust `styles.css?v=62` / `js/app.js?v=62`

Folgt **1.0 (Revision 61)**.

## 1.0 (Revision 61)

- V3 gehärtet: „Kurz erklärt“ zu Zeitslots, Alberich-Schlüsselzeit und 24 h / 4 h / 1 h
- Cache-Bust `styles.css?v=61` / `js/app.js?v=61`

Folgt **1.0 (Revision 60)**.

## 1.0 (Revision 60)

- Gehärtete Tafel: JSON importieren, QR-Bild laden und JSON speichern sichtbar, aber deaktiviert
- Transfer weiter nur über Kamera bzw. animierten QR
- Cache-Bust `styles.css?v=60` / `js/app.js?v=60`

Folgt **1.0 (Revision 59)**.

## 1.0 (Revision 59)

- Terminologie: „feste dünne Walze“ → „Griechenwalze“ (sichtbare Texte, Modern V3)
- Keine Änderung an Kryptographie, Feldnamen oder Formaten

Folgt **1.0 (Revision 58)**.

## 1.0 (Revision 58)

- Schlüsselgültigkeit: drei Optionskarten (24 h / 4 h Default / 1 h), ganze Karte klickbar
- Layout-only; Profil-IDs und Default unverändert
- Cache-Bust `styles.css?v=58` / `js/app.js?v=58`

Folgt **1.0 (Revision 57)**.

## 1.0 (Revision 57)

- V3 gehärtet: eigener Schlüsseltafel-Renderer (Tag → Zeitslot → vollständiger V3-Schlüssel)
- Keine UKW-/Dora-Spalten in der gehärteten Ansicht; Endwalze und Lückenfüller aus dem gespeicherten Slot-Key
- Legacy-CBQR1-Tafelansicht unverändert
- Cache-Bust `styles.css?v=57` / `js/app.js?v=57`

Folgt **1.0 (Revision 56)**.

## 1.0 (Revision 56)

- WEB V3 HARDENED RELEASE CANDIDATE (nicht Production Released)
- V3 gehärtet: Timebooks mit 24 h / 4 h (Default) / 1 h, Alberich-Schlüsselzeit MEZ/UTC+1
- Live-Pfad: Slot-Pin, MK-Reservation, Watermark vor Ausgabe, Rollback blockiert nur Senden
- Empfang: MAC-first über die Tafel, kein Slot wählen
- CBQR2 immer dynamisches MUR; CBQR1 bleibt statisch; Scanner erkennt beides
- P0.4 Weak-cycle rejection bleibt BLOCKED / Laboratory
- Cache-Bust `styles.css?v=56` / `js/app.js?v=56`
- Modern-V3-Cipher-Kern unverändert

Folgt **1.0 (Revision 52)**. Zwischenstände 53–55 waren interne Cache-Busts der W10-Verdrahtung.

## 1.0 (Revision 52)

- QR-Live-Scan für ältere Mobilgeräte/iPads optimiert
- Kamera versucht zuerst ein ausreichend hochauflösendes 4:3-Sensorbild, danach weiche High-Res- und kompatible Fallback-Profile
- Unterstützte Continuous-Focus-/Belichtungs-/Weißabgleich-Modi werden capability-basiert und fehlertolerant aktiviert
- Kamerazoom wird, falls steuerbar, auf den kleinsten Wert gesetzt, um den größtmöglichen Bildausschnitt zu erhalten
- jsQR priorisiert den sichtbaren Scanbereich und rotiert CPU-schonend zwischen enger ROI, sichtbarem Quadrat und Full-Frame-Fallback
- Wiederverwendeter Decode-Canvas und gecachter nativer BarcodeDetector reduzieren Allokationen und Initialisierungsaufwand
- Bildimport dekodiert bis 1800 px Kantenlänge; Live-Scan bis 1536 px ohne künstliches Upscaling
- Scanintervall von 280 ms auf 180 ms reduziert, ohne parallele Decoderläufe
- Gelber Scanrahmen an die primäre ROI angepasst
- Schlüsseltafel- und Kurier-QR verwenden weiterhin dieselbe Scan-Pipeline
- Cache-Bust `styles.css?v=52` / `js/app.js?v=52`
- Modern V3 unverändert

Folgt **1.0 (Revision 51)**.

## 1.0 (Revision 51)

- QR-Scan der Rückkamera nicht mehr gespiegelt (Tafel-QR und Kurier-QR)
- Vorschau entspricht dem Sensorbild; gelber Rahmen quadratisch
- Cache-Bust `styles.css?v=51` / `js/app.js?v=51` (CSS 7 Tage Cache)
- Modern V3 unverändert

Folgt **1.0 (Revision 50)**.

## 1.0 (Revision 50)

- Traditionell: Ringstellung der Griechenwalze gilt wie auf der historischen M4
- Ältere Traditional-Sprüche mit erstem Ringbuchstaben ≠ A entschlüsseln anders
- Handbuch unter `/manual/`; Footer, Kurzanleitung und Info verlinken dorthin
- Modern V3 unverändert

Folgt **1.0 (Revision 49)**.

## 1.0 (Revision 49)

- Live-V3 wieder mit Double-Step wie Revision 47 (Kaskade nur Research)
- Sprüche von 47/48 mit Double-Step wieder entschlüsselbar

Folgt **1.0 (Revision 48)**.

## 1.0 (Revision 48)

- Companion und Thunderbird nutzen dasselbe Tafeltags-`epoch` wie Web/Android
- Kurier-Überlänge: Hinweis, dass die Meldung ohne Kurier ignorierbar ist

Folgt **1.0 (Revision 47)**.

## 1.0 (Revision 47)

- V3-Authentisierung bindet die Grundstellung (`ground:` in `canonicalDayKey`)
- Endwalzen-Fallback ist ein fester 3-Zyklus, niemals involutorisch
- Setup: Datums-Dropdowns lesbar; Modern-Sitzungsleiste hat einen Kopier-Knopf
- Bestehende ALBV-Sprüche der Revision 46 scheitern am MAC; Telegrammform unverändert

Folgt **1.0 (Revision 46)**.

## 1.0 (Revision 46)

- Modern ist ein Verfahren (ehemals V3): freie Endwalze, Kerben auf der Tafel, Telegramm ALBV
- Kein V2-Ver-/Entschlüsseln mehr im Live-Pfad; Nur-Dora entfällt als Modern-Politik
- Kurier-Längenhinweis: ohne Kurier ignorierbar; Schlüssel-Export zeigt Kerben
- Hilfe/Store-Texte an den aktuellen Stand angeglichen

Folgt **1.0 (Revision 45)**.

## 1.0 (Revision 44)

- Modern V3: vierstufige Kaskade, freie Endwalzen-Permutation, unabhängige Lückenfüller auf der Tafel
- Base-26 V2 (ganze Nachricht als Integer, kein A–J an jeder zweiten Stelle)
- Prüfgruppe (HKDF-SHA-256 + HMAC-SHA-256), Message-ID, optionaler Replay-Cache
- Telegramm `ALBV` + Kopf + Message-ID + Körper + 20-Buchstaben-Prüfgruppe
- Codebook formatVersion 3; Legacy V1/V2 bleiben lesbar und werden nicht still als V3 gelesen
- Traditional unverändert; Modern V2 weiter entschlüsselbar

Folgt der online liegenden **1.0 (Revision 43)**.
