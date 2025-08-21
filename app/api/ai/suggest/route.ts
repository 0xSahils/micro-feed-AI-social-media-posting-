import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const openaiKey = process.env.OPENAI_API_KEY;
  const perplexityKey = process.env.PERPLEXITY_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!openaiKey && !perplexityKey && !geminiKey) {
    return Response.json({ error: "Missing GEMINI_API_KEY (preferred) or OPENAI_API_KEY or PERPLEXITY_API_KEY in environment" }, { status: 400 });
  }

  const body = await req.json().catch(() => ({} as any));
  const topic: string | undefined = typeof body?.topic === "string" && body.topic.trim() ? body.topic.trim() : undefined;

  const prompt = `You are drafting a concise social micro-post (<= 200 chars).\n` +
    `- Tone: friendly, helpful, modern.\n` +
    `- Avoid emojis except 1 max, optional.\n` +
    `- If a topic is provided, relate to it directly. and create a good post template.\n` +
    `- Add 2-3 short hashtags at the end.\n` +
    `- Output JSON only: {"content":"..."}.\n` +
    (topic ? `Topic: ${topic}` : `Topic: something positive or a productivity tip`);

  try {
    // Prefer Gemini when provided
    if (geminiKey) {
      const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + geminiKey, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            { role: "user", parts: [{ text: prompt }] }
          ],
          generationConfig: { temperature: 0.7 },
        })
      });
      if (!res.ok) {
        const text = await res.text();
        return Response.json({ error: `Gemini error: ${text}` }, { status: 500 });
      }
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
      let parsed: any = {}; try { parsed = JSON.parse(text); } catch {}
      const content: string = typeof parsed?.content === "string" && parsed.content.trim() ? parsed.content.trim() : "Here's a thought worth sharing. #productivity";
      return Response.json({ content });
    }

    // Prefer Perplexity when provided
    if (perplexityKey) {
      const res = await fetch("https://api.perplexity.ai/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${perplexityKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-sonar-small-128k-online", // fast + good quality
          messages: [
            { role: "system", content: "You are a helpful writing assistant. Reply with a single JSON object only." },
            { role: "user", content: prompt },
          ],
          temperature: 0.7,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        return Response.json({ error: `Perplexity error: ${text}` }, { status: 500 });
      }

      const json = await res.json();
      const contentStr = json?.choices?.[0]?.message?.content ?? "{}";
      let parsed: any = {};
      try { parsed = JSON.parse(contentStr); } catch {}

      const content: string = typeof parsed?.content === "string" && parsed.content.trim() ? parsed.content.trim() : "Here's a thought worth sharing. #productivity";
      return Response.json({ content });
    }

    // Fallback to OpenAI
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a helpful writing assistant." },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      return Response.json({ error: `OpenAI error: ${text}` }, { status: 500 });
    }

    const json = await res.json();
    const contentStr = json?.choices?.[0]?.message?.content ?? "{}";
    let parsed: any = {};
    try { parsed = JSON.parse(contentStr); } catch {}

    const content: string = typeof parsed?.content === "string" && parsed.content.trim() ? parsed.content.trim() : "Here's a thought worth sharing. #productivity";
    return Response.json({ content });
  } catch (e: any) {
    return Response.json({ error: e?.message ?? "Failed to get AI suggestion" }, { status: 500 });
  }
}