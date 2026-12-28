import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const STATIC_ENTRIES = [
  'profile.mp4',
  'cv-septiawan',
  'CV - Septiawan Hadi Prasetyo.pdf',
  'Certified LLM Security Expert (CLLMSE).pdf',
  'Certified LLM Security Professional (CLLMSP).pdf',
  'Gemini Academy.pdf',
  'Sertif Cybersecurity.pdf',
];

function copyPortfolioAssetsPlugin(): Plugin {
  return {
    name: 'copy-portfolio-static-assets',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      for (const entry of STATIC_ENTRIES) {
        const srcPath = path.resolve(__dirname, entry);
        if (!fs.existsSync(srcPath)) continue;
        const destPath = path.resolve(distDir, entry);
        fs.cpSync(srcPath, destPath, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), copyPortfolioAssetsPlugin()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    hmr: process.env.DISABLE_HMR !== 'true',
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
  },
});
