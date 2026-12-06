"use client";

import { useEffect, useState } from "react";

type Mode = "generate" | "edit";

const editIdeas = [
  "Replace the background with a modern ship bridge at golden hour. Keep the main subject recognisable and naturally lit.",
  "Create a clean professional studio headshot with a soft neutral background and natural lighting. Preserve the person's facial features.",
  "Change the scene to a beautiful coastal sunset with realistic light and shadows. Keep the main subject unchanged.",
  "Give this photo a polished cinematic colour grade, balanced exposure and natural skin tones. Do not change the subject or composition.",
];

async function prepareReferenceImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser could not prepare this photo.");
    context.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => result ? resolve(result) : reject(new Error("Could not prepare the photo. Please try another image.")),
        "image/jpeg",
        0.88
      );
    });
    return new File([blob], "pixel-ai-reference.jpg", { type: "image/jpeg" });
  } finally {
    bitmap.close();
  }
}

export default function PhotoStudio() {
  const [mode, setMode] = useState<Mode>("generate");
  const [prompt, setPrompt] = useState("");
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
    setImageUrl("");
  }

  async function createImage() {
    if (!prompt.trim()) {
      setMessage(mode === "edit" ? "Describe the change you want to make." : "Describe the image you want to create.");
      return;
    }
    if (mode === "edit" && !file) {
      setMessage("Upload a photo to edit first.");
      return;
    }

    setBusy(true);
    setMessage("");
    setImageUrl("");
    try {
      let response: Response;
      if (mode === "edit") {
        setMessage("Preparing your photo…");
        const prepared = await prepareReferenceImage(file as File);
        const body = new FormData();
        body.set("prompt", prompt.trim());
        body.set("image", prepared);
        setMessage("Editing your photo…");
        response = await fetch("/api/photo/generate", { method: "POST", body });
      } else {
        response = await fetch("/api/photo/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "generate", prompt: prompt.trim() }),
        });
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create the image.");
      setImageUrl(data.imageUrl);
      setMessage(mode === "edit" ? "Your edited photo is ready." : "Your image is ready.");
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
        <>
          <label className="photo-upload">
            <span className="photo-upload-symbol">＋</span>
            <span><strong>{file ? file.name : "Choose a photo to edit"}</strong><small>JPG, PNG or WebP · up to 5 MB · automatically resized for editing</small></span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                const nextFile = event.target.files?.[0] || null;
                setFile(nextFile);
                setImageUrl("");
                setMessage(nextFile && nextFile.size > 5 * 1024 * 1024 ? "Please choose a photo smaller than 5 MB." : "");
              }}
            />
          </label>
          {preview && (
            <div className="photo-preview-grid">
              <figure><img src={preview} alt="Original photo selected for editing" /><figcaption>Original photo</figcaption></figure>
            </div>
          )}
          <span className="photo-prompt-label">QUICK EDIT IDEAS</span>
          <div className="photo-edit-ideas">
            {editIdeas.map((idea, index) => (
              <button key={index} type="button" onClick={() => setPrompt(idea)}>{["Ship bridge background", "Professional headshot", "Coastal sunset", "Enhance lighting"][index]}</button>
            ))}
          </div>
        </>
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
          : "Replace the background with a modern ship bridge at sunset. Keep the person recognisable and preserve their natural appearance..."}
      />

      <button
        type="button"
        className="photo-generate-button"
        disabled={busy || (mode === "edit" && (!file || file.size > 5 * 1024 * 1024))}
        onClick={() => void createImage()}
      >
        {busy ? (mode === "edit" ? "Editing photo…" : "Creating image…") : mode === "generate" ? "Generate image →" : "Apply AI edit →"}
      </button>

      {message && <p className="photo-message" role="status">{message}</p>}

      {(preview || imageUrl) && (
        <div className="photo-preview-grid">
          {mode === "edit" && preview && <figure><img src={preview} alt="Original photo" /><figcaption>Original photo</figcaption></figure>}
          {imageUrl && (
            <figure>
              <img src={imageUrl} alt={mode === "edit" ? "AI-edited photo" : "AI-generated image"} />
              <figcaption>{mode === "edit" ? "Edited result" : "Generated result"}</figcaption>
              <a href={imageUrl} target="_blank" rel="noreferrer">Open full-size image ↗</a>
            </figure>
          )}
        </div>
      )}
      {imageUrl && <a className="photo-download-link" href={imageUrl} download={mode === "edit" ? "pixel-ai-edited.jpg" : "pixel-ai-generated.jpg"}>Save image ↗</a>}
      <p className="photo-footnote">Image generation uses Cloudflare Workers AI FLUX.1 schnell. Photo editing uses FLUX.2 klein 9B with one resized reference image. Free usage is subject to your Cloudflare account limits. AI edits can change fine details; exact identity preservation is not guaranteed.</p>
    </section>
  );
}
