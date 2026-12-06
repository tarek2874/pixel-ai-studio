import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

function providerError(payload: any) {
  const errors = Array.isArray(payload?.errors)
    ? payload.errors.map((item: any) => item?.message).filter(Boolean).join("; ")
    : "";
  const message = payload?.error || payload?.message || errors;
  return typeof message === "string" && message
    ? message.slice(0, 240)
    : "Cloudflare could not complete the image request.";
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

  try {
    if (!request.headers.get("content-type")?.includes("application/json")) {
      return NextResponse.json(
        { error: "Photo editing is not available through the current free Cloudflare image model yet. Switch to Generate image to create a new image." },
        { status: 501 }
      );
    }

    const body = await request.json();
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    const mode = typeof body.mode === "string" ? body.mode : "generate";

    if (!prompt || prompt.length > 1800) {
      return NextResponse.json({ error: "Enter an image instruction (up to 1,800 characters)." }, { status: 400 });
    }
    if (mode !== "generate") {
      return NextResponse.json(
        { error: "This Cloudflare model currently supports new image generation, not photo editing. Photo editing can be added with a separate image-to-image model." },
        { status: 501 }
      );
    }

    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/@cf/black-forest-labs/flux-1-schnell`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt, steps: 4 }),
      signal: AbortSignal.timeout(55000),
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok || payload?.success === false) {
      const status = response.status === 401 || response.status === 403 ? 502 : response.status || 502;
      return NextResponse.json(
        { error: `Cloudflare image error (${response.status}): ${providerError(payload)} Check that your API token has Workers AI permission and your account has available free usage.` },
        { status }
      );
    }

    const image = payload?.result?.image;
    if (typeof image !== "string" || !image.length) {
      return NextResponse.json({ error: "Cloudflare returned no image. Please try again." }, { status: 502 });
    }

    return NextResponse.json({
      imageUrl: `data:image/jpeg;base64,${image}`,
      mode: "generate",
      prompt,
    });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "Image generation took too long. Please try again with a shorter prompt."
      : "Cloudflare image service could not be reached. Check your connection and try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
