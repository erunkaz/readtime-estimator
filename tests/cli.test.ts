import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { parseCliArgs, runCli } from '../src/cli.ts';

test('parses file and wpm', () => {
  assert.deepEqual(parseCliArgs(['post.md', '--wpm', '220']), {
    file: 'post.md',
    wpm: 220,
    json: false,
  });
});

test('parses json flag', () => {
  assert.deepEqual(parseCliArgs(['--json', 'post.md']), {
    file: 'post.md',
    wpm: 200,
    json: true,
  });
});

test('returns help result', () => {
  assert.deepEqual(parseCliArgs(['--help']), { help: true });
});

test('rejects unknown option', () => {
  assert.throws(() => parseCliArgs(['--wat']), /unknown option/);
});

test('returns two for invalid wpm', async () => {
  assert.equal(await runCli(['post.md', '--wpm', '10']), 2);
});

test('returns one for missing file', async () => {
  assert.equal(await runCli(['missing-post.md']), 1);
});

test('reads a markdown file', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'readtime-'));
  try {
    const file = join(dir, 'post.md');
    await writeFile(file, 'one two three four', 'utf8');
    assert.equal(await runCli([file, '--wpm', '200']), 0);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
