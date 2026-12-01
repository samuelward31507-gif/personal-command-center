import { claudeText } from "@/lib/ai-text";

function externalConfig() {
  const endpoint = process.env.CINDER_REPLY_PROVIDER_URL?.trim();
  const token = process.env.CINDER_REPLY_PROVIDER_TOKEN?.trim();
  if (!endpoint || !token) return null;
  try {
    const url = new URL(endpoint);
    return url.protocol === "https:" && !url.username && !url.password ? { url, token } : null;
  } catch { return null; }
}

export function clientReplyProvider(): "external" | "anthropic" | "unconfigured" {
  if (process.env.CINDER_REPLY_PROVIDER_URL?.trim()) return externalConfig() ? "external" : "unconfigured";
  return process.env.ANTHROPIC_API_KEY?.trim() ? "anthropic" : "unconfigured";
}

type ReplyRequest = { system: string; user: string; label: string; maxTokens: number };

/** Keep prompts, the reply parser, and booking decisions in Cinder when a different model is connected. */
export async function clientReplyText({ system, user, label, maxTokens }: ReplyRequest): Promise<string> {
  const config = externalConfig();
  if (config) {
    const response = await fetch(config.url, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(20000),
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ version: 1, capability: "client.reply", system, user, maxTokens }),
    });
    if (!response.ok) throw new Error(`Reply provider returned HTTP ${response.status}.`);
    const result = await response.json() as { text?: unknown };
    if (typeof result.text !== "string" || !result.text.trim() || result.text.length > 20000) throw new Error("Reply provider returned an invalid response.");
    return result.text;
  }
  if (process.env.CINDER_REPLY_PROVIDER_URL?.trim() || !process.env.ANTHROPIC_API_KEY?.trim()) throw new Error("No reply provider is configured.");
  return claudeText({ apiKey: process.env.ANTHROPIC_API_KEY, system, user, label, model: process.env.CINDER_REPLY_MODEL?.trim() || "claude-haiku-5-5", maxTokens, timeoutMs: 20000 });
}
