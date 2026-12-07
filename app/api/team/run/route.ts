import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

type Agent = { id: string; name: string; role: string; output: string };

export async function POST(request: Request) {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!token || !accountId) {
    return NextResponse.json(
      { error: "Cloudflare AI is not connected. Add CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID to your server environment." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const task = typeof body.task === "string" ? body.task.trim() : "";
    if (!task || task.length > 10000) {
      return NextResponse.json({ error: "Enter a task (up to 10,000 characters)." }, { status: 400 });
    }

    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`;
    const system = `You are Pixel AI Studio's coordinated six-role AI team. Complete the user's task by doing the work of these roles:
1. Team Leader: define the objective and coordinate.
2. Researcher: organize knowledge, evidence needs and uncertainties; never invent sources.
3. Marine Engineer: provide accurate engineering explanations when relevant; flag safety-critical items for verification.
4. Designer: propose useful visual structure, diagram layouts, labels or image prompts; never claim to have rendered an image.
5. Writer: create a polished, well-structured deliverable.
6. Reviewer: check factual consistency, omissions, unsupported claims and safety; correct issues.

Return ONLY valid JSON with exactly these string properties: "plan", "researcher", "engineer", "designer", "writer", "reviewer", "final". Keep each role's contribution concise but useful. The final property must be the complete, coherent answer to the user's task, incorporating the review. Do not invent facts, sources, specifications, regulations or procedures. Use Markdown inside string values where helpful.`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        temperature: 0.3,
        max_tokens: 5000,
        messages: [
          { role: "system", content: system },
          { role: "user", content: "Complete this task using all six roles:\n\n" + task }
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

    const raw = data?.result?.response;
    if (typeof raw !== "string" || !raw.trim()) {
      return NextResponse.json({ error: "Cloudflare returned an empty response. Please try a shorter task." }, { status: 502 });
    }

    let parsed: any;
    try {
      const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
      const start = cleaned.indexOf("{");
      const end = cleaned.lastIndexOf("}");
      parsed = JSON.parse(start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned);
    } catch {
      // Preserve useful output if the model does not return perfectly formatted JSON.
      parsed = { plan: "Six-role team review", researcher: raw, engineer: "", designer: "", writer: raw, reviewer: "Review included in the combined response.", final: raw };
    }

    const agents: Agent[] = [
      { id: "leader", name: "Team Leader", role: "Planning & coordination", output: String(parsed.plan || "Coordinated the task across all six roles.") },
      { id: "researcher", name: "Researcher", role: "Research & knowledge", output: String(parsed.researcher || "No separate contribution returned.") },
      { id: "engineer", name: "Marine Engineer", role: "Engineering expertise", output: String(parsed.engineer || "No separate contribution returned.") },
      { id: "designer", name: "Designer", role: "Visual structure & diagrams", output: String(parsed.designer || "No separate contribution returned.") },
      { id: "writer", name: "Writer", role: "Drafting & communication", output: String(parsed.writer || "No separate contribution returned.") },
      { id: "reviewer", name: "Reviewer", role: "Quality & safety check", output: String(parsed.reviewer || "Review incorporated into the final answer.") }
    ];
    const final = String(parsed.final || parsed.writer || raw).trim();

    return NextResponse.json({ title: "Team AI result", plan: agents[0].output, agents, final });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "Cloudflare AI took too long to respond. Try a shorter task, then run the team again."
      : error instanceof Error
        ? error.message
        : "The AI team could not complete this task.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
