import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

type Agent = { id: string; name: string; role: string; output: string };

async function askAgent(token: string, accountId: string, system: string, prompt: string, maxTokens = 1000) {
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({
      temperature: 0.4,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt }
      ]
    }),
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const providerMessage = Array.isArray(data?.errors) ? data.errors.map((item: any) => item?.message).filter(Boolean).join("; ") : "";
    const message = typeof data?.message === "string" ? data.message : providerMessage || "Cloudflare Workers AI request failed.";
    throw new Error("Cloudflare AI request failed (" + response.status + "): " + message.slice(0, 180));
  }
  const data = await response.json();
  const content = data?.result?.response;
  if (typeof content !== "string" || !content.trim()) throw new Error("An AI agent returned an empty response.");
  return content.trim();
}

export async function POST(request: Request) {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!token || !accountId) return NextResponse.json({ error: "Cloudflare AI is not connected. Add CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID to your Codespaces secrets, then restart the Codespace." }, { status: 503 });

  try {
    const body = await request.json();
    const task = typeof body.task === "string" ? body.task.trim() : "";
    if (!task || task.length > 10000) return NextResponse.json({ error: "Enter a task (up to 10,000 characters)." }, { status: 400 });

    // The Team Leader scopes the work before specialist agents run.
    const plan = await askAgent(token, accountId,
      "You are the Team Leader of Pixel AI Studio. Break the user's request into a concise, practical plan for Researcher, Marine Engineer, Designer and Writer agents. Identify the deliverable, key questions and important cautions. Do not invent facts.",
      "User task:\n" + task + "\n\nReturn a short shared brief and task assignments.", 650);

    const shared = "USER TASK:\n" + task + "\n\nTEAM LEADER'S BRIEF:\n" + plan + "\n\nProduce a useful specialist contribution. Be accurate, state assumptions, and clearly flag anything that needs verification.";
    const roles = [
      { id: "researcher", name: "Researcher", role: "Researcher AI", system: "You are the Researcher agent. Organize the subject, explain important concepts, identify evidence needed and uncertainties. Never fabricate sources or claim live research you did not perform." },
      { id: "engineer", name: "Marine Engineer", role: "Marine Engineer AI", system: "You are the Marine Engineer agent with marine engineering teaching expertise. Explain systems and engineering principles precisely. Do not invent maker-specific dimensions, settings, regulations or operating procedures. Mark conceptual guidance and safety-critical verification clearly." },
      { id: "designer", name: "Designer", role: "Designer AI", system: "You are the Designer agent. Propose a clear visual structure, diagram layout, labelled views, image-generation prompts, tables or presentation layout appropriate to the task. Do not claim you rendered an image or drawing." },
      { id: "writer", name: "Writer", role: "Writer AI", system: "You are the Writer agent. Turn the shared brief into a clear, well-structured draft suited to the requested audience and deliverable. Use useful headings and concise language." }
    ];

    const specialistResults = await Promise.all(roles.map(async (agent) => ({
      id: agent.id, name: agent.name, role: agent.role,
      output: await askAgent(token, accountId, agent.system, shared, 1050)
    })));

    const combined = specialistResults.map((agent) => "## " + agent.name + "\n" + agent.output).join("\n\n");
    const review = await askAgent(token, accountId,
      "You are the Reviewer agent. Audit the team's draft for factual consistency, omissions, unclear reasoning, unsafe advice and unsupported claims. Return concise corrections and a quality verdict. Do not rewrite the whole deliverable.",
      "Original task:\n" + task + "\n\nTeam brief:\n" + plan + "\n\nSpecialist work:\n" + combined, 850);

    const final = await askAgent(token, accountId,
      "You are the Team Leader completing the task. Synthesize the specialist contributions into one coherent, useful final deliverable. Incorporate the Reviewer's corrections. Remove duplication, preserve important caveats, and do not invent facts. Use Markdown.",
      "Original user task:\n" + task + "\n\nTeam plan:\n" + plan + "\n\nSpecialist contributions:\n" + combined + "\n\nReviewer audit:\n" + review + "\n\nProduce the final result.", 2200);

    const agents: Agent[] = [
      { id: "leader", name: "Team Leader", role: "Planning & coordination", output: plan },
      ...specialistResults,
      { id: "reviewer", name: "Reviewer", role: "Quality & safety check", output: review }
    ];
    return NextResponse.json({ title: "Team AI result", plan, agents, final });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The AI team could not complete this task.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
