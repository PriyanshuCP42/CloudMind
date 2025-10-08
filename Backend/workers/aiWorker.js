import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// 🧱 Fix __dirname for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Load .env from parent directory (Backend)
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// 🔍 Debug: confirm env is loading
console.log('🔑 OpenAI Key Loaded:', process.env.OPENAI_API_KEY ? '✅ Yes' : '❌ Missing');
console.log('🔗 Redis URL:', process.env.REDIS_URL || '❌ Missing');

import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import OpenAI from 'openai';
import pool from '../models/db.js';
import crypto from 'crypto';
import fs from 'fs';

// ✅ Create OpenAI + Redis connections
const openaiKey = process.env.OPENAI_API_KEY;
const openai = openaiKey ? new OpenAI({ apiKey: openaiKey }) : null;
const connection = new IORedis(process.env.REDIS_URL, { maxRetriesPerRequest: null });

// ✅ Worker setup
const worker = new Worker(
  'aiQueue',
  async job => {
    const { fileId, filePath, mimeType } = job.data;
    console.log(`🧠 Processing ${fileId} (${mimeType})`);

    if (!openaiKey) {
      console.warn('⚠️ Skipping AI processing — API AUTH KEY is missing');
      return;
    }

    try {
      // 🧩 Generate file hash for duplicate detection
      const fileBuffer = fs.readFileSync(filePath);
      const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

      // 🤖 AI analysis for images
      let aiTags = [];
      if (mimeType.startsWith('image/')) {
        const base64Image = fileBuffer.toString('base64');

        const response = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are an AI that analyzes images. Provide 5 short, relevant tags for organization (comma-separated).'
            },
            {
              role: 'user',
              content: [
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:${mimeType};base64,${base64Image}`
                  }
                }
              ]
            }
          ]
        });

        const text = response.choices[0]?.message?.content || '';
        aiTags = text.split(',').map(tag => tag.trim());
      }

      // 💾 Update DB with tags + hash
      await pool.query(
        'UPDATE files SET ai_tags = $1 WHERE id = $2',
        [JSON.stringify({ tags: aiTags, hash }), fileId]
      );

      console.log(`✅ Updated ${fileId} with AI tags:`, aiTags);
    } catch (err) {
      console.error('❌ Worker failed:', err.message);
    }
  },
  { connection }
);

console.log('🚀 AI Worker is running and waiting for jobs...');
