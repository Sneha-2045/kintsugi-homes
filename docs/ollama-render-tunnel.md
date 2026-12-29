# Rylestate Location Intelligence Ollama proxy

Rylestate Location Intelligence reads `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, and
`OLLAMA_PROXY_TOKEN`. It performs authenticated `GET /api/tags` checks and
`POST /api/chat` generation requests. The local proxy added in
`scripts/ollama-auth-proxy.mjs` listens only on `127.0.0.1:11435`, validates
the Bearer token, and forwards only those two paths to Ollama at
`127.0.0.1:11434`. It also relays Ollama chat streaming responses.

## Start Ollama

Keep Ollama on loopback and confirm the expected model is present:

```sh
OLLAMA_HOST=127.0.0.1:11434 ollama serve
ollama pull llama3.1:8b
curl -sS http://127.0.0.1:11434/api/tags
```

The `curl` request is local only. Ollama's port `11434` must not be published
through Cloudflare or opened on the router.

## Start the Rylestate proxy

`OLLAMA_PROXY_TOKEN` must be a strong random value of at least 32 characters;
use a 64-character value from `openssl rand -hex 32`. Configure the same value
in Render and in the local proxy process. Do not commit it or include it in a
command argument.

In a macOS zsh terminal, enter the token without echoing it, then start the
proxy:

```zsh
read -r -s "OLLAMA_PROXY_TOKEN?Enter the same secret configured in Render: "
print
export OLLAMA_PROXY_TOKEN
npm run ollama:proxy
```

The proxy refuses to start if the token is missing or shorter than 32
characters. It logs only its loopback address, never the token. Leave this
terminal open. In another terminal, use `caffeinate -dimsu` while the proxy and
tunnel are running to prevent macOS sleep. Stop it with Ctrl-C. For reliable
daily scheduling, keep the Mac powered, awake, and connected; a dedicated
always-on host is preferable to a laptop.

The local health check also requires Bearer authentication and performs a real
Ollama `GET /api/tags` request:

```zsh
read -r -s "OLLAMA_PROXY_TOKEN?Enter the same secret configured in Render: "
print
curl -sS http://127.0.0.1:11435/healthz \
  -H "Authorization: Bearer ${OLLAMA_PROXY_TOKEN}"
unset OLLAMA_PROXY_TOKEN
```

Expected result: `{"ok":true,"upstream":"ollama"}`. An unauthenticated
request returns 401. The proxy returns 502 when Ollama is unavailable and 504
when an upstream request times out.

## Cloudflare Tunnel

For a temporary local test, the exact command targets the proxy port:

```sh
cloudflared tunnel --url http://127.0.0.1:11435
```

This creates a Quick Tunnel. Cloudflare says Quick Tunnel hostnames are random,
change when a new tunnel is created, and are for testing/development rather
than production. The Rylestate production readiness check intentionally rejects
`trycloudflare.com` hosts. [Cloudflare Quick Tunnel limits](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)

For production, create a **named Cloudflare Tunnel** and a published
application route for a stable hostname on a domain in your Cloudflare account.
Set its local service to `http://127.0.0.1:11435`, then run the connector with
the command Cloudflare provides (typically `cloudflared tunnel run <TUNNEL_NAME>`).
Do not publish port `11434`. Cloudflare documents named tunnels and published
routes in its [tunnel setup guide](https://developers.cloudflare.com/tunnel/get-started/).

The proxy itself enforces the Bearer token on `/healthz`, `/api/tags`, and
`/api/chat`; only those two API paths are forwarded upstream. This remains
necessary even though the tunnel gives the service an HTTPS hostname.

## Render configuration

After the named tunnel is running, set these backend-only Render variables:

```text
OLLAMA_BASE_URL=https://<stable-cloudflare-hostname>
OLLAMA_MODEL=llama3.1:8b
OLLAMA_PROXY_TOKEN=<same random token entered in the local proxy terminal>
```

Redeploy/restart the Render backend after changing the endpoint. These
variables configure Location Intelligence only. Blog automation now uses
Gemini and its readiness action does not inspect this Ollama tunnel. Verify the
Location Intelligence integration with its own authenticated test request
before relying on it.

The proxy does not store or log credentials, and its upstream is fixed to
`http://127.0.0.1:11434`. It accepts only a GET to `/api/tags` and a POST to
`/api/chat`; unsupported methods and paths are rejected.
