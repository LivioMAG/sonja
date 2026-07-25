# Dauerhafte Projektregeln
- Frontend ausschliesslich in Vanilla JavaScript ES Modules, HTML und CSS; kein Frontend-Framework.
- Alle sichtbaren Texte sind Deutsch und verwenden `de-CH`, CHF und `Europe/Zurich`.
- Backend ist Supabase; RLS muss auf allen Tabellen erhalten bleiben.
- Niemals Secrets, Service-Role-Keys, Webhook-Konfiguration oder Telefonnummern ins Frontend aufnehmen.
- Telefonnummern werden getrennt geschützt und als E.164 gespeichert.
- Der konfigurierte HTTP-Webhook ist die einzige SMS-Schnittstelle.
- Vor Abschluss `npm run lint`, `npm test` und `npm run build` ausführen.
