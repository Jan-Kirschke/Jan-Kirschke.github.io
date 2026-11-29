# Gitty Discord Relay — 60-Sekunden Setup (100% Kostenlos)

Dieses Script leitet Nachrichten aus dem interaktiven Gitty-Webterminal auf deiner Website sicher und verschlüsselt an deinen privaten Discord-Kanal weiter, ohne deinen Webhook-Token öffentlich auf GitHub preiszugeben.

### Schritt 1: Discord Webhook erstellen (30 Sek.)
1. Öffne Discord auf deinem Server in dem Kanal, in dem die Nachrichten ankommen sollen (z. B. `#notifications` oder `#gitty`).
2. Klicke auf das **Zahnrad (Kanal bearbeiten)** &rarr; **Integrationen** &rarr; **Webhooks** &rarr; **Neuer Webhook**.
3. Nenne ihn z. B. `Gitty Relay` und klicke auf **Webhook-URL kopieren**.

---

### Schritt 2: Kostenlosen Cloudflare Worker erstellen (30 Sek.)
1. Gehe auf [dash.cloudflare.com](https://dash.cloudflare.com/) (kostenloser Account reicht, keine Kreditkarte nötig).
2. Klicke im Menü links auf **Compute (Workers & Pages)** &rarr; **Create application** &rarr; **Create Worker**.
3. Gib dem Worker einen Namen (z. B. `gitty-relay`) und klicke auf **Deploy**.
4. Klicke auf **Edit Code**, lösche den Beispiel-Code und füge den gesamten Inhalt aus `gitty-relay-worker.js` ein.
5. Klicke oben rechts auf **Deploy**.

---

### Schritt 3: Discord Webhook URL als Secret hinterlegen
1. Klicke im Worker-Dashboard auf **Settings** &rarr; **Variables and Secrets**.
2. Klicke auf **Add** bei *Secrets*:
   - Name: `DISCORD_WEBHOOK_URL`
   - Value: *(Füge hier deine kopierte Discord Webhook URL ein)*
3. Klicke auf **Save and Deploy**.

---

### Schritt 4: URL in deiner Website eintragen
Kopiere die Worker-URL (z. B. `https://gitty-relay.<dein-subdomain>.workers.dev`) und trage sie in `script.js` bei `GITTY_RELAY_ENDPOINT` ein:

```javascript
const GITTY_RELAY_ENDPOINT = "https://gitty-relay.dein-subdomain.workers.dev";
```

Fertig! Sobald ein Besucher deiner Website eine Nachricht im Gitty-Terminal tippt und Enter drückt, ploppt sie mit Discord-Glow und Timestamp in deinem Discord auf.
