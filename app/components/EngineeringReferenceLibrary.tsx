"use client";

import type { ReactNode } from "react";

type SystemKey = "starting-air" | "fuel-oil" | "lubrication" | "cooling" | "bilge" | "steam";

const systems: Record<SystemKey, { title: string; flow: string; items: string[]; purpose: string; checks: string[] }> = {
  "starting-air": {
    title: "Marine two-stroke diesel engine · starting-air system",
    flow: "Stored compressed air is admitted to the cylinder in the correct sequence to turn the engine for starting.",
    items: ["Air receiver", "Main starting valve", "Starting-air manifold", "Cylinder starting valve", "Starting-air distributor"],
    purpose: "The high-pressure circuit supplies starting energy. A separate control-air circuit times operation of each cylinder starting valve.",
    checks: ["Receiver pressure and drain condition", "Main valve and non-return protection", "Distributor timing and control-air supply", "Cylinder starting valves and flame-arresting arrangements"]
  },
  "fuel-oil": {
    title: "Marine diesel engine · fuel-oil supply and injection",
    flow: "Service tank → booster pump → filtration → heating / viscosity control → injection equipment → engine.",
    items: ["Service tank", "Booster pump", "Fine filter", "Heater + viscosity control", "Injection pump", "Fuel injector"],
    purpose: "Conditioned fuel is delivered at the pressure and timing required for combustion. A return line carries excess or circulating fuel back to the system.",
    checks: ["Correct fuel grade and changeover procedure", "Filter differential pressure", "Fuel temperature and viscosity", "Leak-tight high-pressure pipes and injector condition"]
  },
  lubrication: {
    title: "Marine diesel engine · lubricating-oil circulation",
    flow: "Sump → pump → cooler → filter → engine bearings and moving parts → return to sump.",
    items: ["Sump / drain tank", "LO pump", "Cooler", "Full-flow filter", "Engine bearings", "Return"],
    purpose: "The oil film reduces friction and wear, carries away heat and transports contaminants to filtration and separation equipment.",
    checks: ["Low-pressure alarm and standby pump", "Oil pressure and temperature", "Filter differential pressure", "Oil analysis, purifier condition and leakage"]
  },
  cooling: {
    title: "Marine diesel engine · jacket cooling-water circuit",
    flow: "Expansion tank → circulation pump → engine jackets → temperature control → cooler → return.",
    items: ["Expansion tank", "Circulation pump", "Engine jackets", "Temperature valve", "Central cooler", "Return"],
    purpose: "The closed cooling circuit removes heat from cylinder liners and covers while controlling outlet temperature and corrosion protection.",
    checks: ["Expansion tank level and venting", "Pump discharge pressure", "Outlet temperature and control-valve response", "Coolant chemistry, leaks and cooler performance"]
  },
  bilge: {
    title: "Shipboard bilge system · conceptual arrangement",
    flow: "Bilge well → branch suction → bilge manifold → approved pump / separator route → controlled discharge.",
    items: ["Bilge well", "Suction strainer", "Branch valve", "Bilge manifold", "Bilge pump", "Approved discharge"],
    purpose: "The bilge system collects and transfers machinery-space water. Overboard discharge must follow applicable pollution-prevention rules and ship procedures.",
    checks: ["Correct valve line-up and non-return protection", "Bilge alarm and high-level response", "No cross-connection or unauthorized bypass", "Follow MARPOL and vessel-specific discharge procedures"]
  },
  steam: {
    title: "Marine auxiliary boiler · feedwater and steam circuit",
    flow: "Hotwell → feed pump → economizer → boiler → steam users; controlled blowdown removes concentrated impurities.",
    items: ["Hotwell", "Feed pump", "Economizer", "Boiler drum", "Steam outlet", "Blowdown"],
    purpose: "Feedwater is heated and evaporated to provide steam for ship services. Boiler water level and water chemistry require continuous control.",
    checks: ["Water level indication and low-water protection", "Feed-pump readiness and feed check valve", "Safety-valve and pressure-gauge status", "Water treatment, surface and bottom blowdown procedure"]
  }
};

