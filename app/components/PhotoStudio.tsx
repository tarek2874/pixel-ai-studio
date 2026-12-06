"use client";

import { useEffect, useState } from "react";

type Mode = "generate" | "edit";
type Size = "square_hd" | "portrait_4_3" | "landscape_4_3";

export default function PhotoStudio() {
  const [mode, setMode] = useState<Mode>("generate");
  const [prompt, setPrompt] = useState("");
  const [size, setSize] = useState<Size>("square_hd");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function chooseMode(next: Mode) {
    setMode(next);
    setMessage(next === "edit"
      ? "Photo editing is not connected to the free Cloudflare model yet. Choose Generate image to create new images."
      : "");
  }

  async function createImage() {
    if (mode === "edit") {
      setMessage("Photo editing is not connected to the free Cloudflare model yet. Choose Generate image to create new images.");
      return;
    }
    if (!prompt.trim()) { setMessage("Describe the image you want to create."); return; }

    setBusy(true);
    setMessage("");
    setImageUrl("");
    try {
      const response = await fetch("/api/photo/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "generate", prompt: prompt.trim(), imageSize: size }),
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

      {mode === "edit" && (
        <p className="photo-message" role="status">Photo editing is coming later. The current free Cloudflare connection supports generating new images.</p>
      )}

      <label className="photo-prompt-label" htmlFor="photo-prompt">
        DESCRIBE THE IMAGE
      </label>
      <textarea
        id="photo-prompt"
        className="photo-prompt"
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        maxLength={1800}
        placeholder="A cinematic portrait on a ship's bridge at golden hour, natural skin texture, editorial photography..."
      />

      {mode === "generate" && (
        <div className="photo-size-row">
          <label htmlFor="photo-size">IMAGE SHAPE</label>
          <select id="photo-size" value={size} onChange={(event) => setSize(event.target.value as Size)}>
            <option value="square_hd">Square (model default)</option>
            <option value="portrait_4_3">Portrait prompt guidance</option>
            <option value="landscape_4_3">Landscape prompt guidance</option>
          </select>
        </div>
      )}

      <button type="button" className="photo-generate-button" disabled={busy || mode === "edit"} onClick={() => void createImage()}>
        {busy ? "Creating image…" : mode === "generate" ? "Generate image →" : "Editing coming soon"}
      </button>

      {message && <p className="photo-message" role="status">{message}</p>}

      {imageUrl && (
        <div className="photo-preview-grid">
          <figure><img src={imageUrl} alt="AI-generated result" /><figcaption>Generated result</figcaption><a href={imageUrl} target="_blank" rel="noreferrer">Open full-size image ↗</a></figure>
        </div>
      )}
      {imageUrl && <a className="photo-download-link" href={imageUrl} download="pixel-ai-generated.jpg">Save generated image ↗</a>}
      <p className="photo-footnote">Images are generated using Cloudflare Workers AI (FLUX.1 schnell). Free usage is subject to Cloudflare account limits. This model creates new images; photo editing is not yet connected.</p>
    </section>
  );
}
