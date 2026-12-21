# Calmgram installieren (kostenlos, mit SideStore)

Calmgram zeigt Instagram und YouTube ohne Reels, Shorts und endlose Feeds. Die App ist nicht im App Store. Du installierst sie über **SideStore** mit deiner eigenen, kostenlosen Apple-ID.

**Aufwand:** einmalig etwa 20–30 Minuten mit einem Computer. Danach brauchst du nur noch das iPhone.

> Menüpunkte können sich je nach Version leicht unterscheiden. Wenn etwas anders aussieht, gilt die offizielle Anleitung auf **docs.sidestore.io**.

## Was du brauchst

- iPhone mit iOS 16 oder neuer
- Einmalig einen Computer (Windows, Mac oder Linux) und ein USB-Kabel
- Deine Apple-ID (kostenlos, kein Entwicklerkonto nötig)

## Teil 1: SideStore einrichten (einmalig, am Computer)

1. **Auf dem iPhone:** Installiere aus dem App Store die VPN-App, die SideStore zum Erneuern auf dem Handy braucht. Stand 2026 ist das **LocalDevVPN**. Prüfe den aktuellen Namen auf docs.sidestore.io.
2. **Auf dem Computer:** Lade **iloader** herunter, nur von **iloader.app** oder **github.com/nab138/iloader**.
   - Unter Windows brauchst du zusätzlich **iTunes** von Apples Website.
3. Verbinde das iPhone per Kabel, entsperre es und tippe bei „Diesem Computer vertrauen?“ auf **Vertrauen**.
4. Öffne iloader, melde dich mit deiner Apple-ID an und wähle **Install SideStore**. iloader installiert SideStore und legt die nötige Kopplungsdatei („pairing file“) gleich mit aufs iPhone.
5. **Auf dem iPhone:**
   - Öffne **Einstellungen → Datenschutz & Sicherheit → Entwicklermodus**, schalte ihn ein und starte das iPhone neu.
   - Tippe unter **Einstellungen → Allgemein → VPN & Geräteverwaltung** auf deine Apple-ID und dann auf **Vertrauen**.
6. Öffne SideStore und melde dich mit **derselben Apple-ID** an.

Jetzt kannst du das Kabel abziehen. Den Computer brauchst du nur wieder, wenn du das iPhone zurücksetzt oder SideStore neu installieren musst.

## Teil 2: Calmgram installieren

1. Öffne in SideStore **Sources** (Quellen) und tippe auf **+**.
2. Füge diese Adresse ein:
   ```
   https://github.com/DeviMaroner/calmgram/releases/latest/download/source.json
   ```
3. Öffne die Quelle „Calmgram“ und tippe bei der App auf **Free / Install**.
4. Öffne Calmgram und melde dich bei Instagram an. Das passiert direkt bei Instagram; Calmgram speichert dein Passwort nicht.

**Bedienung:** Am linken Bildschirmrand sitzt ein kleiner Griff. Tippe darauf, um zwischen Instagram und YouTube zu wechseln und einzustellen, was ausgeblendet, unscharf oder schwarz wird.

## Jede Woche: erneuern

Apps mit einer kostenlosen Apple-ID laufen **7 Tage**. So erneuerst du sie:

1. Starte die VPN-App aus Teil 1 und verbinde sie.
2. Tippe in SideStore unter **My Apps** auf **Refresh All**.

Das dauert etwa eine Minute. Wenn du es vergisst, öffnet sich Calmgram nicht mehr, aber nichts geht verloren. Erneuern, und die App läuft wieder, inklusive Login.

**Updates** erscheinen automatisch in SideStore unter **My Apps**.

## Wenn etwas nicht klappt

- **„Maximum number of apps“:** Mit einer kostenlosen Apple-ID sind nur 3 solcher Apps gleichzeitig erlaubt, und SideStore selbst zählt mit. Entferne eine andere SideStore-App.
- **Erneuern schlägt fehl:**
  - Ist die VPN-App verbunden?
  - Nach einem iOS-Update oder Zurücksetzen kann die Kopplungsdatei ungültig sein. Dann Teil 1, Schritt 3–4, mit iloader wiederholen.
- **Instagram fragt nach einer Sicherheitsbestätigung:** Das ist normal beim ersten Login in einem neuen „Browser“. Bestätige es wie gewohnt.
