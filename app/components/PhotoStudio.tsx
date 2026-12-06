"use client";

import { useEffect, useRef, useState } from "react";

type Mode = "generate" | "edit";
type Adjustments = { brightness: number; contrast: number; saturation: number; warmth: number };

const defaults: Adjustments = { brightness: 100, contrast: 100, saturation: 100, warmth: 0 };

const presets: { name: string; values: Adjustments }[] = [
  { name: "Original", values: defaults },
  { name: "Vivid", values: { brightness: 105, contrast: 112, saturation: 132, warmth: 0 } },
  { name: "Warm", values: { brightness: 103, contrast: 106, saturation: 110, warmth: 24 } },
  { name: "Soft", values: { brightness: 108, contrast: 92, saturation: 88, warmth: 10 } },
  { name: "B&W", values: { brightness: 103, contrast: 118, saturation: 0, warmth: 0 } },
];

export default function PhotoStudio() {
  const [mode, setMode] = useState<Mode>("generate");
  const [prompt, setPrompt] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [editedUrl, setEditedUrl] = useState("");
  const [busy, setBusy] = useState(false);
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
      setEditedUrl(canvas.toDataURL("image/jpeg", 0.92));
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
                setAdjustments(defaults);
                setMessage(nextFile && nextFile.size > 10 * 1024 * 1024 ? "Please choose a photo smaller than 10 MB." : "");
              }}
            />
          </label>
          {file && file.size <= 10 * 1024 * 1024 && (
            <>
              <span className="photo-prompt-label">QUICK LOOKS</span>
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
                  <figcaption>Edited preview</figcaption>
                </figure>
              </div>
              {editedUrl && (
                <a className="photo-download-link" href={editedUrl} download="pixel-ai-edited.jpg">Save edited photo ↗</a>
              )}
              <p className="photo-footnote">These adjustments run locally in your browser. Your photo is not uploaded to an AI provider and no image-generation credits are used.</p>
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
