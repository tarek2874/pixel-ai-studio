"use client";

function getParts(content: string) {
  const lines = content.split("\n");
  let collecting = false;
  const found: string[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    const heading = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (heading) {
      collecting = /component|equipment|sequence|flow|main parts|major parts/i.test(heading[1]);
      continue;
    }
    if (!collecting) continue;
    const item = trimmed.match(/^(?:[-*•]|\d+[.)])\s+(.+)$/);
    if (item) {
      const label = item[1].replace(/\*\*/g, "").replace(/`/g, "").trim();
      if (label.length >= 3 && label.length <= 72 && !/verify|warning|caution|safety note/i.test(label)) found.push(label);
    }
    if (found.length >= 6) break;
  }
  return [...new Set(found)].slice(0, 6);
}

export default function GeneratedSketch({ content, title }: { content: string; title: string }) {
  const parts = getParts(content);
  const labels = parts.length >= 3 ? parts : ["Supply / input", "Control / conditioning", "Main equipment", "Output / return"];
  const width = Math.max(760, labels.length * 174 + 30);
  const boxW = 145;
  const gap = (width - 30 - labels.length * boxW) / Math.max(1, labels.length - 1);
  return (
    <section className="generated-sketch" aria-label="Generated conceptual system sketch">
      <div className="generated-sketch-head">
        <div><span className="eyebrow">AI-GENERATED VISUAL</span><h3>Concept system sketch</h3><p>{title}</p></div>
        <span className="diagram-not-scale">Conceptual · not to scale</span>
      </div>
      <div className="generated-sketch-scroll">
        <svg viewBox={"0 0 " + width + " 190"} role="img" aria-label={title + " conceptual flow sketch"}>
          <defs><marker id="generated-sketch-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="none" stroke="#168db0" strokeWidth="1.4"/></marker></defs>
          <rect x="1" y="1" width={width-2} height="188" rx="12" fill="#fbfcfe" stroke="#d9dee8"/>
          <text x="18" y="25" fill="#263442" fontSize="10" fontWeight="700">SIMPLIFIED FUNCTIONAL SEQUENCE</text>
          {labels.map((label, i) => {
            const x = 15 + i * (boxW + gap);
            const words = label.split(/\s+/);
            const rows: string[] = [];
            let row = "";
            for (const word of words) {
              if ((row + " " + word).trim().length > 19 && row) { rows.push(row); row = word; }
              else row = (row + " " + word).trim();
            }
            if (row) rows.push(row);
            return <g key={i}>
              {i < labels.length-1 && <path d={"M" + (x+boxW) + " 104 H" + (x+boxW+gap-8)} fill="none" stroke="#168db0" strokeWidth="3" markerEnd="url(#generated-sketch-arrow)"/>}
              <rect x={x} y="63" width={boxW} height="82" rx="9" fill={i%2===0?"#eaf7fb":"#f1edff"} stroke={i%2===0?"#5b8291":"#8274b6"} strokeWidth="1.4"/>
              <circle cx={x+16} cy="79" r="9" fill={i%2===0?"#168db0":"#7866d8"}/>
              <text x={x+16} y="82" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">{i+1}</text>
              {rows.slice(0,3).map((rowText,j)=><text key={j} x={x+boxW/2} y={101+j*13} textAnchor="middle" fill="#263442" fontSize="9.5" fontWeight="700">{rowText}</text>)}
            </g>;
          })}
          <text x="18" y="173" fill="#667085" fontSize="9">Sequence is inferred from the generated component list; confirm actual connections against approved drawings.</text>
        </svg>
      </div>
      <p className="generated-sketch-note">This is an automatically arranged concept flow, not a dimensioned piping, wiring, or maker-approved engineering drawing.</p>
    </section>
  );
}
