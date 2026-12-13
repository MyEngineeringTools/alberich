# Alberich Web – Release Notes (Deutsch)

**Aktuell: 1.0 (Revision 70)** — folgt Revision 69. Host wird auf 70 umgestellt.

| Plattform | Stand |
|---|---|
| **Web** | 1.0 (Revision 70) |
| **Android** | 1.0 (Revision 39), `versionCode` 39 |
| **Companion** | 1.0.28 |
| **Thunderbird** | 1.0.21 |

What’s new kurz: [`whatsnew-de.txt`](whatsnew-de.txt)  
Ausführlich: [`whatsnew-long-de.txt`](whatsnew-long-de.txt)  
X: [`promo-x-de.txt`](promo-x-de.txt)

Revision 70: Neue Lückenfüller-Tripel werden gegen die bekannte Kurzperiodenklasse geprüft (`V3_WEAK_CYCLE_CLASS_V1`): ein schwaches Tripel wird als Ganzes neu gezogen, höchstens 64 Versuche, danach entsteht ohne Schlüsselmaterial kein Geheimtext. Von Hand eingegebene Kerben, importierte Tafeln und bestehende Sprüche bleiben unverändert lesbar. Eine in derselben Sitzung schon gelesene Nachricht wird nur noch als Hinweis gemeldet; der Klartext bleibt verfügbar. Rechenkern, MAC, HKDF und Telegrammformat unverändert.

Revision 69: Ansicht „Einfach | Profi“. Einfach zeigt Kontaktgruppe, Status der Schlüsseltafel, Verschlüsseln/Entschlüsseln und den Tafel-Dialog; Kurier, historische Enigma und alle Walzenoptionen bleiben in Profi. Bis zu zehn Kontaktgruppen.

Revision 68: Die manuelle Ringstellung übernimmt den ersten Buchstaben für die Zusatzwalze. Anzeige, Export, Prüfgruppe und Maschine nutzen denselben Wert. Ältere Nachrichten mit stillem anderem ersten Buchstaben (meist E) brauchen diesen Buchstaben. Schlüsseltafel und Schlüssel-QR waren nicht betroffen.

Revision 67: Netzgebundene Tafeln, sichere Ausgabe/Bearbeitung, begrenzter Import und UTC+1-Tageswahl. Gehärtetes Tafeldatum folgt dem verwendeten Satz; geteilte ALBV-Nachrichten werden automatisch als Geheimtext erkannt.

V3 gehärtet im normalen Web-Pfad: Zeitslots, eigener Vollschlüssel je Slot, Walzenstellung folgt der Uhr (ungepinnt), Endwalze als 26-Buchstaben-Verdrahtung, Transfer per Live-QR oder Binärdatei `.alb3cb2`. Kurz erklärt unterscheidet 24 Stunden · Einfach von V3 · Tagesschlüssel. Netze zeigt gehärtete Tafeln mit Monat und Fingerprint.

Cipher-Kern und Telegrammform ALBV unverändert. Spezifikation: [`crypto-spec-modern-v3.md`](crypto-spec-modern-v3.md).
