// src/search.js
import { supabase } from './db.js';
import { getEmbedding } from './embeddings.js';

export async function searchChunks(queryText, topK=5){
  const qemb = await getEmbedding(queryText);
  const { data, error } = await supabase.rpc('rpc_search_chunks', { query: qemb, limit_rows: topK });
  if(error) throw error;
  return data;
}
