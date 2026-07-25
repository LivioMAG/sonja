# Miteinander

Mobile, deutschsprachige Web-App für gemeinsame Veranstaltungen. Ein anonymer Supabase-Benutzer erstellt einen nicht erratbaren Room-Link; Gäste treten ohne sichtbare Registrierung bei und organisieren Mitbringliste, Kosten, Zahlungen und persönliche SMS-Erinnerungen in Echtzeit.

## Architektur und Sicherheit

- **Frontend:** HTML5, CSS3 und Vanilla-JavaScript-ES-Module, gebaut mit Vite. Nur Projekt-URL und Publishable-/Anon-Key erreichen den Browser.
- **Backend:** Supabase Auth, PostgreSQL/RLS, RPCs, Realtime, Edge Functions, Cron, `pg_net` und Vault.
- **Telefonnummern:** getrennt in `participant_contacts`, auf E.164 normalisiert und durch RLS geschützt.
- **SMS:** ausschliesslich serverseitiger HTTP-Webhook. Reservierung, Unique Constraint, Status und Idempotency-Key verhindern Doppelversand; Fehler werden höchstens dreimal versucht.
- **Zeit:** Eingaben sind lokale Room-Zeit, standardmässig `Europe/Zurich`; PostgreSQL berechnet `starts_at` und `reminder_at` als UTC-fähige `timestamptz`-Werte.

## 1. Voraussetzungen

- Node.js 20.19 oder neuer und npm
- ein Supabase-Projekt mit Zugriff auf SQL Editor und Edge Functions
- [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started)
- ein HTTPS-Webhook, der JSON mit `phone_number` und `message` akzeptiert

## 2. Installation

```bash
npm install
cp public/config/supabase.config.example.json public/config/supabase.config.json
cp config/webhook.config.example.json config/webhook.config.json
```

Beide kopierten Dateien sind ignoriert. Niemals echte Secrets committen.

## 3. Supabase vorbereiten

1. Projekt im Supabase Dashboard erstellen.
2. Unter **Authentication → Providers → Anonymous Sign-Ins** anonyme Anmeldungen aktivieren. Ohne diese Einstellung kann die App nicht starten.
3. In `public/config/supabase.config.json` die Projekt-URL und den **Publishable-/Anon-Key** eintragen. Keinen Secret- oder Service-Role-Key verwenden.
4. In `config/webhook.config.json` HTTPS-Webhook, optionalen Key, dessen Headernamen und ein langes zufälliges Cron-Secret eintragen.
5. Den Inhalt von `supabase/setup.sql` einmal im SQL Editor ausführen. Er erstellt Extensions, Tabellen, Trigger, RPCs, RLS-Policies, Grants und Realtime-Publikationen.

Falls `pg_cron`, `pg_net` oder Vault im Projekt noch nicht aktiv sind, diese zuerst unter **Database → Extensions** aktivieren. Die Datenbankfunktionen prüfen Mitgliedschaft über `auth.uid()`, sperren konkurrierende Claims/Kostenänderungen und nehmen keine Client-Benutzer-ID entgegen.

## 4. CLI, Secrets und Edge Function

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
npm run config:check
npm run config:sync
npm run secrets:push
supabase functions deploy process-reminders --no-verify-jwt
```

`config:sync` schreibt `supabase/.env.local` für lokale Edge-Function-Tests und generiert Cron-SQL. `secrets:push` übergibt nur `WEBHOOK_URL`, `WEBHOOK_KEY`, `WEBHOOK_KEY_HEADER` und `CRON_SECRET` an die CLI. Das Skript liest und setzt ausdrücklich keinen Service-Role-Key; Supabase stellt `SUPABASE_SERVICE_ROLE_KEY` der deployten Function serverseitig bereit. Secret-Werte erscheinen nicht in Logs.

Lokal lässt sich die Function so starten:

```bash
supabase functions serve process-reminders --env-file supabase/.env.local --no-verify-jwt
curl -X POST http://127.0.0.1:54321/functions/v1/process-reminders \
  -H 'Content-Type: application/json' \
  -H 'x-cron-secret: YOUR_LOCAL_CRON_SECRET' -d '{}'
