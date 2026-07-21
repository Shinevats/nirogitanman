export async function askGemini(prompt: string, context?: string): Promise<string> {
  try {
    const response = await fetch('http://localhost:3001/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt, context }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.text || 'I am sorry, I could not generate a response right now.';
  } catch (error) {
    console.error("Backend Chat Error:", error);
    return "I encountered an error connecting to the AI backend service. Please ensure the backend is running.";
  }
}
