"use client";

import { useMemo, useState } from "react";
import AdvancedPDFTools from "./AdvancedPDFTools";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";

type ToolId = "merge" | "split" | "extract" | "delete" | "rotate" | "reorder" | "watermark" | "numbers" | "images";

const tools: { id: ToolId; name: string; description: string }[] = [
  { id: "merge", name: "Merge PDFs", description: "Combine multiple PDF files into one document." },
  { id: "split", name: "Split PDF", description: "Create separate PDFs from page ranges." },
  { id: "extract", name: "Extract pages", description: "Save selected pages as a new PDF." },
  { id: "delete", name: "Delete pages", description: "Remove unwanted pages from a PDF." },
  { id: "rotate", name: "Rotate pages", description: "Rotate all pages or a selected page range." },
  { id: "reorder", name: "Reorder pages", description: "Arrange pages in the exact order you specify." },
  { id: "watermark", name: "Add watermark", description: "Stamp text across every page." },
  { id: "numbers", name: "Page numbers", description: "Add page numbers to your document." },
  { id: "images", name: "Images to PDF", description: "Turn JPG and PNG images into a PDF." },
];

function parsePages(value: string, total: number): number[] {
  const pages = new Set<number>();
  for (const part of value.split(",").map((item) => item.trim()).filter(Boolean)) {
    const match = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error("Use page numbers like 1, 3-5, 8.");
    const start = Number(match[1]);
    const end = Number(match[2] || match[1]);
    if (start < 1 || end < start || end > total) throw new Error(`Page range ${part} is outside this PDF (1–${total}).`);
    for (let page = start; page <= end; page++) pages.add(page - 1);
  }
  if (!pages.size) throw new Error("Enter at least one page number or range.");
  return [...pages].sort((a, b) => a - b);
}


function parsePageOrder(value: string, total: number): number[] {
  const pages: number[] = [];
  for (const part of value.split(",").map((item) => item.trim()).filter(Boolean)) {
    const match = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error("Use a page order like 3,1,2,4-6.");
    const start = Number(match[1]);
    const end = Number(match[2] || match[1]);
    if (start < 1 || end < start || end > total) throw new Error(`Page range ${part} is outside this PDF (1–${total}).`);
    for (let page = start; page <= end; page++) pages.push(page - 1);
  }
  if (!pages.length) throw new Error("Enter the new page order.");
  if (new Set(pages).size !== pages.length) throw new Error("Each page can appear only once in the new order.");
  return pages;
}

