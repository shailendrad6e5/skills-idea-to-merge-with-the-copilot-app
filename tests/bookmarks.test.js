import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatBookmark,
  normalizeBookmarkUrl,
  parseBookmarks,
} from '../src/lib/bookmarks.ts';

test('normalizes schemeless and HTTPS URLs to the same saved value', () => {
  assert.equal(
    normalizeBookmarkUrl('www.example.com'),
    normalizeBookmarkUrl('https://www.example.com'),
  );
  assert.equal(normalizeBookmarkUrl('www.example.com'), 'https://www.example.com/');
});

test('recovers empty, corrupted, legacy, and non-array storage values', () => {
  for (const stored of [
    null,
    '',
    '{broken json',
    '"https://legacy.example"',
    '["https://legacy.example"]',
    '{"url":"https://legacy.example","slug":"mona-7fk2"}',
  ]) {
    assert.deepEqual(parseBookmarks(stored), []);
  }
});

test('drops malformed records and formats valid bookmarks with the exact separator', () => {
  const bookmarks = parseBookmarks(JSON.stringify([
    { url: 'https://www.example.com', slug: 'mona-7fk2' },
    { url: 'javascript:alert(1)', slug: 'mona-bad1' },
    { url: 'https://invalid.example', slug: 'legacy-slug' },
    null,
  ]));

  assert.deepEqual(bookmarks, [
    { url: 'https://www.example.com/', slug: 'mona-7fk2' },
  ]);
  assert.equal(formatBookmark(bookmarks[0]), 'https://www.example.com/ :: mona-7fk2');
});
