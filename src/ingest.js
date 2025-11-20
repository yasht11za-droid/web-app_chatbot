// src/ingest.js
import fs from 'fs';
import mammoth from 'mammoth';
import * as pdfParse from 'pdf-parse'; // ESM compatible import
import { supabase } from './db.js';
import { getEmbedding } from './embeddings.js';

/**
 * Chunk text into overlapping word chunks
 * @param {string} text
 * @param {number} maxWords
 * @param {number} overlap
 * @returns {Array<{text:string,index:number}>}
 */
function chunkTextByWords(text, maxWords = 700, overlap = 140) {
  const words = text.split(/\s+/);
  const chunks = [];
  let i = 0;
  let idx = 0;
  while (i < words.length) {
    const slice = words.slice(i, i + maxWords).join(' ');
    chunks.push({ text: slice, index: idx });
    idx++;
    i += (maxWords - overlap);
  }
  return chunks;
}

/**
 * Ingest DOCX or PDF file:
 * - parse text
 * - chunk text
 * - generate embeddings via Gemini/Mistral
 * - store in Supabase (documents + chunks)
 * @param {string} filePath
 * @param {string} originalName
 * @param {string} fileType - 'docx' or 'pdf'
 */
export async function ingestFile(filePath, originalName, fileType) {
  let text = '';

  if (fileType === 'docx') {
    const data = fs.readFileSync(filePath);
    const result = await mammoth.extractRawText({ buffer: data });
    text = result.value;
  } else if (fileType === 'pdf') {
    const dataBuffer = fs.readFileSync(filePath);
    const result = await pdfParse.default(dataBuffer);
    text = result.text;
  } else {
    throw new Error('Unsupported file type. Use DOCX or PDF.');
  }

  // Insert document metadata
  const { data: docRow, error: docErr } = await supabase
    .from('documents')
    .insert([{ filename: originalName }])
    .select('id')
    .single();

  if (docErr) throw docErr;
  const documentId = docRow.id;

  // Chunk text
  const chunks = chunkTextByWords(text);

  // Insert chunks with embeddings
  for (const c of chunks) {
    const emb = await getEmbedding(c.text);
    const { error } = await supabase.from('chunks').insert([
      {
        document_id: documentId,
        chunk_index: c.index,
        text: c.text,
        token_count: c.text.split(/\s+/).length,
        embedding: emb,
      },
    ]);
    if (error) {
      console.error('Insert chunk error', error);
      throw error;
    }
  }

  return { documentId, chunkCount: chunks.length };
}
