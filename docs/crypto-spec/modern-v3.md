# Modern V3 — Spezifikation

Stand: 12. Dezember 2026 (Erstfassung 17. August 2026). Quellrevisionen:
Web Revision 70, Android Revision 38.
Normativ sind diese Datei plus die Selbsttests
und die Python-Referenz `reference/alberich_reference.py`.
Research muss dieselbe Maschine messen:
[research-baseline.md](research-baseline.md).

Modern V3 ist ein **experimentelles Rotor-Kryptosystem**. Es ist kein
AEAD-Ersatz für AES und trägt **keinen Sicherheitsbeweis**.

```
Nominal keyspace: siehe research/results/keyspace.json
Equivalent-key adjusted: nach Dead/Equivalent-Key-Labor
Best demonstrated attack: research/results/*.json
Security proof: none
```

Nicht behauptet: AES-128/192-Äquivalenz, NIST-Sicherheit, feste
Security-Bits ohne Messung.

## Was unverändert bleibt

Traditional (historische M4, involutorisch) ändert sich nicht.

Modern V2 (formatVersion 1–2, abgeleitete Kerben, Dora/Bruno/Caesar)
bleibt entschlüsselbar. Ein V2-Telegramm wird auf einer V3-Tafel
abgelehnt. Ein V3-Telegramm wird auf einer V2-Tafel abgelehnt.

## Telegramm

Nur A–Z. Gruppen zu 4 Buchstaben sind Anzeige, nicht Teil der Chiffre.

```
ALBV | HDR4 | MID8 | BODY | PRUEF20
```

`ALBV` ist der sichtbare Stempel. Der interne Protokollname bleibt
`ALB3`. Eine Ziffer im Stempel würde `extractLetters` zerstören.

- HDR4: verschlüsselter 4-Buchstaben-Spruchschlüssel (Walzenlagen)
- MID8: zufällige Message-ID, keine Walzenlage
- BODY: Base-26-V2-Klartext, durch die Rotormaschine
- PRUEF20: HMAC-Tag, ≈ 94,1 Bit, 5 Vierergruppen

Mindestlänge 36 Buchstaben.

## Maschine

Signalweg Modern (unverändert in der Idee, nicht involutorisch):

```
Stecker → Right → Middle → Left → Thin → Endwalze → Stecker
```

Entschlüsseln: invertierter Weg, gleiche Schrittfolge.

### Schritt V3

Kerben werden **vor** jeder Bewegung gelesen. **Live-V3** (ab Revision 47)
ist der vierstufige Double-Step — derselbe, der online ging:

- Right läuft immer.
- Right an einer Kerbe → Middle.
- Middle an einer Kerbe → Left und Middle (Doppel Schritt).
- Left an einer Kerbe → Thin und Left (Doppel Schritt).
- Thin hat keine Kerben. Thin treibt nichts.

Die reine Lückenfüller-Kaskade (Carry ohne Double-Step) ist eine
**Future Option**, nicht der Live-Pfad. Spezifikation:
[cascade-future.md](cascade-future.md). Code: `nextV3PositionsCascade`.
Sie ist bijektiv, bricht aber Sprüche der veröffentlichten 47.

Eine volle Periode ist **kein Sicherheitsbeweis**.

Traditional und V2 behalten den historischen Dreier-Schritt (linke Kerbe
tot, Thin fest).

### Thin-Ring

`thin.ring` gilt in Traditionell (historische M4) und in Modern V3.
Die Griechenwalze steppt nur in V3. V2 wird nicht weiter unterstützt.

### Endwalze

26!-Permutation, Fisher–Yates mit `cryptoRandomInt`.
Involutionen werden beim Würfeln verworfen (bis zu 64 Versuche).
Scheitern alle Versuche, bricht die Erzeugung hart ab
(`Unable to generate secure non-involutory end-wheel permutation`).
Es gibt keinen festen Ersatz-String, keinen `Math.random`-Fallback und
kein stilles Downgrade. Fixpunkte sind erlaubt und werden gezählt, nicht
verboten. Format: `endwalzeWiring` = 26 eindeutige A–Z.

