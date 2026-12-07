import { NextResponse } from "next/server";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose a PDF file first." }, { status: 400 });
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return NextResponse.json({ error: "Only PDF files are supported here." }, { status: 400 });
    if (file.size > 15 * 1024 * 1024) return NextResponse.json({ error: "PDF must be 15 MB or smaller." }, { status: 413 });
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), useSystemFonts: true, isEvalSupported: false }).promise;
    if (pdf.numPages > 80) { await pdf.destroy(); return NextResponse.json({ error: "This PDF has more than 80 pages. Split it into smaller sections and upload again." }, { status: 413 }); }
    const pages: string[] = [];
    let total = 0;
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const text = content.items.map((item) => "str" in item ? item.str : "").join(" ").replace(/\\s+/g, " ").trim();
      if (text) pages.push("## Page " + pageNumber + "\\n" + text);
      total += text.length;
      if (total > 120000) { await pdf.destroy(); return NextResponse.json({ error: "Extracted text is over 120,000 characters. Upload a shorter PDF section." }, { status: 413 }); }
    }
    await pdf.destroy();
    return NextResponse.json({ text: pages.join("\\n\\n"), pages: pages.length });
  } catch {
    return NextResponse.json({ error: "Could not read this PDF. It may be damaged, password-protected, or image-only. Scanned PDFs need OCR." }, { status: 422 });
  }
}
