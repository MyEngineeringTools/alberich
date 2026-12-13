# Alberich · Markenstandard 1.3

Stand 13. Dezember 2026 für Web-App, Android, Alberich Blitz, Browser-Erweiterung (Chrome, Edge, Firefox), Mail-Erweiterung (Thunderbird), Landingpage, Blog, Handbuch und F-Droid-Seite. Grundlage sind der Flächenvergleich und das anschließende Gestaltungskonzept. Die Werte sind Zielwerte für neue Komponenten. Die bestehenden Produkte bleiben visuelle Referenz. Bei Abweichungen einzelner Zustände zuerst den tatsächlichen Wert und die Wirkung dokumentieren.

## Prioritäten

1. Bedienbarkeit, lesbare Warnungen, unveränderte Produktfunktion und richtige technische Aussagen.
2. Vertraute Bedienabläufe und Wiedererkennbarkeit der App auf allen Geräten.
3. Einheitliche Farbrollen, Wortmarke, Sprache und Navigation. Informationsseiten dürfen großzügiger gesetzt sein.

## Farben nach Funktion

| CSS-Variable | Android-Rolle | Wert | Anwendung |
|---|---|---|---|
| --bg-page | page | #0B1220 | Grundfläche, vertiefte Eingaben |
| --bg-header | header | #0F172A | Schieferblau, Kopfzeile |
| --bg-surface | surface | ≈ #101827 | Arbeitsfläche (Panel); in der Web-App halbtransparent über dem Hintergrundverlauf |
| --bg-control | control | #1E293B | Flächen von Bedienelementen, Dialogkarten |
| --brand-primary | primary | #FBBF24 | Bernstein: Akzent für Textaktionen, Symbole, Auswahlmarken, Abschnittstitel |
| --brand-hover | primaryHover | #FCD34D | Zeiger über Bernstein-Text auf Informationsseiten |
| --action-fill | actionFill | #D97706 | Gefüllte Hauptaktion und aktive Auswahl (Referenz Web-App) |
| --on-action | onAction | #111111 | Text auf gefüllter Aktion (5,9 : 1) |
| --action-hover | actionHover | #F59E0B | Zeiger über gefüllter Aktion (8,8 : 1) |
| --action-pressed | actionPressed | offen | Gedrückt: in der Web-App bisher ohne eigenen Zustand; Wert erst mit Kontrastnachweis festlegen |
| --on-primary | onPrimary | #0F172A | Text und Symbole auf Bernstein-Flächen |
| --text-heading | heading | #F1F5F9 | Titel |
| --text-body | body | #CBD5E1 | Lesetext |
| --text-muted | muted | #94A3B8 | Metadaten |
| --border-default | divider | #334155 | Dekorative Trennung |
| --border-input | inputOutline | #64748B | Kontur von Eingaben und Sekundäraktionen (3,7 : 1 auf #0F172A und Panel) |
| --info | info | #7DD3FC | Sachhinweis |
| --success | success | #4ADE80 / #86EFAC | Bestätigung: Symbol und Rahmen #4ADE80, Text und Hover #86EFAC |
| --warning | warning | #FCA5A5 | Warnung mit Symbol und Konsequenz (Demo-Tafel, Fehler) |
| --focus | focus | #38BDF8 | Tastaturfokus, 3 px Kontur mit 2 px Abstand, auf dunklem Grund |
| --mode-modern | modeModern | #0EA5E9 / Text #0F172A | Nur Produkt: aktiver Modus „Modern“ (6,4 : 1) |
| --mode-courier | modeCourier | #2DD4BF / Text #042F2E | Nur Produkt: Kurier aktiv (7,8 : 1) |

Rollen sind semantisch. An bestehende Bezeichner anbinden. Web nutzt sechsstellige RGB-Werte, Android bei ARGB und voller Deckkraft das Präfix FF. Keine globale Farbersetzung. Glut #EB762D, Messing #A78E62 und Petrol #397C80 bleiben Motiven und redaktionellen Grafiken vorbehalten. Gefüllte Aktionen verwenden das dunklere Orange der App (--action-fill), Bernstein bleibt Akzent. Modusfarben (--mode-modern, --mode-courier) gehören nur in die Produkte, nicht auf Informationsseiten. Gemessene Ist-Werte: docs/brand/Web-Bestand.md. Jede tatsächlich nötige Produktänderung separat begründen.

## Form und Schrift

- Systemschrift für Bedienung und Texte. Noto Serif Display lokal für die große Einstiegszeile der Landingpage. Monospace für Geheimtext und Prüfdaten. Keine externen Schrift- oder Trackingdienste.
- Web-Basis 1 rem bei Standardgröße 16 px. Bedienung 16/24 px, Metadaten ab 14 px, Artikel 18 px mit Faktor 1,7 und maximal 68 ch, mobil 17 px. Seitentitel 40–48 px, mobil 32–36 px. Hero 64–80 px, mobil 38–46 px. Relative Einheiten verwenden.
- Raster 4 px, Außenabstand mobil 16 px, Karten innen 24 px, Radien für Eingaben 8–10 px und Gruppen 14 px. Android verwendet dp für Abstände und sp für skalierende Schrift. Native Abstände und Schriftstufen haben Vorrang bei bestehenden Komponenten.
- Pro Aufgabe eine gefüllte Hauptaktion, sekundär Kontur oder unterstrichener Link. Aktive Navigation zusätzlich durch Form oder Unterstreichung markieren. Fehler, Demo-Tafel und fehlende Schlüssel immer mit Klartext erklären. Keine Erfolgssymbole als Sicherheitsversprechen.
- Projektziele für Kontrast bei normalem Text mindestens 4,5 zu 1, bei großen Titeln und notwendigen Konturen mindestens 3 zu 1. Am tatsächlichen Hintergrund einschließlich Transparenz messen. Sichtbarer Tastaturfokus mit 3 px Kontur und Abstand. Bedienziele möglichst 44 × 44 CSS-px bzw. 48 × 48 dp.

