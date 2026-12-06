import { generateText, Output } from "ai";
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

    const { output } = await generateText({
      model: "openai/gpt-4.1-mini",
      output: Output.object({
        schema: z.object({
          campaignTitle: z.string(),
          audience: z.string(),
          contentAngle: z.string(),
          posts: z.array(postSchema),
        }),
      }),
      system: [
        "You are the content strategist and copywriter for Pixel AI Studio.",
        "The creator's niche is marine engineering and a personal learning/engineering brand.",
        "Write useful, credible, engaging content for the requested social platforms.",
        "Adapt the format and length to each platform rather than repeating the same caption.",
        "Never invent technical facts, statistics, regulations, personal achievements, or experience.",
        "If a technical detail is uncertain, keep it general and flag it for human fact-checking.",
        "Use clear language, a confident but approachable tone, and avoid engagement bait.",
        "Hashtags should be relevant and specific, not generic hashtag stuffing.",
        "Include a short-video script for video-first platforms; for other platforms, provide a concise optional spoken script.",
      ].join(" "),
      prompt: `Create one ready-to-review social post for each selected platform.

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

Return posts only for the selected platforms. Make the content specific to the topic and do not claim that it has been published.`,
      temperature: 0.7,
      maxOutputTokens: 2400,
    });

    if (!output) {
      return NextResponse.json({ error: "The AI did not return a usable content brief. Please try again." }, { status: 502 });
    }

    return NextResponse.json(output);
  } catch (error) {
    console.error("Social content generation failed:", error);
    const rawMessage = error instanceof Error ? error.message : "Unknown server error";
    const safeMessage = rawMessage
      .replace(/Bearer\\s+[^\\s]+/gi, "Bearer [redacted]")
      .replace(/sk-[A-Za-z0-9_-]+/g, "[redacted key]")
      .slice(0, 350);
    const errorName = error instanceof Error ? error.name : "UnknownError";
    return NextResponse.json(
      { error: `AI request failed (${errorName}): ${safeMessage}` },
      { status: 500 }
    );
  }
}
