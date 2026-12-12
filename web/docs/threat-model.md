# Threat Model — Alberich Modern V3

Experimentelles Rotor-Kryptosystem. Kein Sicherheitsbeweis.
Kurier ist eine eigene Schicht und wird nicht mit der Chiffrierstärke
verrechnet.

## Ciphertext-only

**Goal:** Klartext oder Tagesschlüssel aus Telegrammen.
**Protected?** Rotorweg ohne Klartext ist historisch schwer; V3 vergrößert
den nominellen Schlüsselraum und entfernt den A–J-Crib von Base-26 V1.
**Not protected?** Periodensignale der Walzen, Längenleak, Stempel `ALBV`,
statistische Abweichungen. Keine AES-ähnliche Ciphertext-Zufälligkeit.
**Assumptions:** Angreifer sieht nur A–Z-Gruppen.
**Mitigation:** Offene Statistik in `research/`. Nicht als „unbrechbar“
verkaufen.

## Known plaintext

**Goal:** Tagesschlüssel oder Spruchschlüssel aus bekanntem Klartext.
**Protected?** Volle Kombination Rotor+Stecker+Endwalze+Kerben ist groß.
**Not protected?** Ist der Tagesschlüssel bekannt, fällt der
Spruchschlüssel in einem Header-Decrypt (4 Buchstaben). Cribs filtern
Kandidaten. Meet-in-the-Middle gegen Stecker/Endwalze bei bekanntem
Rotorweg.
**Assumptions:** Angreifer kennt Teile des Klartexts.
**Mitigation:** Messungen in `known-plaintext.mjs` / `partial-key-search.mjs`.
Grenzen dokumentieren, nicht kaschieren.

## Chosen plaintext

**Goal:** Maschine als Orakel nutzen.
**Protected?** Nicht das Designziel.
**Not protected?** Beliebige Klartexte bei bekanntem oder steuerbarem
Tagesschlüssel. Schrittfolge hängt nicht vom Klartext ab.
**Assumptions:** Angreifer kann Texte wählen lassen.
**Mitigation:** Kein Avalanche behaupten. Diffusion offen messen.

## Mehrere Nachrichten desselben Tages

**Goal:** Gemeinsamen Tagesschlüssel ausnutzen.
**Protected?** Jede Nachricht hat eigenen SK und eigene Message-ID.
Prüfgruppe bindet Header+Body+MID+Epoche.
**Not protected?** Dieselben Rotoren, Ringe, Stecker, Endwalze, Kerben
für die Dauer eines Zeitslots (24 h / 4 h / 1 h je nach Tafel).
Historische Multi-Message-Angriffe bleiben das relevante Modell.
**Assumptions:** Mehrere ALBV-Telegramme unter demselben vollen V3-Schlüssel.
**Mitigation:** Tafel bzw. Timebook. Kürzere Intervalle begrenzen die
Nachrichtenmenge unter demselben vollständigen Schlüssel. Das ist kein
Forward Secrecy und keine Post-Compromise Security.

## V3 gehärtet (Web, Release Candidate)

Zusätzlich zum bisherigen Modern-V3-Pfad:

- CSPRNG-Keygen je Slot, lokale Spruchschlüssel-Wiedervermeidung
- unabhängige zeitlich wechselnde vollständige V3-Schlüssel
- Rollback-Schutz für neue Sendesessions
- CBQR2 + MUR für die Tafelverteilung

Nicht behauptet: globale MK-Eindeutigkeit, mathematisch bewiesene
Sicherheit. Weak-Cycle-Ablehnung (P0.4: `V3_WEAK_CYCLE_CLASS_V1`, freigegeben am 12.12.2026, in Stufe 2 eingebaut) gilt nur für neu erzeugte Lückenfüller-Tripel; manuell eingegebene Kerben, importierte Tafeln und bestehende Sprüche werden nicht geprüft.

## Gestohlener Geheimtext

**Goal:** Lesen ohne Schlüssel.
**Protected?** Ohne Tagestafel kein MAC-Key und kein Rotorweg.
**Not protected?** Metadata, Länge, Wiederholungen, Beobachtung des QR.
**Assumptions:** Nur das Telegramm liegt vor.
**Mitigation:** Prüfgruppe verhindert stille Mutation, nicht das Lesen
bei gestohlener Tafel.

