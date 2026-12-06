import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function providerError(payload: any) {
  const message = payload?.detail || payload?.error || payload?.message;
  if (typeof message === "string") return message.slice(0, 220);
  if (Array.isArray(message)) return message.map((item) => item?.msg).filter(Boolean).join("; ").slice(0, 220);
  return "The image provider could not complete the request.";
}

export async function POST(request: Request) {
  const key = process.env.FAL_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Image generation is not connected yet. Add FAL_KEY to your Codespaces secrets (and Vercel later)." },
      { status: 503 }
    );
  }

  try {
    let prompt = "";
    let mode = "generate";
    let imageDataUrl = "";
    let imageSize = "square_hd";

    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const form = await request.formData();
      prompt = String(form.get("prompt") || "").trim();
      mode = String(form.get("mode") || "edit");
      const image = form.get("image");
      if (!(image instanceof File)) {
        return NextResponse.json({ error: "Choose an image to edit first." }, { status: 400 });
      }
      if (!["image/jpeg", "image/png", "image/webp"].includes(image.type)) {
        return NextResponse.json({ error: "Use a JPG, PNG or WebP image." }, { status: 400 });
      }
      if (image.size > MAX_IMAGE_BYTES) {
        return NextResponse.json({ error: "Please use an image smaller than 5 MB." }, { status: 400 });
      }
      const bytes = Buffer.from(await image.arrayBuffer());
      imageDataUrl = `data:${image.type};base64,${bytes.toString("base64")}`;
    } else {
      const body = await request.json();
      prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
      mode = typeof body.mode === "string" ? body.mode : "generate";
      imageSize = ["square", "square_hd", "portrait_4_3", "portrait_16_9", "landscape_4_3", "landscape_16_9"].includes(body.imageSize)
        ? body.imageSize
        : "square_hd";
    }

    if (!prompt || prompt.length > 1800) {
      return NextResponse.json({ error: "Enter an image instruction (up to 1,800 characters)." }, { status: 400 });
    }
    if (mode !== "generate" && mode !== "edit") {
      return NextResponse.json({ error: "Choose generate or edit mode." }, { status: 400 });
    }
    if (mode === "edit" && !imageDataUrl) {
      return NextResponse.json({ error: "Upload an image before choosing Edit." }, { status: 400 });
    }

    const endpoint = mode === "edit"
      ? "https://fal.run/fal-ai/flux-2/flash/edit"
      : "https://fal.run/fal-ai/flux/schnell";
    const input = mode === "edit"
      ? {
          prompt,
          image_urls: [imageDataUrl],
          image_size: "square_hd",
          num_images: 1,
          output_format: "jpeg",
          enable_safety_checker: true,
        }
      : {
          prompt,
          image_size: imageSize,
          num_inference_steps: 4,
          num_images: 1,
          output_format: "jpeg",
          enable_safety_checker: true,
        };

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Key ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(105000),
    });
    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      const status = response.status === 401 || response.status === 403 ? 502 : response.status;
      return NextResponse.json(
        { error: `Image provider error (${response.status}): ${providerError(payload)} Check your FAL_KEY and fal account credits.` },
        { status }
      );
    }

    const imageUrl = payload?.images?.[0]?.url;
    if (typeof imageUrl !== "string" || !imageUrl.startsWith("http")) {
      return NextResponse.json({ error: "The image provider returned no usable image. Please try again." }, { status: 502 });
    }

    return NextResponse.json({ imageUrl, mode, prompt });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "Image generation took too long. Please try again with a shorter prompt."
      : "The image service could not be reached. Check your FAL_KEY and try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
