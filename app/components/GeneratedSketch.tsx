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

function PistonSketch({ title }: { title: string }) {
  return (
    <section className="generated-sketch piston-sketch" aria-label="Labeled piston assembly engineering sketch">
      <div className="generated-sketch-head">
        <div><span className="eyebrow">AI-GENERATED ENGINEERING VISUAL</span><h3>Piston assembly — sectional and side views</h3><p>{title}</p></div>
        <span className="diagram-not-scale">Conceptual · not to scale</span>
      </div>
      <div className="generated-sketch-scroll">
        <svg viewBox="0 0 1080 650" role="img" aria-label="Piston cross-section and side view with labeled crown, ring grooves, compression rings, oil control ring, skirt, gudgeon pin, connecting rod and crankshaft">
          <defs>
            <marker id="piston-leader" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="none" stroke="#526477" strokeWidth="1.2"/></marker>
            <linearGradient id="piston-metal" x1="0" x2="1"><stop offset="0" stopColor="#c7d2df"/><stop offset=".48" stopColor="#f7fafc"/><stop offset="1" stopColor="#aab8c8"/></linearGradient>
          </defs>
          <rect x="1" y="1" width="1078" height="648" rx="14" fill="#fbfcfe" stroke="#d9dee8"/>
          <text x="28" y="34" fill="#263442" fontSize="17" fontWeight="700">A · PISTON SECTION (SIMPLIFIED)</text>
          <text x="570" y="34" fill="#263442" fontSize="17" fontWeight="700">B · PISTON AND CONNECTING ROD</text>
          <path d="M540 48 V620" stroke="#d9dee8" strokeDasharray="5 6"/>
          <g stroke="#60758a" strokeWidth="2" fill="url(#piston-metal)">
            <path d="M170 120 Q270 88 370 120 L365 154 L354 160 L354 181 L365 181 L365 194 L354 201 L354 222 L365 222 L365 235 L354 242 L354 264 L365 264 L365 278 L350 292 L342 425 Q270 448 198 425 L190 292 L175 278 L175 264 L186 264 L186 242 L175 235 L175 222 L186 222 L186 201 L175 194 L175 181 L186 181 L186 160 L175 154 Z"/>
            <path d="M198 425 Q270 448 342 425 L336 458 Q270 477 204 458 Z"/>
            <path d="M235 458 L305 458 L314 505 L296 520 L244 520 L226 505 Z"/>
          </g>
          <g fill="#596b7e" stroke="#34485b" strokeWidth="1.5">
            <rect x="175" y="166" width="11" height="9" rx="1"/><rect x="354" y="166" width="11" height="9" rx="1"/>
            <rect x="175" y="207" width="11" height="9" rx="1"/><rect x="354" y="207" width="11" height="9" rx="1"/>
            <rect x="175" y="248" width="11" height="9" rx="1"/><rect x="354" y="248" width="11" height="9" rx="1"/>
          </g>
          <g stroke="#526477" strokeWidth="1.5" fill="none" markerEnd="url(#piston-leader)">
            <path d="M170 111 L100 82 H40"/><path d="M181 170 L95 145 H40"/><path d="M181 211 L95 195 H40"/><path d="M181 252 L95 250 H40"/>
            <path d="M205 365 L92 375 H40"/><path d="M239 485 L105 520 H40"/><path d="M270 510 L270 562"/>
            <path d="M365 170 L440 145 H510"/><path d="M365 211 L440 205 H510"/><path d="M365 252 L440 265 H510"/>
          </g>
          <g fill="#263442" fontSize="12" fontWeight="600">
            <text x="40" y="76">Piston crown</text><text x="40" y="139">Top compression ring</text><text x="40" y="189">Second ring</text><text x="40" y="244">Oil-control ring</text>
            <text x="40" y="369">Piston skirt</text><text x="40" y="514">Gudgeon / wrist pin</text><text x="270" y="580" textAnchor="middle">Pin boss (inside)</text>
            <text x="510" y="140" textAnchor="end">Ring groove</text><text x="510" y="200" textAnchor="end">Ring land</text><text x="510" y="260" textAnchor="end">Ring pack</text>
          </g>
          <g transform="translate(570 75)">
            <path d="M120 62 Q220 30 320 62 L314 90 L306 96 L306 116 L314 116 L314 130 L306 136 L306 156 L314 156 L314 170 L306 176 L306 196 L314 196 L314 210 L300 222 L292 350 Q220 374 148 350 L140 222 L126 210 L126 196 L134 196 L134 176 L126 170 L126 156 L134 156 L134 136 L126 130 L126 116 L134 116 L134 96 L126 90 Z" fill="url(#piston-metal)" stroke="#60758a" strokeWidth="2"/>
            <g fill="#596b7e" stroke="#34485b"><rect x="126" y="101" width="9" height="8"/><rect x="306" y="101" width="9" height="8"/><rect x="126" y="141" width="9" height="8"/><rect x="306" y="141" width="9" height="8"/><rect x="126" y="181" width="9" height="8"/><rect x="306" y="181" width="9" height="8"/></g>
            <rect x="170" y="288" width="100" height="24" rx="12" fill="#8da1b5" stroke="#526477" strokeWidth="2"/>
            <circle cx="220" cy="300" r="10" fill="#e8eef4" stroke="#526477" strokeWidth="2"/>
            <path d="M185 312 L200 435 L215 455 L225 455 L240 435 L255 312" fill="#c6d2de" stroke="#60758a" strokeWidth="2"/>
            <path d="M200 435 L160 535 Q220 575 280 535 L240 435" fill="#b8c6d4" stroke="#60758a" strokeWidth="2"/>
            <circle cx="220" cy="535" r="27" fill="#e8eef4" stroke="#60758a" strokeWidth="3"/>
            <circle cx="220" cy="535" r="10" fill="#94a6b8" stroke="#526477" strokeWidth="2"/>
            <g fill="none" stroke="#526477" strokeWidth="1.5" markerEnd="url(#piston-leader)">
              <path d="M220 55 L220 18 H350"/><path d="M315 108 L390 92 H490"/><path d="M270 300 L390 280 H490"/><path d="M245 420 L390 405 H490"/><path d="M247 535 L390 535 H490"/>
            </g>
            <g fill="#263442" fontSize="12" fontWeight="600">
              <text x="355" y="22">Crown</text><text x="495" y="96" textAnchor="end">Ring pack</text><text x="495" y="284" textAnchor="end">Gudgeon pin</text><text x="495" y="409" textAnchor="end">Connecting rod</text><text x="495" y="539" textAnchor="end">Crankpin / big end</text>
            </g>
          </g>
          <text x="28" y="625" fill="#667085" fontSize="11">Schematic only. Ring count, crown profile, cooling gallery and pin arrangement vary by engine design.</text>
        </svg>
      </div>
      <div className="piston-sketch-key">
        <div><strong>1. Crown</strong><span>Receives combustion pressure and heat.</span></div>
        <div><strong>2. Ring pack</strong><span>Seals combustion gas and controls lubricating oil.</span></div>
        <div><strong>3. Skirt</strong><span>Guides the piston and carries side thrust in trunk-piston designs.</span></div>
        <div><strong>4. Gudgeon pin</strong><span>Connects piston to the small end of the connecting rod.</span></div>
        <div><strong>5. Connecting rod</strong><span>Transmits force toward the crankshaft.</span></div>
        <div><strong>6. Crankpin</strong><span>Converts reciprocating motion into rotation.</span></div>
      </div>
      <p className="generated-sketch-note">General trunk-piston arrangement, not a maker’s drawing. Many low-speed two-stroke marine engines use a crosshead and piston rod instead of a direct gudgeon-pin/connecting-rod arrangement. Confirm the engine type before using this as a study reference.</p>
    </section>
  );
}

export default function GeneratedSketch({ content, title }: { content: string; title: string }) {
  if (/piston/i.test(title + " " + content)) return <PistonSketch title={title} />;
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
