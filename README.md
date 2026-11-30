# Beautyology AI Demo (independent concept)

A Cloudflare Pages + Pages Functions starter with Groq primary and OpenRouter fallback. This is not an official Beautyology product or affiliation.

## Requirements
- Node.js 20+
- Cloudflare account
- Groq API key and/or OpenRouter API key

## Local run
```bash
npm install -D wrangler
npx wrangler pages dev public --compatibility-date=2026-11-30
```
Pages Functions are discovered from `functions/` when using the Pages project root. For local secrets, create `.dev.vars` in the project root:
```dotenv
GROQ_API_KEY=your_groq_key
OPENROUTER_API_KEY=your_openrouter_key
```
Never commit `.dev.vars`.

## Deploy
1. Push this project to a GitHub repository.
2. In Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git.
3. Set build command to empty (static HTML) and output directory to `public`.
4. Add `GROQ_API_KEY` and `OPENROUTER_API_KEY` as encrypted secrets in Settings → Variables and Secrets.
5. Add `GROQ_MODEL` (default `openai/gpt-oss-20b`) and `OPENROUTER_MODEL` (default `openrouter/free`) as ordinary variables.
6. Deploy and test `/api/models` and the chat interface.

## API endpoints
- `POST /api/chat` — body `{ "messages": [{"role":"user","content":"..."}] }`
- `GET /api/models` — retrieves current model listings from configured providers.

## Important production work still required
- Add D1-backed product catalogue, FAQ, orders and chat history.
- Add authentication, rate limits, abuse protection, request-size limits and cost budgets.
- Validate current model IDs and provider capabilities before selecting models. `/api/models` returns live model IDs; it does not imply every listed model supports chat completions.
- Configure a verified domain and update the OpenRouter HTTP-Referer.
- Add a human handoff/contact workflow and retailer-approved content.
- Add safety-reviewed skincare guidance and avoid medical diagnosis.

## Model selection
`openrouter/free` dynamically chooses a currently available free model; this is not a fixed model list. Set `OPENROUTER_MODEL` to a specific model ID when needed. Groq model IDs can be changed through the live `/api/models` result and Groq's model docs.
