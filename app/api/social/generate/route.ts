import { z } from "zod";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

const allowedPlatforms = ["Instagram", "Facebook", "YouTube", "TikTok"] as const;

const postSchema = z.object({
  platform: z.enum(allowedPlatforms),
  format: z.string(),
  hook: z.string(),
  caption: z.string(),
  hashtags: z.array(z.string()).max(12),
  callToAction: z.string(),
  visualIdea: z.string(),
  shortVideoScript: z.string(),
});

const briefSchema = z.object({
  campaignTitle: z.string(),
  audience: z.string(),
  contentAngle: z.string(),
  posts: z.array(postSchema),
});

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Groq is not connected yet. Add GROQ_API_KEY to the Vercel project environment variables." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";
    const platforms = Array.isArray(body.platforms)
      ? body.platforms.filter((item: unknown): item is (typeof allowedPlatforms)[number] =>
          typeof item === "string" && allowedPlatforms.includes(item as (typeof allowedPlatforms)[number])
        )
      : [];

    if (!topic || topic.length > 1200) {
      return NextResponse.json({ error: "Enter a topic (up to 1,200 characters)." }, { status: 400 });
    }
    if (!platforms.length) {
      return NextResponse.json({ error: "Select at least one platform." }, { status: 400 });
    }

    const prompt = `Create one ready-to-review social post for each selected platform.

Topic/campaign idea: ${topic}
Selected platforms: ${platforms.join(", ")}
Brand focus: Marine engineering + personal brand.

For every platform provide:
- A platform-appropriate format
- A strong opening hook
- A complete caption
- 5 to 10 relevant hashtags (include # where appropriate)
- A clear, natural call to action
- A practical visual or thumbnail idea
- A short spoken script suitable for a 20–40 second video

Return valid JSON with this exact structure:
{
  "campaignTitle": "string",
  "audience": "string",
  "contentAngle": "string",
  "posts": [{
    "platform": "one selected platform",
    "format": "string",
    "hook": "string",
    "caption": "string",
    "hashtags": ["string"],
    "callToAction": "string",
    "visualIdea": "string",
    "shortVideoScript": "string"
  }]
}
Return posts only for the selected platforms. Adapt each post to its platform. Do not claim anything has been published.`;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        temperature: 0.7,
        max_tokens: 2400,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: [
              "You are the content strategist and copywriter for Pixel AI Studio.",
              "The creator's niche is marine engineering and a personal learning/engineering brand.",
              "Write useful, credible, engaging content for the requested social platforms.",
              "Never invent technical facts, statistics, regulations, personal achievements, or experience.",
              "If a technical detail is uncertain, keep it general and flag it for human fact-checking.",
              "Use clear language, a confident but approachable tone, and avoid engagement bait.",
              "Use relevant hashtags without stuffing.",
              "Return only valid JSON matching the requested structure.",
            ].join(" "),
          },
          { role: "user", content: prompt },
        ],
      }),
      signal: AbortSignal.timeout(25_000),
    });

    if (!response.ok) {
      const providerError = await response.json().catch(() => null);
      const message = typeof providerError?.error?.message === "string"
        ? providerError.error.message.slice(0, 220)
        : "Groq could not complete the request.";
      console.error("Groq request failed:", response.status, message);
      return NextResponse.json(
        { error: `Groq request failed (${response.status}): ${message}` },
        { status: response.status >= 500 ? 502 : response.status }
      );
    }

    const result = await response.json();
    const text = result?.choices?.[0]?.message?.content;
    if (typeof text !== "string") {
      return NextResponse.json({ error: "Groq returned an empty response. Please try again." }, { status: 502 });
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return NextResponse.json({ error: "Groq returned an unreadable response. Please try again." }, { status: 502 });
    }

    const validated = briefSchema.safeParse(parsed);
    if (!validated.success) {
      console.error("Groq response validation failed:", validated.error.issues);
      return NextResponse.json({ error: "Groq returned incomplete content. Please try again." }, { status: 502 });
    }

    return NextResponse.json(validated.data);
  } catch (error) {
    console.error("Social content generation failed:", error);
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "The AI request timed out. Please try again."
      : "The AI service could not be reached. Check the Groq connection and try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
