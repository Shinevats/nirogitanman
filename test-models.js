const testError = async () => {
  const model = 'gemini-1.5-flash';
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=invalid_key`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: "System prompt" }] },
      contents: [{ parts: [{ text: "hi" }] }],
      generationConfig: { temperature: 0.7 }
    })
  });
  const data = await res.json();
  console.log(`With systemInstruction:`, data.error?.message);
};
testError();
