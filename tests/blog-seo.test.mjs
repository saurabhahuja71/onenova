import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('all blog posts provide useful search metadata', async () => {
  const files = (await readdir(new URL('src/content/blog/', root))).filter((name) =>
    name.endsWith('.md'),
  );

  assert.ok(files.length > 0);
  for (const file of files) {
    const source = await read(`src/content/blog/${file}`);
    const frontmatter = source.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    assert.match(frontmatter, /^title:\s*.+/m, `${file}: title`);
    assert.match(frontmatter, /^description:\s*.+/m, `${file}: description`);
    assert.match(frontmatter, /^pubDate:\s*.+/m, `${file}: pubDate`);
    assert.match(frontmatter, /^author:\s*.+/m, `${file}: author`);
    assert.match(frontmatter, /^tags:\s*(?:\[|$)/m, `${file}: tags`);
  }
});

test('article pages expose complete search and agent discovery metadata', async () => {
  const seo = await read('src/components/SEO.astro');
  const blogPage = await read('src/pages/blog/[...slug].astro');
  const robots = await read('public/robots.txt');

  assert.match(seo, /dateModified/);
  assert.match(seo, /mainEntityOfPage/);
  assert.match(seo, /publisher/);
  assert.match(seo, /og:image:width/);
  assert.match(seo, /twitter:image:alt/);
  assert.match(blogPage, /modifiedTime=/);
  assert.match(blogPage, /authorName=/);
  assert.match(robots, /User-agent: OAI-SearchBot/);
  assert.match(robots, /User-agent: PerplexityBot/);
  assert.match(robots, /Sitemap: https:\/\/onenova\.in\/sitemap-index\.xml/);
});
