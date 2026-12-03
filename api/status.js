// Tells the page which server features are configured (never reveals the keys themselves).
export default function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  res.status(200).json({
    ai: Boolean(process.env.ANTHROPIC_API_KEY),
    voice: Boolean(process.env.ELEVENLABS_API_KEY),
  });
}
