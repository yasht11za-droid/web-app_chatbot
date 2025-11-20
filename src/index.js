import express from 'express';
import multer from 'multer';
import cors from 'cors';
import { ingestFile } from './ingest.js';
import { searchChunks } from './search.js';
import { generateAnswer } from './chat.js';

const app = express();
const upload = multer({ dest:'uploads/' });
app.use(cors());
app.use(express.json());

app.get('/', (req,res)=>res.send('RAG Chatbot running'));

// Upload DOCX/PDF
app.post('/upload', upload.single('file'), async (req,res)=>{
  try{
    const ext = req.file.originalname.split('.').pop();
    const result = await ingestFile(req.file.path, req.file.originalname, ext);
    res.json({ ok:true, result });
  } catch(e){ res.status(500).json({ ok:false, error:e.message }) }
});

// Ask question
app.post('/ask', async (req,res)=>{
  try{
    const { query } = req.body;
    const chunks = await searchChunks(query, 6);
    if(!chunks || chunks.length===0) return res.json({ answer:"Mujhe document me iska jawab nahi mila.", sources:[] });
    const answer = await generateAnswer(chunks, query);
    res.json({ answer, sources:chunks });
  } catch(e){ res.status(500).json({ error:e.message }) }
});

app.listen(process.env.PORT||3000, ()=>console.log('Server running'));
