import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini API client
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API endpoints
  app.post("/api/generate-strategy", async (req: express.Request, res: express.Response): Promise<any> => {
    try {
      const { niche, vehicle, focus, timelineDay } = req.body;
      
      const prompt = `You are an elite Porsche Brand Marketing and Sales Strategist representing Porsche Riverside.
Develop a hyper-focused, bespoke, highly tactical marketing and sales outreach strategy for a Porsche Sales Specialist / Brand Ambassador.

Target Audience / Niche: ${niche || "High-net-worth individuals, local business owners, and collectors"}
Featured Vehicle: ${vehicle || "Porsche 911 GT3 or Taycan Turbo S"}
Focus Area: ${focus || "Direct consultative outreach and high-end brand evangelism"}
Timeline Context: ${timelineDay || "Day 1 to 90 overview"}

The response must be in JSON format matching the following structure:
{
  "title": "Sleek title of the tactical strategy",
  "executiveSummary": "2-3 sentences of core vision",
  "tactics": [
    {
      "title": "Specific Tactic Name",
      "description": "Exhaustive details of the tactic",
      "metric": "KPI/Success measure"
    }
  ],
  "outreachScript": "A high-class, emotional, consultative email/message template for this audience and vehicle"
}

Avoid cheesy sales pitches or low-end marketing. Make it sound deeply premium, passionate about Porsche's engineering heritage, and tailored to ultra-high-net-worth clients. Make sure the JSON returned is clean, standard, and parsing-safe.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text || "{}";
      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate custom strategy." });
    }
  });

  // Serve static assets or mount Vite in dev mode
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
