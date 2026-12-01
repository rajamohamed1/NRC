# chatbot-token-service

A small, standalone Spring Boot service that holds the TAMM chatbot `client_secret`
server-side, exchanges it for an entity-level access token, caches that token, and
serves it to the TAMM chat loader through one endpoint: `GET /api/chatbot/host-token`.

**This is deliberately not a Liferay client extension.** None of Liferay's CET
"microservice" types (`objectAction`, `workflowAction`, `notificationType`, ...) fit a
public, same-origin, browser-reachable endpoint with no Liferay-triggered contract —
they're all built for Liferay to call *into* them for a specific internal event. This
service is called *by the browser*, directly, before any Liferay session exists. It's
designed to run as its own container, deployed behind the same reverse proxy / gateway
/ CDN that fronts the Liferay site, with that proxy routing `/api/chatbot/host-token`
to this service and everything else to Liferay. That's what makes it genuinely
same-origin (TAMM security rule 03) regardless of whether Liferay itself is
self-hosted or on Liferay Cloud.

The chatbot's actual page-embed script (the `window.ChatbotWidgetSettings` + TAMM's
`chat-loader.min.js`) lives separately, as the Liferay `globalJS` client extension at
`client-extensions/adge-chatbot-loader/` — that part *does* belong in Liferay, since
it's just a script injected into pages Liferay serves.

## How the seven TAMM security rules are met here

| # | Rule | Where |
| --- | --- | --- |
| 01 | `client_secret` stays on the server | Never appears in source; read from `TAMM_CLIENT_SECRET` env var only. Never logged (`TammTokenClient` builds the `Authorization` header inline and never writes the secret to a log statement). |
| 02 | Credentials only in `Authorization: Basic` | `TammTokenClient.fetchToken()` — `grant_type`/`scope` go in the form body, nothing else; `x-Gateway-APIKey` is a separate header, also from env. |
| 03 | Token endpoint same-origin, rate-limited, `Cache-Control: no-store` | Same-origin: deployment topology (see above). Rate-limited: `RateLimitFilter` (Bucket4j, per source IP). `no-store`: `ChatbotTokenController` sets `Cache-Control: no-store` + `Pragma: no-cache` on every response, success or failure. |
| 04 | Chat loader only from TAMM's allow-listed URLs | Enforced in your CSP, not this service — see "CSP and network allow-list" below. |
| 05 | HTTPS everywhere the chatbot is hosted | Enforced by your reverse proxy/load balancer TLS termination; `HttpStrictTransportSecurity` header is set here as a second layer. |
| 06 | Staging URLs/credentials only on staging | `application-stage.yml` / `application-prod.yml` Spring profiles, each with its own TAMM URL; credentials come from each environment's own secret store, never shared between them. |
| 07 | Tell TAMM before a new domain goes live | Process, not code — see your DevOps runbook. |

## Architecture

```
Visitor's browser
       |
       | GET /api/chatbot/host-token   (same-origin)
       v
Reverse proxy / gateway  --- routes /api/chatbot/* here, everything else to Liferay
       |
       v
chatbot-token-service (this project)
       |
       | one cached call per ~24h, not per request
       v
TAMM token API  (POST .../token, Basic auth + x-Gateway-APIKey)
```

### Token caching — one token for the entity, not per visitor

`TammTokenCacheService` holds exactly one token in memory, shared by every request.
A background tick (`@Scheduled`, every 30s) refreshes it once it's within
`tamm.refresh-buffer-seconds` (default 300s) of expiry — a visitor's request is never
what triggers a live TAMM call, except on a cold start right after this service boots,
and that path is single-flighted (a `synchronized` block) so a burst of simultaneous
requests at startup makes exactly one TAMM call, not one each.

**Single instance by default.** This cache is in-memory and local to the JVM. If you
scale this service to multiple replicas, each replica caches and refreshes
independently — each is internally correct, but they're not coordinated, so you'll
make up to N times the TAMM calls (still far below any reasonable rate, since each is
~once per 24h). If that ever matters, swap `TammTokenCacheService`'s storage for a
shared cache (Redis) behind the same two methods (`getAccessToken()`,
`refreshIfNeeded()`) — nothing else in the service needs to change.

### Resilience

- **Retry + circuit breaker** (resilience4j) around the TAMM call: 3 attempts with a
  500ms backoff, then a circuit breaker that opens for 30s after a 50% failure rate
  over the last 10 calls — a TAMM outage degrades to "serve the last good cached
  token until it expires, then fail closed" rather than hammering a down endpoint.
- **Fail closed, not open.** If TAMM is unreachable and no cached token is available
  (or the cached one has actually expired), the endpoint returns `503` with a generic
  body. It never returns a stale/invalid token or an empty success response.
- **Startup never blocks on TAMM.** If TAMM happens to be down when this service
  boots, the app still starts; the scheduled tick keeps retrying.

### Rate limiting

