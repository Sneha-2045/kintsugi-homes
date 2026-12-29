# Secure Ollama access from Render

The blog backend talks to Ollama using `GET /api/tags` for readiness and
`POST /api/chat` for generation. Both requests include
`Authorization: Bearer ${OLLAMA_PROXY_TOKEN}`. A MacBook's `localhost` and
private LAN address are not reachable from a Render service. The Render
endpoint must be an HTTPS hostname that routes to an authenticated proxy.
Do not use a `trycloudflare.com` Quick Tunnel for production: its hostname is
random, changes when a new quick tunnel is created, and only works while that
connector process remains online ([Cloudflare Quick Tunnel limits](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)). Use a named tunnel and a published hostname on a domain in Cloudflare ([named tunnel setup](https://developers.cloudflare.com/tunnel/get-started/)).

## MacBook with Cloudflare Tunnel and Caddy

This keeps Ollama bound to loopback, opens no inbound router ports, adds HTTPS
at Cloudflare's tunnel edge, and requires the existing bearer token at a local
reverse proxy before forwarding either supported API path.

1. Keep Ollama bound to the Mac only:

   ```sh
   OLLAMA_HOST=127.0.0.1:11434 ollama serve
   ollama pull llama3.1:8b
   ```

2. Install Caddy and `cloudflared` on the Mac. Create a named Cloudflare Tunnel
   in the Cloudflare dashboard and choose a hostname on a domain in that
   account, such as `ollama.example.com`.

3. Create a long random bearer token (for example, `openssl rand -hex 32`).
   Store the same value as `OLLAMA_PROXY_TOKEN` in the Render backend and in
   the Mac process environment used to start Caddy. Do not put it in Git, a
   Caddyfile, a URL, or a command argument.

4. Save this Caddy configuration as `Caddyfile` on the Mac:

   ```caddyfile
   http://127.0.0.1:8787 {
       @authorized {
           path /api/tags /api/chat
           header Authorization "Bearer {$OLLAMA_PROXY_TOKEN}"
       }
       handle @authorized {
           reverse_proxy 127.0.0.1:11434
       }
       handle /api/* {
           respond "Unauthorized" 401
       }
       handle {
           respond "Not found" 404
       }
   }
   ```

   Validate it locally with `caddy validate --config ./Caddyfile`, then run
   Caddy with `OLLAMA_PROXY_TOKEN` in its environment. Confirm an unauthenticated
   request to local `/api/tags` returns 401 and the authenticated request
   returns the Ollama model list.

5. In the named Tunnel's published application route, map
   `ollama.example.com` to `http://127.0.0.1:8787`. Run the tunnel connector on
   the Mac. Cloudflare's tunnel maps a public hostname to the local service;
   Caddy still rejects requests without the bearer token. Do not add a direct
   route to port `11434`.

6. Configure these server-only Render values:

   ```text
   OLLAMA_BASE_URL=https://ollama.example.com
   OLLAMA_MODEL=llama3.1:8b
   OLLAMA_PROXY_TOKEN=<the same random token, entered through Render's secret UI>
   ```

7. Redeploy/restart the Render service after setting the values, then use the
   admin read-only Ollama check. It must report `status=ready`, model
   `llama3.1:8b`, and an endpoint host matching the tunnel hostname. That check
   verifies `/api/tags` and model presence. Only after it passes should an
   approved end-to-end article test exercise `/api/chat`, Replicate, Cloudinary,
   MongoDB, and GitHub.

Keep the Mac awake and both Ollama and the tunnel connector running. A MacBook
that sleeps or disconnects makes the endpoint unavailable. For durable
production scheduling, the safer long-term host is an always-on private VM or
managed machine with the same authenticated HTTPS proxy contract.

The readiness endpoint returns only the endpoint host and coarse endpoint
classification (`loopback`, `private-ip`, `public-ip`, `hostname`, `quick-tunnel`,
`invalid`, or `not-configured`). Production readiness rejects loopback and
Quick Tunnel endpoints. It never returns the bearer token.
