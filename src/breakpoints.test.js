import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const src = import.meta.dirname;

it('uses only the two shared breakpoints, described in index.css', () => {
  const other = readdirSync(src, { recursive: true })
    .filter((file) => file.endsWith('.css'))
    .flatMap((file) => [...readFileSync(join(src, file), 'utf8').replace(/\/\*.*?\*\//gs, '').matchAll(/@media[^{]*(?:width|height)[^{]*(?=\{)/g)]
      .map(([query]) => `${file}: ${query.trim()}`))
    .filter((query) => !/: @media \(min-width: (48|64)rem\)$/.test(query));
  expect(other).toEqual([]);
});
