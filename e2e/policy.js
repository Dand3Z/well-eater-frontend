/** Collects everything the Content-Security-Policy stops from now on; a blocked style does not fail a test by itself. */
export function blockedByPolicy(page) {
  const blocked = [];
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) blocked.push(message.text());
  });
  return blocked;
}
