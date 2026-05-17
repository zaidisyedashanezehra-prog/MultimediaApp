import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import ytdl from "@distube/ytdl-core";

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const model = "gemini-2.5-flash"; // Reliable default logic model

app.post("/api/meme-generate", async (req, res) => {
  try {
    const prompt = `Generate unhinged, crazy, and funny meme text in Hinglish (Hindi + English mix). It can be about crazy scenarios, funny things, desi student life, relatable things, celebrity face swaps, or just bizarre internet humor. Keep it short. Return ONLY a valid JSON object with {"topText": "CAPITALIZED TOP", "bottomText": "CAPITALIZED BOTTOM"} and nothing else (do not include markdown wrapper like \`\`\`json).`;
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
      }
    });

    if (response.text) {
      let content = response.text.trim();
      const memeData = JSON.parse(content);
      res.json(memeData);
    } else {
      res.status(500).json({ error: "Failed to generate meme." });
    }
  } catch (error: any) {
    console.error("Meme generation error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/yt/info", async (req, res) => {
  try {
     const { url } = req.body;
     if (!ytdl.validateURL(url)) return res.status(400).json({ error: "Invalid YouTube URL" });
     const info = await ytdl.getInfo(url);
     res.json({
         title: info.videoDetails.title,
         duration: info.videoDetails.lengthSeconds,
         thumbnail: info.videoDetails.thumbnails[0]?.url
     });
  } catch(error: any) {
      res.status(500).json({ error: error.message });
  }
});

app.get("/api/yt/download", async (req, res) => {
  try {
      const url = String(req.query.url);
      if (!ytdl.validateURL(url)) return res.status(400).json({ error: "Invalid YouTube URL" });
      
      const info = await ytdl.getInfo(url);
      const title = info.videoDetails.title.replace(/[^\w\s]/gi, '');
      
      res.header("Content-Disposition", `attachment; filename="${title}.mp4"`);
      res.header("Content-Type", "video/mp4");
      const video = ytdl(url, { format: "mp4", filter: "audioandvideo" });
      
      video.pipe(res);
  } catch(error: any) {
      console.error("yt download error", error);
      res.status(500).json({ error: error.message });
  }
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    
    // Format history for Gemini SDK
    let contents = [];
    
    // System instructions (we add as first user message or handle via prompt)
    const systemPrompt = "You are MultiMedia, an AI assistant for the MultiMedia.app Cyberpunk Multimedia Toolkit. Keep responses short, helpful, and in a slightly cyberpunk/tech persona.";

    // Provide context
    contents.push({ role: "user", parts: [{ text: systemPrompt }] });
    contents.push({ role: "model", parts: [{ text: "Understood. I am MultiMedia, ready to assist." }] });

    // Append history
    if (Array.isArray(history)) {
       for (const msg of history) {
          contents.push({
             role: msg.role === "assistant" ? "model" : "user",
             parts: [{ text: msg.text }]
          });
       }
    }
    
    // Append current message
    contents.push({ role: "user", parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model,
      contents,
    });

    if (response.text) {
      res.json({ response: response.text });
    } else {
      res.status(500).json({ error: "No response generated." });
    }
  } catch (error: any) {
    console.error("Chat error:", error);
    res.status(500).json({ error: error.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
