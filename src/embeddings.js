// src/embeddings.js
import fetch from 'node-fetch';
import dotenv from 'dotenv';
dotenv.config();

export async function getEmbedding(text){
  if(process.env.EMBED_MODEL === 'gemini'){
    const res = await fetch('https://api.generativeai.googleapis.com/v1/embeddings:generate', {
      method: 'POST',
      headers:{
        'Authorization': `Bearer ${process.env.GEMINI_API_KEY}`,
        'Content-Type':'application/json'
      },
      body: JSON.stringify({
        model: 'text-embedding-embedding-001',
        input: text
      })
    });
    const j = await res.json();
    return j.data[0].embedding;
  } else {
    const res = await fetch('https://api.mistral.ai/v1/embeddings',{
      method:'POST',
      headers:{
        'Authorization': `Bearer ${process.env.MISTRAL_API_KEY}`,
        'Content-Type':'application/json'
      },
      body: JSON.stringify({ model: 'mistral-embed', input: text })
    });
    const j = await res.json();
    return j.data[0].embedding;
  }
}
