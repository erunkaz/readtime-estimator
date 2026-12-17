import assert from 'node:assert/strict';
import test from 'node:test';
import { MAX_WPM, MIN_WPM, validateWpm } from '../src/readtime.ts';

test('accepts minimum wpm', () => {
  assert.equal(validateWpm(MIN_WPM), MIN_WPM);
});

test('accepts maximum wpm', () => {
  assert.equal(validateWpm(MAX_WPM), MAX_WPM);
});

test('rejects values below minimum', () => {
  assert.throws(() => validateWpm(MIN_WPM - 1), /wpm must be/);
});

test('rejects values above maximum', () => {
  assert.throws(() => validateWpm(MAX_WPM + 1), /wpm must be/);
});
