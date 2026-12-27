export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json; charset=utf-8"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }
    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Use POST" }), { status: 405, headers: cors });
    }
    if (!env.GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: "Server key is not configured" }), { status: 500, headers: cors });
    }

    try {
      const body = await request.json();
      const messages = Array.isArray(body.messages) ? body.messages : [];
      const contents = messages
        .filter(m => m && typeof m.text === "string")
        .slice(-20)
        .map(m => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.text.slice(0, 8000) }]
        }));

      if (!contents.length) {
        return new Response(JSON.stringify({ error: "Message is empty" }), { status: 400, headers: cors });
      }

      const upstream = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            contents,
            generationConfig: { temperature: 0.7, maxOutputTokens: 700 }
          })
        }
      );

      const data = await upstream.json();
      if (!upstream.ok) {
        return new Response(JSON.stringify({ error: data?.error?.message || "Gemini request failed" }), {
          status: upstream.status, headers: cors
        });
      }

      const answer = data?.candidates?.[0]?.content?.parts
        ?.map(p => p.text || "").join("") || "Не удалось получить ответ.";
      return new Response(JSON.stringify({ answer }), { headers: cors });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Invalid request" }), { status: 400, headers: cors });
    }
  }
};
