import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const postPath = new URL(
  '../src/content/blog/harmony-local-first-rust-terminal-coding-agent.md',
  import.meta.url,
);

test('Harmony article is publishable and links to the source project', async () => {
  const post = await readFile(postPath, 'utf8');

  assert.match(post, /^---[\s\S]*draft: false[\s\S]*---/);
  assert.match(post, /title: ['"].*Harmony.*['"]/);
  assert.match(post, /https:\/\/github\.com\/saurabhahuja71\/harmony/);
  assert.match(post, /harmony --trust/);
  assert.match(post, /harmony exec/);
  assert.match(post, /cargo build --release -p harmony --bin harmony/);
  assert.match(post, /local-first/i);
  assert.match(post, /workspace trust/i);
  assert.match(post, /OpenAI-compatible/i);
  assert.match(post, /Ollama/i);
  assert.match(post, /OCI Generative AI/);
  assert.match(post, /OpenRouter/);
  assert.match(post, /OpenAI, xAI, Gemini, DeepSeek/);
  assert.match(post, /Hugging Face, Groq, GitHub Models, Mistral/);
  assert.match(post, /only activated when its key is available/i);
});