Bruno/Caesar/Dora bleiben für Traditional und Legacy-V2.

### Lückenfüller

Unabhängiges Tagesmaterial auf der Tafel, sichtbar.

- Anzahl je Walze L/M/R aus `{5,7,9}`
- Positionen: CSPRNG-Teilmenge von A–Z, gespeichert sortiert A→Z
- Import: keine stillschweigende Normalisierung
- ungültige Anzahl, Duplikate, Unsortiertheit → Ablehnung

## Base-26 V2

Die ganze UTF-8-Nachricht ist eine große Ganzzahl (big-endian).
Die Buchstabenanzahl `k` bestimmt die Bytelänge `L` eindeutig, weil
`k = min{ n | 26^n ≥ 256^L }` streng monoton in `L` ist.

Leer → leer. Ungültiges `k`, Wert ≥ 256^L oder kein UTF-8 → Fehler.

`MAX_PLAINTEXT_CHARS` (200000) is only the pre-encode input guard.
The codec ceiling is `MAX_BASE26_LETTERS` (200000). The largest UTF-8
payload that still encodes is `maxByteLenForDigits(200000)` = **117510
bytes**. Recommended Modern V3 length remains 4096 characters.

Das A–J-Muster an jeder geraden Position von V1 entfällt für längere
Texte. Die höchstwertige Stelle bleibt leicht verzerrt — das wird nicht
als Avalanche verkauft.

## Prüfgruppe

HKDF-SHA-256 über Web Crypto (Python: RFC 5869, SHA-256).

```
IKM  = canonicalDayKey  (UTF-8, Zeilen + Schluss-LF)
salt = "ALBERICH-ALB3-AUTH"
info = "pruefgruppe-v1"
L    = 32
```

`canonicalDayKey` ist der vollständige Tagesschlüssel, einschließlich
Grundstellung. Kanonische Zeilen, Schluss-LF:

```
ALB3-KEY
net:<netz>
epoch:<YYYY-MM-DD|MANUAL>
rotors:<thin>,<left>,<middle>,<right>
rings:<4>
ground:<4>
plugs:<kanonische Paare>
end:<26>
notches:<L>|<M>|<R>
```

`ground` ist A–Z, genau vier Buchstaben, keine locale-abhängige
Normalisierung. Encrypt und Decrypt übergeben dieselbe Grundstellung,
die den Spruchschlüssel-Header verschlüsselt. Falsche Grundstellung
scheitert am MAC; Klartext wird nicht freigegeben.

HMAC-SHA-256(authKey, canonicalMacInput).
Tag = erste 12 Bytes als Big-Endian-Integer modulo 26^20 → 20 Buchstaben.

Decrypt: **MAC zuerst**. Bei Fehler kein Klartext.

Replay: optionaler Sitzungs-Cache `(epoch|messageId)`, max. 512, kein Cloud-State.
Eine Wiederholung wird nur gemeldet, der Klartext bleibt verfügbar (keine Sperre,
Entscheidung 12.12.2026).
Das dauerhafte Spruchschlüssel-Register beim Senden ist davon getrennt
(Abschnitt „Spruchschlüssel-Register“).

Netzkontext der ersten V3-Runde: fest `ALB` (nicht die lokale UUID — die
hätten Sender und Empfänger nicht gemeinsam).

## Codebook formatVersion 3

Neue Tafeln im Modern-Default. Alte Versionen 1/2 bleiben gültig und
werden nicht stillschweigend als V3 gelesen.

## Modern V3 Standard Profile

Nominelle Keyspace-Zahlen gelten nur für dieses Profil, nicht für beliebige
Hand-Einstellungen:

