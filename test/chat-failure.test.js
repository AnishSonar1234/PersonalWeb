import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server.js';

test('upstream errors are safe and a later request can succeed', async () => {
  const warnings = [];
  let calls = 0;
  const openaiClient = {
    responses: {
      async create() {
        if (++calls === 1) throw Object.assign(new Error('secret upstream detail'), { status: 401 });
        return { output_text: 'I work with JavaScript.' };
      }
    }
  };
  const server = createApp({ openaiClient, logWarning: text => warnings.push(text) }).listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = () => fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'What are your skills?' })
  });
  try {
    const failed = await post();
    assert.equal(failed.status, 503);
    assert.equal((await failed.json()).code, 'live_unavailable');
    assert.match(warnings[0], /HTTP 401/);
    assert.doesNotMatch(warnings[0], /secret upstream detail/);
    const recovered = await post();
    assert.equal(recovered.status, 200);
    assert.equal((await recovered.json()).mode, 'live');
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
