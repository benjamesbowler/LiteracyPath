import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { getRuntimeGuidedReadingBooks } from '../../src/utils/guidedReading/runtimeBooks.js';
import { bookCoverSources } from '../../src/policy/childLibraryPolicy.js';
import { bookCoverDeliverySources } from '../../src/utils/guidedReading/coverRenditions.js';

const books = getRuntimeGuidedReadingBooks();
const { sources } = JSON.parse(readFileSync('source-art/guided-reading-remediation/2026-12-13/meadow-bouncy.json', 'utf8'));

for (const fallback of [false, true]) {
  test('Meadow Bouncy keeps her reviewed arms and legs on ' + (fallback ? 'full-size fallback' : 'shelf cards'), async ({ page }, info) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width: 1024, height: 768 });
    expect(sources).toHaveLength(4);
    for (const { source, outputSha256 } of sources) {
      const book = books.find(item => bookCoverSources(item)[0] === source);
      const [small, large] = bookCoverDeliverySources([source]);
      expect(small).toContain('/guided-reading/card-covers/');
      expect(large).toContain('/cover.' + outputSha256.slice(0, 12) + '.webp');
      if (fallback) await page.route('**' + small, route => route.abort());
      await page.goto('/preview/child-surfaces.html?surface=reading-library');
      await page.getByRole('button', { name: 'Find a book', exact: true }).click();
      const finder = page.getByRole('dialog', { name: 'Find a book' });
      await finder.getByRole('button', { name: 'Find by title', exact: true }).click();
      await finder.getByRole('searchbox', { name: 'Book title', exact: true }).fill(book.title);
      await finder.getByRole('button', { name: 'See 1 book', exact: true }).click();
      const card = page.locator('[data-book-id="' + book.id + '"]');
      await expect(card).toBeInViewport();
      const image = card.locator('.kg-book-cover img');
      await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0 && new URL(img.currentSrc).pathname))
        .toBe((fallback ? large : small).split('?')[0]);
      await card.screenshot({ path: info.outputPath(book.id + '.png') });
    }
  });
}
