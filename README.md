# Screening interview

A five-question screening interview for a company, on a single phone screen. The interviewer greets the candidate, asks the questions one at a time, and closes by saying the hiring manager will be in touch. The candidate answers by chat or by a voice call with the same interviewer.

## Run

```bash
pnpm install
cp .env.example .env.local   # GOOGLE_GENERATIVE_AI_API_KEY and AI_GATEWAY_API_KEY
pnpm dev
```

- `/` is the interview.
- `/llms.txt` describes the site for other agents ([llmstxt.org](https://llmstxt.org)). `robots.txt`, `sitemap.xml` and `manifest.webmanifest` come from Next's metadata conventions.

## How it works

- `entrevista/entrevista.ts` holds the interview: name, greeting, the five questions, the closing line, and `instrucciones(canal)`, the one prompt builder for chat and voice. To change a question, edit the list. Both channels pick it up.
- Chat uses AI SDK 7 (`useChat`) with `gemini-3.5-flash`, straight to the Gemini API with `GOOGLE_GENERATIVE_AI_API_KEY`. Without that key it falls back to `gemini-2.5-flash` through AI Gateway. The chat's first message is one of five greetings, picked at random and shown after a short typing pause with no model call.
- Voice uses `experimental_useRealtime` with `spacexai/grok-voice-3.0` and the `carina` voice. `/api/voz/token` trades the Gateway credential for a one-time token. That credential is `AI_GATEWAY_API_KEY` when set, otherwise the Vercel OIDC token, and the audio goes from the browser to the Gateway. Once the call connects, the client requests a response, so the interviewer speaks first.
- The orb is AI Elements' [Persona](https://elements.ai-sdk.dev/components/persona). The glass is [Liquid Glass UI](https://liquidglass.onemorethink.dev) (MIT), copied unchanged into `components/liquid-glass/`. Controls come from [ui-sdk](https://ui-sdk.dev) and are exposed to browser agents with WebMCP.

Models and voice can be changed with `MODELO_TEXTO`, `MODELO_VOZ` and `VOZ` (defaults in `lib/modelos.ts`).

## Verify

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
pnpm eval   # 16 scenarios against the real chat model, about 7 minutes on the free Gateway tier
```
