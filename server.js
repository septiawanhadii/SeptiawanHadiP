import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BLOCKED_PATHS = new Set([
  '/server.js',
  '/server.test.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/tsconfig.json',
  '/vite.config.ts',
]);

export function createApp(rootDir = __dirname) {
  const app = express();
  const distDir = path.join(rootDir, 'dist');

  app.use((req, res, next) => {
    const normalizedPath = req.path.toLowerCase();
    if (
      BLOCKED_PATHS.has(normalizedPath) ||
      normalizedPath === '/node_modules' ||
      normalizedPath.startsWith('/node_modules/') ||
      normalizedPath === '/src' ||
      normalizedPath.startsWith('/src/')
    ) {
      return res.status(404).send('Not Found');
    }
    next();
  });

  if (fs.existsSync(distDir)) {
    app.use(
      express.static(distDir, {
        dotfiles: 'ignore',
        index: ['index.html'],
      })
    );
  }

  app.use(
    express.static(rootDir, {
      dotfiles: 'ignore',
      index: ['index.html'],
    })
  );

  return app;
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isMainModule) {
  const PORT = Number(process.env.PORT) || 3000;
  const HOST = '0.0.0.0';
  const app = createApp();

  app.listen(PORT, HOST, () => {
    console.log(`Portfolio server listening on http://${HOST}:${PORT}`);
  });
}
