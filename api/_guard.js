// Small per-instance rate limit so a public deployment can't be used to burn through API credit quickly.
// It resets when the serverless instance recycles; for heavy traffic put a real limiter (e.g. Vercel Firewall rules) in front.
const hits = new Map();

export function allow(req, key, limit, windowMs) {
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "local";
  const k = key + ":" + ip;
  const now = Date.now();
  const list = (hits.get(k) || []).filter(t => now - t < windowMs);
  if (list.length >= limit) { hits.set(k, list); return false; }
  list.push(now);
  hits.set(k, list);
  return true;
}

export async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let raw = "";
  for await (const chunk of req) { raw += chunk; if (raw.length > 20000) break; }
  try { return JSON.parse(raw || "{}"); } catch { return {}; }
}
