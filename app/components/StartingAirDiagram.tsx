"use client";

export default function StartingAirDiagram() {
  const cylinders = [430, 575, 720, 865];
  return (
    <section className="engineering-diagram" aria-label="Marine two-stroke diesel engine starting-air system schematic">
      <div className="engineering-diagram-head">
        <div><span className="eyebrow">TECHNICAL SKETCH LAB · RENDERED SCHEMATIC</span><h3>Marine two-stroke diesel engine starting-air system</h3></div>
        <span className="diagram-not-scale">Conceptual · not to scale</span>
      </div>
      <div className="diagram-scroll">
        <svg viewBox="0 0 1100 560" role="img" aria-labelledby="air-title air-desc">
          <title id="air-title">Marine two-stroke diesel engine starting-air system</title>
          <desc id="air-desc">High-pressure air flows from the receiver through the main starting valve and manifold to cylinder starting valves. A separate control-air supply feeds the distributor, which sends timed control signals to the cylinder valves.</desc>
          <defs>
            <marker id="hp-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="none" stroke="#00BFFF" strokeWidth="1.4"/></marker>
            <marker id="ctrl-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="none" stroke="#FF7F00" strokeWidth="1.4"/></marker>
          </defs>
          <rect x="1" y="1" width="1098" height="558" rx="12" fill="#fbfcfe" stroke="#d9dee8"/>
          <text x="28" y="35" fill="#202633" fontSize="13" fontWeight="700">HIGH-PRESSURE STARTING AIR</text>
          <path d="M190 160 H260 M350 160 H400 M400 160 H980" fill="none" stroke="#00BFFF" strokeWidth="4" markerEnd="url(#hp-arrow)"/>
          <rect x="35" y="112" width="155" height="96" rx="8" fill="#e9f9ff" stroke="#263442" strokeWidth="1.5"/>
          <path d="M48 140 Q112 118 177 140 M48 180 Q112 202 177 180" fill="none" stroke="#263442" strokeWidth="1.2"/>
          <text x="112" y="157" textAnchor="middle" fill="#202633" fontSize="13" fontWeight="700">AIR RECEIVER</text>
          <text x="112" y="174" textAnchor="middle" fill="#536171" fontSize="10">Stored starting air</text>
          <rect x="260" y="126" width="90" height="68" rx="7" fill="#e9f9ff" stroke="#263442" strokeWidth="1.5"/>
          <path d="M278 160 H332 M305 141 L319 160 L305 179" fill="none" stroke="#263442" strokeWidth="1.5"/>
          <text x="305" y="218" textAnchor="middle" fill="#202633" fontSize="11" fontWeight="700">MAIN STARTING</text><text x="305" y="232" textAnchor="middle" fill="#202633" fontSize="11" fontWeight="700">VALVE</text>
          <rect x="400" y="132" width="580" height="56" rx="7" fill="#e9f9ff" stroke="#263442" strokeWidth="1.5"/>
          <text x="690" y="165" textAnchor="middle" fill="#202633" fontSize="13" fontWeight="700">STARTING-AIR MANIFOLD</text>
          {cylinders.map((x, i) => <g key={x}>
            <path d={`M${x} 188 V270`} fill="none" stroke="#00BFFF" strokeWidth="3" markerEnd="url(#hp-arrow)"/>
            <rect x={x-43} y="270" width="86" height="65" rx="6" fill="#e9f9ff" stroke="#263442" strokeWidth="1.4"/>
            <path d={`M${x-25} 302 H${x+25} M${x} 282 V322`} fill="none" stroke="#263442" strokeWidth="1.2"/>
            <text x={x} y="292" textAnchor="middle" fill="#202633" fontSize="10" fontWeight="700">CYL. {i+1}</text>
            <text x={x} y="350" textAnchor="middle" fill="#202633" fontSize="10" fontWeight="700">STARTING-AIR</text>
            <text x={x} y="363" textAnchor="middle" fill="#202633" fontSize="10" fontWeight="700">VALVE</text>
          </g>)}
          <text x="28" y="414" fill="#202633" fontSize="13" fontWeight="700">SEPARATE CONTROL-AIR CIRCUIT</text>
          <path d="M190 477 H270" fill="none" stroke="#FF7F00" strokeWidth="3" markerEnd="url(#ctrl-arrow)"/>
          <rect x="35" y="443" width="155" height="68" rx="7" fill="#fff2e6" stroke="#263442" strokeWidth="1.4"/>
          <text x="112" y="472" textAnchor="middle" fill="#202633" fontSize="12" fontWeight="700">CONTROL-AIR</text><text x="112" y="489" textAnchor="middle" fill="#202633" fontSize="12" fontWeight="700">SUPPLY</text>
          <rect x="270" y="443" width="170" height="68" rx="7" fill="#fff2e6" stroke="#263442" strokeWidth="1.4"/>
          <text x="355" y="472" textAnchor="middle" fill="#202633" fontSize="12" fontWeight="700">STARTING-AIR</text><text x="355" y="489" textAnchor="middle" fill="#202633" fontSize="12" fontWeight="700">DISTRIBUTOR</text>
          <path d="M440 477 H980" fill="none" stroke="#FF7F00" strokeWidth="2.6" strokeDasharray="8 5"/>
          {cylinders.map((x, i) => <g key={`signal-${x}`}>
            <path d={`M${x} 477 V375`} fill="none" stroke="#FF7F00" strokeWidth="2.3" strokeDasharray="6 4" markerEnd="url(#ctrl-arrow)"/>
            <circle cx={x} cy="477" r="4" fill="#FF7F00"/>
          </g>)}
          <text x="715" y="505" textAnchor="middle" fill="#a45100" fontSize="11" fontWeight="700">TIMED CONTROL SIGNALS TO INDIVIDUAL CYLINDER VALVES</text>
          <g transform="translate(760 48)">
            <path d="M0 0 H38" stroke="#00BFFF" strokeWidth="4"/><text x="47" y="4" fill="#344054" fontSize="10">High-pressure air</text>
            <path d="M170 0 H208" stroke="#FF7F00" strokeWidth="3" strokeDasharray="7 4"/><text x="217" y="4" fill="#344054" fontSize="10">Control air</text>
          </g>
          <text x="28" y="540" fill="#697586" fontSize="10">Simplified functional schematic. Actual valve actuation, piping and control arrangements depend on engine maker and model.</text>
        </svg>
      </div>
      <div className="diagram-legend"><span><i className="legend-cyan"/>High-pressure starting air</span><span><i className="legend-orange"/>Control-air signals</span></div>
    </section>
  );
}
