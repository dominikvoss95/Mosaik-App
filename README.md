# Lebensmosaik

Eine private App für drei Zeiten: was dich geprägt hat, wie du heute bei dir bleibst, und wie dein Leben in zwölf Bereichen aussehen soll. Texte und Bilder bleiben auf dem Gerät. Es gibt kein Konto und keinen Server für die Inhalte.

Diese Fassung ist die erste benutzbare Version. Sie ist auf Deutsch, für das iPhone gedacht und läuft auch im Browser.

## Was diese Version kann

- Phasen-Hub und Tabs **Heute**, **Mosaik**, **Spiegel**, **Mehr**
- Zwölf Lebensbereiche mit Glaubenssatz, Vision, Warum und Strategie, Autosave in IndexedDB
- Fortschritt je Bereich, Bereiche umbenennen und ausblenden
- Eigene Bilder, im Browser verkleinert (max. 1600 Pixel, Vorschaubild), Collage auf der Übersicht und im Bereich, bis zu 12 Bilder, Titelbild, Reihenfolge, Bildunterschrift
- Gesamtbild und Drucken bzw. PDF über den Browser. Schatten-Texte stehen dort nicht
- Backup als ZIP (JSON und Bilder), Import ersetzt die lokalen Daten und prüft die Schema-Version
- Hell, Dunkel oder System
- Heute: Check-in, offene Strategie-Schritte abhaken, Atemraum, Körperreise, Freundliche Pause, Dankbarkeit
- Spiegel: sechs Gestalten oder ein eigener Anteil, Einführung mit dem Jung-Zitat, neun Fragen einzeln, Pause und „Für heute enden“, Steckbrief, optionale Übernahme von Frage 3 und Frage 9 als Glaubenssatz
- Hilfe mit Telefonseelsorge: 0800 111 0 111, 0800 111 0 222, 116 123
- Installierbare PWA, offline, sicherer Bereich über `viewport-fit=cover`
- Capacitor 8, iOS-Projekt vorbereitet (Bundle-ID `de.dominikvoss.lebensmosaik`)

Ein echter Start ist leer. Beispielinhalte sind fiktiv und nur nach einem Tipp unter **Mehr** sichtbar. Was du selbst änderst, bleibt beim Entfernen der Beispiele erhalten.

## Was noch nicht drin ist

- App-Sperre mit Face ID oder PIN, und eine geschützte Vorschau im App-Umschalter
- Verschlüsseltes Backup
- Erinnerungen als Mitteilung (die Uhrzeit wird schon gemerkt)
- Konto, Cloud-Sync, Teilen
- Keine Deutung und keine KI. Das bleibt so.

Die Oberfläche spricht nur mit `src/data/repository.ts`. Darunter liegt Dexie. Jeder Eintrag hat eine ULID, `createdAt`, `updatedAt` und `deletedAt`. Ein späteres Sync-Repository kann dieselben Methoden bedienen, letzter Schreibzugriff gewinnt. Schatten-Texte sollen erst mit Ende-zu-Ende-Verschlüsselung oder gar nicht in eine Cloud. Zielbild dafür: API auf Cloud Run in `europe-west3`, Datenbank Neon Postgres, Bilder in einem Objektspeicher.

## Lokal starten

Voraussetzung: Node.js 22 oder neuer.

```bash
npm ci
npm run dev
```

