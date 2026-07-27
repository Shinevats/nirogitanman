import { supabase } from './supabaseClient';

export async function askGemini(prompt: string, context?: string): Promise<string> {
  try {
    const { data, error } = await supabase.functions.invoke('chat', {
      body: { prompt, context }
    });

    if (error) {
      console.error("Supabase Edge Function Error:", error);
      throw error;
    }

    return data?.text || 'I am sorry, I could not generate a response right now.';
  } catch (error) {
    console.error("Backend Chat Error:", error);
    return "I encountered an error connecting to the AI backend service. Please ensure the backend is running.";
  }
}
