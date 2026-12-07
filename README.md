# Pixel AI Studio

A responsive AI-assisted creative and study workspace built with Next.js, React and TypeScript.

## Features currently in the repository

- **AI image generation:** Cloudflare Workers AI FLUX.1 schnell through a server-side API route. Free usage is subject to Cloudflare account quotas.
- **Photo editing:** upload JPG, PNG or WebP images; apply local colour/light/sharpness adjustments and portrait presets; request AI background, outfit or scene changes using Cloudflare FLUX.2 Klein 4B; save the generated result. AI editing sends a resized source image to Cloudflare and is subject to the daily free allowance and any account billing settings.
- **Portrait enhancement:** local colour, lighting and detail adjustments leave facial structure untouched. Generative AI edits attempt to retain the subject but may alter facial details and do not guarantee identity preservation.
- **PDF Studio:** browser-local PDF merge, split by page ranges, extract pages, delete pages, reorder pages, rotate pages, add text watermarks, add page numbers, and convert JPG/PNG images to PDF. Uses pdf-lib; files are processed on the user's device and are not sent to the app server. Device/browser memory remains the practical limit.
- **Technical sketch lab:** includes a rendered 2D schematic and isometric conceptual view of a marine two-stroke diesel starting-air system. Other requested topics receive AI-generated drawing specifications and Mermaid guidance, not automatically rendered engineering drawings.
- **Social media manager:** create platform-specific draft posts for Instagram, Facebook, YouTube and TikTok, edit captions, mark drafts approved for review, copy posts and export the campaign as a text file. It does not publish, schedule, or connect to social accounts.

## Not yet implemented

- More precise, mask-based image edits and guaranteed preservation of facial identity; current AI edits are prompt-based and can change facial details.
- Face-aware portrait retouching or biometric face preservation.
- Advanced PDF editing of existing text and images, OCR for scanned pages, PDF-to-Word conversion, password encryption, advanced compression, form editing and digital signatures are not yet implemented. Notes Maker also supports text-based PDF text extraction.
- General-purpose automatic rendering of arbitrary engineering sketches and 3D models; the current 2D/3D marine starting-air diagrams are a specific built-in example.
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
