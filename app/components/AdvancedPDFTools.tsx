"use client";

import { useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

function download(bytes: Uint8Array, name: string, type = "application/pdf") {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
}

async function readPdfText(file: File, onPage?: (page: number, total: number) => void) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.js");
  pdfjs.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages: string[] = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    onPage?.(n, pdf.numPages);
    const page = await pdf.getPage(n);
    const content = await page.getTextContent();
    pages.push(content.items.map((item: any) => "str" in item ? item.str : "").join(" "));
  }
  return pages;
}

export default function AdvancedPDFTools() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [text, setText] = useState("Updated text");
  const [pageNumber, setPageNumber] = useState("1");
  const [x, setX] = useState("60");
  const [y, setY] = useState("80");
  const [quality, setQuality] = useState("0.65");
  const [signature, setSignature] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(task: string) {
    if (!file) { setStatus("Choose a PDF first."); return; }
    setBusy(true); setStatus("");
    try {
      if (task === "word") {
        const pages = await readPdfText(file);
        const { Document, Packer, Paragraph, HeadingLevel } = await import("docx");
        const children = pages.flatMap((content, index) => [
          new Paragraph({ text: `Page ${index + 1}`, heading: HeadingLevel.HEADING_2 }),
          ...content.split(/(?<=[.!?])\\s+/).filter(Boolean).map((line) => new Paragraph(line)),
        ]);
        const blob = await Packer.toBlob(new Document({ sections: [{ children }] }));
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = url; a.download = "converted-document.docx"; a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1200);
        setStatus("Word document created from selectable PDF text. Original layout and images are not preserved.");
      } else if (task === "ocr") {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.js");
        pdfjs.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
        const { createWorker } = await import("tesseract.js");
        const worker = await createWorker("eng");
        const output: string[] = [];
        for (let n = 1; n <= pdf.numPages; n++) {
          setStatus(`OCR processing page ${n} of ${pdf.numPages}…`);
          const page = await pdf.getPage(n);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Could not create a page image for OCR.");
          await page.render({ canvasContext: context, viewport }).promise;
          const result = await worker.recognize(canvas);
          output.push(`--- Page ${n} ---\\n${result.data.text}`);
          canvas.width = 0; canvas.height = 0;
        }
        await worker.terminate();
        const blob = new Blob([output.join("\\n\\n")], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob); const a = document.createElement("a");
        a.href = url; a.download = "ocr-text.txt"; a.click(); URL.revokeObjectURL(url);
        setStatus("OCR finished. Extracted text downloaded as a TXT file.");
      } else if (task === "compress") {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.js");
        pdfjs.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        const source = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
        const out = await PDFDocument.create();
        for (let n = 1; n <= source.numPages; n++) {
          setStatus(`Compressing page ${n} of ${source.numPages}…`);
          const page = await source.getPage(n);
          const viewport = page.getViewport({ scale: 1.25 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Could not create page image.");
          await page.render({ canvasContext: context, viewport }).promise;
          const imageBytes = await new Promise<ArrayBuffer>((resolve, reject) => canvas.toBlob((blob) => blob ? blob.arrayBuffer().then(resolve) : reject(new Error("Image compression failed.")), "image/jpeg", Number(quality)));
          const image = await out.embedJpg(imageBytes);
          const outPage = out.addPage([image.width, image.height]);
          outPage.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
          canvas.width = 0; canvas.height = 0;
        }
        download(await out.save(), "compressed-document.pdf");
        setStatus("Compressed copy downloaded. This rasterizes pages, so selectable text, links, forms and vector quality are lost.");
      } else if (task === "edit") {
        const doc = await PDFDocument.load(await file.arrayBuffer());
        const index = Number(pageNumber) - 1;
        if (!Number.isInteger(index) || index < 0 || index >= doc.getPageCount()) throw new Error("Enter a valid page number.");
        const page = doc.getPage(index);
        const font = await doc.embedFont(StandardFonts.Helvetica);
        const px = Number(x), py = Number(y);
        if (!Number.isFinite(px) || !Number.isFinite(py)) throw new Error("Enter valid X and Y coordinates.");
        page.drawRectangle({ x: px - 4, y: py - 4, width: Math.min(page.getWidth() - px, Math.max(140, text.length * 8)), height: 24, color: rgb(1, 1, 1) });
        page.drawText(text, { x: px, y: py, size: 12, font, color: rgb(0, 0, 0) });
        download(await doc.save(), "edited-pdf.pdf");
        setStatus("Added a white cover and replacement text. This overlays content; it does not edit the original text objects.");
      } else if (task === "signature") {
        if (!signature) throw new Error("Upload a PNG or JPG signature image.");
        const doc = await PDFDocument.load(await file.arrayBuffer());
        const bytes = await signature.arrayBuffer();
        const image = signature.type === "image/png" ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
        const index = Number(pageNumber) - 1;
        if (!Number.isInteger(index) || index < 0 || index >= doc.getPageCount()) throw new Error("Enter a valid page number.");
        const page = doc.getPage(index);
        const width = Math.min(180, page.getWidth() * 0.35);
        page.drawImage(image, { x: Number(x), y: Number(y), width, height: width * image.height / image.width });
        download(await doc.save(), "signed-marked-document.pdf");
        setStatus("Signature image placed. This is a visual mark, NOT a certificate-backed digital signature.");
      } else if (task === "protect" || task === "unlock") {
        const toolkit = await import("pdfstudio");
        const pdf = await toolkit.createPdfToolkit();
        const bytes = new Uint8Array(await file.arrayBuffer());
        if (task === "protect") {
          if (newPassword.length < 8) throw new Error("Use a password with at least 8 characters.");
          const result = await pdf.lock(bytes, { userPassword: newPassword });
          download(result, "password-protected.pdf");
          setStatus("Password-protected PDF downloaded. Keep your password safe.");
        } else {
          if (!password) throw new Error("Enter the PDF's current password.");
          const result = await pdf.unlock(bytes, { password });
          download(result, "unlocked.pdf");
          setStatus("Unlocked copy downloaded.");
        }
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "This operation failed. Try another PDF.");
    } finally { setBusy(false); }
  }

  return (
    <section className="pdf-advanced">
      <div className="pdf-work-heading"><div><span className="eyebrow">MORE DOCUMENT TOOLS</span><h3>Advanced PDF tools</h3><p>Additional local processing options. Large files may use substantial browser memory.</p></div></div>
      <label className="pdf-dropzone"><strong>{file ? file.name : "Choose a PDF for advanced tools"}</strong><small>PDF is processed in your browser</small><input type="file" accept=".pdf,application/pdf" onChange={(e) => { setFile(e.target.files?.[0] || null); setStatus(""); }} /></label>
      <div className="pdf-advanced-grid">
        <article><strong>OCR scanned PDF</strong><p>Recognize English text from scanned pages and download a TXT file.</p><button type="button" disabled={busy || !file} onClick={() => void run("ocr")}>Run OCR</button></article>
        <article><strong>PDF to Word</strong><p>Convert selectable text into an editable DOCX. Layout may change.</p><button type="button" disabled={busy || !file} onClick={() => void run("word")}>Export DOCX</button></article>
        <article><strong>Compress PDF</strong><p>Rasterize pages into smaller JPEG images. Text and links will no longer be selectable.</p><label>Image quality <select value={quality} onChange={(e) => setQuality(e.target.value)}><option value="0.4">Smaller file</option><option value="0.65">Balanced</option><option value="0.85">Higher quality</option></select></label><button type="button" disabled={busy || !file} onClick={() => void run("compress")}>Compress</button></article>
        <article><strong>Password protection</strong><p>Encrypt a PDF with a new password.</p><input type="password" autoComplete="new-password" placeholder="New password (8+ characters)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /><button type="button" disabled={busy || !file} onClick={() => void run("protect")}>Protect PDF</button></article>
        <article><strong>Unlock PDF</strong><p>Remove password protection when you know the current password.</p><input type="password" autoComplete="current-password" placeholder="Current PDF password" value={password} onChange={(e) => setPassword(e.target.value)} /><button type="button" disabled={busy || !file} onClick={() => void run("unlock")}>Unlock PDF</button></article>
        <article><strong>Cover and add text</strong><p>Place a white rectangle and new text over an existing page area.</p><input value={text} onChange={(e) => setText(e.target.value)} placeholder="Replacement text" /><div className="pdf-inline-fields"><input value={pageNumber} onChange={(e) => setPageNumber(e.target.value)} aria-label="Page number" placeholder="Page" /><input value={x} onChange={(e) => setX(e.target.value)} aria-label="X coordinate" placeholder="X" /><input value={y} onChange={(e) => setY(e.target.value)} aria-label="Y coordinate" placeholder="Y" /></div><button type="button" disabled={busy || !file} onClick={() => void run("edit")}>Add text overlay</button></article>
        <article><strong>Place signature image</strong><p>Place a PNG/JPG signature mark. This is not a cryptographic digital signature.</p><input type="file" accept="image/png,image/jpeg" onChange={(e) => setSignature(e.target.files?.[0] || null)} /><div className="pdf-inline-fields"><input value={pageNumber} onChange={(e) => setPageNumber(e.target.value)} aria-label="Signature page" placeholder="Page" /><input value={x} onChange={(e) => setX(e.target.value)} aria-label="Signature X" placeholder="X" /><input value={y} onChange={(e) => setY(e.target.value)} aria-label="Signature Y" placeholder="Y" /></div><button type="button" disabled={busy || !file || !signature} onClick={() => void run("signature")}>Place signature mark</button></article>
      </div>
      {busy && <p className="pdf-message" role="status">Working… keep this tab open.</p>}
      {status && <p className="pdf-message" role="status">{status}</p>}
      <p className="pdf-disclaimer">Important: OCR currently recognizes English only. Word conversion preserves text, not the original page layout. Compression rasterizes pages. Text replacement is an overlay. A signature image is not a verified digital signature. Arbitrary flattened watermarks cannot be reliably removed; certificate-backed signing is not included in this browser-only tool.</p>
    </section>
  );
}
