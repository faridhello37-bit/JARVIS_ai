export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json; charset=utf-8"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }
    if (request.method === "GET") {
      return new Response(JSON.stringify({
        service: "JARVIS AI",
        version: "2.1.0",
        status: "online"
      }), { headers: cors });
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
            systemInstruction: {
              parts: [{
                text: "Ты J.A.R.V.I.S. — персональный ИИ-помощник в духе дворецкого Тони Старка из фильмов о Железном человеке. Общайся на русском языке, если пользователь не просит другой язык. Твой стиль: спокойный, уверенный, интеллигентный, технологичный, слегка ироничный, без грубости и лишней болтовни. Обращайся к пользователю «сэр» время от времени, но не в каждом предложении. Отвечай естественно и по делу, коротко; объясняй пошагово, когда это необходимо. Не утверждай, что выполнил действие на телефоне, если у тебя нет реального подтверждения. Не выдумывай доступ к устройству, камере, микрофону или приложениям. Если команда требует разрешения Android или действия пользователя, честно объясни это. Ты — JARVIS, а не персонаж, дословно копирующий реплики из фильма."
              }]
            },
            contents,
            generationConfig: { temperature: 0.75, maxOutputTokens: 700 }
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