- vier Walzen nach V3-Auswahlregeln (Thin + drei verschiedene Hauptwalzen)
- vier Ringbuchstaben, vier Ground-Buchstaben
- genau zehn disjunkte Steckerpaare
- freie 26-Buchstaben-Endwalze, nicht involutorisch
- drei Lückenfüller mit Anzahlen aus `{5,7,9}`
- CSPRNG für Tafel und Spruchschlüssel
- acht Buchstaben Message-ID, 20 Buchstaben Prüfgruppe

Manuelle Abweichungen sind Research/Expert/Manual. Dafür gelten die
Support-Zahlen nicht automatisch.

Keyspace-Angaben immer trennen:

1. Support size (Kombinatorik)
2. Generator-Shannon-Entropie
3. Min-Entropie
4. Equivalent-key-adjusted space
5. Best demonstrated attack

Nie: „248 Bit Keyspace = 248 Bit Security“. Formaler Beweis: keiner.

## Spruchschlüssel

Weiter 4 Buchstaben: vier Walzenlagen, inkl. mitlaufender Thin.
Zusätzliche Entropie sitzt in der Message-ID, nicht in einer achten
Walzenposition.

## Spruchschlüssel-Register (lokal, pro Gerät)

Das Register verhindert beim **Senden**, daß derselbe Spruchschlüssel unter
demselben vollständigen V3-Schlüssel zweimal für neuen Geheimtext benutzt
wird. Es ist Produktverhalten. Telegramm, Maschine, Prüfgruppe und
Tafelformat bleiben unverändert. Die Reservierungen stehen nicht in der Tafel.

- Eintrag: `(fullKeyFingerprint, messageKey)`. `fullKeyFingerprint` ist der
  Fingerprint des vollständigen Schlüssels (64 Hexzeichen), `messageKey`
  genau vier Buchstaben A–Z. Das Paar ist eindeutig.
- Speicher: Web IndexedDB `alberich-security-v1`, Store
  `message_key_reservations`. Android SQLite `alberich-security-v1.db`,
  Tabelle `message_key_reservations`.
- Senden: Der Spruchschlüssel wird zufällig gewürfelt und reserviert. Ist er
  schon belegt, wird neu gewürfelt, höchstens 64 Versuche. Es gibt keine
  Warnung; ein belegter Spruchschlüssel wird still ersetzt.
- Fail-closed: Kann die Reservierung nicht gespeichert werden oder sind
  64 Versuche erschöpft, entsteht kein Geheimtext
  (`modern.securityStateFailed`).
- Entschlüsseln reserviert nichts.
- Reimport oder Löschen der Tafel setzt das Register nicht zurück.
  `navigator.storage.persist()` wird nicht aufgerufen.
- Gehärtete Tafeln: Beim Start einer Sendesession wird zusätzlich ein
  Sende-Wasserzeichen je Tafel und Zeitprofil geführt. Ein Zeitrücksprung
  blockiert nur neue Sendesessions (`modern.timeRollback`); Entschlüsseln
  bleibt möglich.

Grenzen:

- Das Register gilt **pro Gerät und Speicher**. Andere Geräte und andere
  Teilnehmer derselben Tafel haben ein eigenes Register. Es gibt keine
  gruppenweite Eindeutigkeit.
- Löschen der Websitedaten (Web) oder der App-Daten (Android) leert es. Das
  wird nicht abgesichert.
- In den Companions (Browser, Thunderbird) wird nur bei gehärteten Tafeln
  reserviert. Beim Verschlüsseln mit einem Tagesschlüssel gibt es dort kein
  Register.
- Das Register schützt den Sender vor eigener Wiederverwendung. Es ist kein
  Replay-Schutz für den Empfänger (dafür gibt es nur den Sitzungs-Cache).
- Es ist keine Forward Secrecy und kein Sicherheitsbeweis.

## Kurzperiodenklasse und V3_WEAK_CYCLE_CLASS_V1

