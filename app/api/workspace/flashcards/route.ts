import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return NextResponse.json({ error: "AI is not connected. Check the GROQ_API_KEY environment variable." }, { status: 503 });

  try {
    const body = await request.json();
    const source = typeof body.source === "string" ? body.source.trim() : "";
    if (!source || source.length > 12000) {
      return NextResponse.json({ error: "Generate some study content first (up to 12,000 characters)." }, { status: 400 });
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        temperature: 0.3,
        max_tokens: 2200,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "Create accurate study flashcards from the supplied learning material. Return only a JSON object with a cards array containing 8 to 12 objects. Each object must have a concise question and a clear, self-contained answer. Do not invent technical specifications. Preserve caveats and manufacturer-specific qualifications." },
          { role: "user", content: source }
        ]
      }),
      signal: AbortSignal.timeout(25000)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      const message = typeof error?.error?.message === "string" ? error.error.message.slice(0, 160) : "AI provider request failed.";
      return NextResponse.json({ error: "Flashcard generation failed (" + response.status + "): " + message }, { status: response.status >= 500 ? 502 : response.status });
    }

    const data = await response.json();
    const raw = data?.choices?.[0]?.message?.content;
    if (typeof raw !== "string") return NextResponse.json({ error: "AI returned an empty flashcard set." }, { status: 502 });

    const parsed = JSON.parse(raw);
    const cards = Array.isArray(parsed.cards) ? parsed.cards
      .filter((card: any) => typeof card.question === "string" && typeof card.answer === "string")
      .slice(0, 12)
      .map((card: any) => ({ question: card.question.trim(), answer: card.answer.trim() }))
      .filter((card: { question: string; answer: string }) => card.question && card.answer) : [];

    if (cards.length < 4) return NextResponse.json({ error: "AI could not create enough reliable flashcards. Try generating the study content again." }, { status: 502 });
    return NextResponse.json({ cards });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError" ? "Flashcard generation timed out. Please try again." : "Could not create flashcards. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
