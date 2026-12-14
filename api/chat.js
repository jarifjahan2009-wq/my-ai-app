// Vercel serverless proxy. API keys are received per request and are NOT stored here.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const { provider, apiKey, model, baseUrl, messages } = req.body || {};
    if (!apiKey || !model || !Array.isArray(messages) || !messages.length)
      return res.status(400).json({ error: "apiKey, model and messages are required" });
    const defaults = {
      "OpenRouter": "https://openrouter.ai/api/v1",
      "OpenAI": "https://api.openai.com/v1",
      "Google Gemini": "https://generativelanguage.googleapis.com/v1beta/openai",
      "DeepSeek": "https://api.deepseek.com/v1",
      "xAI Grok": "https://api.x.ai/v1",
      "Perplexity": "https://api.perplexity.ai",
      "Groq": "https://api.groq.com/openai/v1",
      "Anthropic": "https://api.anthropic.com/v1"
    };
    // Anthropic uses a different Messages API; other listed services use OpenAI-compatible chat completions.
    if (provider === "Anthropic") {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model, max_tokens: 4096, messages: messages.filter(m => m.role !== "system") })
      });
      const data = await response.json();
      if (!response.ok) return res.status(response.status).json({ error: data.error?.message || "Anthropic request failed" });
      return res.status(200).json({ content: (data.content || []).filter(x => x.type === "text").map(x => x.text).join("\n") });
    }
    const root = String(baseUrl || defaults[provider] || "").replace(/\/+$/, "");
    if (!root.startsWith("https://")) return res.status(400).json({ error: "API Base URL must use HTTPS" });
    const response = await fetch(root + "/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json",
        ...(provider === "OpenRouter" ? { "HTTP-Referer": "https://hybrid-ai.vercel.app", "X-Title": "HYBRID AI" } : {}) },
      body: JSON.stringify({ model, messages, temperature: 0.7, stream: false })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || data.message || `Provider error ${response.status}` });
    return res.status(200).json({ content: data.choices?.[0]?.message?.content || "" });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Server error" });
  }
}
