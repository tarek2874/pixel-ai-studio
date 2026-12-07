# Pixel AI Studio

A responsive AI-assisted creative and study workspace built with Next.js, React and TypeScript.

## Workspaces

- **AI Photo Studio:** Cloudflare FLUX image generation and prompt-based AI image edits, plus browser-local light, colour, sharpness and portrait presets. Generative edits can alter faces; identity preservation is not guaranteed.
- **AI Notes Maker:** creates structured study notes from prompts and supported text/PDF extraction, with print/save-to-PDF workflow and readable handwritten-style headings, highlights and keyword emphasis.
- **Technical Sketch Lab:** includes built-in marine starting-air 2D and conceptual isometric diagrams, plus a piston schematic. Other topics receive an AI drawing brief and a generated concept flow sketch where the output contains a component list; this is not CAD or a verified maker drawing.
- **AI Study Assistant:** explanations, worked examples, quizzes and revision cards. Treat marine engineering material as study guidance and verify safety-critical information against approved references.
- **Social Media Manager:** creates editable draft posts for Instagram, Facebook, YouTube and TikTok. It supports copy/export and approval marking, but does not connect to accounts, publish, schedule, or provide live analytics.
- **PDF Studio:** browser-local PDF operations including merge, split, page management, image-to-PDF, OCR and selected export/overlay tools. OCR and large-document operations can be memory-intensive. It does not provide cryptographic signatures or guaranteed removal of flattened watermarks.
- **Team AI:** a coordinated six-role response (Team Leader, Researcher, Marine Engineer, Designer, Writer and Reviewer). The roles are orchestrated by one configured model request; they are not six separate autonomous services. Responses are not saved as shared team history.

## AI provider routing

Text generation in Notes, Sketch, Study, Team AI and Social content uses a shared server-side provider router. It tries configured providers in the order in `AI_PROVIDER_ORDER`, defaulting to Gemini, then Groq, then Cloudflare. Providers without credentials are skipped; failed calls fall through to the next configured provider.

Photo generation and image editing currently use Cloudflare Workers AI directly. Text provider keys alone do not enable image generation.

See [AI-PROVIDERS.md](./AI-PROVIDERS.md) for environment variables and setup. Free usage is subject to each provider's current quotas, rate limits, model availability and account terms. No provider is guaranteed to be free or unlimited.

## Run locally or in Codespaces

```bash
npm install
npm run dev -- --hostname 0.0.0.0
```

Open the forwarded port shown by Codespaces (usually 3000). For a production build:

```bash
npm run build
```

## Deployment

The project is connected to Vercel. Configure required server-side environment variables in the Vercel project before deploying. API credentials must never be placed in client-side code or committed to Git. Production changes are not live until a successful production deployment is marked Ready.

## Safety and privacy

- PDF Studio's local tools process files in the browser; PDF text extraction for AI workflows sends extracted text to the configured AI provider.
- AI-generated marine-engineering content is for learning and drafting only. Verify dimensions, clearances, procedures and regulatory requirements against approved maker documentation, vessel procedures and applicable class/flag requirements.
- Review generated social content before publishing. The application does not publish it automatically.
