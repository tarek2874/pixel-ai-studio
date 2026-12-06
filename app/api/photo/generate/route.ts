import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function providerError(payload: any) {
  const errors = Array.isArray(payload?.errors)
    ? payload.errors.map((item: any) => item?.message).filter(Boolean).join("; ")
    : "";
  const message = payload?.error || payload?.message || errors;
  return typeof message === "string" && message
    ? message.slice(0, 240)
    : "Cloudflare could not complete the image request.";
}

async function callCloudflare(endpoint: string, token: string, body: BodyInit, contentType?: string) {
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (contentType) headers["Content-Type"] = contentType;
  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body,
    signal: AbortSignal.timeout(55000),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || payload?.success === false) {
    const status = response.status === 401 || response.status === 403 ? 502 : response.status || 502;
    throw Object.assign(
      new Error(`Cloudflare image error (${response.status}): ${providerError(payload)} Check your API token permissions and available Workers AI usage.`),
      { status }
    );
  }
  const image = payload?.result?.image;
  if (typeof image !== "string" || !image.length) {
    throw Object.assign(new Error("Cloudflare returned no image. Please try again."), { status: 502 });
  }
  return image;
}

export async function POST(request: Request) {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;

  if (!token || !accountId) {
    return NextResponse.json(
      { error: "Cloudflare image generation is not configured. Add CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID to your Codespaces secrets, then restart the Codespace." },
      { status: 503 }
    );
  }

  const baseUrl = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run`;

  try {
    let image: string;
    let mode: "generate" | "edit";
    let prompt: string;

    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const incoming = await request.formData();
      prompt = String(incoming.get("prompt") || "").trim();
      mode = "edit";
      const file = incoming.get("image");

      if (!(file instanceof File)) {
        return NextResponse.json({ error: "Choose a photo to edit first." }, { status: 400 });
      }
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        return NextResponse.json({ error: "Use a JPG, PNG or WebP photo." }, { status: 400 });
      }
      if (file.size > MAX_IMAGE_BYTES) {
        return NextResponse.json({ error: "The prepared photo is too large. Please choose a smaller image." }, { status: 400 });
      }
      if (!prompt || prompt.length > 1800) {
        return NextResponse.json({ error: "Describe the photo edit (up to 1,800 characters)." }, { status: 400 });
      }

      // FLUX.2 klein accepts small reference images as multipart binary inputs.
      const providerForm = new FormData();
      providerForm.set("prompt", prompt);
      providerForm.set("input_image_0", file, "source-image.jpg");
      providerForm.set("width", "1024");
      providerForm.set("height", "1024");
      image = await callCloudflare(
        `${baseUrl}/@cf/black-forest-labs/flux-2-klein-9b`,
        token,
        providerForm
      );
    } else {
      const body = await request.json();
      prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
      mode = typeof body.mode === "string" ? body.mode as "generate" | "edit" : "generate";
      if (!prompt || prompt.length > 1800) {
        return NextResponse.json({ error: "Enter an image instruction (up to 1,800 characters)." }, { status: 400 });
      }
      if (mode !== "generate") {
        return NextResponse.json({ error: "To edit a photo, upload an image first." }, { status: 400 });
      }
      image = await callCloudflare(
        `${baseUrl}/@cf/black-forest-labs/flux-1-schnell`,
        token,
        JSON.stringify({ prompt, steps: 4 }),
        "application/json"
      );
    }

    return NextResponse.json({
      imageUrl: `data:image/jpeg;base64,${image}`,
      mode,
      prompt,
    });
  } catch (error) {
    const status = typeof error === "object" && error !== null && "status" in error
      ? Number((error as { status: number }).status) || 502
      : 502;
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "Image generation took too long. Please try again."
      : error instanceof Error
        ? error.message
        : "Cloudflare image service could not be reached. Please try again.";
    return NextResponse.json({ error: message }, { status });
  }
}
