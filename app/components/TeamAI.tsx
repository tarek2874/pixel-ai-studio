"use client";

import { useState } from "react";

type Agent = { id: string; name: string; role: string; output: string };
type TeamResult = { title: string; plan: string; agents: Agent[]; final: string };

const team = [
  { id: "leader", name: "Team Leader", detail: "Plans and coordinates" },
  { id: "researcher", name: "Researcher", detail: "Organizes knowledge" },
  { id: "engineer", name: "Marine Engineer", detail: "Checks engineering context" },
  { id: "designer", name: "Designer", detail: "Plans visuals and diagrams" },
  { id: "writer", name: "Writer", detail: "Builds the written draft" },
  { id: "reviewer", name: "Reviewer", detail: "Audits quality and safety" }
];

export default function TeamAI() {
  const [task, setTask] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<TeamResult | null>(null);
  const [expanded, setExpanded] = useState<string[]>([]);

  async function runTeam() {
    if (!task.trim()) { setNotice("Describe the task for your AI team."); return; }
    setBusy(true); setNotice(""); setResult(null); setExpanded([]);
    try {
      const response = await fetch("/api/team/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: task.trim() })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The team could not finish the task.");
      setResult(data as TeamResult);
      setNotice("All six agents have completed their work.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The team could not complete this task.");
    } finally { setBusy(false); }
  }

  function copyFinal() {
    if (!result) return;
    void navigator.clipboard.writeText(result.final).then(
      () => setNotice("Final result copied."),
      () => setNotice("Clipboard access was blocked. Select and copy the result manually.")
    );
  }

  return <div className="team-ai">
    <div className="team-intro"><span className="team-kicker">MULTI-AGENT WORKSPACE</span><h3>One task. Six specialists. One result.</h3><p>The Team Leader plans the work, four specialists contribute in parallel, the Reviewer checks the draft, and the Team Leader assembles the final answer.</p></div>
    <div className="team-agent-grid">{team.map((agent, index) => <div className="team-agent-card" key={agent.id}><span className="team-agent-number">0{index + 1}</span><strong>{agent.name}</strong><small>{agent.detail}</small><span className="team-agent-state">{busy ? (agent.id === "leader" ? "Planning…" : "Team running…") : result ? "Completed" : "Ready"}</span></div>)}</div>
    <label className="team-task-label" htmlFor="team-task">WHAT SHOULD YOUR TEAM DO?</label>
    <textarea id="team-task" className="team-task-input" value={task} onChange={(event) => setTask(event.target.value)} placeholder="Example: Prepare a complete MEO Class 2 study pack on a marine diesel engine fuel injection system, including explanations, a labelled diagram plan, exam questions and safety cautions." />
    <button type="button" className="team-run-button" disabled={busy || !task.trim()} onClick={() => void runTeam()}>{busy ? "Your AI team is working…" : "Start AI team"} <span>→</span></button>
    {busy && <div className="team-running" role="status"><span className="team-pulse"/> Team Leader is coordinating specialist agents. This may take a little time.</div>}
    {notice && !busy && <p className="team-notice" role="status">{notice}</p>}
    {result && <section className="team-output">
      <div className="team-output-head"><div><span className="team-kicker">COMPLETED BY YOUR AI TEAM</span><h3>{result.title}</h3></div><button type="button" className="team-copy-button" onClick={copyFinal}>Copy final</button></div>
      <article className="team-final-result"><pre>{result.final}</pre></article>
      <h4>Agent work log</h4>
      <div className="team-agent-outputs">{result.agents.map((agent) => <article className="team-agent-output" key={agent.id}>
        <button type="button" aria-expanded={expanded.includes(agent.id)} onClick={() => setExpanded((current) => current.includes(agent.id) ? current.filter((id) => id !== agent.id) : [...current, agent.id])}><span><strong>{agent.name}</strong><small>{agent.role}</small></span><span>{expanded.includes(agent.id) ? "−" : "+"}</span></button>
        {expanded.includes(agent.id) && <pre>{agent.output}</pre>}
      </article>)}</div>
    </section>}
  </div>;
}
