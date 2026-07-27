import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // 1. Verify user authentication via Supabase JWT
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('No authorization header provided')
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
    if (userError || !user) {
      throw new Error('Unauthorized: Invalid or expired token')
    }

    // 2. Parse request body
    const { prompt, context } = await req.json()
    if (!prompt) {
      throw new Error('Prompt is required')
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY')
    if (!apiKey) {
      throw new Error('Server misconfiguration: GEMINI_API_KEY is not set')
    }

    // 3. Configure Gemini context and instructions
    const systemInstruction = `You are NirogiBot, an AI wellness companion for an app called NirogiTanman.
You specialize in Ayurveda, holistic health, and modern wellness.
Always be supportive, concise, and provide Ayurvedic context when possible.
CRITICAL INSTRUCTION: When giving health, diet, or herb advice, you MUST cite your sources to build trust. Phrase your answers with evidence, e.g., "According to clinical studies published in PubMed..." or "As validated by the Ministry of AYUSH...". 
If a user asks about serious medical conditions, always advise them to consult a qualified doctor.
Context about the user: ${context || 'None'}`;

    // 4. Call Gemini REST API directly for maximum performance in Deno
    const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: { text: systemInstruction } },
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7 }
      })
    });

    const geminiData = await geminiRes.json();
    
    if (!geminiRes.ok) {
       console.error("Gemini API Error:", geminiData)
       throw new Error(geminiData.error?.message || "Error from Gemini API")
    }

    const text = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "I am sorry, I couldn't generate a response right now.";

    // 5. Return response to frontend
    return new Response(
      JSON.stringify({ text }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error("Edge Function Error:", error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
