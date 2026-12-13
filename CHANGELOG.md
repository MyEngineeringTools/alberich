# Changelog

This repository tracks the current product source; hosting and store deployments are separate. There is no separate GitHub 0.x line.

## Android ledger Revision 39 — 2026-12-13

The Android ledger moves to `1.0 (Revision 39)` / code 39 (`VERSIONS`, the
web and browser copies, README and release notes). Android source stays
outside this repository. Revision 39 changes only the Android interface:
layout at large system font sizes, informal German address, contrast, and a
demo-key notice in Pro. Cipher, telegram and file formats are unchanged; web,
browser and Mail Companion versions are unchanged.

## Browser 1.0.28 and Mail Companion 1.0.21 — 2026-12-13

Both companions now handle a repeated message ID like Web Revision 70: the
plaintext is returned together with a notice instead of an error. Their
`modern-v3.js` is byte-identical with Web 70, and the timebook and modern
paths (including hardened V3 sheets) pass a session replay list through. The
list lives only in memory (epoch and message ID, no text, at most 512 entries).

Appearance follows the brand standard 1.2: flat amber primary action with dark
text, field and secondary-button outlines of at least 3:1 contrast, a uniform
3 px keyboard focus ring, header controls of at least 24 × 24 px, and footers
without the campaign hashtag. The Mail Companion import window keeps "Choose
file" as the only filled action.

Web gains a privacy page (`/datenschutz/`) and footer links to it and to the
landing page. No change to the telegram format, stepping rule, MAC, HKDF or
extension permissions; `modern-session.js` stays out of the Thunderbird XPI.
Web stays at Revision 70, Android source at Revision 38.

## Web Revision 70, browser 1.0.27 and Mail Companion 1.0.20 — 2026-12-12

Web source synchronized from the workbench at Revision 70. New generation
checks each drawn filler triple against the known short-period class
(`V3_WEAK_CYCLE_CLASS_V1`): a weak triple is redrawn as a whole, at most 64
attempts, then generation fails closed. Manually entered notches, imported
sheets and existing messages are not checked and stay readable. Decrypting a
message ID that was already read in the same session now returns the plaintext
plus a notice instead of an error. Stepping rule, MAC, HKDF and telegram format
are unchanged; seeded test sheets and their golden hashes change.

The companions receive the version bump only (browser `1.0.27`, Mail Companion
`1.0.20`); their crypto copy keeps the previous replay behaviour, where a
repeated message ID is still an error. Android source is outside this
repository and is at Revision 38.

## Web Revision 69, browser 1.0.26 and Mail Companion 1.0.19 — 2026-12-06

All three products now offer Simple and Pro views. New users start in Simple. Existing users retain the Pro controls. Web supports up to ten contact groups. The companions align input limits and key-sheet verification words with Web.

## New logo — asset sync, 2026-12-06

The gear emblem is replaced by the new rotor-front logo of the Android app
(Revision 36): web favicon and touch icon, `og:image`, the repository icon,
and the browser and Mail Companion icons (16/32/48/128 px). File names are
unchanged. No code, cipher, format or version change: Web stays at Revision
68, Browser companion `1.0.25`, Mail Companion `1.0.18`. Store listings of the
companions keep the old icon until a new companion version is submitted.

## Web 1.0 (Revision 68) — source sync, 2026-11-14

Web source synchronized from the workbench at Revision 68. A hand-typed ring
setting now includes the extra rotor (first letter) in the machine, the
display, the export, and the check group. Key-sheet, key QR, timebook, and
random setup were already correct. Cipher formats and vendor libraries are
unchanged. The hosted site may lag until it is deployed separately.

Browser companion remains `1.0.25`. Mail Companion remains `1.0.18`. Android
source is outside this repository and remains at Revision 31 in this
public-tree ledger.

## Web 1.0 (Revision 67) / Mail Companion 1.0.18 — source sync, 2026-09-26

Web source synchronized from the workbench at Revision 67. Codebook handling,
message-session and import safeguards, UTC+1 day selection, truthful mode copy,
and cache URLs are updated. Cipher formats and vendor libraries are unchanged.
The local source revision does not deploy the hosted site.

Mail Companion 1.0.18 synchronized from the ATN-listed workbench source. The
unused `modern-session.js` module is excluded; package reachability and privacy
checks are preserved. Android source is outside this repository and remains at
Revision 31 in this public-tree ledger.

Historical entries below record previous repository syncs.

## Browser 1.0.25 / Mail Companion 1.0.17

Studio sync into this tree: V3 gehärtet (`.alb3cb2`), AGPL notices, Mail Companion naming.
Web remains `1.0 (Revision 65)`; Android remains `1.0 (Revision 31)`.

- Browser extension under `extensions/browser/` — version `1.0.25`.
- Thunderbird MailExtension under `extensions/thunderbird/` — version `1.0.17`.

## 1.0 (Revision 65) — web

Folgt **1.0 (Revision 52)** in this tree (53–64 were local Web revisions).
Web V3 gehärtet: Zeitslots 24 h / 4 h / 1 h, CBQR2/MUR-Live-QR, Binärdatei
`.alb3cb2`, Alberich-Schlüsselzeit MEZ, MAC-first-Suche. Cipher-Kern und
Telegramm `ALBV` unverändert.

Research fingerprint moves because `codebook.js` / `codebook-generate.js`
now reject timebook JSON and enforce unique V3 full keys on daily sheets.

- Web app under `web/` — version `1.0 (Revision 65)`.
- Browser extension under `extensions/browser/` — version `1.0.25`.
- Thunderbird MailExtension under `extensions/thunderbird/` — version `1.0.17`.
- Android (outside this tree) — `1.0 (Revision 31)`, `versionCode` 31.

## 1.0 (Revision 52) — web

