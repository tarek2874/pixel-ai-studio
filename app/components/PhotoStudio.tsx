"use client";

import { useEffect, useRef, useState } from "react";

type Mode = "generate" | "edit";
type Adjustments = { brightness: number; contrast: number; saturation: number; warmth: number; sharpness: number };

const defaults: Adjustments = { brightness: 100, contrast: 100, saturation: 100, warmth: 0, sharpness: 0 };

const presets: { name: string; values: Adjustments }[] = [
  { name: "Original", values: defaults },
  { name: "Vivid", values: { brightness: 105, contrast: 112, saturation: 132, warmth: 0, sharpness: 0 } },
  { name: "Warm", values: { brightness: 103, contrast: 106, saturation: 110, warmth: 24, sharpness: 0 } },
  { name: "Soft", values: { brightness: 108, contrast: 92, saturation: 88, warmth: 10, sharpness: 0 } },
  { name: "B&W", values: { brightness: 103, contrast: 118, saturation: 0, warmth: 0, sharpness: 8 } },
  { name: "Natural portrait", values: { brightness: 104, contrast: 103, saturation: 104, warmth: 9, sharpness: 12 } },
  { name: "Soft portrait", values: { brightness: 106, contrast: 96, saturation: 96, warmth: 13, sharpness: 0 } },
];

