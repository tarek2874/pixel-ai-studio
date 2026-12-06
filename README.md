# Pixel AI Studio

A responsive AI-assisted creative and study workspace built with Next.js, React and TypeScript.

## Features currently in the repository

- **AI image generation:** Cloudflare Workers AI FLUX.1 schnell through a server-side API route. Free usage is subject to Cloudflare account quotas.
- **Local photo editing:** upload JPG, PNG or WebP images; adjust brightness, contrast, saturation, warmth and sharpness; use portrait-oriented presets; compare original and edited previews; save a JPEG. Images are processed in the browser.
- **Portrait enhancement:** non-generative colour, lighting and detail adjustments. It does not detect faces, perform face-aware retouching, or guarantee identity preservation.
- **AI notes and study assistant:** generate structured study notes and explanations from typed or pasted text; create quizzes and flashcards; use the browser print dialog to save results as PDF.
- **Technical sketch lab:** includes a rendered 2D schematic and isometric conceptual view of a marine two-stroke diesel starting-air system. Other requested topics receive AI-generated drawing specifications and Mermaid guidance, not automatically rendered engineering drawings.
- **Social media manager:** create platform-specific draft posts for Instagram, Facebook, YouTube and TikTok, edit captions, mark drafts approved for review, copy posts and export the campaign as a text file. It does not publish, schedule, or connect to social accounts.

## Not yet implemented

- AI image-to-image replacement of backgrounds, clothing or scenes.
- Face-aware portrait retouching or biometric face preservation.
- PDF file upload and automatic PDF text extraction.
- General-purpose automatic rendering of arbitrary engineering sketches and 3D models.
- Social account OAuth, publishing, scheduling, inbox management and analytics.

These require additional model capabilities, document processing and/or platform API integrations. No paid image-editing service is called by the local editor.

## Configuration

Set these as server-side environment variables in the deployment platform:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `GROQ_API_KEY` (workspace and social text generation)

Never expose provider credentials in client-side code or commit them to Git.

## Run in Codespaces or locally

```bash
npm install
npm run dev -- --hostname 0.0.0.0
```

Open port 3000. For a production build, run `npm run build`.

## Safety

AI-generated marine-engineering material is for learning and drafting only. Verify technical information against approved vessel procedures, maker manuals and applicable regulations before operational use.
