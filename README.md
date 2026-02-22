# Voice Agent Webhook (Vapi-ready MVP)

This project sets up the first stage of your Vapi voice agent:
- A real phone number can call in through Vapi.
- Vapi sends server-url webhook events to this service.
- The service responds to `assistant-request` and `tool-calls`.
- Backend integrations can be added later without changing call plumbing.

## What is implemented

- Local Express routes:
  - `POST /webhook`
  - `POST /vapi/webhook`
- Vercel file-based API routes:
  - `POST /api/webhook`
  - `POST /api/vapi/webhook`
  - `GET /api/healthz`
- `assistant-request` handling:
  - returns `assistantId` if `VAPI_ASSISTANT_ID` is set, or
  - returns an inline assistant config if `VAPI_ASSISTANT_ID` is not set.
- `tool-calls` handling for:
  - `get_business_hours`
  - `get_company_contact`
- `status-update` and `end-of-call-report` logging.
- Optional webhook auth with:
  - `X-Vapi-Secret` (`VAPI_WEBHOOK_SECRET`) or
  - Bearer token (`VAPI_WEBHOOK_BEARER_TOKEN`).
- In-memory session state (replaceable with Redis later).

## Project structure

```text
src/
  app.ts
  config.ts
  index.ts
  logger.ts
  routes/vapi.ts
  session/store.ts
  session/types.ts
  vercel/forward-to-app.ts
  vapi/assistant.ts
  vapi/auth.ts
  vapi/tools.ts
  vapi/types.ts
api/
  healthz.ts
  webhook.ts
  vapi/webhook.ts
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create local env file:

```bash
cp .env.example .env
```

3. Run the server:

```bash
npm run dev
```

4. Expose localhost publicly (pick one):
- ngrok
- Cloudflare Tunnel

Example with ngrok:

```bash
ngrok http 3000
```

5. Set `APP_BASE_URL` in `.env` to your public URL.

6. In Vapi:
- Create or select your assistant/phone number.
- Set **Server URL** to:
  - `https://<your-public-url>/webhook` (or `/vapi/webhook`)
- Configure webhook credentials if desired, and set matching env vars here.

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import the repo in Vercel as a new project.
3. Set environment variables in Vercel:
   - `VAPI_ASSISTANT_ID` (recommended)
   - `VAPI_WEBHOOK_SECRET` or `VAPI_WEBHOOK_BEARER_TOKEN` (if webhook auth is enabled)
   - `COMPANY_NAME`, `DEFAULT_SUPPORT_EMAIL`, `DEFAULT_SALES_EMAIL`, `DEFAULT_BUSINESS_HOURS`
4. Deploy.

This repo includes file-based Vercel routes:
- `api/webhook.ts`
- `api/vapi/webhook.ts`
- `api/healthz.ts`

In Vapi, set Server URL to:
- `https://<your-app>.vercel.app/api/webhook`

## Environment variables

See `.env.example`:

- `PORT`: server port.
- `APP_BASE_URL`: public base URL for your deployment/tunnel.
- `VAPI_ASSISTANT_ID`: if set, webhook responds with this assistant ID.
- `VAPI_WEBHOOK_SECRET`: validates `X-Vapi-Secret` header.
- `VAPI_WEBHOOK_BEARER_TOKEN`: validates bearer token auth.
- `VAPI_MODEL_PROVIDER`: provider for inline assistant config.
- `VAPI_MODEL_NAME`: model for inline assistant config.
- `COMPANY_NAME`: spoken company name.
- `DEFAULT_SUPPORT_EMAIL`: fallback support/billing contact.
- `DEFAULT_SALES_EMAIL`: fallback sales contact.
- `DEFAULT_BUSINESS_HOURS`: returned by business-hours tool.

## Quick checks

- Health endpoint:

```bash
curl http://localhost:3000/healthz
```

- Test webhook locally:

```bash
curl -X POST http://localhost:3000/webhook \
  -H "content-type: application/json" \
  -d '{"message":{"type":"assistant-request","call":{"id":"call_test"}}}'
```

## Next backend integration step

When your backend is ready:
1. Extend `src/vapi/tools.ts` with real CRM/ticketing/billing tools.
2. Move assistant/system behavior in `src/vapi/assistant.ts` to your production policy.
3. Replace `InMemorySessionStore` with Redis-backed `SessionStore`.
