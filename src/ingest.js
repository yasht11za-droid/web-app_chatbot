// src/ingest.js
import fs from 'fs';
import mammoth from 'mammoth';
import { supabase } from './db.js';
import { getEmbedding } from './embeddings.js';

function chunkTextByWords(text, maxWords = 700, overlapWords = 140) {
  const words = text.split(/\s+/);
  const chunks = [];
  let i = 0;
  let idx = 0;
  while (i < words.length) {
    const slice = words.slice(i, i + maxWords).join(' ');
    chunks.push({ text: slice, index: idx });
    idx++;
    i += (maxWords - overlapWords);
  }
  return chunks;
}

export async function ingestDocxFile(filePath, originalName) {
  const data = fs.readFileSync(filePath);
  const result = await mammoth.extractRawText({ buffer: data });
  const text = result.value;
  // save document metadata
  const { data: docRow, error: docErr } = await supabase
    .from('documents')
    .insert([{ filename: originalName }])
    .select('id')
    .single();

  if (docErr) throw docErr;
  const documentId = docRow.id;

  const chunks = chunkTextByWords(text, 700, 140);

  for (const c of chunks) {
    // get embedding (array of floats)
    const emb = await getEmbedding(c.text);
    // insert chunk
    const { error } = await supabase.from('chunks').insert([{
      document_id: documentId,
      chunk_index: c.index,
      text: c.text,
      token_count: c.text.split(/\s+/).length,
      embedding: emb
    }]);
    if (error) {
      console.error('Insert chunk error', error);
      throw error;
    }
  }

  return { documentId, chunkCount: chunks.length };
}
