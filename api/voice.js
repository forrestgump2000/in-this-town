import { allow, readJson } from "./_guard.js";

// The narrator: ElevenLabs' "Adam" stock voice, the deep deadpan voice used across "In this town" shorts.
// Set ELEVENLABS_VOICE_ID to swap it for another voice from your ElevenLabs library.
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "pNInz6obpgDQGcFmaJgB";
const MODEL_ID = process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2";

export const config = { maxDuration: 30 };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ code: "method_not_allowed" });
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) return res.status(503).json({ code: "not_configured" });
  if (!allow(req, "voice", 60, 10 * 60 * 1000)) return res.status(429).json({ code: "rate_limited" });

  const body = await readJson(req);
  const text = String(body.text || "").trim();
  if (!text || text.length > 400) return res.status(400).json({ code: "bad_text" });

  try {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}/with-timestamps?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        text,
        model_id: MODEL_ID,
        voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.15, use_speaker_boost: true, speed: 1.08 },
      }),
    });
    if (!r.ok) {
      const detail = await r.text().catch(() => "");
      console.error("elevenlabs error", r.status, detail.slice(0, 300));
      return res.status(r.status === 429 ? 429 : 502).json({ code: r.status === 429 ? "rate_limited" : "upstream_error" });
    }
    const j = await r.json();
    res.setHeader("cache-control", "private, max-age=3600");
    return res.status(200).json({ audio: j.audio_base64, alignment: j.alignment || null });
  } catch (e) {
    console.error("voice failed", e);
    return res.status(502).json({ code: "upstream_error" });
  }
}