export default function PhotoStudio() {
  const [mode, setMode] = useState<Mode>("generate");
  const [prompt, setPrompt] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [editedUrl, setEditedUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiEditedUrl, setAiEditedUrl] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [adjustments, setAdjustments] = useState<Adjustments>(defaults);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!preview || mode !== "edit") return;
    const image = new Image();
    image.onload = () => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (!canvas || !context) return;
      const scale = Math.min(1, 2000 / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const warmth = adjustments.warmth / 100;
      context.filter = `brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturation}%) sepia(${warmth})`;
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      if (adjustments.sharpness > 0) {
        const amount = Math.min(0.35, adjustments.sharpness / 100);
        const frame = context.getImageData(0, 0, canvas.width, canvas.height);
        const source = new Uint8ClampedArray(frame.data);
        const data = frame.data;
        const width = canvas.width;
        const height = canvas.height;
        for (let y = 1; y < height - 1; y++) {
          for (let x = 1; x < width - 1; x++) {
            const index = (y * width + x) * 4;
            for (let channel = 0; channel < 3; channel++) {
              const center = source[index + channel];
              const neighbors = source[index - 4 + channel] + source[index + 4 + channel] + source[index - width * 4 + channel] + source[index + width * 4 + channel];
              data[index + channel] = center + amount * (4 * center - neighbors);
            }
          }
        }
        context.putImageData(frame, 0, 0);
      }
      setEditedUrl(canvas.toDataURL("image/jpeg", 0.94));
    };
    image.src = preview;
  }, [preview, mode, adjustments]);

  function chooseMode(next: Mode) {
    setMode(next);
    setMessage("");
    setImageUrl("");
  }

  function updateAdjustment(key: keyof Adjustments, value: number) {
    setAdjustments((current) => ({ ...current, [key]: value }));
  }

  async function editPhotoWithAI() {
    if (!file || file.size > 10 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setMessage("Choose a JPG, PNG or WebP photo smaller than 10 MB."); return; }
    if (!aiPrompt.trim()) { setMessage("Describe the change you want to make."); return; }
    setAiBusy(true);
    setMessage("");
    setAiEditedUrl("");
    let sourceUrl = "";
    try {
      const source = new Image();
      sourceUrl = URL.createObjectURL(file);
      const blob = await new Promise<Blob>((resolve, reject) => {
        source.onload = () => {
          const scale = Math.min(1, 480 / Math.max(source.naturalWidth, source.naturalHeight));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(source.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(source.naturalHeight * scale));
          const context = canvas.getContext("2d");
          if (!context) { reject(new Error("Could not prepare the photo.")); return; }
          context.drawImage(source, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Could not prepare the photo.")), "image/jpeg", 0.88);
        };
        source.onerror = () => reject(new Error("Could not read the selected photo."));
        source.src = sourceUrl;
      });
      URL.revokeObjectURL(sourceUrl);
      const form = new FormData();
      form.append("image", blob, "source.jpg");
      form.append("prompt", aiPrompt.trim());
      const response = await fetch("/api/photo/edit", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "AI photo editing failed.");
      setAiEditedUrl(data.imageUrl);
      setMessage("AI edit ready. Compare it with your original before saving.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "AI photo editing failed.");
    } finally {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      setAiBusy(false);
    }
  }

  async function createImage() {
    if (!prompt.trim()) { setMessage("Describe the image you want to create."); return; }
    setBusy(true);
    setMessage("");
    setImageUrl("");
    try {
      const response = await fetch("/api/photo/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "generate", prompt: prompt.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create the image.");
      setImageUrl(data.imageUrl);
      setMessage("Your image is ready.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Image generation failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="photo-studio" aria-label="AI image studio">
      <div className="photo-mode-switch" role="group" aria-label="Photo task">
        <button type="button" className={mode === "generate" ? "selected" : ""} onClick={() => chooseMode("generate")}>✦ Generate image</button>
        <button type="button" className={mode === "edit" ? "selected" : ""} onClick={() => chooseMode("edit")}>✎ Edit a photo</button>
      </div>

      {mode === "edit" ? (
        <>
          <label className="photo-upload">
            <span className="photo-upload-symbol">＋</span>
            <span><strong>{file ? file.name : "Choose a photo to edit"}</strong><small>JPG, PNG or WebP · up to 10 MB · processed on this device</small></span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                const nextFile = event.target.files?.[0] || null;
                setFile(nextFile);
                setEditedUrl("");
                setAiEditedUrl("");
                setAdjustments(defaults);
                setMessage(nextFile && nextFile.size > 10 * 1024 * 1024 ? "Please choose a photo smaller than 10 MB." : "");
              }}
            />
          </label>
          {file && file.size <= 10 * 1024 * 1024 && (
            <>
              <span className="photo-prompt-label">PHOTO & PORTRAIT LOOKS</span>
              <div className="photo-edit-ideas">
                {presets.map((preset) => (
                  <button key={preset.name} type="button" className="photo-preset-button" onClick={() => setAdjustments(preset.values)}>{preset.name}</button>
                ))}
              </div>
              <div className="photo-adjustments">
                {([
                  ["brightness", "Brightness", 50, 150],
                  ["contrast", "Contrast", 50, 150],
                  ["saturation", "Saturation", 0, 180],
                  ["warmth", "Warmth", 0, 100],
                  ["sharpness", "Detail / sharpness", 0, 35],
                ] as const).map(([key, label, min, max]) => (
                  <label className="photo-adjustment" key={key}>
                    <span>{label}<output>{adjustments[key]}{key === "warmth" ? "" : "%"}</output></span>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      value={adjustments[key]}
                      onChange={(event) => updateAdjustment(key, Number(event.target.value))}
                    />
                  </label>
                ))}
              </div>
              <div className="photo-preview-grid photo-edit-preview">
                <figure>
                  <img src={preview} alt="Original photo" />
                  <figcaption>Original</figcaption>
                </figure>
                <figure>
                  <canvas ref={canvasRef} aria-label="Edited photo preview" />
                  <figcaption>Enhanced preview · facial structure is not regenerated</figcaption>
                </figure>
              </div>
              {editedUrl && (
                <a className="photo-download-link" href={editedUrl} download="pixel-ai-edited.jpg">Save edited photo ↗</a>
              )}
              <p className="photo-footnote">Portrait enhancement uses gentle colour, light and detail adjustments directly on the original pixels. It does not regenerate facial features, so the person’s identity and expression are not intentionally altered. Processing stays in your browser; no AI credits are used.</p>
              <div className="photo-ai-edit">
                <span className="photo-prompt-label">AI BACKGROUND, OUTFIT OR SCENE EDIT</span>
                <textarea className="photo-prompt" value={aiPrompt} onChange={(event) => setAiPrompt(event.target.value)} maxLength={1200} placeholder="Example: Replace the background with a modern ship bridge at sunset. Keep the person, face and pose as close to the original as possible." />
                <button type="button" className="photo-generate-button" disabled={aiBusy || !file} onClick={() => void editPhotoWithAI()}>{aiBusy ? "Editing photo…" : "Edit this photo with AI →"}</button>
                <p className="photo-footnote">AI edits use Cloudflare FLUX.2 Klein 4B. Cloudflare Workers AI includes a daily free allowance; usage beyond it may be billed on a paid Workers plan. Results can change facial details and are not guaranteed to preserve identity. The resized image is sent to Cloudflare for processing. Check your Cloudflare usage and billing settings before repeated edits; this button sends a request only when you click it.</p>
                {aiEditedUrl && <div className="photo-preview-grid"><figure><img src={aiEditedUrl} alt="AI-edited photo" /><figcaption>AI-edited result</figcaption></figure></div>}
                {aiEditedUrl && <a className="photo-download-link" href={aiEditedUrl} download="pixel-ai-scene-edit.png">Save AI-edited photo ↗</a>}
              </div>
            </>
          )}
        </>
      ) : (
        <>
          <label className="photo-prompt-label" htmlFor="photo-prompt">DESCRIBE THE IMAGE</label>
          <textarea
            id="photo-prompt"
            className="photo-prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            maxLength={1800}
            placeholder="A cinematic portrait on a ship's bridge at golden hour, natural skin texture, editorial photography..."
          />
          <button type="button" className="photo-generate-button" disabled={busy} onClick={() => void createImage()}>
            {busy ? "Creating image…" : "Generate image →"}
          </button>
          {imageUrl && (
            <div className="photo-preview-grid">
              <figure><img src={imageUrl} alt="AI-generated image" /><figcaption>Generated result</figcaption><a href={imageUrl} target="_blank" rel="noreferrer">Open full-size image ↗</a></figure>
            </div>
          )}
          {imageUrl && <a className="photo-download-link" href={imageUrl} download="pixel-ai-generated.jpg">Save generated image ↗</a>}
          <p className="photo-footnote">Image generation uses Cloudflare Workers AI FLUX.1 schnell. Free usage is subject to your Cloudflare account limits.</p>
        </>
      )}
      {message && <p className="photo-message" role="status">{message}</p>}
    </section>
  );
}
