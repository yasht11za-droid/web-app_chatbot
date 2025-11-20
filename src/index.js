// src/index.js
import express from 'express';
import multer from 'multer';
import { ingestDocxFile } from './ingest.js';
import { searchChunks } from './search.js';
import { generateAnswer } from './chat.js';
import dotenv from 'dotenv';
dotenv.config();

const upload = multer({ dest: 'uploads/' });
const app = express();
app.use(express.json());

// health
app.get('/', (req, res) => res.send('RAG Chatbot running'));

// upload docx
app.post('/upload-doc', upload.single('file'), async (req, res) => {
  try {
    const filePath = req.file.path;
    const originalName = req.file.originalname;
    const result = await ingestDocxFile(filePath, originalName);
    res.json({ ok: true, result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ask
app.post('/ask', async (req, res) => {
  try {
    const { query } = req.body;
    const chunks = await searchChunks(query, 6); // top 6
    if (!chunks || chunks.length === 0) {
      return res.json({ answer: "Mujhe is document mein iska jawab nahi mila.", sources: [] });
    }
    const answer = await generateAnswer(chunks, query);
    res.json({ answer, sources: chunks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
