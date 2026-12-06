import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!token || !accountId) {
    return NextResponse.json({ error: "Cloudflare Workers AI is not configured. Add CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID." }, { status: 503 });
  }

  try {
    const incoming = await request.formData();
    const image = incoming.get("image");
    const prompt = incoming.get("prompt");
    if (!(image instanceof File) || !image.type.startsWith("image/")) {
      return NextResponse.json({ error: "Upload a JPG, PNG or WebP photo first." }, { status: 400 });
    }
    if (image.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "The resized source image must be smaller than 5 MB." }, { status: 413 });
    }
    if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 1200) {
      return NextResponse.json({ error: "Describe the background, outfit or scene change (up to 1,200 characters)." }, { status: 400 });
    }

    const form = new FormData();
    form.append("prompt", "Edit the provided photo according to this instruction: " + prompt.trim() + ". Keep the main subject recognizable, preserve facial identity, facial structure, expression and pose as closely as possible. Change only what the instruction requests. Keep the result photorealistic.");
    form.append("input_image_0", image, "source." + (image.type === "image/png" ? "png" : "jpg"));
    form.append("width", "768");
    form.append("height", "768");

    const endpoint = "https://api.cloudflare.com/client/v4/accounts/" + encodeURIComponent(accountId) + "/ai/run/@cf/black-forest-labs/flux-2-klein-4b";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
      body: form,
      signal: AbortSignal.timeout(55000),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok || payload?.success === false) {
      const providerMessage = typeof payload?.errors?.[0]?.message === "string" ? payload.errors[0].message : "Image editing request failed.";
      return NextResponse.json({ error: "Cloudflare image editing error (" + response.status + "): " + providerMessage }, { status: response.status >= 500 ? 502 : response.status });
    }
    const resultImage = payload?.result?.image;
    if (typeof resultImage !== "string" || !resultImage) {
      return NextResponse.json({ error: "The image model returned no edited image. Try a shorter instruction." }, { status: 502 });
    }
    return NextResponse.json({ imageUrl: "data:image/png;base64," + resultImage, mode: "edit" });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError" ? "Image editing timed out. Try again with a simpler instruction." : "Image editing service could not be reached. Check your connection.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
