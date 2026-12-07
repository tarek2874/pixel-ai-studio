export type TextMessage = { role: "system" | "user" | "assistant"; content: string };

type GenerateOptions = {
  messages: TextMessage[];
  maxTokens?: number;
  temperature?: number;
};

type ProviderResult = { text: string; provider: "Gemini" | "Groq" | "Cloudflare" };

function configuredProviders() {
  const order = (process.env.AI_PROVIDER_ORDER || "gemini,groq,cloudflare")
    .split(",").map((item) => item.trim().toLowerCase()).filter(Boolean);
  return order.filter((provider) => {
    if (provider === "gemini") return Boolean(process.env.GEMINI_API_KEY);
    if (provider === "groq") return Boolean(process.env.GROQ_API_KEY);
    if (provider === "cloudflare") return Boolean(process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ACCOUNT_ID);
    return false;
  });
}

async function callGemini(messages: TextMessage[], maxTokens: number, temperature: number) {
  const key = process.env.GEMINI_API_KEY!;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
  const contents = messages.filter((m) => m.role !== "system").map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }]
  }));
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
      contents,
      generationConfig: { temperature, maxOutputTokens: maxTokens }
    }),
    signal: AbortSignal.timeout(25000)
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error?.message || `Gemini request failed (${response.status})`);
  const text = data?.candidates?.[0]?.content?.parts?.map((part: any) => part?.text || "").join("").trim();
  if (!text) throw new Error("Gemini returned an empty response.");
  return text as string;
}

async function callGroq(messages: TextMessage[], maxTokens: number, temperature: number) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      messages,
      temperature,
      max_tokens: maxTokens
    }),
    signal: AbortSignal.timeout(25000)
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error?.message || `Groq request failed (${response.status})`);
  const text = data?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) throw new Error("Groq returned an empty response.");
  return text.trim();
}

async function callCloudflare(messages: TextMessage[], maxTokens: number, temperature: number) {
  const token = process.env.CLOUDFLARE_API_TOKEN!;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID!;
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ temperature, max_tokens: maxTokens, messages }),
    signal: AbortSignal.timeout(25000)
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || data?.success === false) {
    const details = Array.isArray(data?.errors) ? data.errors.map((item: any) => item?.message).filter(Boolean).join("; ") : "";
    throw new Error(data?.message || details || `Cloudflare request failed (${response.status})`);
  }
  const text = data?.result?.response;
  if (typeof text !== "string" || !text.trim()) throw new Error("Cloudflare returned an empty response.");
  return text.trim();
}

export async function generateText(options: GenerateOptions): Promise<ProviderResult> {
  const maxTokens = options.maxTokens ?? 3000;
  const temperature = options.temperature ?? 0.4;
  const providers = configuredProviders();
  if (!providers.length) {
    throw new Error("No AI provider is configured. Add GEMINI_API_KEY or GROQ_API_KEY; Cloudflare can remain as the fallback.");
  }

  const failures: string[] = [];
  for (const provider of providers) {
    try {
      if (provider === "gemini") return { text: await callGemini(options.messages, maxTokens, temperature), provider: "Gemini" };
      if (provider === "groq") return { text: await callGroq(options.messages, maxTokens, temperature), provider: "Groq" };
      if (provider === "cloudflare") return { text: await callCloudflare(options.messages, maxTokens, temperature), provider: "Cloudflare" };
    } catch (error) {
      failures.push(`${provider}: ${error instanceof Error ? error.message : "request failed"}`);
    }
  }
  throw new Error(`All configured AI providers failed. ${failures.join(" | ")}`);
}