## Wortmarke, Bilder und Navigation

Original-App-Icon aus der maßgeblichen Quelldatei neben „Alberich“, auf Informationsseiten 32 px hoch. In der kompakten Web-App darf die reine Wortmarke bleiben. Blitz behält sein Produkticon und den Namen „Alberich Blitz“. Keine Nachzeichnung. Für Vorschaubilder feste Absenderzeile, variables Titelmotiv, sichere Beschnittränder. Schmiede und Zwergenkönig prägen die Landingpage. Handbuch und Store zeigen echte, aktuelle Produktbilder mit neutralen Beispieldaten.

Informationsseiten teilen Kopf und Fuß mit erreichbaren Zielen für Übersicht, Android, Handbuch, Blog und „Web-App öffnen“. Aktuellen Bereich markieren. Sprunglinks zur Funktionsweise, zum Kurier und zur Sicherheit auf der Landingpage erhalten. Mobile Navigation per Tastatur bedienbar machen. Datenschutz, Impressum und vorhandene Projektlinks erhalten. In der App bleibt der Arbeitsbereich frei von Marketingnavigation.

## Sprache

Deutsch durchgängig „du“, bei mehreren Beteiligten „ihr“. Kurze Verben. Alte Rechtschreibung, auch für neue Texte (daß, muß, läßt, bewußt); `split-langs.py` setzt das deutsche Handbuch entsprechend um. Historische Zitate und technische Literale erhalten. Beispiele sind „Schlüsseltafel erstellen“, „Schlüsseltafel laden“ und „Web-App öffnen“. Englisch verwendet dieselben Produktnamen und die vorhandenen UI-Begriffe. Sprachwechsel nur bei existierendem Ziel, möglichst im aktuellen Kapitel. Keine unbelegten Aussagen zu Sicherheit, Anonymität oder Vertriebswegen.

## Lesemodus

Blog und Handbuch starten dunkel, sofern keine ausdrückliche Auswahl vorliegt. Vorhandene explizite Wahl migrieren, automatisch ermittelte Systemfarbe davon unterscheiden. Bei gleicher Origin den gemeinsamen Schlüssel alberich.readingTheme.v1 mit dark oder light verwenden. Nur nach aktiver Wahl schreiben. Bei gesperrtem Speicher im Dokument weiterarbeiten. Vor dem ersten Zeichnen unter Beachtung der Content Security Policy anwenden. Keine Änderung des App-Themas.

Hell im Lesebereich bedeutet Hintergrund #F8FAFC, Karten #FFFFFF, Titel #0F172A, Text #334155, Links #92400E, Fokus #075985. Kopf und Fuß bleiben dunkel. Hinweisfarben, Code und Links je Modus gesondert messen. Für Warntext auf Weiß beispielsweise #9F1239 einsetzen.

## Pflege

Die zentrale Datei MARKENSET.md ist die Referenz. Version und Änderungsgrund bei jeder Anpassung festhalten. In getrennten Repositories eine identische versionierte Kopie unter docs/brand/MARKENSET.md führen. Kopien über Dateivergleich prüfen. Gemeinsame Webwerte als lokale brand.css der vier Informationsangebote bereitstellen. Produktstile und native Themen behalten eigene Implementierungen. Keine Laufzeitabhängigkeit zwischen Projekten erzeugen.

## Änderungen

| Version | Datum | Grund |
|---|---|---|
| 1.0 | 13.12.2026 | Entwurf aus Flächenvergleich und Gestaltungskonzept (`alberich-Markenset/`). |
| 1.1 | 13.12.2026 | Entscheidungen des Projektinhabers: Anrede „du“ gilt für alle Flächen. Die ältere Markenidentität (Sie-Form, Anthrazit/Elfenbein, `MARKENIDENTITAET.md`) ist verworfen und unter `docs/brand/archiv/` abgelegt. Browser- und Mail-Erweiterung gehören zum Geltungsbereich; sie folgen den Regeln der Web-App (kompakte Seitenleiste, Wortmarke und Original-Icon). Eine Kopie dieser Datei liegt auch im öffentlichen Repository. |
| 1.2 | 13.12.2026 | Bestandsaufnahme der Web-App (`docs/brand/Web-Bestand.md`): Farbrollen an die Referenz angepaßt (gefüllte Aktion #D97706 mit #111111, Hover #F59E0B; Bernstein als Akzent; Panel- und Bedienflächen getrennt; Warnung #FCA5A5; Erfolg #4ADE80/#86EFAC; Modusfarben Modern und Kurier nur im Produkt). Fokusfarbe Blau #38BDF8 bestätigt. |
| 1.3 | 13.12.2026 | Entscheidung des Projektinhabers: Deutsch in alter Rechtschreibung, auch für neue Texte. Ersetzt „aktuelle Rechtschreibung für neue Texte“. |
