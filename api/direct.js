import Anthropic from "@anthropic-ai/sdk";
import { buildPrompt } from "../lib/prompt.js";
import { allow, readJson } from "./_guard.js";

// The AI director: turns a script into a scene plan (props, characters, shots, actions).
export const config = { maxDuration: 300 };

const client = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null;

function parseJson(text) {
  try { return JSON.parse(text); } catch {}
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) { try { return JSON.parse(fence[1]); } catch {} }
  const a = text.indexOf("{"), b = text.lastIndexOf("}");
  if (a >= 0 && b > a) { try { return JSON.parse(text.slice(a, b + 1)); } catch {} }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ code: "method_not_allowed" });
  if (!client) return res.status(503).json({ code: "not_configured" });
  if (!allow(req, "direct", 12, 10 * 60 * 1000)) return res.status(429).json({ code: "rate_limited" });

  const body = await readJson(req);
  const script = String(body.script || "").slice(0, 2500);
  const env = String(body.env || "").slice(0, 400);
  const notes = String(body.notes || "").slice(0, 600);
  if (!script.trim()) return res.status(400).json({ code: "bad_script" });

  try {
    const stream = client.beta.messages.stream({
      model: "claude-opus-5-5",
      max_tokens: 32000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium" },
      messages: [{ role: "user", content: buildPrompt(script, env, notes, body.keep !== false) }],
    });
    const msg = await stream.finalMessage();
    if (msg.stop_reason === "refusal") return res.status(422).json({ code: "refused" });
    const text = msg.content.filter(b => b.type === "text").map(b => b.text).join("");
    const plan = parseJson(text);
    if (!plan) return res.status(502).json({ code: "invalid_json" });
    return res.status(200).json({ plan });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return res.status(429).json({ code: "rate_limited" });
    if (e instanceof Anthropic.APIError) { console.error("anthropic error", e.status, e.message); return res.status(502).json({ code: "upstream_error" }); }
    console.error("direct failed", e);
    return res.status(500).json({ code: "upstream_error" });
  }
}