Die App liegt auf [http://localhost:5173](http://localhost:5173). Weitere Befehle:

```bash
npm test          # Vitest, Datenschicht
npm run lint
npm run typecheck
npm run build     # Ausgabe in dist/
npm run preview
```

## Auf dem iPhone ausprobieren, ohne Store

1. App bauen und irgendwo als HTTPS-Seite bereitstellen (siehe unten), oder im lokalen Netz `npm run dev -- --host` und das iPhone im selben WLAN.
2. In Safari öffnen.
3. Teilen → **Zum Home-Bildschirm**.
4. Danach startet Lebensmosaik ohne Browser-Leiste und bleibt offline nutzbar.

Safari kann Daten einer nicht installierten Seite irgendwann verwerfen. Deshalb die Installation und ab und zu ein Backup.

## Hosting

Empfohlen ist **Cloudflare Pages**: kostenlos, statisch, auch für eine spätere eigene Domain geeignet, und ohne die Einschränkung, die Vercel Hobby für kommerzielle Projekte setzt. Die App ist eine einzelne Seite mit Hash-Routen (`/#/mosaik`) und relativen Asset-Pfaden (`base: './'`). Es braucht keine Umleitung für tiefe Links.

Das musst du selbst tun:

1. Bei Cloudflare anmelden und **Workers & Pages → Create → Pages → Connect to Git** wählen.
2. Das Repository `dominikvoss95/Mosaik-App` verbinden, Branch `main`.
3. Build-Befehl: `npm run build`. Ausgabeverzeichnis: `dist`.
4. Node-Version 22 setzen (Umgebungsvariable `NODE_VERSION` = `22`).
5. Nach dem ersten grünen Build die `*.pages.dev`-Adresse auf dem iPhone öffnen und zum Home-Bildschirm hinzufügen.
6. Eigene Domain später in Pages unter Custom domains. In der Datenschutzerklärung den Hinweis ergänzen, dass der Hoster die IP-Adresse in technischen Logs sehen kann. Die Einträge selbst verlassen das Gerät nicht.

### Alternative: GitHub Pages

Im Repository liegt `.github/workflows/pages.yml`. Er veröffentlicht `dist` bei jedem Push auf `main`. Einmalig unter **Settings → Pages → Build and deployment → Source: GitHub Actions** aktivieren. Die Seite heißt dann ungefähr `https://dominikvoss95.github.io/Mosaik-App/`. Wegen der relativen Pfade funktioniert das ohne extra Basis-URL. GitHub Pages ist für eine Single-Page-App etwas umständlicher als Cloudflare, reicht zum Ausprobieren aber.

## iOS mit Capacitor 8

Das Projekt ist Capacitor 8, passend zu einer bestehenden TestFlight-Pipeline. Signing-Secrets liegen nicht im Repo.

```bash
npm run build
npx cap sync ios
npx cap open ios
```

In Xcode `ios/App/App.xcodeproj` öffnen, Team wählen, auf dem Gerät starten. Bundle-ID: `de.dominikvoss.lebensmosaik`. Mindestversion iOS 15. Die Foto-Freigabe ist in `Info.plist` schon auf Deutsch begründet. `ITSAppUsesNonExemptEncryption` ist false.

Vor dem ersten TestFlight-Upload in App Store Connect eine App mit dieser Bundle-ID anlegen. Die ID danach nicht mehr ändern.

Der Workflow `.github/workflows/ios-testflight.yml` startet nur von Hand. Ohne Secrets baut er das Web-Bundle und führt `cap sync` aus. Mit diesen Secrets archiviert er und lädt hoch:

| Secret | Inhalt |
| --- | --- |
| `BUILD_CERTIFICATE_BASE64` | Distribution-Zertifikat als `.p12`, base64 |
| `P12_PASSWORD` | Passwort der p12-Datei |
| `BUILD_PROVISION_PROFILE_BASE64` | App-Store-Profil, base64 |
| `KEYCHAIN_PASSWORD` | Beliebiges Passwort für die temporäre Keychain |
| `APPLE_TEAM_ID` | Team-ID |
| `APP_STORE_CONNECT_API_KEY_ID` | Key-ID |
| `APP_STORE_CONNECT_ISSUER_ID` | Issuer-ID |
| `APP_STORE_CONNECT_API_KEY_P8` | Inhalt der `.p8`-Datei |

Wenn deine andere App andere Secret-Namen verwendet, benenne sie in der Workflow-Datei um. Der signierte Lauf ist hier nicht ausgeführt worden, weil keine Zertifikate vorliegen.

## Backup

Unter **Mehr → Backup und Export**. Die ZIP-Datei ist nicht verschlüsselt. Schattenarbeit lässt sich auslassen. Glaubenssätze, die du ins Mosaik übernommen hast, bleiben in der Datei. Ein Import ersetzt alles auf diesem Gerät. Liegt das letzte Backup sieben Tage zurück und es gibt schon Inhalte, erinnert die Übersicht daran.

## Datenschutz

Lebensmosaik ist keine Therapie und stellt keine Diagnose. Bei Belastung: Telefonseelsorge, anonym und rund um die Uhr, 0800 111 0 111 und 0800 111 0 222, außerdem 116 123. [telefonseelsorge.de](https://www.telefonseelsorge.de/)

Die App-Sperre fehlt in dieser Web-Fassung noch. Teile das Gerät nicht, wenn die Einträge privat bleiben sollen. Impressum und Name vor einer Veröffentlichung unter **Mehr → Datenschutz** ergänzen.

Bilder der wichtigsten Ansichten, hell und dunkel, liegen in `docs/screenshots/`.

## Nachweise

Bilder und Schriften: [CREDITS.md](CREDITS.md).
