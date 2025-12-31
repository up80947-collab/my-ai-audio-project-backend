import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import axios from "axios";

dotenv.config();

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

const API_KEY = process.env.ELEVEN_API_KEY;
if (!API_KEY) {
  console.log("❌ API key missing in .env");
  process.exit(1);
}

app.post("/tts", async (req, res) => {
  try {
    const { text, voiceId, speed, pitch, format } = req.body;

    if (!text) return res.status(400).send("Text is required");
    if (!voiceId) return res.status(400).send("Voice ID required");

    const response = await axios.post(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.7
        }
      },
      {
        headers: {
          "xi-api-key": API_KEY,
          "Content-Type": "application/json",
          "Accept": format === "wav" ? "audio/wav" : "audio/mpeg"
        },
        responseType: "arraybuffer"
      }
    );

    res.set("Content-Type", format === "wav" ? "audio/wav" : "audio/mpeg");
    res.send(response.data);

  } catch (err) {
    console.log("❌ ERROR:", err.response?.data || err);
    res.status(500).send("Server or ElevenLabs request failed");
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 BACKEND RUNNING ON PORT: ${PORT}`)
);