Folgt **1.0 (Revision 51)**. QR-Live-Scan für ältere Mobilgeräte/iPads
optimiert: 4:3/High-Res-Kameraauswahl, capability-basiertes Kameratuning
und mehrstufige ROI-Erkennung für Schlüsseltafeln und Kurier.
Modern V3 unverändert.

Research stamp bleibt unverändert; die Scanneränderungen betreffen keine
Algorithmus-JavaScript-Dateien des Research-Fingerprints.

- Web app under `web/` — version `1.0 (Revision 52)`.
- Browser extension under `extensions/browser/` — version `1.0.25`.
- Thunderbird MailExtension under `extensions/thunderbird/` — version `1.0.14`.
- Android (outside this tree) — `1.0 (Revision 30)`, `versionCode` 30.

## 1.0 (Revision 51) — web

Folgt **1.0 (Revision 50)**. Rear-camera QR preview is no longer
mirrored; yellow frame is square (sheet QR and courier QR).
Modern V3 unchanged.

Research stamp: fingerprint hashes algorithm JS only, not `VERSIONS`.
Checked-in results restamped (`909cc1f35c98789c`).

- Web app under `web/` — version `1.0 (Revision 51)`.
- Browser extension under `extensions/browser/` — version `1.0.25`.
- Thunderbird MailExtension under `extensions/thunderbird/` — version `1.0.14`.
- Android (outside this tree) — `1.0 (Revision 30)`, `versionCode` 30.

## 1.0 (Revision 50) — web

Folgt **1.0 (Revision 49)**. Traditional Greek-rotor ring applies
as on the historical M4. Older Traditional traffic whose first ring
letter was not A decrypts differently. Handbook at `/manual/`.
Modern V3 unchanged.

- Web app under `web/` — version `1.0 (Revision 50)`.
- Browser extension under `extensions/browser/` — version `1.0.25`.
- Thunderbird MailExtension under `extensions/thunderbird/` — version `1.0.14`.
- Android (outside this tree) — `1.0 (Revision 29)`, `versionCode` 29.

## 1.0 (Revision 49) — web

Folgt **1.0 (Revision 48)**. Live V3 stepping is again the Revision 47
double-step. The cascade-only step shipped in 48 made authentic 47
telegrams fail as invalid UTF-8 after a valid MAC.

Public-release hygiene on this same revision line (no protocol change):

- Release and full research refuse a dirty working tree. ZIPs carry
  `BUILD_INFO.json` (commit, algorithm fingerprint).
- Input limits are enforced. The 200000 figure is an input guard, not a
  guaranteed encodable length: Base-26 V2 hits `MAX_BASE26_LETTERS`
  sooner. Recommended Modern V3 length remains 4096 characters.
- Release ZIPs are built with `TZ=UTC` and a deterministic ZIP writer.

- Research results labelled by protocol and step rule; legacy three-wheel
  numbers live under `research/results/legacy/` as `NOT CURRENT`.
- `state-graph.mjs` has `--smoke` / `--full`; cascade invertibility is
  documented as a future option only.
- First-party sources carry SPDX headers; vendor licences are untouched.
- Zero-telemetry wording is consistent. Browser companions are packaged
  from `scripts/package-extensions.sh` / GitHub Release ZIPs.
- Endwalze generation fails closed after 64 involutory CSPRNG draws.
  There is no deterministic substitute wiring.
- `script-src` no longer needs `'unsafe-inline'` (JSON-LD is hashed).
  `style-src 'unsafe-inline'` remains for vendor QR HTML.

- Web app under `web/` — version `1.0 (Revision 49)`.
- Browser extension under `extensions/browser/` — version `1.0.25`.
- Thunderbird MailExtension under `extensions/thunderbird/` — version `1.0.14`.
- Android (outside this tree) — `1.0 (Revision 29)`, `versionCode` 29.

## 1.0 (Revision 48) — web

Folgt **1.0 (Revision 47)**. Companion and Thunderbird now use the same
sheet-day `epoch` as Web/Android, so ALBV telegrams verify again.

## 1.0 (Revision 47) — web

Folgt **1.0 (Revision 46)**. V3 auth IKM now includes `ground:`. Endwalze
fallback is a fixed 3-cycle, never an involution. Existing ALBV
Prüfgruppen from Revision 46 will not verify. Telegram shape is
unchanged. Traditional and Modern V2 are unchanged.

- Web app under `web/` — version `1.0 (Revision 47)`.
- Browser extension under `extensions/browser/` — version `1.0.23`.
- Thunderbird MailExtension under `extensions/thunderbird/` — version `1.0.13`.
- Android (outside this tree) — `1.0 (Revision 28)`, `versionCode` 28.
- Shared protocol notes under `docs/crypto-spec/`.
- Golden vectors and a Python reference under `reference/`.

## 1.0 (Revision 46) — web

Folgt **1.0 (Revision 45)**. Studio → this tree. Modern is one procedure
(formerly V3): free end rotor, notches on the sheet, telegram `ALBV`. No
V2 live path. Courier length warning can be ignored if courier is off.
Main window shows `PERM`, not Caesar.

- Historical Enigma M4 simulation (traditional mode) and experimental modern
  rotor mode.
- Web app under `web/` — version `1.0 (Revision 46)`.
- Browser extension under `extensions/browser/` — version `1.0.22`
  (follows store `1.0.21`).
- Thunderbird MailExtension under `extensions/thunderbird/` — version `1.0.12`
  (follows store `1.0.10`).
- Android (outside this tree) — `1.0 (Revision 27)`, `versionCode` 27.
- Shared protocol notes under `docs/crypto-spec/`.
- Golden vectors and a Python reference under `reference/`.

Canonical numbers: [VERSIONS](VERSIONS).
