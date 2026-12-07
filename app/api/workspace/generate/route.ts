import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const instructions: Record<string, string> = {
  photo: "Write a detailed image-generation prompt with subject, composition, lighting, camera feel, environment, palette, style and a negative prompt. Do not claim an image was generated.",
  notes: "Create polished, print-ready study notes. Include a clear title, learning objectives, a concise contents outline, logically numbered sections, accurate explanations, key terms, worked examples, comparison tables where useful, formulae with units and symbol definitions where relevant, common exam pitfalls, a concise summary, and five review questions with answers. Use clean Markdown headings and tables. Do not invent facts or citations. For marine engineering flag vessel-specific procedures for verification against maker manuals and applicable rules.",
  sketch: "Create an engineering drawing package for the requested system: state the purpose and operating principle; list components with numbered callouts; describe a front/side/section view and a labelled isometric view; show flow direction with arrows; include a numbered legend, connection relationships, and a Mermaid flowchart when useful. Clearly mark assumptions, avoid invented dimensions, and state schematic/not to scale unless dimensions are supplied. For marine machinery flag verification against maker drawings and class requirements.",
  study: "Teach step by step in plain language, give a worked example, misconceptions, recap, five quiz questions and answers. For marine engineering distinguish learning guidance from vessel-specific procedures and never advise bypassing safety controls."
};

const titles: Record<string, string> = {
  photo: "Your image-generation prompt",
  notes: "Your study notes",
  sketch: "Your technical sketch guide",
  study: "Your study session"
};

export async function POST(request: Request) {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;

  if (!token || !accountId) {
    return NextResponse.json(
      { error: "Cloudflare AI is not connected. Add CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID in Vercel Environment Variables, then redeploy." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const workspace = String(body.workspace || "");
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";

    if (!instructions[workspace]) {
      return NextResponse.json({ error: "Choose a valid workspace." }, { status: 400 });
    }
    if (!topic || topic.length > 12000) {
      return NextResponse.json({ error: "Enter a topic or instruction (up to 12,000 characters)." }, { status: 400 });
    }

    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        temperature: 0.4,
        max_tokens: 3500,
        messages: [
          {
            role: "system",
            content: "You are Pixel AI Studio, a careful creative and technical assistant. Be accurate, structured and practical. Never invent specifications, regulations, measurements or operational procedures. Flag uncertainty."
          },
          {
            role: "user",
            content: "Task: " + instructions[workspace] + "\n\nUser request or source text:\n" + topic + "\n\nReturn a useful result with readable Markdown."
          }
        ]
      }),
      signal: AbortSignal.timeout(55000)
    });

    const data = await response.json().catch(() => null);
    if (!response.ok || data?.success === false) {
      const details = Array.isArray(data?.errors)
        ? data.errors.map((item: any) => item?.message).filter(Boolean).join("; ")
        : "";
      const message = typeof data?.message === "string" ? data.message : details || "Cloudflare Workers AI request failed.";
      return NextResponse.json(
        { error: "Cloudflare AI error (" + response.status + "): " + message.slice(0, 220) },
        { status: 502 }
      );
    }

    const content = data?.result?.response;
    if (typeof content !== "string" || !content.trim()) {
      return NextResponse.json({ error: "Cloudflare returned an empty response. Please try again with a shorter request." }, { status: 502 });
    }

    return NextResponse.json({ title: titles[workspace], content: content.trim() });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "AI request timed out. Please try again with a shorter request."
      : "Cloudflare AI service could not be reached. Check the Cloudflare connection.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}