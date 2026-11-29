/**
 * Gitty Web-Relay -> Discord Bridge (Cloudflare Worker)
 * 100% Free Serverless Relay (up to 100,000 requests/day, 0€/month)
 * 
 * Securely forwards terminal dispatches from jankirschke.de to your private Discord Webhook
 * without exposing your Discord secret on GitHub.
 */

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get("Origin") || "";
    const allowedOrigins = [
      "https://jankirschke.de",
      "https://www.jankirschke.de",
      "https://jan-kirschke.github.io",
      "http://localhost:3000",
      "http://127.0.0.1:5500",
      "http://localhost:8000"
    ];

    const isAllowed = !origin || allowedOrigins.includes(origin) || origin.endsWith(".github.io") || origin.includes("localhost");

    const corsHeaders = {
      "Access-Control-Allow-Origin": origin || "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    try {
      const data = await request.json();
      const sender = (data.sender || data.from || "Anonymous").trim().substring(0, 100);
      const message = (data.message || "").trim().substring(0, 2000);

      if (!message) {
        return new Response(JSON.stringify({ error: "Message content cannot be empty." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }

      // Check for Discord webhook URL in environment secret
      const webhookUrl = env.DISCORD_WEBHOOK_URL;
      if (!webhookUrl) {
        return new Response(JSON.stringify({ 
          error: "DISCORD_WEBHOOK_URL secret is not set in Cloudflare Worker settings." 
        }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }

      // Format Discord Embed with GitLab Orange styling (#fc6d26 = 16542758)
      const discordPayload = {
        username: "Gitty Terminal Relay",
        avatar_url: "https://jankirschke.de/images/jan_avatar.png",
        embeds: [
          {
            title: "⚡ Gitty Dispatch Received",
            color: 16542758,
            fields: [
              {
                name: "Sender / Handle",
                value: `\`${sender}\``,
                inline: true
              },
              {
                name: "Origin",
                value: origin || "jankirschke.de",
                inline: true
              },
              {
                name: "Message",
                value: message
              }
            ],
            footer: {
              text: "Gitty Messenger Relay • jankirschke.de"
            },
            timestamp: new Date().toISOString()
          }
        ]
      };

      const discordRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(discordPayload)
      });

      if (!discordRes.ok) {
        const errorText = await discordRes.text();
        return new Response(JSON.stringify({ error: "Discord rejected payload: " + errorText }), {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }

      return new Response(JSON.stringify({ 
        success: true, 
        message: "Message dispatched to Jan's Discord channel.",
        delivered_at: new Date().toISOString() 
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });

    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
  }
};