```

## 5. Cron installieren

```bash
npm run cron:generate
```

Anschliessend `supabase/generated/cron.sql` im SQL Editor ausführen. Es ersetzt einen gleichnamigen Job, legt Projekt-URL und Cron-Secret im Vault ab und ruft jede Minute `process-reminders` mit kurzem Timeout auf. Die eingecheckte generierte Datei enthält nur Platzhalter; nach der lokalen Generierung enthält sie sensible Werte und darf nicht weitergegeben werden. Es wird kein Service-Role-Key in SQL gespeichert.

## 6. Entwicklung, Tests und Build

```bash
npm run dev
npm run lint
npm test
npm run build
```

Vite zeigt die lokale URL an. Der Produktions-Build landet in `dist/`. Für die öffentliche App muss `public/config/supabase.config.json` beim Build vorhanden sein.

## 7. Statisches Deployment

Den Inhalt von `dist/` auf Netlify, Cloudflare Pages, S3, GitHub Pages oder einen anderen HTTPS-Static-Host laden. Da Hash-Routing (`#/room/…`) verwendet wird, sind keine Server-Rewrite-Regeln nötig. Die produktive Origin gegebenenfalls in Supabase unter **Authentication → URL Configuration** zulassen.

## 8. Webhook-Vertrag testen

Der Webhook erhält pro Teilnehmer genau:

```json
{
  "phone_number": "+41791234567",
  "message": "Hallo Anna, Erinnerung an «Grillabend»: 18.08.2026 um 18:00 Uhr. Bitte mitbringen: Getränke und Teller. Noch zu bezahlen: CHF 50.00."
}
```

Header sind `Content-Type: application/json`, `X-Idempotency-Key` sowie optional der konfigurierte Key-Header. Nur HTTP 2xx gilt als Erfolg. Antworten und Fehler werden gekürzt gespeichert; Timeout ist sieben Sekunden. Fehlgeschlagene Zustellungen werden bei späteren Cron-Läufen bis insgesamt drei Versuchen erneut reserviert.

## Funktionsumfang

- Room-Erstellung und Beitritt in jeweils einer DB-Transaktion
- eingeschränkte Vorschau vor Beitritt und Share/Web-Share-Fallback
- transaktionssicheres Übernehmen/Freigeben von Mitbring-Einträgen
- serverseitig begrenzte Kostenbeteiligung und Owner-Zahlungsfreigabe
- Live-Aktualisierung von Rooms, Personen, Mitbringlisten, Kosten und Beteiligungen
- individualisierte Erinnerung mit Gegenständen und offenem Betrag
- responsive, tastatur- und Safe-Area-taugliche Mobile-UI

## Typische Fehler

- **„Einrichtung erforderlich“:** `public/config/supabase.config.json` fehlt, enthält Platzhalter oder einen verbotenen Secret-Key.
- **Anonyme Anmeldung fehlgeschlagen:** Anonymous Sign-In im Dashboard aktivieren und Auth-URL prüfen.
- **Room nicht gefunden:** Share-Code ist ungültig, Room gelöscht oder SQL/RLS wurde nicht vollständig installiert.
- **Telefonnummer ungültig:** Vorwahl separat mit `+` und eine gültige nationale Nummer eingeben; gespeichert werden höchstens 15 Ziffern nach `+`.
- **Erinnerung in Vergangenheit:** Anlass oder Erinnerungstage so ändern, dass beide Zeitpunkte zukünftig sind.
- **Keine Realtime-Updates:** Tabellen in `supabase_realtime` prüfen und WebSocket-Verbindung/Adblocker kontrollieren.
- **Cron 401:** Vault-Cron-Secret und Function-Secret erneut mit `npm run config:sync`, `npm run secrets:push` und `npm run cron:generate` synchronisieren.
- **Webhook-Fehler:** als Owner `reminder_deliveries` prüfen; URL, Zertifikat, Header und Antwortzeit kontrollieren. Telefonnummern oder Keys nie in Tickets/Logs kopieren.

## Bekannte MVP-Grenzen

Es gibt keine Telefonnummern-Verifikation/OTP, keine direkte SMS-Provider-Integration und nur CHF. Die App setzt ein entferntes Supabase-Projekt für End-to-End-Datenbanktests voraus; lokale Unit-Tests prüfen pure Logik, Payload und Build-Sicherheit. Schema-Änderungen sollten künftig als versionierte Migrationen ergänzt werden.
