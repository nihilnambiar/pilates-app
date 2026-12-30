// Proxies chat requests to NVIDIA's NIM API. This has to happen server-side —
// integrate.api.nvidia.com doesn't send CORS headers, so the browser can't
// call it directly (unlike Groq, which the frontend used to hit directly).
// As a bonus, the API key now never reaches the client bundle.
//
// Model: NVIDIA retires models, and the chat then fails with a 410 in the
// function logs (it happened in Aug and Nov 2026). When it does, pick another
// from https://integrate.api.nvidia.com/v1/models and test it with the real
// system prompt: some listed models 404 for this account, and others tried in
// Dec 2026 were slower or made up facts about the studio.
const NVIDIA_MODEL = 'nvidia/nemotron-3.5-super-vl-120b-a12b';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Chat is not configured' });

  const { messages } = req.body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Missing messages' });
  }

  try {
    const nvidiaRes = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: NVIDIA_MODEL,
        // Enough for the full price list without cutting off mid-sentence.
        max_tokens: 400,
        // Without this the model spends the whole cap on hidden reasoning.
        chat_template_kwargs: { enable_thinking: false },
        messages,
        stream: true,
      }),
    });

    if (!nvidiaRes.ok || !nvidiaRes.body) {
      const errText = await nvidiaRes.text().catch(() => '');
      console.error('NVIDIA chat error:', nvidiaRes.status, errText);
      return res.status(502).json({ error: 'Chat provider error' });
    }

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });

    const reader = nvidiaRes.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(Buffer.from(value));
    }
    res.end();
  } catch (err) {
    console.error('chat proxy error:', err);
    if (!res.headersSent) res.status(500).json({ error: 'Server error' });
    else res.end();
  }
}
