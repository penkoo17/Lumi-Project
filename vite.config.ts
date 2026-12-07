
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import { executeAIRequest } from './api/ai.ts';
import { executeTTSRequest } from './api/tts.ts';

function localAiProxy(apiKey: string, model: string): Plugin {
  return {
    name: 'lumi-ai-proxy',
    configureServer(server) {
      server.middlewares.use('/api/ai', (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }

        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', () => {
          void (async () => {
            try {
              const raw = Buffer.concat(chunks).toString('utf8');
              const payload = raw ? JSON.parse(raw) : {};
              const result = await executeAIRequest(payload, apiKey, model);
              res.statusCode = result.status;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(result.data));
            } catch {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Permintaan tidak valid.' }));
            }
          })();
        });
      });

      server.middlewares.use('/api/tts', (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }

        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', () => {
          void (async () => {
            try {
              const raw = Buffer.concat(chunks).toString('utf8');
              const payload = raw ? JSON.parse(raw) : {};
              const result = await executeTTSRequest(payload, apiKey);
              res.statusCode = result.status;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(result.data));
            } catch {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Permintaan suara tidak valid.' }));
            }
          })();
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      localAiProxy(env.GEMINI_API_KEY ?? '', env.GEMINI_MODEL ?? ''),
    ],
    server: {
      host: '0.0.0.0',
      ...(fs.existsSync('./key.pem') && fs.existsSync('./cert.pem')
        ? {
            https: {
              key: fs.readFileSync('./key.pem'),
              cert: fs.readFileSync('./cert.pem'),
            },
          }
        : {}),
    },
  };
});
