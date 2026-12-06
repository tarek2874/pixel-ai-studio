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
      return NextResponse.json({ error: "Generate study content first (up to 12,000 characters)." }, { status: 400 });
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        temperature: 0.2,
        max_tokens: 2400,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "Create exactly 5 accurate multiple-choice revision questions based only on the supplied learning material. Return a JSON object with a questions array. Each item must have question (string), options (array of exactly 4 strings), answerIndex (integer 0 to 3), and explanation (string). Make distractors plausible but clearly incorrect. Do not invent technical specifications or omit important qualifications." },
          { role: "user", content: source }
        ]
      }),
      signal: AbortSignal.timeout(25000)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      const message = typeof error?.error?.message === "string" ? error.error.message.slice(0, 160) : "AI provider request failed.";
      return NextResponse.json({ error: "Quiz generation failed (" + response.status + "): " + message }, { status: response.status >= 500 ? 502 : response.status });
    }

    const data = await response.json();
    const raw = data?.choices?.[0]?.message?.content;
    if (typeof raw !== "string") return NextResponse.json({ error: "AI returned an empty quiz." }, { status: 502 });
    const parsed = JSON.parse(raw);
    const questions = Array.isArray(parsed.questions) ? parsed.questions.slice(0, 5).filter((item: any) =>
      typeof item.question === "string" && Array.isArray(item.options) && item.options.length === 4 &&
      item.options.every((option: unknown) => typeof option === "string") &&
      Number.isInteger(item.answerIndex) && item.answerIndex >= 0 && item.answerIndex <= 3 &&
      typeof item.explanation === "string"
    ).map((item: any) => ({
      question: item.question.trim(),
      options: item.options.map((option: string) => option.trim()),
      answerIndex: item.answerIndex,
      explanation: item.explanation.trim()
    })) : [];

    if (questions.length !== 5 || questions.some((item: any) => !item.question || item.options.some((option: string) => !option))) {
      return NextResponse.json({ error: "AI could not create a complete reliable quiz. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ questions });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError" ? "Quiz generation timed out. Please try again." : "Could not create the quiz. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
