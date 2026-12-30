
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "32kb" }));

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.AI_API_KEY;
const AI_URL =
  process.env.AI_API_URL ||
  "https://api.openai.com/v1/chat/completions";

const MODEL = process.env.AI_MODEL || "gpt-4.1-mini";

app.get("/", (req, res) => {
  res.json({
    name: "CYBER AI SERVER",
    status: "online",
    version: "2.0"
  });
});

app.post("/chat", async (req, res) => {
  try {
    if (!API_KEY) {
      return res.status(503).json({
        error: "API key belum diatur di server."
      });
    }

    const messages = req.body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Pesan tidak valid."
      });
    }

    if (messages.length > 30) {
      return res.status(400).json({
        error: "Riwayat percakapan terlalu panjang."
      });
    }

    const cleanMessages = messages.map(item => {
      if (
        !item ||
        !["user", "assistant"].includes(item.role) ||
        typeof item.content !== "string" ||
        item.content.length > 4000
      ) {
        throw new Error("Format pesan tidak valid.");
      }

      return {
        role: item.role,
        content: item.content
      };
    });

    const response = await fetch(AI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: "system",
            content:
              "Kamu adalah CYBER AI, asisten AI yang ramah, " +
              "jelas, informatif, dan menjawab dalam bahasa pengguna."
          },
          ...cleanMessages
        ],
        temperature: 0.7
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("AI provider error:", response.status);

      return res.status(502).json({
        error: "Penyedia AI gagal memproses permintaan."
      });
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      return res.status(502).json({
        error: "Jawaban AI kosong."
      });
    }

    res.json({ reply });

  } catch (error) {
    console.error("Server error:", error.message);

    res.status(500).json({
      error: "Terjadi kesalahan pada server."
    });
  }
});

app.listen(PORT, () => {
  console.log(`CYBER AI berjalan pada port ${PORT}`);
});
