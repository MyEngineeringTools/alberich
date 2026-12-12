# Security

## What this is

Alberich Modern V3 is a **specified experimental rotor protocol**: visible
rotors, rings, plugs, notches, and end-rotor wiring; a 4-letter message key;
A–Z groups; an HMAC-SHA-256 Prüfgruppe. It is not AES, not a NIST algorithm,
and not a substitute for a reviewed modern AEAD. There is no security proof.

Traditional mode is a historical simulator. It is involutory. Do not use it
to hide anything you care about.

The cryptographic workspace performs no analytics or telemetry.
No tracking. No external analytics scripts.

## What we do promise

- The machine in this repo matches the spec and the selftests.
- Courier mode (`Kurier`) does not encrypt. It only moves letters and QR
  between an offline device and an online messenger.
- This tree does not contain operational month sheets.
- Message-key register: when sending, Alberich keeps a persistent local
  register of (full-key fingerprint, message key) pairs. A message key that is
  already registered is re-drawn (at most 64 attempts). If the register cannot
  be written or the attempts run out, no ciphertext is produced (fail-closed).
  Decrypting reserves nothing, and re-importing or deleting a sheet does not
  reset the register.

## What we do not promise

- Confidentiality against a determined cryptanalyst with the same sheet
- Authenticity stronger than the ~94-bit Prüfgruppe (HMAC-SHA-256 over
  HKDF-SHA-256)
- Persistent replay protection (the cache is optional and in-session only)
- Message-key uniqueness beyond one device: the register is per device and
  storage. Other devices and other participants of the same sheet have their
  own register, and deleting site data (web) or app data (Android) clears it.
  In the companions (browser, Thunderbird) it is used for hardened sheets
  only, not for daily keys. There is no group-wide uniqueness.
- Automatic rejection of the known short-period key class in shipped
  products (see below: approved, not implemented yet)
- Protection of metadata (who talked to whom, when)
- Safety of a seized offline device that still holds the sheet

Confidentiality stays a rotor cipher. The Prüfgruppe detects silent
mutation of a telegram; it does not replace the day sheet as the secret.
A candidate day key can be checked offline against PRUEF — that is a
verification oracle for key recovery, not extra confidentiality.

Live stepping is the four-rotor **double-step** in `stepModernV3()`.
Research numbers that describe a pure notch cascade or the old
three-wheel walk are not this protocol.

Support-size bits (including the ~248-bit Standard-Profile product) are
not a security claim. See `research/results/EVALUATION.md`.
The V3 auth key is bound to the full day key, including the four-letter
ground. Changing only the ground changes the Prüfgruppe. A telegram
from a build without `ground:` in `canonicalDayKey` will fail the MAC
on this line.

## Short-period key class

The lab found a narrowly defined five-start short-period class of Modern V3
keys. It depends only on the notch triple (left, middle, right). In the lab it
was exploitable only with very long known plaintext (no success up to 4,096
known characters, 8 of 8 at 16,384).

- Rule: `V3_WEAK_CYCLE_CLASS_V1`. Input is the notch triple only. A triple is
  weak if the stepping graph over all 26³ = 17,576 left/middle/right positions
  has a cycle with a four-rotor period of at most 4096.
- Status: **approved on 12 December 2026 and implemented** in the web and
  Android generators (source as of 12 December 2026: web Revision 70,
  Android Revision 38). This repository received the code with the 12 December 2026
  sync; the rule applies to live builds only after deployment or app update.
- Scope: newly generated keys only (month sheets, V3 hardened sheets,
  manual random keys). Manually entered notches, imported sheets and existing
  messages are not checked. A weak triple is re-drawn as a whole, at most 64
  attempts, then generation fails closed.
- Generator rule V1, not a protocol change: stepping rule, telegram format and
  sheet formats stay as they are. Seeded test sheets and their golden hashes
  change.
- Limits: periods slightly above 4096 are not rejected, and `OK` is not a
  security statement. A wider rule would be a new rule (V2) with its own attack
  evidence.

## Supported versions

Last updated: 12 December 2026. Repository source line is in [VERSIONS](VERSIONS): web `1.0` (Revision 70), browser `1.0.27`, Mail Companion `1.0.20`; Android source is outside this tree (current Android revision: 38, outside this repository). The hosted site may remain on its prior revision until separately deployed; this source update alone does not change the live service.

## Reporting

Do **not** open a public GitHub issue for a security vulnerability.

Please report privately to **alberich@posteo.de** first. Give us a reasonable
window to fix and ship a revision.

Do not send real operational keys or live traffic in a report. A synthetic
sheet and a short repro is enough.

## Coordinated disclosure

We prefer coordinated disclosure.

- We aim to **acknowledge** a report within 14 days.
- Severity is assessed together; a disclosure date is agreed, not
  automatic.
- Critical issues are patched first.
- There is no SLA that a fix ships in 14 days, and no automatic
  permission to publish after that window if we have acknowledged the
  report and are working a coordinated date.
