const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../src/app');

function startTestServer() {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('GET /api/health returns healthy JSON', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.service, 'StrataHR API');
  } finally {
    server.close();
  }
});

test('Protected endpoints reject unauthenticated requests with 401', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const endpoints = [
      '/api/employees',
      '/api/departments',
      '/api/dashboard/stats',
      '/api/reports/analytics',
      '/api/activities',
      '/api/auth/me',
    ];
    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep}`);
      assert.equal(res.status, 401, `Expected 401 for ${ep}, got ${res.status}`);
    }
  } finally {
    server.close();
  }
});

test('POST /api/auth/login rejects malformed payload with 400 before DB query', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-valid', password: '' }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.ok(body.errors.email);
    assert.ok(body.errors.password);
  } finally {
    server.close();
  }
});

test('Unknown routes return 404 JSON', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/nonexistent-route`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
  } finally {
    server.close();
  }
});
