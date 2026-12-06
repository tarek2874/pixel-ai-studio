"use client";

const xs = [430, 575, 720, 865];

export default function StartingAirIsometric() {
  return (
    <section className="engineering-diagram isometric-diagram" aria-label="Isometric technical illustration of a marine two-stroke diesel engine starting-air system">
      <div className="engineering-diagram-head">
        <div><span className="eyebrow">TECHNICAL SKETCH LAB · ISOMETRIC VIEW</span><h3>Starting-air system · component arrangement</h3></div>
        <span className="diagram-not-scale">Conceptual · not to scale</span>
      </div>
      <div className="diagram-scroll">
        <svg viewBox="0 0 1100 590" role="img" aria-labelledby="iso-title iso-desc">
          <title id="iso-title">Isometric marine starting-air system illustration</title>
          <desc id="iso-desc">An isometric technical illustration showing the air receiver connected through a main starting valve to the starting-air manifold, with branches to cylinder starting-air valves. A separate orange control-air supply feeds the starting-air distributor, which sends timed control signals to each cylinder valve.</desc>
          <defs>
            <linearGradient id="tank" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#dce9f2"/><stop offset=".55" stopColor="#9fb6c8"/><stop offset="1" stopColor="#718da4"/></linearGradient>
            <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7fafc"/><stop offset=".5" stopColor="#b8c4ce"/><stop offset="1" stopColor="#71808d"/></linearGradient>
            <linearGradient id="bluePipe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4fd0f0"/><stop offset="1" stopColor="#007fa9"/></linearGradient>
            <linearGradient id="orange" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffc078"/><stop offset="1" stopColor="#e66a16"/></linearGradient>
            <marker id="iso-blue-arrow" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8" fill="#078eb7"/></marker>
            <marker id="iso-orange-arrow" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8" fill="#e8751c"/></marker>
            <filter id="soft-shadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="7"/></filter>
          </defs>
          <rect x="1" y="1" width="1098" height="588" rx="12" fill="#f8fafc" stroke="#d9dee8"/>
          <path d="M28 515 L1068 515" stroke="#e3e8ee" strokeWidth="1.2"/>
          <text x="30" y="34" fill="#263442" fontSize="13" fontWeight="700" letterSpacing="1">HIGH-PRESSURE STARTING-AIR CIRCUIT</text>
          <g opacity=".17" filter="url(#soft-shadow)"><ellipse cx="143" cy="255" rx="100" ry="28" fill="#263442"/><ellipse cx="650" cy="285" rx="350" ry="24" fill="#263442"/></g>

          {/* Air receiver */}
          <g>
            <path d="M70 160 Q70 132 101 122 L204 122 Q235 132 235 160 L235 260 Q235 286 204 297 L101 297 Q70 286 70 260 Z" fill="url(#tank)" stroke="#526778" strokeWidth="2"/>
            <ellipse cx="152.5" cy="160" rx="82.5" ry="31" fill="#dce8f0" stroke="#526778" strokeWidth="2"/>
            <path d="M70 160 Q152 192 235 160 M70 260 Q152 292 235 260" fill="none" stroke="#71899b" strokeWidth="1.5"/>
            <path d="M93 130 Q110 120 128 122 L128 287 Q108 286 93 280 Z" fill="#fff" opacity=".24"/>
            <path d="M119 297 V318 M187 297 V318 M105 318 H132 M174 318 H201" stroke="#526778" strokeWidth="5" strokeLinecap="round"/>
            <path d="M152 122 V101 H178 V122" fill="url(#steel)" stroke="#526778" strokeWidth="1.5"/>
            <text x="152" y="214" textAnchor="middle" fill="#203448" fontSize="13" fontWeight="700">AIR</text><text x="152" y="231" textAnchor="middle" fill="#203448" fontSize="13" fontWeight="700">RECEIVER</text>
            <path d="M235 205 H280" stroke="url(#bluePipe)" strokeWidth="13" strokeLinecap="round"/>
            <path d="M235 205 H280" stroke="#087fa6" strokeWidth="2" markerEnd="url(#iso-blue-arrow)"/>
          </g>

          {/* Main starting valve */}
          <g transform="translate(285 164)">
            <path d="M0 24 L35 4 L70 24 L35 44 Z" fill="#dce5eb" stroke="#526778" strokeWidth="2"/>
            <path d="M0 24 V66 L35 86 L70 66 V24" fill="url(#steel)" stroke="#526778" strokeWidth="2"/>
            <path d="M35 4 V-24 M22 -24 H48 M35 -24 V-43" stroke="#526778" strokeWidth="5" strokeLinecap="round"/>
            <circle cx="35" cy="-48" r="12" fill="#d5e0e8" stroke="#526778" strokeWidth="2"/>
            <path d="M35 86 V101" stroke="#526778" strokeWidth="5"/>
            <text x="35" y="127" textAnchor="middle" fill="#263442" fontSize="11" fontWeight="700">MAIN STARTING</text><text x="35" y="141" textAnchor="middle" fill="#263442" fontSize="11" fontWeight="700">VALVE</text>
          </g>

          {/* manifold in isometric perspective */}
          <g>
            <path d="M355 188 L930 188" stroke="#087fa6" strokeWidth="17" strokeLinecap="round"/>
            <path d="M355 183 L930 183" stroke="#5ad0ee" strokeWidth="5" strokeLinecap="round"/>
            <path d="M355 188 H930" stroke="#087fa6" strokeWidth="2" markerEnd="url(#iso-blue-arrow)"/>
            <path d="M400 196 L400 215 M550 196 L550 215 M700 196 L700 215 M850 196 L850 215" stroke="#526778" strokeWidth="4"/>
            <text x="650" y="147" textAnchor="middle" fill="#263442" fontSize="13" fontWeight="700">STARTING-AIR MANIFOLD</text>
            <path d="M650 153 V174" stroke="#64748b" strokeWidth="1.2"/>
          </g>

          {/* Cylinder starting-air valves */}
          {xs.map((x, i) => <g key={x} transform={`translate(${x} 0)`}>
            <path d="M0 196 L0 282" stroke="#087fa6" strokeWidth="11" strokeLinecap="round"/>
            <path d="M0 196 L0 282" stroke="#5ad0ee" strokeWidth="3" markerEnd="url(#iso-blue-arrow)"/>
            <path d="M-27 292 L0 276 L27 292 L27 354 L0 370 L-27 354 Z" fill="url(#steel)" stroke="#526778" strokeWidth="2"/>
            <path d="M-27 292 L0 308 L27 292 M0 308 V370" fill="none" stroke="#7d8d99" strokeWidth="1.3"/>
            <path d="M-13 324 H13 M0 308 V344" stroke="#526778" strokeWidth="2"/>
            <path d="M-9 370 V387 H9 V370" fill="#aab8c3" stroke="#526778" strokeWidth="1.5"/>
            <text x="0" y="411" textAnchor="middle" fill="#263442" fontSize="10" fontWeight="700">CYLINDER {i+1}</text>
            <text x="0" y="424" textAnchor="middle" fill="#263442" fontSize="9">STARTING-AIR VALVE</text>
          </g>)}

          {/* Separate control air circuit */}
          <text x="30" y="466" fill="#9b4b0d" fontSize="13" fontWeight="700" letterSpacing="1">SEPARATE CONTROL-AIR CIRCUIT</text>
          <g>
            <rect x="38" y="481" width="150" height="55" rx="8" fill="#fff0df" stroke="#c56b25" strokeWidth="1.7"/>
            <text x="113" y="504" textAnchor="middle" fill="#85400d" fontSize="11" fontWeight="700">CONTROL-AIR</text><text x="113" y="519" textAnchor="middle" fill="#85400d" fontSize="11" fontWeight="700">SUPPLY</text>
            <path d="M188 508 H280" stroke="#e8751c" strokeWidth="7" strokeLinecap="round" markerEnd="url(#iso-orange-arrow)"/>
            <rect x="285" y="477" width="190" height="63" rx="9" fill="url(#orange)" stroke="#a94d10" strokeWidth="1.7"/>
            <circle cx="380" cy="491" r="8" fill="#fff1df" stroke="#a94d10" strokeWidth="1.5"/>
            <path d="M380 499 V526 M365 512 H395" stroke="#a94d10" strokeWidth="1.7"/>
            <text x="380" y="557" textAnchor="middle" fill="#85400d" fontSize="11" fontWeight="700">STARTING-AIR DISTRIBUTOR</text>
            <path d="M475 508 H1000" stroke="#e8751c" strokeWidth="3.5" strokeDasharray="9 6"/>
            {xs.map((x, i) => <g key={`ctrl-${x}`}>
              <path d={`M${x} 508 V445`} stroke="#e8751c" strokeWidth="2.7" strokeDasharray="6 5" markerEnd="url(#iso-orange-arrow)"/>
              <circle cx={x} cy="508" r="4" fill="#e8751c"/>
            </g>)}
            <text x="745" y="489" textAnchor="middle" fill="#9b4b0d" fontSize="10" fontWeight="700">TIMED CONTROL SIGNALS</text>
          </g>

          <g transform="translate(720 45)">
            <path d="M0 0 H35" stroke="#078eb7" strokeWidth="7" strokeLinecap="round"/><text x="45" y="4" fill="#475467" fontSize="10">High-pressure starting air</text>
            <path d="M0 22 H35" stroke="#e8751c" strokeWidth="3" strokeDasharray="6 4"/><text x="45" y="26" fill="#475467" fontSize="10">Control-air signal</text>
          </g>
          <text x="30" y="578" fill="#667085" fontSize="10">Functional relationships are conceptual; actual component shapes, actuation and piping vary by engine maker and model.</text>
        </svg>
      </div>
      <div className="diagram-legend"><span><i className="legend-cyan"/>High-pressure starting air</span><span><i className="legend-orange"/>Timed control-air signals</span></div>
    </section>
  );
}
