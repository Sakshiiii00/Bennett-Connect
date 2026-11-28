import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import test from 'node:test';
import handler from '../api/campus.js';

test('Vercel entrypoint serves rewritten API requests and enforces campus access', async t => {
  const server = createServer(handler);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const status = await fetch(base + '/api/campus?campusRoute=status');
  assert.equal((await status.json()).backend, 'supabase');
  const messages = await fetch(base + '/api/campus?campusRoute=messages&room=00000000-0000-0000-0000-000000000001');
  assert.equal(messages.status, 401);
  const response = await fetch(base + '/api/campus?campusRoute=auth%2Fsignup', {
    method: 'POST',
    headers: { Origin: base, 'Content-Type': 'application/json' },
    body: JSON.stringify({email: 'test@example.com'})
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /university email/);
});
