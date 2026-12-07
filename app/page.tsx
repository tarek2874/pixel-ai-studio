"use client";

import { useState } from "react";
import StartingAirDiagram from "./components/StartingAirDiagram";
import StartingAirIsometric from "./components/StartingAirIsometric";
import EngineeringReferenceLibrary from "./components/EngineeringReferenceLibrary";
import GeneratedSketch from "./components/GeneratedSketch";
import PhotoStudio from "./components/PhotoStudio";
import PDFStudio from "./components/PDFStudio";
import TeamAI from "./components/TeamAI";

const tools = [
  { id: "photo", icon: "✦", title: "AI Photo Studio", desc: "Create, edit and restore images", tag: "IMAGE LAB" },
  { id: "notes", icon: "▤", title: "AI Notes Maker", desc: "Create structured notes and export polished PDFs", tag: "STUDY TOOLS" },
  { id: "sketch", icon: "⌘", title: "Technical Sketch Lab", desc: "Explore labelled engineering diagrams", tag: "ENGINEERING" },
  { id: "study", icon: "◎", title: "AI Study Assistant", desc: "Learn concepts and test your knowledge", tag: "STUDY TOOLS" },
  { id: "social", icon: "↗", title: "AI Social Media Manager", desc: "Plan, create and review social content", tag: "CONTENT & GROWTH" },
  { id: "pdf", icon: "▧", title: "PDF Studio", desc: "Merge, split, organize and edit PDF files", tag: "DOCUMENT TOOLS" },
  { id: "team", icon: "✺", title: "Team AI", desc: "Six AI specialists work together on your tasks", tag: "AI COLLABORATION" }
];

type GeneratedPost = {
  platform: string;
  format: string;
  hook: string;
  caption: string;
  hashtags: string[];
  callToAction: string;
  visualIdea: string;
  shortVideoScript: string;
};
type GeneratedBrief = {
  campaignTitle: string;
  audience: string;
  contentAngle: string;
  posts: GeneratedPost[];
};
type Flashcard = { question: string; answer: string };
type QuizQuestion = { question: string; options: string[]; answerIndex: number; explanation: string };

const studyKeywords = /\b(IMPORTANT|WARNING|CAUTION|SAFETY|KEY POINT|NOTE|DEFINITION|FUNCTION|PURPOSE|COMPONENTS?|FLOW|PRESSURE|TEMPERATURE|FUEL|AIR|ENGINE|SYSTEM|INJECTION|LUBRICATION|COOLING|EXAM|ADVANTAGES?|DISADVANTAGES?)\b/gi;

function renderRichText(source: string) {
  return source.split("\n").map((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) return <div className="rich-space" key={index} />;
    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (heading) return <div className={`rich-heading rich-h${heading[1].length}`} key={index}><span>{heading[2]}</span></div>;
    if (/^[-*•]\s+/.test(trimmed)) return <div className="rich-list-item" key={index}><span className="rich-bullet">✦</span><span>{renderInlineRich(trimmed.replace(/^[-*•]\s+/, ""))}</span></div>;
    if (/^\d+[.)]\s+/.test(trimmed)) return <div className="rich-list-item" key={index}><span className="rich-number">{trimmed.match(/^\d+[.)]/)?.[0]}</span><span>{renderInlineRich(trimmed.replace(/^\d+[.)]\s+/, ""))}</span></div>;
    return <p className="rich-paragraph" key={index}>{renderInlineRich(trimmed)}</p>;
  });
}

function renderInlineRich(value: string) {
  const parts = value.split(/(\*\*[^*]+\*\*|\b(?:IMPORTANT|WARNING|CAUTION|SAFETY|KEY POINT|NOTE|DEFINITION|FUNCTION|PURPOSE|COMPONENTS?|FLOW|PRESSURE|TEMPERATURE|FUEL|AIR|ENGINE|SYSTEM|INJECTION|LUBRICATION|COOLING|EXAM|ADVANTAGES?|DISADVANTAGES?)\b)/gi);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong className="rich-bold" key={index}>{part.slice(2, -2)}</strong>;
    if (studyKeywords.test(part)) { studyKeywords.lastIndex = 0; return <mark className="rich-keyword" key={index}>{part}</mark>; }
    studyKeywords.lastIndex = 0;
    return <span key={index}>{part}</span>;
  });
}


