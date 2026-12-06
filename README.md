# Pixel AI Studio

A responsive web workspace for AI-assisted image creation, study notes, technical diagrams, learning, and social media content.

## Current status

The dashboard includes five workspaces: AI Photo Studio, AI Notes Maker, Technical Sketch Lab, AI Study Assistant, and AI Social Media Manager.

The social media workspace includes an AI content-generation endpoint intended to use Vercel AI Gateway. Generated posts are drafts for review; publishing to social accounts is not connected yet. The other workspaces are interface foundations and are not yet fully connected to their AI/PDF workflows.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Stack

- Next.js App Router
- React
- TypeScript
- Responsive CSS
- Vercel AI Gateway (server-side generation)

## Security

Set `AI_GATEWAY_API_KEY` in the Vercel project's Environment Variables (or use Vercel's supported deployment OIDC authentication). Never put API keys in client-side code or commit them to Git.