Per-source-IP token bucket (Bucket4j), default 60 requests/minute/IP — generous,
because this endpoint is called once per page load per visitor, from many distinct
IPs, and must never be the flaky part of the page. Tune via `chatbot.rate-limit.*`.
Trusts `X-Forwarded-For` for the real client IP, which is safe **only** because this
service must never be reachable directly from the internet (see "Network exposure"
below) — if it ever were, that header becomes spoofable and rate limiting becomes
trivially bypassable.

### Defense in depth beyond the seven rules

- `OriginValidationFilter`: an optional second check that a request's `Origin`/
  `Referer` (when present) matches `chatbot.allowed-origins`. Off by default (empty
  list); the real same-origin guarantee is the network topology, not this check —
  enable it only if you want a second layer and have verified it doesn't reject
  legitimate same-origin calls that omit the `Origin` header.
- Security headers on every response: `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, HSTS.
- CSRF protection is **disabled** deliberately: this is a stateless, cookie-free,
  side-effect-free `GET` endpoint. CSRF protection exists to protect session-tied
  state changes, which don't exist here.
- `/internal/actuator/health` is the only other exposed path — keep it off any public
  route at your reverse proxy; it's for your own health checks, not visitors.

## Network exposure — read this before deploying

This service must **never** have its container port reachable directly from the
internet. Firewall it so the only path in is through your reverse proxy / gateway,
which should expose exactly `/api/chatbot/host-token` (and your own internal path to
`/internal/actuator/health` for health checks) under the Liferay site's own domain.
Every other path this service doesn't even define, but a defense-in-depth firewall
rule costs nothing.

## Configuration

All secrets are environment variables — never commit real values.

| Variable | Required | Example |
| --- | --- | --- |
| `TAMM_TOKEN_URL` | Yes (or via Spring profile) | `https://api.abudhabi.ae/gateway/TammJourneyAuth/2.0/token` |
| `TAMM_CLIENT_ID` | Yes | issued by TAMM per environment |
| `TAMM_CLIENT_SECRET` | Yes | issued by TAMM per environment — **secrets manager only** |
| `TAMM_GATEWAY_API_KEY` | Yes | from ADConnect, your entity's own gateway key |
| `CHATBOT_ALLOWED_ORIGINS` | No | comma-separated, e.g. `https://www.entity.gov.ae` |
| `SPRING_PROFILES_ACTIVE` | Yes | `stage` or `prod` |

## Running it

```bash
# Local build and test (no Docker needed if you have JDK 21 + Maven)
mvn clean verify

# Run locally
SPRING_PROFILES_ACTIVE=stage \
TAMM_TOKEN_URL=https://stage-api.abudhabi.ae/gateway/TammJourneyAuth/2.0/token \
TAMM_CLIENT_ID=... TAMM_CLIENT_SECRET=... TAMM_GATEWAY_API_KEY=... \
java -jar target/chatbot-token-service.jar

# Container build
docker build -t chatbot-token-service .
docker run --rm -p 8081:8081 \
  -e SPRING_PROFILES_ACTIVE=stage \
  -e TAMM_TOKEN_URL=... -e TAMM_CLIENT_ID=... -e TAMM_CLIENT_SECRET=... -e TAMM_GATEWAY_API_KEY=... \
  chatbot-token-service
```

Verify once running:

```bash
curl -i http://localhost:8081/api/chatbot/host-token
# Expect: 200 with {"access_token": "..."} and Cache-Control: no-store
# (or 503 {"error":"token_unavailable"} if TAMM credentials are not yet real ones)
```

## CSP and network allow-list (not this service's job, but required alongside it)

Add to your Content-Security-Policy / WAF / outbound firewall, per TAMM's kit:

- Outbound (this service's egress): `https://api.abudhabi.ae` (prod) /
  `https://stage-api.abudhabi.ae` (stage) — the token API.
- Your site's CSP (`frame-src`/`script-src` as appropriate): `https://www.tamm.abudhabi`
  (prod) / `https://stage.tamm.abudhabi` (stage) — chat widget iframe + loader script.
- `connect-src https://unpkg.com https://cdn.jsdelivr.net;` — the chatbot's animation
  runtime.
- Never allow the staging TAMM domains on the production site, or vice versa (rule 06).

## Logging and secrets

Never add a log statement that prints: the full `Authorization` header, `client_secret`,
`gateway-api-key`, or a full `access_token`. `TammTokenClient` and
`TammTokenCacheService` only ever log metadata (status codes, exception class names,
token lifetime in seconds) — follow that pattern for any new log line.

## Tests

`ChatbotTokenServiceIntegrationTest` (Spring Boot test, mocks `TammTokenClient` so no
real TAMM call is made) covers:

- The endpoint returns the cached token with `Cache-Control: no-store`, and repeated
  requests don't each trigger a new TAMM call.
- Non-`GET` requests are rejected.
- Exceeding the configured rate limit returns `429`.
