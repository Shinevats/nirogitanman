import { GoogleGenAI } from '@google/genai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export async function askGemini(prompt: string, context?: string): Promise<string> {
  if (!ai) {
    return "The AI API key (VITE_GEMINI_API_KEY) is missing. Please configure it in your .env file to enable real LLM responses. For now, here is a mock response: Your Ayurvedic wellness is important! Drink warm water, get 8 hours of sleep, and eat seasonal vegetables.";
  }

  try {
    const systemInstruction = `You are NirogiBot, an AI wellness companion for an app called NirogiTanman.
    You specialize in Ayurveda, holistic health, and modern wellness.
    Always be supportive, concise, and provide Ayurvedic context when possible.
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

    return response.text || 'I am sorry, I could not generate a response right now.';
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I encountered an error connecting to the AI service. Please try again later.";
  }
}
