import { readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { URL } from 'node:url';
import { expect, it } from 'vitest';
const directory = new URL('../../docs/tickets/', import.meta.url);
function documents(path) {
  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    const next = join(path, entry.name);
    return entry.isDirectory() ? documents(next) : [next];
  });
}
it('preserves all original ticket text with its migration checksum', () => {
  const files = documents(directory.pathname).filter((p) => p.endsWith('.json'));
  expect(files.length).toBeGreaterThan(0);
  for (const file of files) verifyDocument(file);
});
function verifyDocument(file) {
  const ticket = JSON.parse(readFileSync(file, 'utf8'));
  if (!ticket.source) return;
  const original = ticket.sections
    .map((s) => `${s.heading ? `${s.heading}\n` : ''}${s.text}`)
    .join('');
  expect(createHash('sha256').update(original).digest('hex'), ticket.id).toBe(
    ticket.source.sha256,
  );
}
it('has no competing markdown ticket source files', () => {
  const files = documents(directory.pathname).filter((p) => p.endsWith('.md'));
  expect(files.every((p) => p.endsWith('/README.md'))).toBe(true);
});
