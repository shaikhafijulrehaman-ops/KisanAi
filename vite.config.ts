import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { attachKisanAIServerMiddleware } from './server/kisanaiServerApi';

export default defineConfig({
  optimizeDeps: {
    exclude: ['onnxruntime-web'],
  },
  plugins: [
    react(),
    {
      name: 'kisanai-ort-wasm-dev-serve',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const cleanUrl = (req.url || '').split('?')[0];
          if (cleanUrl.startsWith('/ort-wasm/') && (cleanUrl.endsWith('.mjs') || cleanUrl.endsWith('.wasm'))) {
            const relPath = cleanUrl.replace(/^\/+/, '');
            const absPath = path.resolve(process.cwd(), 'public', relPath);
            if (fs.existsSync(absPath)) {
              res.statusCode = 200;
              res.setHeader(
                'Content-Type',
                cleanUrl.endsWith('.wasm') ? 'application/wasm' : 'application/javascript; charset=utf-8'
              );
              fs.createReadStream(absPath).pipe(res);
              return;
            }
          }
          next();
        });
      },
    },
    {
      name: 'kisanai-server-api',
      configureServer(server) {
        attachKisanAIServerMiddleware(server.middlewares);
      },
      configurePreviewServer(server) {
        attachKisanAIServerMiddleware(server.middlewares);
      },
    },
  ],
  server: {
    port: 8080,
    open: true,
  },
});
