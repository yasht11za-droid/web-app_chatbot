import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const GEMINI_KEY = process.env.GEMINI_KEY || process.env.GEMINI_API_KEY;

export async function getEmbedding(text) {
  // 🚀 FIXED MODEL NAME: Using the current, supported embedding model (text-embedding-004)
  const url = `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${GEMINI_KEY}`;
  
  // Payload structure remains correct for this endpoint and model
  const body = {
    content: { 
      parts: [
        { 
          text: text 
        }
      ]
    }
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Gemini embed failed: ${res.status} ${txt}`); 
  }

  const j = await res.json();
  const embedding = j.embedding?.values ?? null;

  if (!embedding) throw new Error("No embedding returned from Gemini");
  return embedding;
}