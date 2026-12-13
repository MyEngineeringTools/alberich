# Alberich Web – Release Notes (English)

**Current: 1.0 (Revision 70)** — follows revision 69. The host is being switched to 70.

| Platform | Now |
|---|---|
| **Web** | 1.0 (Revision 70) |
| **Android** | 1.0 (Revision 39), `versionCode` 39 |
| **Companion** | 1.0.28 |
| **Thunderbird** | 1.0.21 |

What’s new (short): [`whatsnew-en.txt`](whatsnew-en.txt)  
Long form: [`whatsnew-long-en.txt`](whatsnew-long-en.txt)  
X: [`promo-x-en.txt`](promo-x-en.txt)

Revision 70: New filler triples are checked against the known short-period class (`V3_WEAK_CYCLE_CLASS_V1`): a weak triple is redrawn as a whole, at most 64 attempts, after which no ciphertext is produced without key material. Manually entered notches, imported sheets and existing messages stay readable and unchanged. A message already read in the same session is now reported as a notice only; the plaintext stays available. Cipher core, MAC, HKDF and telegram format unchanged.

Revision 69: Simple | Pro view. Simple shows the contact group, sheet status, encrypt/decrypt and the sheet dialog; courier, the historic Enigma and all rotor options stay in Pro. Up to ten contact groups.

Revision 68: A ring setting typed by hand applies its first letter to the extra rotor. Display, export, authentication group and the machine use that same value. Older messages made with a different stored first letter (usually E) need that letter. Key-sheet import and key QR were not affected.

Revision 67: Network-bound codebooks, safer output/edit handling, bounded import and UTC+1 day selection. The hardened sheet date follows the key in use; shared ALBV messages are detected as ciphertext.

Hardened V3 on the normal web path: time slots, a full key per slot, rotor view follows the clock (unpinned), end rotor shown as 26-letter wiring, transfer by live QR or `.alb3cb2` binary file. The short explainer distinguishes 24 hours · Simple from V3 · daily key. Networks show hardened sheets with month and fingerprint.

Cipher core and ALBV telegram shape unchanged. Spec: [`crypto-spec-modern-v3.md`](crypto-spec-modern-v3.md).
