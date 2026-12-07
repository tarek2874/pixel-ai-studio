import { NextResponse } from "next/server";
import { generateText } from "@/lib/ai-provider";

export const runtime = "nodejs";
export const maxDuration = 60;

type Agent = { id: string; name: string; role: string; output: string };

export async function POST(request: Request) {

  try {
    const body = await request.json();
    const task = typeof body.task === "string" ? body.task.trim() : "";
    if (!task || task.length > 10000) {
      return NextResponse.json({ error: "Enter a task (up to 10,000 characters)." }, { status: 400 });
    }

    const system = `You are Pixel AI Studio's coordinated six-role AI team. Complete the user's task by doing the work of these roles:
1. Team Leader: define the objective and coordinate.
2. Researcher: organize knowledge, evidence needs and uncertainties; never invent sources.
3. Marine Engineer: provide accurate engineering explanations when relevant; flag safety-critical items for verification.
4. Designer: propose useful visual structure, diagram layouts, labels or image prompts; never claim to have rendered an image.
5. Writer: create a polished, well-structured deliverable.
6. Reviewer: check factual consistency, omissions, unsupported claims and safety; correct issues.

Return ONLY valid JSON with exactly these string properties: "plan", "researcher", "engineer", "designer", "writer", "reviewer", "final". Keep each role's contribution concise but useful. The final property must be the complete, coherent answer to the user's task, incorporating the review. Do not invent facts, sources, specifications, regulations or procedures. Use Markdown inside string values where helpful.`;

    const result = await generateText({
      temperature: 0.3,
      maxTokens: 5000,
      messages: [
        { role: "system", content: system },
        { role: "user", content: "Complete this task using all six roles:\n\n" + task }
      ]
    });
    const raw = result.text;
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

    return NextResponse.json({ title: "Team AI result", plan: agents[0].output, agents, final, provider: result.provider });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The AI team could not complete this task.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
