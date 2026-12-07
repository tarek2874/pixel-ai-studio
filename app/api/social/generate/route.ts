import { z } from "zod";
import { NextResponse } from "next/server";
import { generateText } from "@/lib/ai-provider";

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

    const result = await generateText({
      temperature: 0.7,
      maxTokens: 2400,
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
            "Return only valid JSON matching the requested structure."
          ].join(" ")
        },
        { role: "user", content: prompt }
      ]
    });

    const text = result.text.replace(/^\`\`\`(?:json)?\\s*/i, "").replace(/\\s*\`\`\`$/, "");
    let parsed: unknown;
    try {
      const start = text.indexOf("{");
      const end = text.lastIndexOf("}");
      parsed = JSON.parse(start >= 0 && end > start ? text.slice(start, end + 1) : text);
    } catch {
      return NextResponse.json({ error: "The AI provider returned unreadable JSON. Please try again." }, { status: 502 });
    }

    const validated = briefSchema.safeParse(parsed);
    if (!validated.success) {
      console.error("Groq response validation failed:", validated.error.issues);
      return NextResponse.json({ error: "Groq returned incomplete content. Please try again." }, { status: 502 });
    }

    return NextResponse.json({ ...validated.data, provider: result.provider });
  } catch (error) {
    console.error("Social content generation failed:", error);
    const message = error instanceof Error ? error.message : "The AI service could not be reached. Check your provider keys and try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
