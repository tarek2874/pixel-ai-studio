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
    setMessage("");
  }

  async function createImage() {
    if (!prompt.trim()) { setMessage("Describe the image or the change you want."); return; }
    if (mode === "edit" && !file) { setMessage("Upload a photo to edit first."); return; }

    setBusy(true);
    setMessage("");
    setImageUrl("");
    try {
      let response: Response;
      if (mode === "edit") {
        const body = new FormData();
        body.set("mode", "edit");
        body.set("prompt", prompt.trim());
        body.set("image", file as File);
        response = await fetch("/api/photo/generate", { method: "POST", body });
      } else {
        response = await fetch("/api/photo/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "generate", prompt: prompt.trim(), imageSize: size }),
        });
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create the image.");
      setImageUrl(data.imageUrl);
      setMessage(mode === "edit" ? "Your edited image is ready." : "Your image is ready.");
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
        <label className="photo-upload">
          <span className="photo-upload-symbol">＋</span>
          <span><strong>{file ? file.name : "Choose a photo to edit"}</strong><small>JPG, PNG or WebP · up to 5 MB</small></span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { setFile(event.target.files?.[0] || null); setImageUrl(""); setMessage(""); }} />
        </label>
      )}

      <label className="photo-prompt-label" htmlFor="photo-prompt">
        {mode === "generate" ? "DESCRIBE THE IMAGE" : "DESCRIBE THE EDIT"}
      </label>
      <textarea
        id="photo-prompt"
        className="photo-prompt"
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        maxLength={1800}
        placeholder={mode === "generate"
          ? "A cinematic portrait on a ship's bridge at golden hour, natural skin texture, editorial photography..."
          : "Replace the background with a modern ship bridge at sunset. Keep the person and their clothing unchanged as much as possible..."}
      />

      {mode === "generate" && (
        <div className="photo-size-row">
          <label htmlFor="photo-size">IMAGE SHAPE</label>
          <select id="photo-size" value={size} onChange={(event) => setSize(event.target.value as Size)}>
            <option value="square_hd">Square</option>
            <option value="portrait_4_3">Portrait</option>
            <option value="landscape_4_3">Landscape</option>
          </select>
        </div>
      )}

      <button type="button" className="photo-generate-button" disabled={busy} onClick={() => void createImage()}>
        {busy ? "Creating image…" : mode === "generate" ? "Generate image →" : "Apply edit →"}
      </button>

      {message && <p className="photo-message" role="status">{message}</p>}

      {(preview || imageUrl) && (
        <div className="photo-preview-grid">
          {mode === "edit" && preview && <figure><img src={preview} alt="Original photo selected for editing" /><figcaption>Original photo</figcaption></figure>}
          {imageUrl && <figure><img src={imageUrl} alt="AI-generated result" /><figcaption>{mode === "edit" ? "Edited result" : "Generated result"}</figcaption><a href={imageUrl} target="_blank" rel="noreferrer">Open full-size image ↗</a></figure>}
        </div>
      )}
      {imageUrl && <a className="photo-download-link" href={imageUrl} target="_blank" rel="noreferrer">View / save generated image ↗</a>}
      <p className="photo-footnote">Images are generated by FLUX via fal.ai. Usage is metered and may cost money. Editing may alter details; identity and exact likeness are not guaranteed.</p>
    </section>
  );
}
