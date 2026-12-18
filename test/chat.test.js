import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server.js';
import { demoReply } from '../public/responder.js';
import { readFileSync } from 'node:fs';

const profile = JSON.parse(readFileSync(new URL('../profile.json', import.meta.url), 'utf8'));

test('demo answers the suggested questions and declines unrelated requests', () => {
  assert.match(demoReply('Tell me about Sentinel', profile), /Isolation Forest/);
  assert.match(demoReply('What did you build at your AI internship?', profile), /Pinecone/);
  assert.equal(demoReply('Which AI tools do you use?', profile), profile.devApproach);
  assert.equal(demoReply('Are you open to remote internships?', profile), profile.availability);
  for (const question of ['What is your salary?', 'What is your phone number?', 'What is the weather in Pune?']) {
    assert.equal(demoReply(question, profile), "I don't have that information");
  }
});

test('demo covers the remaining profile topics and hides placeholder contacts', () => {
  for (const [question, expected] of [
    ['What are your skills?', /Python, Generative AI & RAG, FastAPI/],
    ['Tell me about ARGO-AI', /70\+/],
    ['Tell me about churn', /0\.93/],
    ['Tell me about Career Compass', /In progress/],
    ['Tell me about your data analytics internship at VOIS', /Power BI/],
    ['What is your CGPA?', /8\.88\/10/],
    ['What hackathons did you enter?', /Smart India Hackathon/],
    ['What certifications do you have?', /DeepLearning\.AI/],
    ['What are your interests?', /Badminton/]
  ]) assert.match(demoReply(question, profile), expected);
  assert.equal(demoReply('What is your email?', profile), "I don't have that information");
  assert.doesNotMatch(demoReply('Tell me about churn', profile), /undefined/);
});

test('chat API validates input and supports demo mode', async () => {
  const server = createApp({ apiKey: '' }).listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = message => fetch(`${base}/api/chat`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message })
  });
  try {
    assert.equal((await (await fetch(`${base}/api/status`)).json()).mode, 'demo');
    assert.equal((await post('')).status, 400);
    assert.equal((await post('x'.repeat(301))).status, 400);
    const result = await (await post('What are your skills?')).json();
    assert.equal(result.mode, 'demo');
    assert.match(result.reply, /Python/);
    assert.equal((await fetch(base)).status, 200);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