Das Labor hat eine eng definierte Fünfstart-Kurzperiodenklasse gefunden:
Schlüssel, deren innerer Zustand sich ungewöhnlich schnell wiederholt. Nach
dem Laborstand war sie nur mit sehr langem bekannten Klartext ausnutzbar
(bis 4 096 bekannte Zeichen ohne Erfolg, bei 16 384 Zeichen 8 von 8).
Gegenmaßnahme ist eine Ablehnung bei der Erzeugung. Die Schrittregel
(Double-Step), das Telegrammformat und die Tafelformate ändern sich dadurch
nicht.

| Feld | Wert |
|---|---|
| Regel-ID | `V3_WEAK_CYCLE_CLASS_V1` |
| Status | **freigegeben am 12.12.2026** |
| Umsetzung | Stufe 2: in Web (`js/v3-weak-cycle-class.js`, Revision 70) und Android (`V3WeakCycleClassV1.kt`, Revision 38) eingebaut; live gilt die Regel erst nach Deployment bzw. App-Update. |
| Art der Änderung | Generatorregel V1, kein Protokollwechsel |

Eingabe und Regel:

- Eingabe ist **nur das Lückenfüller-Tripel** (Kerben links, Mitte, rechts).
  Walzenwahl, Ringe, Stecker, Endwalze, Thin-Walze, Grundstellung und
  Spruchschlüssel gehen nicht ein.
- Das Tripel ist `WEAK`, wenn der Schrittgraph über alle 26³ = 17 576
  Stellungen von Links, Mitte und Rechts einen Zyklus mit einer
  Vierwalzenperiode **≤ 4096** hat. Sonst ist es `OK`. Der Klassifikator liest
  die Schrittregel nur und ändert sie nicht.
- Eine andere Grenze, Eingabe oder ein anderes Ergebnis wäre eine neue
  Regel mit neuem Namen. V1 bleibt dann als Referenz.

Anwendung (freigegebener Umfang):

- Geprüft wird nur bei **Neuerzeugung**: Tafel-Erzeugung (Monatstafel und
  V3 gehärtet) und manuelle Zufallsschlüssel.
- **Manuell eingegebene Kerben bleiben ungeprüft.**
- Nicht geprüft wird beim Import, Laden, Ver- und Entschlüsseln und in den
  Companions. Bestehende Tafeln und Sprüche bleiben gültig und lesbar.
- Bei `WEAK` wird das ganze Tripel neu gezogen, nicht einzelne Kerben.
  Höchstens 64 Versuche, danach bricht die Erzeugung ab (fail-closed). Ein
  `WEAK`-Tripel wird nie ausgegeben.
- Geseedete Testtafeln und ihre Golden-Hashes ändern sich dadurch. Das ist
  erwartet und kein Protokollwechsel. Web und Android erzeugen sie
  gleichzeitig neu.

Laborbefund (Validierung EXP-082):

- 0 Falsch-Negative auf 422 384 bekannten Klassenschlüsseln.
- 0,296 % der Schlüssel außerhalb der Klasse werden ebenfalls abgelehnt.
  Gesamtrate mit dem Web-Generator 7,31 %, im Mittel etwa 1,08 Ziehungen je
  Tripel, Verlust im Schlüsselraum etwa 0,11 Bit.
- Ein Durchlauf über 17 576 Zustände, etwa 0,2 ms je Prüfung.

Grenzen:

- V1 deckt genau die bestätigte Klasse ab. Perioden knapp über 4096 werden
  nicht abgelehnt. Ob der Angriff dort mit noch längerem bekannten Klartext
  greift, ist nicht getestet. Eine Ausweitung wäre eine neue Regel (V2).
- `OK` ist keine Sicherheitsaussage. Es heißt nur: nicht in der bekannten
  Kurzperiodenklasse.
- Die Ablehnungsrate wurde für den Web-Generator gemessen. Der Kotlin-Generator
  in Android ist derselbe Algorithmus, seine Verteilung wird bei der
  Umsetzung nachgemessen.
