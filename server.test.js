import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from './server.js';

function startServer() {
  return new Promise((resolve) => {
    const app = createApp();
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${address.port}` });
    });
  });
}

test('serves root index.html, cv-septiawan page, and static assets while blocking server files', async () => {
  const { server, baseUrl } = await startServer();
  try {
    const homeRes = await fetch(`${baseUrl}/`);
    assert.equal(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert.match(homeHtml, /Portofolio Septiawan Hadi Prasetyo/);

    const cvRes = await fetch(`${baseUrl}/cv-septiawan/`);
    assert.equal(cvRes.status, 200);
    const cvHtml = await cvRes.text();
    assert.match(cvHtml, /CV Septiawan Hadi Prasetyo/);

    const cvPdfRes = await fetch(
      `${baseUrl}/cv-septiawan/CV-Septiawan-Hadi-Prasetyo.pdf`
    );
    assert.equal(cvPdfRes.status, 200);
    assert.match(cvPdfRes.headers.get('content-type') || '', /application\/pdf/);

    const certPdfRes = await fetch(`${baseUrl}/Gemini%20Academy.pdf`);
    assert.equal(certPdfRes.status, 200);
    assert.match(certPdfRes.headers.get('content-type') || '', /application\/pdf/);

    const videoRes = await fetch(`${baseUrl}/profile.mp4`, { method: 'HEAD' });
    assert.equal(videoRes.status, 200);
    assert.match(videoRes.headers.get('content-type') || '', /video\/mp4/);

    const blockedServerRes = await fetch(`${baseUrl}/server.js`);
    assert.equal(blockedServerRes.status, 404);

    const blockedPkgRes = await fetch(`${baseUrl}/package.json`);
    assert.equal(blockedPkgRes.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
