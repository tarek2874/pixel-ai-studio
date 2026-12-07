import { NextResponse } from "next/server";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

export const runtime = "nodejs";
export const maxDuration = 30;

// Resolve the real worker file from node_modules. Next.js must keep pdfjs-dist
// external on the server so its worker is not rewritten into a missing chunk.

export async function POST(request: Request) {
  let pdf: { destroy: () => Promise<void> } | undefined;
  try {
    // PDF.js 4.x expects process.getBuiltinModule (Node 20.16+). Polyfill it
    // through Node's stable createRequire API for older Codespaces runtimes.
    const nodeRequire = createRequire(process.cwd() + "/package.json");
    const nodeProcess = process as NodeJS.Process & { getBuiltinModule?: (name: string) => unknown };
    nodeProcess.getBuiltinModule ??= (name: string) => nodeRequire(name);

    // Load PDF.js only after the compatibility shim is in place.
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(
      nodeRequire.resolve("pdfjs-dist/legacy/build/pdf.worker.mjs")
    ).href;
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose a PDF file first." }, { status: 400 });
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return NextResponse.json({ error: "Only PDF files are supported here." }, { status: 400 });
    if (file.size > 15 * 1024 * 1024) return NextResponse.json({ error: "PDF must be 15 MB or smaller." }, { status: 413 });
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") return NextResponse.json({ error: "This file does not have a valid PDF header. Re-save or export it as a PDF and try again." }, { status: 422 });

    const loadingTask = pdfjs.getDocument({ data: bytes, useSystemFonts: true, isEvalSupported: false, disableFontFace: true });
    pdf = await loadingTask.promise;
    if (pdf.numPages > 80) return NextResponse.json({ error: "This PDF has more than 80 pages. Split it into smaller sections and upload again." }, { status: 413 });

    const pages: string[] = [];
    let total = 0;
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const text = content.items.map((item) => "str" in item ? item.str : "").join(" ").replace(/\s+/g, " ").trim();
      if (text) pages.push("## Page " + pageNumber + "\n" + text);
      total += text.length;
      if (total > 120000) return NextResponse.json({ error: "Extracted text is over 120,000 characters. Upload a shorter PDF section." }, { status: 413 });
    }
    return NextResponse.json({ text: pages.join("\n\n"), pages: pages.length });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error("[pdf-text] PDF extraction failed:", detail);
    if (/password/i.test(detail) || (error instanceof Error && error.name === "PasswordException")) return NextResponse.json({ error: "This PDF is password-protected. Remove its password and upload it again." }, { status: 422 });
    if (/invalid pdf|missing.*pdf|format error|unexpected.*end/i.test(detail)) return NextResponse.json({ error: "This PDF appears damaged or incomplete. Re-export it as a new PDF and try again." }, { status: 422 });
    const message = process.env.NODE_ENV !== "production"
      ? `PDF extraction failed: ${detail}`
      : "PDF extraction failed. Check the server logs for the [pdf-text] diagnostic.";
    return NextResponse.json({ error: message, diagnostic: process.env.NODE_ENV !== "production" ? detail : undefined }, { status: 422 });
  } finally {
    if (pdf) await pdf.destroy().catch(() => undefined);
  }
}
