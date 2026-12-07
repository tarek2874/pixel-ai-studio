# AI provider setup

Pixel AI Studio can route text-generation requests through Gemini, Groq, and Cloudflare Workers AI. Alibaba/Qwen is intentionally not included yet.

## Server environment variables

Add keys only in server-side environment settings (GitHub Codespaces Secrets for local preview and Vercel Project Settings → Environment Variables for deployment). Never add keys to client-side code or commit them.

- `GEMINI_API_KEY` — optional Google AI Studio key
- `GROQ_API_KEY` — optional Groq key
- `CLOUDFLARE_API_TOKEN` — existing Cloudflare Workers AI token
- `CLOUDFLARE_ACCOUNT_ID` — existing Cloudflare account ID
- `AI_PROVIDER_ORDER` — optional comma-separated order; default: `gemini,groq,cloudflare`
- `GEMINI_MODEL` — optional model override; default: `gemini-2.5-flash`
- `GROQ_MODEL` — optional model override; default: `llama-3.3-70b-versatile`

At least one provider must be configured. The router skips providers without keys and tries the next configured provider if a request fails. Cloudflare remains the fallback when its two existing credentials are present.

After adding or changing Vercel environment variables, redeploy the project for the production runtime to receive them. Free-tier quotas and model availability are controlled by each provider and can change.
