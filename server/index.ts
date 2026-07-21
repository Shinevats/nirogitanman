import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

app.post('/api/chat', async (req, res) => {
  const { prompt, context } = req.body;

  if (!ai) {
    return res.status(200).json({
      text: "The AI API key (GEMINI_API_KEY) is missing in the backend .env file. For now, here is a mock response: Your Ayurvedic wellness is important! Drink warm water, get 8 hours of sleep, and eat seasonal vegetables."
    });
  }

  try {
    const systemInstruction = `You are NirogiBot, an AI wellness companion for an app called NirogiTanman.
    You specialize in Ayurveda, holistic health, and modern wellness.
    Always be supportive, concise, and provide Ayurvedic context when possible.
    CRITICAL INSTRUCTION: When giving health, diet, or herb advice, you MUST cite your sources to build trust. Phrase your answers with evidence, e.g., "According to clinical studies published in PubMed..." or "As validated by the Ministry of AYUSH...". 
    If a user asks about serious medical conditions, always advise them to consult a qualified doctor.
    Context about the user: ${context || 'None'}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text || 'I am sorry, I could not generate a response right now.' });
  } catch (error) {
    console.error("Gemini Error:", error);
    res.status(500).json({ text: "I encountered an error connecting to the AI service. Please try again later." });
  }
});

app.listen(port, () => {
  console.log(`NirogiTanman Backend Server running on port ${port}`);
});
