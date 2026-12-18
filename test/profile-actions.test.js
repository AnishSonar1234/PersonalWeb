import test from 'node:test';
import assert from 'node:assert/strict';
import { makeVCard } from '../public/profile-actions.js';

test('vCard includes profile contact details with CRLF lines', () => {
  const card = makeVCard({
    name: 'Aarav Sharma', role: 'Developer, AI',
    links: { Email: 'mailto:example@example.com', GitHub: 'https://github.com/example', LinkedIn: '' }
  });
  assert.ok(card.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n'));
  assert.ok(card.includes('N:Sharma;Aarav;;;\r\n'));
  assert.ok(card.includes('TITLE:Developer\\, AI\r\n'));
  assert.ok(card.includes('EMAIL;TYPE=INTERNET:example@example.com\r\n'));
  assert.ok(card.endsWith('END:VCARD\r\n'));
});
