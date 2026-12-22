<img src="Calmgram/Assets.xcassets/AppIcon.appiconset/icon-1024.png" width="96" alt="Calmgram-Icon">

# Calmgram

Instagram und YouTube auf dem iPhone, ohne Reels, Shorts und endlose Feeds.

Calmgram öffnet die mobilen Webseiten von Instagram und YouTube in einer eigenen App und blendet die Teile aus, die zum Weiterscrollen verleiten. Nachrichten, Stories, Suche und Profile bleiben.

> **Früher Stand:** Die App wird automatisch gebaut, ist aber noch nicht auf einem echten iPhone getestet. Einzelne Filter können danebenliegen.

## Was sich einstellen lässt

| Bereich | Möglichkeiten |
|---|---|
| Instagram Reels | anzeigen, unscharf, schwarz, ausblenden. Reels, die dir jemand schickt, können erlaubt bleiben. |
| Instagram Explore | anzeigen, unscharf, schwarz, ausblenden. Die Suche bleibt. |
| Instagram-Feed | anzeigen, nur gefolgte Konten, unscharf, schwarz, ausblenden. Auf Wunsch ist nach einer festen Zahl von Beiträgen Schluss. |
| Vorschläge und Werbung | ausblenden |
| YouTube Shorts | anzeigen, unscharf, schwarz, ausblenden. Verlinkte Shorts öffnen als normales Video. |
| YouTube-Startseite | anzeigen, unscharf, schwarz, ausblenden |
| YouTube-Empfehlungen | ausblenden |
| Autoplay | stoppen, Videos starten erst nach Antippen |

Vier Voreinstellungen (Light, Focused, Minimal, No feed) setzen alles auf einmal. Das Menü öffnest du über den kleinen Griff am linken Bildschirmrand. Unscharfe oder schwarze Inhalte erscheinen, wenn du sie antippst.

## Installieren

Calmgram gibt es nicht im App Store. Du installierst es kostenlos mit SideStore und deiner eigenen Apple-ID. Einmalig brauchst du dafür einen Computer, danach erneuerst du die App alle 7 Tage direkt auf dem iPhone.

**[Zur Schritt-für-Schritt-Anleitung](INSTALL-SIDESTORE.md)**

Adresse der SideStore-Quelle:

```
https://github.com/DeviMaroner/calmgram/releases/latest/download/source.json
```

Voraussetzung ist ein iPhone mit iOS 16 oder neuer.

### Ohne Installation: Safari

Die gleichen Filter gibt es als Skripte für die kostenlose Safari-Erweiterung „Userscripts“. Sie laufen nicht ab, wirken aber nur in Safari.

- [Instagram-Skript](userscripts/calmgram-instagram.user.js)
- [YouTube-Skript](userscripts/calmgram-youtube.user.js)

Die Einstellungen stehen jeweils oben in der Datei.

## Datenschutz

- Calmgram hat keinen eigenen Server, keine Statistik und keine Werbung. Gefiltert wird auf dem iPhone.
- Du meldest dich direkt auf den Seiten von Instagram und YouTube an. Calmgram liest oder speichert dein Passwort nicht. Die Anmeldung bleibt wie in einem Browser als Cookie auf dem Gerät.
- Instagram und YouTube selbst sehen deine Nutzung wie bei jedem Besuch ihrer Webseiten.

## Bekannte Grenzen

- Es gibt keine Push-Benachrichtigungen.
- Es geht nur, was die mobilen Webseiten können. Das ist weniger als in den Original-Apps.
- Ändern Instagram oder YouTube ihre Seiten, können Filter ausfallen, bis sie angepasst sind.
- Vorschläge und Werbung werden an deutschen und englischen Beschriftungen erkannt. In anderen Sprachen greift dieser Filter nicht.

Etwas rutscht durch? Dann [melde es hier](https://github.com/DeviMaroner/calmgram/issues), am besten mit Screenshot. Verdecke darauf vorher private Inhalte, denn Issues sind öffentlich.

## Für Entwickler

Calmgram ist in SwiftUI geschrieben und nutzt `WKWebView`. Die Filterregeln sind JavaScript und werden beim Laden der Seite eingefügt.

| Pfad | Inhalt |
|---|---|
| `Calmgram/Scripts/` | Filterregeln: `common.js`, `instagram.js`, `youtube.js` |
| `Calmgram/SiteTab.swift` | Web-Ansicht, Weiterleitungen und Sperren |
| `Calmgram/Filters.swift` | Einstellungen und Voreinstellungen |
| `.github/workflows/build.yml` | Build und Veröffentlichung |

Zum Bauen brauchst du Xcode 16 oder neuer: `Calmgram.xcodeproj` öffnen, eigenes Team auswählen, starten. Jeder Push auf `main` baut eine unsignierte `Calmgram.ipa` und veröffentlicht sie als neues Release. Der optionale Weg über TestFlight steht in [SETUP.md](SETUP.md).

Die Dateien in `userscripts/` sind Kopien der Regeln aus `Calmgram/Scripts/` und müssen bei Änderungen mit angepasst werden.

## Hinweis

Calmgram ist ein privates Projekt und steht in keiner Verbindung zu Instagram, Meta, YouTube oder Google. Alle Marken gehören ihren Inhabern. Nutzung auf eigene Verantwortung.
