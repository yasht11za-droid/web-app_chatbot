// src/chat.js
import fetch from 'node-fetch';
import dotenv from 'dotenv';
dotenv.config();

export async function generateAnswer(chunks, userQuery){
  const context = chunks.map((c,i)=>`SOURCE ${i+1} [doc:${c.document_id} chunk:${c.chunk_index} distance:${c.distance}]
${c.text}`).join('\n\n---\n\n');

  const prompt = `Answer ONLY using the following text:
${context}

User question: ${userQuery}

If answer not found, reply: "Mujhe document me iska jawab nahi mila."
`;

  if(process.env.EMBED_MODEL==='gemini'){
    const res = await fetch('https://api.generativeai.googleapis.com/v1/generateText',{
      method:'POST',
      headers:{ 'Authorization': `Bearer ${process.env.GEMINI_API_KEY}`, 'Content-Type':'application/json' },
      body: JSON.stringify({ model:'gemini-pro', prompt })
    });
    const j = await res.json();
    return j.output?.[0]?.content || "Error in Gemini";
  } else {
    const res = await fetch('https://api.mistral.ai/v1/generate',{
      method:'POST',
      headers:{ 'Authorization': `Bearer ${process.env.MISTRAL_API_KEY}`, 'Content-Type':'application/json' },
      body: JSON.stringify({ model:'mistral-small', input: prompt })
    });
    const j = await res.json();
    return j.outputs?.[0]?.text || "Error in Mistral";
  }
}
