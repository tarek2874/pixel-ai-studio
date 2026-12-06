import { NextResponse } from "next/server";
export const runtime = "nodejs";
export const maxDuration = 30;
const instructions: Record<string,string> = {
photo: "Write a detailed image-generation prompt with subject, composition, lighting, camera feel, environment, palette, style and a negative prompt. Do not claim an image was generated.",
notes: "Create polished, print-ready study notes. Include a clear title, learning objectives, a concise contents outline, logically numbered sections, accurate explanations, key terms, worked examples, comparison tables where useful, formulae with units and symbol definitions where relevant, common exam pitfalls, a concise summary, and five review questions with answers. Use clean Markdown headings and tables. Do not invent facts or citations. For marine engineering flag vessel-specific procedures for verification against maker manuals and applicable rules.",
sketch: "Create an engineering drawing package for the requested system: state the purpose and operating principle; list components with numbered callouts; describe a front/side/section view and a labelled isometric view; show flow direction with arrows; include a numbered legend, connection relationships, and a Mermaid flowchart when useful. Clearly mark assumptions, avoid invented dimensions, and state schematic/not to scale unless dimensions are supplied. For marine machinery flag verification against maker drawings and class requirements.",
study: "Teach step by step in plain language, give a worked example, misconceptions, recap, five quiz questions and answers. For marine engineering distinguish learning guidance from vessel-specific procedures and never advise bypassing safety controls."
};
export async function POST(request: Request) {
 const key=process.env.GROQ_API_KEY;
 if(!key) return NextResponse.json({error:"AI is not connected. Add GROQ_API_KEY in Vercel Environment Variables."},{status:503});
 try {
  const body=await request.json(); const workspace=String(body.workspace||""); const topic=typeof body.topic==="string"?body.topic.trim():"";
  if(!instructions[workspace]) return NextResponse.json({error:"Choose a valid workspace."},{status:400});
  if(!topic||topic.length>12000) return NextResponse.json({error:"Enter a topic or instruction (up to 12,000 characters)."},{status:400});
  const res=await fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model:"openai/gpt-oss-120b",temperature:0.5,max_tokens:3000,messages:[{role:"system",content:"You are Pixel AI Studio, a careful creative and technical assistant. Be accurate, structured and practical. Never invent specifications, regulations, measurements or operational procedures. Flag uncertainty."},{role:"user",content:"Task: "+instructions[workspace]+"\n\nUser request or source text:\n"+topic+"\n\nReturn a useful result with readable Markdown."}]}),signal:AbortSignal.timeout(25000)});
  if(!res.ok){const e=await res.json().catch(()=>null);const msg=typeof e?.error?.message==="string"?e.error.message.slice(0,180):"AI provider request failed.";return NextResponse.json({error:"Groq request failed ("+res.status+"): "+msg},{status:res.status>=500?502:res.status});}
  const data=await res.json(); const content=data?.choices?.[0]?.message?.content;
  if(typeof content!=="string"||!content.trim()) return NextResponse.json({error:"AI returned an empty result. Try again."},{status:502});
  const titles:Record<string,string>={photo:"Your image-generation prompt",notes:"Your study notes",sketch:"Your technical sketch guide",study:"Your study session"};
  return NextResponse.json({title:titles[workspace],content});
 } catch(e) { const msg=e instanceof Error&&e.name==="TimeoutError"?"AI request timed out. Please try again.":"AI service could not be reached. Check the Groq connection.";return NextResponse.json({error:msg},{status:500}); }
}