const points: Record<SystemKey, Array<{x:number;y:number;w:number;h:number;label:string;sub:string}>> = {
  "starting-air": [
    {x:24,y:112,w:145,h:66,label:"AIR RECEIVER",sub:"Stored compressed air"},
    {x:205,y:112,w:145,h:66,label:"MAIN STARTING",sub:"Valve + non-return"},
    {x:386,y:112,w:145,h:66,label:"AIR MANIFOLD",sub:"High-pressure header"},
    {x:567,y:112,w:145,h:66,label:"CYLINDER VALVE",sub:"One per cylinder"},
  ],
  "fuel-oil": [
    {x:24,y:112,w:130,h:66,label:"SERVICE TANK",sub:"Settled / clean fuel"},
    {x:183,y:112,w:130,h:66,label:"BOOSTER PUMP",sub:"Supply pressure"},
    {x:342,y:112,w:130,h:66,label:"FILTER",sub:"Remove particles"},
    {x:501,y:112,w:130,h:66,label:"HEATER",sub:"Viscosity control"},
    {x:660,y:112,w:130,h:66,label:"INJECTION",sub:"Pump + injector"},
  ],
  lubrication: [
    {x:24,y:112,w:130,h:66,label:"SUMP / TANK",sub:"Oil inventory"},
    {x:183,y:112,w:130,h:66,label:"LO PUMP",sub:"Circulation"},
    {x:342,y:112,w:130,h:66,label:"COOLER",sub:"Heat rejection"},
    {x:501,y:112,w:130,h:66,label:"FILTER",sub:"Oil cleanliness"},
    {x:660,y:112,w:130,h:66,label:"BEARINGS",sub:"Oil film / return"},
  ],
  cooling: [
    {x:24,y:112,w:130,h:66,label:"EXPANSION TANK",sub:"Static head / vent"},
    {x:183,y:112,w:130,h:66,label:"CIRC. PUMP",sub:"Water flow"},
    {x:342,y:112,w:130,h:66,label:"ENGINE JACKET",sub:"Heat absorption"},
    {x:501,y:112,w:130,h:66,label:"TEMP. VALVE",sub:"Flow control"},
    {x:660,y:112,w:130,h:66,label:"COOLER",sub:"Heat rejection"},
  ],
  bilge: [
    {x:24,y:112,w:130,h:66,label:"BILGE WELL",sub:"Water collection"},
    {x:183,y:112,w:130,h:66,label:"SUCTION",sub:"Strainer / valve"},
    {x:342,y:112,w:130,h:66,label:"MANIFOLD",sub:"Line selection"},
    {x:501,y:112,w:130,h:66,label:"BILGE PUMP",sub:"Transfer"},
    {x:660,y:112,w:130,h:66,label:"DISCHARGE",sub:"Approved route"},
  ],
  steam: [
    {x:24,y:112,w:130,h:66,label:"HOTWELL",sub:"Feedwater store"},
    {x:183,y:112,w:130,h:66,label:"FEED PUMP",sub:"Boiler supply"},
    {x:342,y:112,w:130,h:66,label:"ECONOMIZER",sub:"Waste-heat recovery"},
    {x:501,y:112,w:130,h:66,label:"BOILER",sub:"Steam generation"},
    {x:660,y:112,w:130,h:66,label:"STEAM USERS",sub:"Ship services"},
  ]
};

export default function EngineeringReferenceLibrary({ system }: { system: string }) {
  const key = (system in systems ? system : "starting-air") as SystemKey;
  const data = systems[key];
  const nodes = points[key];
  const isFour = key === "starting-air";
  return (
    <section className="engineering-reference" aria-label={data.title}>
      <div className="engineering-reference-heading">
        <div><span className="eyebrow">REFERENCE DRAWING · FUNCTIONAL FLOW</span><h3>{data.title}</h3></div>
        <span className="diagram-not-scale">Conceptual · not to scale</span>
      </div>
      <p className="engineering-flow-summary">{data.flow}</p>
      <div className="diagram-scroll engineering-reference-canvas">
        <svg viewBox="0 0 820 280" role="img" aria-label={data.title + " process flow diagram"}>
          <defs>
            <marker id="ref-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="none" stroke="#168db0" strokeWidth="1.4"/></marker>
          </defs>
          <rect x="1" y="1" width="818" height="278" rx="12" fill="#fbfcfe" stroke="#d9dee8"/>
          <text x="22" y="31" fill="#263442" fontSize="11" fontWeight="700">MAIN FUNCTIONAL FLOW</text>
          {nodes.map((node, i) => <g key={node.label}>
            {i < nodes.length - 1 && <path d={`M${node.x + node.w} 145 H${nodes[i+1].x - 8}`} fill="none" stroke="#168db0" strokeWidth="3" markerEnd="url(#ref-arrow)"/>}
            <rect x={node.x} y={node.y} width={node.w} height={node.h} rx="8" fill="#eaf7fb" stroke="#486273" strokeWidth="1.5"/>
            <circle cx={node.x + 14} cy={node.y + 14} r="9" fill="#168db0"/>
            <text x={node.x + 14} y={node.y + 17} textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">{i+1}</text>
            <text x={node.x + node.w/2} y={node.y + 37} textAnchor="middle" fill="#203448" fontSize="10" fontWeight="700">{node.label}</text>
            <text x={node.x + node.w/2} y={node.y + 52} textAnchor="middle" fill="#526171" fontSize="8.5">{node.sub}</text>
          </g>)}
          {isFour && <g>
            <path d="M710 145 H760 V210 H100" fill="none" stroke="#d97722" strokeWidth="2.5" strokeDasharray="6 4"/>
            <text x="430" y="235" textAnchor="middle" fill="#a45100" fontSize="10" fontWeight="700">SEPARATE CONTROL-AIR / TIMING CIRCUIT (ENGINE-MAKER DEPENDENT)</text>
          </g>}
          {!isFour && <g>
            <path d="M725 178 V210 H90 V178" fill="none" stroke="#d97722" strokeWidth="2.5" strokeDasharray="6 4"/>
            <text x="410" y="235" textAnchor="middle" fill="#a45100" fontSize="10" fontWeight="700">RETURN / CONTROL / DRAIN PATH — ARRANGEMENT VARIES BY SYSTEM</text>
          </g>}
          <text x="22" y="263" fill="#667085" fontSize="9">Arrows show a simplified functional sequence, not an approved piping diagram.</text>
        </svg>
      </div>
      <div className="engineering-reference-body">
        <article><h4>How the system works</h4><p>{data.purpose}</p></article>
        <article><h4>Components to identify</h4><ol>{data.items.map(item=><li key={item}>{item}</li>)}</ol></article>
        <article><h4>Inspection and oral-exam checkpoints</h4><ul>{data.checks.map(item=><li key={item}>{item}</li>)}</ul></article>
      </div>
      <p className="engineering-reference-caution">Training reference only. This is not a maker’s drawing, class-approved plan, operating instruction or substitute for ship-specific documentation. Verify equipment layout, pressures, valve arrangements and safety requirements against the applicable manuals and procedures.</p>
    </section>
  );
}