function savePdf(bytes: Uint8Array, name: string) {
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name.toLowerCase().endsWith(".pdf") ? name : name + ".pdf";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function PDFStudio() {
  const [tool, setTool] = useState<ToolId>("merge");
  const [files, setFiles] = useState<File[]>([]);
  const [range, setRange] = useState("1-3");
  const [order, setOrder] = useState("");
  const [watermark, setWatermark] = useState("CONFIDENTIAL");
  const [rotation, setRotation] = useState("90");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const selectedTool = tools.find((item) => item.id === tool)!;
  const accepts = tool === "images" ? "image/jpeg,image/png,.jpg,.jpeg,.png" : ".pdf,application/pdf";
  const hint = useMemo(() => tool === "split" ? "Separate groups with semicolons, e.g. 1-3; 4-6; 7-10" : tool === "reorder" ? "List every page once, in the new order, e.g. 3,1,2,4-6" : "Page numbers or ranges, e.g. 1, 3-5, 8", [tool]);

  function updateFiles(list: FileList | null) {
    if (!list) return;
    setFiles(Array.from(list));
    setMessage("");
  }

  async function runTool() {
    setBusy(true);
    setMessage("");
    try {
      if (tool === "images") {
        if (!files.length) throw new Error("Choose one or more JPG or PNG images.");
        const out = await PDFDocument.create();
        for (const file of files) {
          const bytes = await file.arrayBuffer();
          const image = file.type === "image/png" || file.name.toLowerCase().endsWith(".png")
            ? await out.embedPng(bytes)
            : await out.embedJpg(bytes);
          const page = out.addPage([image.width, image.height]);
          page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
        }
        savePdf(await out.save(), "images-converted.pdf");
        setMessage(`Created a PDF from ${files.length} image(s).`);
        return;
      }

      if (!files.length) throw new Error("Choose at least one PDF file.");
      if (files.some((file) => !file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf")) throw new Error("Please select PDF files only.");

      if (tool === "merge") {
        if (files.length < 2) throw new Error("Choose at least two PDFs to merge.");
        const merged = await PDFDocument.create();
        for (const file of files) {
          const source = await PDFDocument.load(await file.arrayBuffer());
          const pages = await merged.copyPages(source, source.getPageIndices());
          pages.forEach((page) => merged.addPage(page));
        }
        savePdf(await merged.save(), "merged-document.pdf");
        setMessage(`Merged ${files.length} PDFs successfully.`);
        return;
      }

      if (files.length !== 1) throw new Error("Choose exactly one PDF for this tool.");
      const source = await PDFDocument.load(await files[0].arrayBuffer());
      const total = source.getPageCount();
      if (!total) throw new Error("This PDF has no pages.");

      if (tool === "split") {
        const groups = range.split(";").map((part) => part.trim()).filter(Boolean);
        if (!groups.length) throw new Error("Enter page groups separated by semicolons, e.g. 1-3;4-6.");
        for (let index = 0; index < groups.length; index++) {
          const indices = parsePages(groups[index], total);
          const out = await PDFDocument.create();
          const pages = await out.copyPages(source, indices);
          pages.forEach((page) => out.addPage(page));
          savePdf(await out.save(), `split-part-${index + 1}.pdf`);
        }
        setMessage(`Created ${groups.length} PDF part(s).`);
        return;
      }

      if (tool === "extract") {
        const out = await PDFDocument.create();
        const pages = await out.copyPages(source, parsePages(range, total));
        pages.forEach((page) => out.addPage(page));
        savePdf(await out.save(), "extracted-pages.pdf");
        setMessage("Selected pages extracted.");
        return;
      }

      if (tool === "delete") {
        const remove = new Set(parsePages(range, total));
        const keep = source.getPageIndices().filter((index) => !remove.has(index));
        if (!keep.length) throw new Error("You cannot delete every page from a PDF.");
        const out = await PDFDocument.create();
        const pages = await out.copyPages(source, keep);
        pages.forEach((page) => out.addPage(page));
        savePdf(await out.save(), "pages-removed.pdf");
        setMessage(`Removed ${remove.size} page(s).`);
        return;
      }

      if (tool === "reorder") {
        const indices = parsePageOrder(order, total);
        if (indices.length !== total || new Set(indices).size !== total) throw new Error(`List every page exactly once. This PDF has ${total} pages.`);
        const out = await PDFDocument.create();
        const pages = await out.copyPages(source, indices);
        pages.forEach((page) => out.addPage(page));
        savePdf(await out.save(), "pages-reordered.pdf");
        setMessage("Pages reordered.");
        return;
      }

      if (tool === "rotate") {
        const selected = range.trim() ? new Set(parsePages(range, total)) : new Set(source.getPageIndices());
        const turn = Number(rotation);
        source.getPages().forEach((page, index) => {
          if (selected.has(index)) page.setRotation(degrees((page.getRotation().angle + turn) % 360));
        });
        savePdf(await source.save(), "rotated-document.pdf");
        setMessage(`Rotated ${selected.size} page(s).`);
        return;
      }

      if (tool === "watermark" || tool === "numbers") {
        const font = await source.embedFont(StandardFonts.HelveticaBold);
        source.getPages().forEach((page, index) => {
          const { width, height } = page.getSize();
          if (tool === "watermark") {
            const label = watermark.trim();
            if (!label) throw new Error("Enter watermark text.");
            page.drawText(label, { x: width * 0.12, y: height * 0.48, size: Math.max(22, Math.min(width, height) / 12), font, color: rgb(0.55, 0.55, 0.6), opacity: 0.24, rotate: degrees(-35), maxWidth: width * 0.76 });
          } else {
            const label = String(index + 1);
            page.drawText(label, { x: width / 2 - font.widthOfTextAtSize(label, 10) / 2, y: 22, size: 10, font, color: rgb(0.25, 0.25, 0.3) });
          }
        });
        savePdf(await source.save(), tool === "watermark" ? "watermarked-document.pdf" : "numbered-document.pdf");
        setMessage(tool === "watermark" ? "Watermark added to every page." : "Page numbers added.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not process this file. Check that it is a valid, unlocked PDF.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="pdf-studio">
      <div className="pdf-studio-intro">
        <div><span className="eyebrow">DOCUMENT WORKBENCH</span><h2>PDF Studio</h2><p>Free PDF tools that run locally in your browser. Your documents are not uploaded to our server.</p></div>
        <span className="pdf-local-badge">LOCAL PROCESSING</span>
      </div>
      <div className="pdf-tool-grid">
        {tools.map((item) => <button type="button" key={item.id} className={tool === item.id ? "pdf-tool active" : "pdf-tool"} onClick={() => { setTool(item.id); setFiles([]); setMessage(""); if (item.id === "rotate") setRange(""); else if (item.id !== "split" && item.id !== "reorder") setRange("1-3"); }}><strong>{item.name}</strong><span>{item.description}</span></button>)}
      </div>
      <div className="pdf-work-area">
        <div className="pdf-work-heading"><div><span className="eyebrow">SELECTED TOOL</span><h3>{selectedTool.name}</h3><p>{selectedTool.description}</p></div><span className="pdf-step">01 / 02</span></div>
        <label className="pdf-dropzone"><span className="pdf-upload-icon">↑</span><strong>{files.length ? `${files.length} file(s) selected` : tool === "images" ? "Choose JPG or PNG images" : tool === "merge" ? "Choose two or more PDF files" : "Choose a PDF file"}</strong><small>{tool === "images" ? "Select multiple images to combine them into one PDF" : "Select files from your device; processing stays in this browser"}</small><input type="file" accept={accepts} multiple={tool === "merge" || tool === "images"} onChange={(event) => updateFiles(event.target.files)} /></label>
        {files.length > 0 && <div className="pdf-file-list">{files.map((file, index) => <div key={file.name + index}><span>{file.name}</span><small>{(file.size / 1024 / 1024).toFixed(2)} MB</small></div>)}</div>}
        {["split", "extract", "delete", "rotate"].includes(tool) && <label className="pdf-field"><span>{tool === "split" ? "PAGE GROUPS (SEPARATE WITH ;)" : "PAGE SELECTION"}</span><input value={range} onChange={(event) => setRange(event.target.value)} placeholder={hint} />{tool === "rotate" && <small>Leave blank to rotate every page.</small>}</label>}
        {tool === "reorder" && <label className="pdf-field"><span>NEW PAGE ORDER</span><input value={order} onChange={(event) => setOrder(event.target.value)} placeholder={hint} /><small>Example: 3,1,2,4 moves page 3 to the front.</small></label>}
        {tool === "watermark" && <label className="pdf-field"><span>WATERMARK TEXT</span><input value={watermark} onChange={(event) => setWatermark(event.target.value)} maxLength={80} /></label>}
        {tool === "rotate" && <label className="pdf-field"><span>ROTATION</span><select value={rotation} onChange={(event) => setRotation(event.target.value)}><option value="90">90° clockwise</option><option value="180">180°</option><option value="270">270° clockwise</option></select></label>}
        <div className="pdf-action-row"><button type="button" className="pdf-clear" onClick={() => { setFiles([]); setMessage(""); }}>Clear files</button><button type="button" className="primary-button" disabled={busy || !files.length} onClick={() => void runTool()}>{busy ? "Processing…" : "Process & download"} <span>→</span></button></div>
        {message && <p className="pdf-message" role="status">{message}</p>}
        <p className="pdf-disclaimer">No account, watermark or daily quota is added by Pixel AI Studio. Your device's memory and browser limits still apply. Page-level tools are in the main panel; additional OCR, Word export, compression, password protection, text overlays and signature-image placement are below. Some advanced operations change layout or flatten content; read each tool notice before using it.</p>
      </div>
      <AdvancedPDFTools />
    </section>
  );
}