export default function Home() {
  const [active, setActive] = useState("photo");
  const [prompt, setPrompt] = useState("");
  const [fileName, setFileName] = useState("");
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState("");
  const [socialPlatforms, setSocialPlatforms] = useState(["Instagram", "Facebook", "YouTube", "TikTok"]);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<GeneratedBrief | null>(null);
  const [approvedPlatforms, setApprovedPlatforms] = useState<string[]>([]);
  const [diagramView, setDiagramView] = useState<"schematic" | "isometric">("schematic");
  const [engineeringSystem, setEngineeringSystem] = useState("starting-air");
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [flashcardRevealed, setFlashcardRevealed] = useState(false);
  const [flashcardsLoading, setFlashcardsLoading] = useState(false);
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);

  const selected = tools.find((tool) => tool.id === active)!;

  async function handleAction() {
    if (!prompt.trim()) { setNotice("Enter a topic first."); return; }
    setGenerating(true); setNotice(""); setResult(""); setFlashcards([]); setFlashcardIndex(0); setFlashcardRevealed(false); setQuiz([]); setQuizAnswers({}); setQuizSubmitted(false);
    try {
      const response = await fetch("/api/workspace/generate", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({workspace: active, topic: prompt.trim()}) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not complete this task.");
      setResult(data.title + "\n\n" + data.content);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Something went wrong."); }
    finally { setGenerating(false); }
  }

  async function generateSocialContent() {
    if (!prompt.trim() || socialPlatforms.length === 0) {
      setNotice("Enter a topic and select at least one platform.");
      return;
    }
    setGenerating(true);
    setNotice("");
    setGenerated(null);
    setApprovedPlatforms([]);
    try {
      const response = await fetch("/api/social/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: prompt.trim(), platforms: socialPlatforms }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not generate content.");
      setGenerated(data as GeneratedBrief);
      setNotice("Your draft pack is ready. Review and edit each post before using it.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  function updateCaption(index: number, caption: string) {
    setGenerated((current) => current ? {
      ...current,
      posts: current.posts.map((post, postIndex) => postIndex === index ? { ...post, caption } : post),
    } : current);
  }

  function exportCampaign() {
    if (!generated) return;
    const lines = [generated.campaignTitle, "Audience: " + generated.audience, "Content angle: " + generated.contentAngle, ""];
    generated.posts.forEach((post) => {
      lines.push("=== " + post.platform + " | " + post.format + " ===", post.hook, "", post.caption, "", post.hashtags.join(" "), "CTA: " + post.callToAction, "Visual: " + post.visualIdea, "Video script: " + post.shortVideoScript, "Approval: " + (approvedPlatforms.includes(post.platform) ? "Approved by user" : "Pending review"), "");
    });
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "pixel-ai-social-campaign.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function createFlashcards() {
    if (!result.trim()) return;
    setFlashcardsLoading(true);
    setNotice("");
    try {
      const response = await fetch("/api/workspace/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: result }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create flashcards.");
      setFlashcards(data.cards as Flashcard[]);
      setFlashcardIndex(0);
      setFlashcardRevealed(false);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not create flashcards.");
    } finally {
      setFlashcardsLoading(false);
    }
  }

  async function createQuiz() {
    if (!result.trim()) return;
    setQuizLoading(true);
    setNotice("");
    try {
      const response = await fetch("/api/workspace/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: result }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create the quiz.");
      setQuiz(data.questions as QuizQuestion[]);
      setQuizAnswers({});
      setQuizSubmitted(false);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not create the quiz.");
    } finally {
      setQuizLoading(false);
    }
  }

  function moveFlashcard(direction: number) {
    setFlashcardIndex((index) => Math.min(Math.max(index + direction, 0), flashcards.length - 1));
    setFlashcardRevealed(false);
  }

  async function copyText(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice("Copied to clipboard.");
    } catch {
      setNotice("Clipboard access was blocked by your browser. You can select and copy the text manually.");
    }
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark">P</span><span>pixel<span className="brand-light">studio</span></span></a>
        <div className="side-label">WORKSPACE</div>
        <button className={`nav-item ${active === "photo" ? "active" : ""}`} onClick={() => setActive("photo")}><span>▦</span> Photo studio</button>
        <button className={`nav-item ${active === "notes" ? "active" : ""}`} onClick={() => setActive("notes")}><span>▤</span> Notes maker</button>
        <button className={`nav-item ${active === "sketch" ? "active" : ""}`} onClick={() => setActive("sketch")}><span>⌘</span> Sketch lab</button>
        <button className={`nav-item ${active === "study" ? "active" : ""}`} onClick={() => setActive("study")}><span>◎</span> Study assistant</button>
        <button className={`nav-item ${active === "social" ? "active" : ""}`} onClick={() => { setActive("social"); setNotice(""); }}><span>↗</span> Social media manager</button>
        <button className={`nav-item ${active === "pdf" ? "active" : ""}`} onClick={() => { setActive("pdf"); setNotice(""); }}><span>▧</span> PDF Studio</button>
        <button className={`nav-item ${active === "team" ? "active" : ""}`} onClick={() => { setActive("team"); setNotice(""); }}><span>✺</span> Team AI</button>
        
        <div className="sidebar-bottom">
          <div className="plan-card"><div className="plan-icon">✧</div><strong>Made to learn & create</strong><p>One calm space for your ideas, images and study sessions.</p></div>
          <div className="profile"><div className="avatar">P</div><div><strong>My workspace</strong><small>Personal studio</small></div><span className="dots">•••</span></div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar"><div className="crumb">Workspace <span>/</span> {selected.title}</div><div className="top-actions"><span className="status-dot" /> <span className="top-status">Your studio</span><div className="top-avatar">P</div></div></header>
        <div className="content">
          <div className="welcome-row"><div><div className="eyebrow">YOUR CREATIVE WORKSPACE</div><h1>Make something<br/><em>brilliant.</em></h1><p className="intro">Create visuals, turn complex topics into clear notes, and make learning feel easier.</p></div><div className="orb-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="orb-core">✳</div><span className="spark spark-a">✦</span><span className="spark spark-b">·</span></div></div>

          <div className="section-heading"><div><span className="eyebrow">PICK UP WHERE YOU WANT</span><h2>Your tools</h2></div><span className="subtle">06 workspaces</span></div>
          <div className="tool-grid">
            {tools.map((tool, index) => <button key={tool.id} className={`tool-card ${active === tool.id ? "chosen" : ""}`} onClick={() => { setActive(tool.id); setNotice(""); }}>
              <div className="tool-card-top"><span className={`tool-icon icon-${index}`}>{tool.icon}</span><span className="arrow">↗</span></div>
              <span className="tool-tag">{tool.tag}</span><strong>{tool.title}</strong><p>{tool.desc}</p>
            </button>)}
          </div>

          <div className="workspace-panel">
            <div className="panel-heading"><div><span className="eyebrow">QUICK START</span><h2>{selected.title}</h2></div><span className="beta-pill">{active === "social" ? "AI CONTENT GENERATOR" : "WORKSPACE PREVIEW"}</span></div>
            <p className="panel-copy">{active === "team" ? "Give one instruction to six coordinated AI roles: Team Leader, Researcher, Marine Engineer, Designer, Writer and Reviewer." : active === "pdf" ? "Merge, split, extract, reorder, rotate, watermark and number PDF pages with local browser processing." : active === "photo" ? "Describe the image you want to create or the changes you want to make." : active === "notes" ? "Paste study text or attach a TXT, Markdown or CSV file to create structured notes you can print or save as PDF." : active === "sketch" ? "Describe an engineering component or diagram you want to study." : active === "social" ? "Choose your channels and enter a topic. Generate tailored drafts, then review and edit them. Nothing is published automatically." : "Ask a question, request an explanation, or build a quick revision session."}</p>
            {active === "sketch" && <div className="sketch-library"><div className="social-field-label">ENGINEERING SYSTEM LIBRARY</div><div className="sketch-system-grid">{[{id:"starting-air",name:"Starting-air system",detail:"Receiver, main valve, manifold and distributor",prompt:"Draw and explain a marine two-stroke diesel engine starting-air system. Include the high-pressure air path, main starting valve, manifold, cylinder starting valves, control-air supply and starting-air distributor."},{id:"fuel-oil",name:"Fuel-oil system",detail:"Service tank to engine injection and return",prompt:"Draw and explain a marine diesel fuel-oil supply and injection system from service tank through booster pumps, filters, heater, viscosity control, injection pumps and injectors, including return flow."},{id:"lubrication",name:"Lubricating-oil system",detail:"Sump, pumps, cooler, filters and bearings",prompt:"Draw and explain a marine diesel engine lubricating-oil system, including sump, suction strainer, main pump, cooler, filter, engine bearings, pressure regulation and return."},{id:"cooling",name:"Jacket cooling-water system",detail:"Expansion tank, pump, cooler and engine",prompt:"Draw and explain a marine diesel engine jacket cooling-water system, including expansion tank, circulation pump, engine jackets, temperature control valve, central cooler and return."},{id:"bilge",name:"Bilge and ballast system",detail:"Wells, suctions, pumps and overboard control",prompt:"Draw and explain a conceptual ship bilge system with bilge wells, branch suctions, bilge manifold, pump, non-return protection and approved discharge arrangement."},{id:"steam",name:"Auxiliary boiler system",detail:"Feedwater, steam generation and blowdown",prompt:"Draw and explain a marine auxiliary boiler water and steam circuit, including hotwell, feed pump, economizer, boiler drum, steam outlet, safety valve and blowdown."}].map((system)=><button type="button" key={system.id} className={`sketch-system-card ${engineeringSystem===system.id?"selected":""}`} onClick={()=>{setEngineeringSystem(system.id);setPrompt(system.prompt);setNotice("Reference system selected. Generate an explanation or study the diagram below.");}}><strong>{system.name}</strong><span>{system.detail}</span></button>)}</div><div className="sketch-library-note">Select a reference system to load a detailed study prompt. Diagrams are conceptual training aids; confirm piping and safety arrangements against the maker’s manual and approved ship drawings.</div><EngineeringReferenceLibrary system={engineeringSystem}/></div>}
            {active === "social" && <div className="social-setup"><div className="social-field-label">PLATFORMS</div><div className="platform-list">{["Instagram", "Facebook", "YouTube", "TikTok"].map((platform) => <button type="button" key={platform} className={`platform-chip ${socialPlatforms.includes(platform) ? "selected" : ""}`} onClick={() => setSocialPlatforms((current) => current.includes(platform) ? current.filter((item) => item !== platform) : [...current, platform])}>{socialPlatforms.includes(platform) ? "✓ " : "+ "}{platform}</button>)}</div><div className="social-field-label">CONTENT FOCUS</div><div className="social-focus">Marine engineering + personal brand</div></div>}
            {active === "team" ? <TeamAI /> : active === "pdf" ? <PDFStudio /> : active === "photo" ? <PhotoStudio /> : <>
            <label className="prompt-label" htmlFor="prompt">{active === "study" ? "WHAT WOULD YOU LIKE TO UNDERSTAND?" : active === "social" ? "TOPIC OR CAMPAIGN IDEA" : "DESCRIBE WHAT YOU WANT TO WORK ON"}</label>
            <textarea id="prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={active === "photo" ? "e.g. A cinematic portrait with soft studio lighting..." : active === "notes" ? "e.g. Make concise notes on marine diesel engine lubrication..." : active === "sketch" ? "e.g. Cross-section of a four-stroke marine diesel engine..." : active === "social" ? "e.g. Explain tie bolts vs holding-down bolts..." : "e.g. Explain how a marine turbocharger works, step by step..."}/>
            <div className="panel-footer"><label className="upload-button"><span>＋</span> {fileName || "Attach PDF / TXT / Markdown / CSV"}<input type="file" accept=".txt,.md,.csv,.pdf,text/*" onChange={async (e) => { const file=e.target.files?.[0]; if(!file) return; setFileName(file.name); if(file.size > 15 * 1024 * 1024) { setNotice("Please choose a file smaller than 15 MB."); return; } if(file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) { setNotice("Extracting text from PDF…"); try { const form=new FormData(); form.append("file",file); const response=await fetch("/api/workspace/pdf-text",{method:"POST",body:form}); const responseType=response.headers.get("content-type")||""; const raw=await response.text(); let data: {error?:string;text?:string;pages?:number}={}; if(responseType.includes("application/json")) { try { data=JSON.parse(raw); } catch { throw new Error("The PDF service returned invalid JSON. Check the Codespaces terminal for its server error."); } } else { throw new Error("The PDF service returned an HTML error page (HTTP "+response.status+"). Restart the preview on the current forwarded port and check the terminal."); } if(!response.ok) throw new Error(data.error || "Could not read this PDF (HTTP "+response.status+")."); if(!data.text?.trim()) throw new Error("No selectable text was found. Scanned PDFs need OCR; try a text-based PDF or paste the text."); setPrompt((current)=>current+"\n\n"+data.text); setNotice("PDF text extracted. Review it, then generate your notes."); } catch(error) { setNotice(error instanceof Error ? error.message : "Could not read this PDF."); } return; } const reader=new FileReader(); reader.onload=()=>setPrompt((current)=>current+"\n\n"+String(reader.result || "")); reader.readAsText(file); }}/></label><button className="primary-button" disabled={generating} onClick={() => { if (active === "social") void generateSocialContent(); else void handleAction(); }}>{generating ? "Working..." : active === "social" ? "Generate content" : "Generate with AI"} <span>→</span></button></div>
            </>}
            {notice && <div className="notice" role="status">{notice}</div>}
            {active === "sketch" && result && <GeneratedSketch content={result} title={prompt || "Requested technical system"} />}{result && <section className="result-panel" aria-live="polite"><div className="result-toolbar"><div><span className="eyebrow">GENERATED RESULT</span><strong>Your content</strong></div><div className="result-actions">{(active === "study" || active === "notes") && <button type="button" className="result-quiz" disabled={quizLoading} onClick={() => void createQuiz()}>{quizLoading ? "Building quiz..." : "Build quiz"}</button>}{(active === "study" || active === "notes") && <button type="button" className="result-flashcards" disabled={flashcardsLoading} onClick={() => void createFlashcards()}>{flashcardsLoading ? "Making cards..." : "Make flashcards"}</button>}<button type="button" className="result-copy" onClick={() => void copyText(result)}>Copy result</button><button type="button" className="result-copy" onClick={() => { const url=URL.createObjectURL(new Blob([result],{type:"text/markdown;charset=utf-8"})); const link=document.createElement("a"); link.href=url; link.download=active === "notes" ? "pixel-ai-study-notes.md" : "pixel-ai-result.md"; link.click(); URL.revokeObjectURL(url); }}>Download .md</button><button type="button" className="result-export" onClick={() => window.print()}>Save as PDF</button><button type="button" className="result-delete" onClick={() => setResult("")}>Delete</button></div></div><div className="result-content rich-result">{renderRichText(result)}</div></section>}{flashcards.length > 0 && (active === "study" || active === "notes") && <section className="flashcard-panel" aria-live="polite"><div className="flashcard-heading"><div><span className="eyebrow">ACTIVE RECALL</span><h3>Revision flashcards</h3></div><span className="flashcard-count">CARD {flashcardIndex + 1} / {flashcards.length}</span></div><button type="button" className={`flashcard ${flashcardRevealed ? "revealed" : ""}`} onClick={() => setFlashcardRevealed((value) => !value)}><span className="flashcard-side">{flashcardRevealed ? "ANSWER" : "QUESTION"}</span><strong>{flashcardRevealed ? flashcards[flashcardIndex].answer : flashcards[flashcardIndex].question}</strong><span className="flashcard-hint">{flashcardRevealed ? "Tap to see the question" : "Think of your answer, then tap to reveal"}</span></button><div className="flashcard-controls"><button type="button" disabled={flashcardIndex === 0} onClick={() => moveFlashcard(-1)}>← Previous</button><button type="button" className="flashcard-reveal" onClick={() => setFlashcardRevealed((value) => !value)}>{flashcardRevealed ? "Show question" : "Reveal answer"}</button><button type="button" disabled={flashcardIndex === flashcards.length - 1} onClick={() => moveFlashcard(1)}>Next →</button></div></section>}{quiz.length > 0 && (active === "study" || active === "notes") && <section className="quiz-panel" aria-live="polite"><div className="flashcard-heading"><div><span className="eyebrow">KNOWLEDGE CHECK</span><h3>Quick revision quiz</h3></div><span className="flashcard-count">{quizSubmitted ? "RESULT" : Object.keys(quizAnswers).length + " / " + quiz.length + " ANSWERED"}</span></div>{quiz.map((item, questionIndex) => <article className="quiz-question" key={questionIndex}><strong>{questionIndex + 1}. {item.question}</strong><div className="quiz-options">{item.options.map((option, optionIndex) => { const correct = item.answerIndex === optionIndex; const isChosen = quizAnswers[questionIndex] === optionIndex; const statusClass = quizSubmitted ? (correct ? "correct" : isChosen ? "incorrect" : "") : isChosen ? "selected" : ""; return <button type="button" key={optionIndex} disabled={quizSubmitted} className={`quiz-option ${statusClass}`} onClick={() => setQuizAnswers((current) => ({ ...current, [questionIndex]: optionIndex }))}><span>{String.fromCharCode(65 + optionIndex)}</span>{option}</button>; })}</div>{quizSubmitted && <p className="quiz-explanation"><b>{quizAnswers[questionIndex] === item.answerIndex ? "Correct." : "Review this one."}</b> {item.explanation}</p>}</article>)}<div className="quiz-footer">{quizSubmitted ? <><strong className="quiz-score">Your score: {quiz.filter((item, index) => quizAnswers[index] === item.answerIndex).length} / {quiz.length}</strong><button type="button" onClick={() => { setQuizAnswers({}); setQuizSubmitted(false); }}>Try again</button></> : <><span className="quiz-progress-note">Answer all five questions, then check your result.</span><button type="button" className="flashcard-reveal" disabled={Object.keys(quizAnswers).length !== quiz.length} onClick={() => setQuizSubmitted(true)}>Check answers</button></>}</div></section>}{active === "sketch" && engineeringSystem === "starting-air" && result && <><div className="diagram-view-switch" role="group" aria-label="Diagram view"><button type="button" className={diagramView === "schematic" ? "selected" : ""} onClick={() => setDiagramView("schematic")}>2D schematic</button><button type="button" className={diagramView === "isometric" ? "selected" : ""} onClick={() => setDiagramView("isometric")}>3D isometric view</button></div>{diagramView === "schematic" ? <StartingAirDiagram /> : <StartingAirIsometric />}</> }
          </div>

          {active === "social" && generated && <section className="generated-brief" aria-live="polite">
            <div className="generated-heading"><div><span className="eyebrow">YOUR AI-GENERATED CAMPAIGN</span><h2>{generated.campaignTitle}</h2></div><span className="draft-status">DRAFTS · NOT PUBLISHED</span></div><div className="campaign-actions"><span className="review-note">{approvedPlatforms.length} of {generated.posts.length} posts approved</span><button type="button" className="result-export" onClick={exportCampaign}>Export campaign</button></div>
            <div className="brief-meta"><div><strong>Audience</strong><p>{generated.audience}</p></div><div><strong>Content angle</strong><p>{generated.contentAngle}</p></div></div>
            {generated.posts.map((post, index) => <article className="generated-post" key={post.platform}>
              <div className="post-top"><div><span className="post-platform">{post.platform}</span><span className="post-format">{post.format}</span></div><div className="post-actions"><button className="copy-button" onClick={() => void copyText(`${post.hook}\n\n${post.caption}\n\n${post.hashtags.join(" ")}\n\n${post.callToAction}`)}>Copy post</button><button type="button" className="copy-button" aria-pressed={approvedPlatforms.includes(post.platform)} onClick={() => setApprovedPlatforms((current) => current.includes(post.platform) ? current.filter((item) => item !== post.platform) : [...current, post.platform])}>{approvedPlatforms.includes(post.platform) ? "✓ Approved" : "Mark approved"}</button></div></div>
              <h3>{post.hook}</h3>
              <label className="prompt-label" htmlFor={`caption-${index}`}>EDIT CAPTION</label>
              <textarea id={`caption-${index}`} className="caption-editor" value={post.caption} onChange={(e) => updateCaption(index, e.target.value)}/>
              <div className="post-detail"><strong>Hashtags</strong><p>{post.hashtags.join(" ")}</p></div>
              <div className="post-detail"><strong>Call to action</strong><p>{post.callToAction}</p></div>
              <div className="post-detail"><strong>Visual idea</strong><p>{post.visualIdea}</p></div>
              <div className="post-detail"><strong>Short video script</strong><p>{post.shortVideoScript}</p></div>
            </article>)}
            <p className="review-note">Review technical details and edit the drafts before posting. Approval is a review marker in this session only. Export the campaign to keep a copy; this version does not publish or connect to social accounts.</p>
          </section>}
          <footer>PIXEL AI STUDIO <span>·</span> A WORK IN PROGRESS, BUILT ONE STEP AT A TIME</footer>
        </div>
      </section>
    </main>
  );
}