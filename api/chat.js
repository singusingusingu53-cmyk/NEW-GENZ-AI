
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "GEMINI_API_KEY haijawekwa Vercel."
    });
  }

  try {
    const { message, history = [] } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Andika ujumbe kwanza."
      });
    }

    const contents = [];

    for (const item of history.slice(-10)) {
      if (
        item &&
        ["user", "model"].includes(item.role) &&
        typeof item.text === "string"
      ) {
        contents.push({
          role: item.role,
          parts: [{ text: item.text }]
        });
      }
    }

    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are NEW GENZ AI, a helpful, intelligent and friendly multilingual assistant. Respond clearly in the language used by the user. You can communicate in Swahili and English."
            }]
          },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "Gemini API error"
      });
    }

    const answer =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("") || "Samahani, sijapata jibu.";

    return res.status(200).json({ reply: answer });

  } catch (error) {
    return res.status(500).json({
      error: "Hitilafu ya server. Jaribu tena."
    });
  }
}
