# Pixel AI Studio

A responsive AI-assisted workspace for creative prompts, marine-engineering study notes, technical drawing guidance, study explanations, and social content drafts.

## Current MVP

- **AI Photo Studio:** creates detailed image-generation prompts. Direct image rendering/editing is not connected.
- **AI Notes Maker:** generates structured notes from a typed topic or pasted source text. PDF text extraction and PDF export are not connected.
- **Technical Sketch Lab:** creates technical drawing specifications and diagram guidance. Live diagram rendering is not connected.
- **AI Study Assistant:** generates explanations, worked examples, revision questions and answers.
- **AI Social Media Manager:** creates platform-specific draft posts. It does not connect to or publish on social accounts.

The four workspace generators and social content generator use the server-side Groq API. Set `GROQ_API_KEY` in Vercel Environment Variables. Never put provider keys in client-side code or commit them to Git.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Stack

- Next.js App Router, React, TypeScript
- Responsive CSS
- Groq OpenAI-compatible chat completions API

## Safety

AI-generated marine-engineering material is for learning and drafting only. Verify technical information against approved vessel procedures, maker manuals and applicable regulations before operational use.
