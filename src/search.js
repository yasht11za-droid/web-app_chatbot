// src/search.js
import { supabase } from './db.js';
import { getEmbedding } from './embeddings.js';

export async function searchChunks(queryText, topK = 5) {
  // 1. query embedding
  const qemb = await getEmbedding(queryText);

  // 2. call RPC in Supabase
  const { data, error } = await supabase.rpc('rpc_search_chunks', {
    query: qemb,
    limit_rows: topK
  });

  if (error) throw error;
  return data; // array of rows with text, document_id, distance
}
