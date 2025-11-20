// src/chat.js
import fetch from 'node-fetch';
import dotenv from 'dotenv';
dotenv.config();

const GEMINI_KEY = process.env.GEMINI_API_KEY;
const MISTRAL_KEY = process.env.MISTRAL_API_KEY;
const MODEL = process.env.EMBED_MODEL || 'gemini';

function buildPrompt(chunks, userQuery) {
  const context = chunks.map((c, i) => `SOURCE ${i+1} [doc:${c.document_id} chunk:${c.chunk_index} distance:${c.distance}]
${c.text}`).join('\n\n---\n\n');

  return `
You are an assistant that MUST ONLY use the provided SOURCES to answer.
If the information is not present, reply: "Mujhe is document mein iska jawab nahi mila."

SOURCES:
${context}

User question: ${userQuery}

Answer concisely (in Hindi preferred). At the end, add "SOURCES:" and list source indices and document ids as shown above.
`;
}

export async function generateAnswer(chunks, userQuery) {
  const prompt = buildPrompt(chunks, userQuery);

  if (MODEL === 'gemini') {
    const url = 'https://api.generativeai.googleapis.com/v1/generateText'; // example
    const body = {
      model: 'gemini-pro', // check exact model name
      prompt
    };
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${GEMINI_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error('Gemini generate failed: ' + txt);
    }
    const j = await res.json();
    const out = j?.output?.[0]?.content ?? j?.candidates?.[0]?.content ?? JSON.stringify(j);
    return out;
  } else {
    // Mistral generation endpoint (example)
    const url = 'https://api.mistral.ai/v1/generate';
    const body = { model: 'mistral-small', input: prompt };
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${MISTRAL_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error('Mistral generate failed: ' + txt);
    }
    const j = await res.json();
    const out = j?.outputs?.[0]?.text ?? JSON.stringify(j);
    return out;
  }
}