## Kompromittierter Messenger

**Goal:** Mithören oder Verändern im Transport.
**Protected?** Online-Gerät sieht bei Kurier nur Ciphertext. Prüfgruppe
erkennt Manipulation.
**Not protected?** Traffic-Metadata, Absender/Empfänger, Zeitpunkt.
**Assumptions:** Messenger-Betreiber ist neugierig oder feindlich.
**Mitigation:** Kurier + Prüfgruppe. Kein Klartext in die Cloud.

## Kompromittiertes Online-Gerät

**Goal:** Klartext oder Schlüssel vom Handy/Browser.
**Protected?** Kurier hält die Maschine offline — wenn er benutzt wird.
**Not protected?** Ohne Kurier liegt alles auf dem Online-Gerät.
Malware liest localStorage, Tafel, Klartext.
**Assumptions:** Browser oder App ist verseucht.
**Mitigation:** Kurier. Keine Tafel im Online-Profil speichern.

## Kompromittiertes Offline-Gerät

**Goal:** Maschine und Tafel direkt.
**Protected?** Nichts Kryptographisches.
**Not protected?** Alles.
**Assumptions:** Physischer oder Software-Zugriff auf das Offline-Gerät.
**Mitigation:** Gerätehärtung, kurze Tafel-Lebensdauer. Nicht die Chiffre.

## Gestohlene Tagestafel

**Goal:** Alle Nachrichten des Tages lesen und fälschen.
**Protected?** Nicht gegen den Tafelbesitzer.
**Not protected?** Tagesschlüssel *ist* das Geheimnis. Replay-Cache
hilft dem Empfänger nur in derselben Sitzung.
**Assumptions:** JSON/QR/Ausdruck der Tafel abgeflossen.
**Mitigation:** Tafelwort vergleichen. Tafel nicht fotografieren.
Neue Tafel.

## Manipulierte Tagestafel

**Goal:** Partner auf falsche Kerben/Endwalze setzen.
**Protected?** Tafelwort erkennt inhaltliche Änderung des Slim-Stroms.
**Not protected?** Tafelwort ist CRC-32, kein MAC. Gezielte Kollision
ist machbar für einen bestimmten Angreifer.
**Assumptions:** Tafel wird über einen unsicheren Kanal verteilt.
**Mitigation:** Tafelwort mündlich vergleichen. Nicht als Signatur
verkaufen.

## Manipulierter Webserver

**Goal:** Gefälschte Maschine ausliefern.
**Protected?** Nicht durch die Chiffre.
**Not protected?** Beliebiger JS-Austausch, Key-Exfiltration.
**Assumptions:** HTTPS-Server oder CDN kompromittiert.
**Mitigation:** Offline-Kopie, Companion, Source-Pinning nach
öffentlichem Repo. AGPL-Quelle vergleichen.

## Supply-chain-Angriff

**Goal:** Abhängigkeit oder Build verdrehen.
**Protected?** Wenig Drittcode (jsQR, qrcode-generator, fflate).
Web Crypto ist Plattform.
**Not protected?** Kompromittierte Vendor-Datei oder Browser-Crypto.
**Assumptions:** Paket oder Vendor-Update ist feindlich.
**Mitigation:** Vendored Dateien mit License-Headern. Kein NPM-Baum
im Produktkern.

## Physischer Zugriff

**Goal:** Gerät, Ausdruck, QR auf dem Bildschirm.
**Protected?** Nicht.
**Not protected?** Alles Sichtbare und Gespeicherte.
**Assumptions:** Schulterblick, beschlagnahmtes Handy, Mülleimer-Tafel.
**Mitigation:** Kurier-Disziplin, Tafel vernichten.

## Kurier (eigene Schicht)

Kurier schützt die **Klartext- und Schlüssel-Exposition des
Online-Endgeräts**. Er schützt nicht automatisch Traffic-Metadata,
QR-Beobachtung, physische Kompromittierung, kompromittierten
Offline-Code oder manipulierte Geheimtexte ohne Prüfgruppe.

Mit Prüfgruppe sieht das Online-Gerät weiter nur Ciphertext; eine
Veränderung fällt beim Offline-Decrypt auf.
