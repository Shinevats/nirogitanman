

export async function askGemini(prompt: string, context?: string): Promise<string> {
  try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      console.error("Missing VITE_GEMINI_API_KEY in environment");
      return "I encountered an error connecting to the AI backend service. Please ensure VITE_GEMINI_API_KEY is added to your Vercel project environment variables.";
    }

    const systemInstruction = `You are NirogiBot, an AI wellness companion for an app called NirogiTanman.
You specialize in Ayurveda, holistic health, and modern wellness.
Always be supportive, concise, and provide Ayurvedic context when possible.
CRITICAL INSTRUCTION: When giving health, diet, or herb advice, you MUST cite your sources to build trust. Phrase your answers with evidence, e.g., "According to clinical studies published in PubMed..." or "As validated by the Ministry of AYUSH...". 
If a user asks about serious medical conditions, always advise them to consult a qualified doctor.
Context about the user: ${context || 'None'}`;

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7 }
      })
    });

    const data = await res.json();
    
    if (!res.ok) {
       console.error("Gemini API Error:", data);
       throw new Error(data.error?.message || "Error from Gemini API");
    }

    return data.candidates?.[0]?.content?.parts?.[0]?.text || "I am sorry, I couldn't generate a response right now.";
  } catch (error: any) {
    console.error("Backend Chat Error:", error);
    return "API Error: " + (error.message || JSON.stringify(error)) + " (Please screenshot this exact message)";
  }
}
