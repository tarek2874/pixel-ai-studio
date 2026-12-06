"use client";

import { useState } from "react";

const tools = [
  { id: "photo", icon: "✦", title: "AI Photo Studio", desc: "Create, edit and restore images", tag: "IMAGE LAB" },
  { id: "notes", icon: "▤", title: "AI Notes Maker", desc: "Turn PDFs and prompts into clear notes", tag: "STUDY TOOLS" },
  { id: "sketch", icon: "⌘", title: "Technical Sketch Lab", desc: "Explore labelled engineering diagrams", tag: "ENGINEERING" },
  { id: "study", icon: "◎", title: "AI Study Assistant", desc: "Learn concepts and test your knowledge", tag: "STUDY TOOLS" },
  { id: "social", icon: "↗", title: "AI Social Media Manager", desc: "Plan, create and review social content", tag: "CONTENT & GROWTH" }
];

export default function Home() {
  const [active, setActive] = useState("photo");
  const [prompt, setPrompt] = useState("");
  const [fileName, setFileName] = useState("");
  const [notice, setNotice] = useState("");
  const [socialPlatforms, setSocialPlatforms] = useState(["Instagram", "Facebook", "YouTube", "TikTok"]);

  const selected = tools.find((tool) => tool.id === active)!;

  function handleAction() {
    setNotice("Your workspace is ready. AI processing will be connected in the next build step.");
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark">P</span><span>pixel<span className="brand-light">studio</span></span></a>
        <div className="side-label">WORKSPACE</div>
        <button className="nav-item active"><span>▦</span> Overview</button>
        <button className="nav-item" onClick={() => setActive("photo")}><span>✦</span> Photo studio</button>
        <button className="nav-item" onClick={() => setActive("notes")}><span>▤</span> Notes maker</button>
        <button className="nav-item" onClick={() => setActive("sketch")}><span>⌘</span> Sketch lab</button>
        <button className="nav-item" onClick={() => setActive("study")}><span>◎</span> Study assistant</button>
        <button className="nav-item" onClick={() => { setActive("social"); setNotice(""); }}><span>↗</span> Social media manager</button>
        <div className="sidebar-bottom">
          <div className="plan-card"><div className="plan-icon">✧</div><strong>Made to learn & create</strong><p>One calm space for your ideas, images and study sessions.</p></div>
          <div className="profile"><div className="avatar">P</div><div><strong>My workspace</strong><small>Personal studio</small></div><span className="dots">•••</span></div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar"><div className="crumb">Workspace <span>/</span> Overview</div><div className="top-actions"><span className="status-dot" /> <span className="top-status">Your studio</span><div className="top-avatar">P</div></div></header>
        <div className="content">
          <div className="welcome-row"><div><div className="eyebrow">YOUR CREATIVE WORKSPACE</div><h1>Make something<br/><em>brilliant.</em></h1><p className="intro">Create visuals, turn complex topics into clear notes, and make learning feel easier.</p></div><div className="orb-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="orb-core">✳</div><span className="spark spark-a">✦</span><span className="spark spark-b">·</span></div></div>

          <div className="section-heading"><div><span className="eyebrow">PICK UP WHERE YOU WANT</span><h2>Your tools</h2></div><span className="subtle">05 workspaces</span></div>
          <div className="tool-grid">
            {tools.map((tool, index) => <button key={tool.id} className={`tool-card ${active === tool.id ? "chosen" : ""}`} onClick={() => { setActive(tool.id); setNotice(""); }}>
              <div className="tool-card-top"><span className={`tool-icon icon-${index}`}>{tool.icon}</span><span className="arrow">↗</span></div>
              <span className="tool-tag">{tool.tag}</span><strong>{tool.title}</strong><p>{tool.desc}</p>
            </button>)}
          </div>

          <div className="workspace-panel">
            <div className="panel-heading"><div><span className="eyebrow">QUICK START</span><h2>{selected.title}</h2></div><span className="beta-pill">WORKSPACE PREVIEW</span></div>
            <p className="panel-copy">{active === "photo" ? "Describe the image you want to create or the changes you want to make." : active === "notes" ? "Upload a study PDF or paste a topic to start shaping clear, printable notes." : active === "sketch" ? "Describe an engineering component or diagram you want to study." : active === "social" ? "Choose your channels and enter a topic. You stay in control: nothing is published without your approval." : "Ask a question, request an explanation, or build a quick revision session."}</p>
            {active === "social" && <div className="social-setup"><div className="social-field-label">PLATFORMS</div><div className="platform-list">{["Instagram", "Facebook", "YouTube", "TikTok"].map((platform) => <button type="button" key={platform} className={`platform-chip ${socialPlatforms.includes(platform) ? "selected" : ""}`} onClick={() => setSocialPlatforms((current) => current.includes(platform) ? current.filter((item) => item !== platform) : [...current, platform])}>{socialPlatforms.includes(platform) ? "✓ " : "+ "}{platform}</button>)}</div><div className="social-field-label">CONTENT FOCUS</div><div className="social-focus">Marine engineering + personal brand</div></div>}
            <label className="prompt-label" htmlFor="prompt">{active === "study" ? "WHAT WOULD YOU LIKE TO UNDERSTAND?" : active === "social" ? "TOPIC OR CAMPAIGN IDEA" : "DESCRIBE WHAT YOU WANT TO WORK ON"}</label>
            <textarea id="prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={active === "photo" ? "e.g. A cinematic portrait with soft studio lighting..." : active === "notes" ? "e.g. Make concise notes on marine diesel engine lubrication..." : active === "sketch" ? "e.g. Cross-section of a four-stroke marine diesel engine..." : active === "social" ? "e.g. Explain tie bolts vs holding-down bolts..." : "e.g. Explain how a marine turbocharger works, step by step..."} />
            <div className="panel-footer"><label className="upload-button"><span>＋</span> {fileName || "Add a PDF or image"}<input type="file" accept=".pdf,image/*" onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}/></label><button className="primary-button" onClick={() => { if (active === "social") setNotice(socialPlatforms.length && prompt.trim() ? "Content brief prepared in this preview. AI drafting, saved approvals and publishing connections are the next build steps." : "Enter a topic and select at least one platform."); else handleAction(); }}>{active === "social" ? "Prepare content brief" : "Open workspace"} <span>→</span></button></div>
            {notice && <div className="notice" role="status">{notice}</div>}
          </div>
          <footer>PIXEL AI STUDIO <span>·</span> A WORK IN PROGRESS, BUILT ONE STEP AT A TIME</footer>
        </div>
      </section>
    </main>
  );
}