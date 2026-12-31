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

    const title = (frontmatter.match(/^title:\s*(.+)$/m)?.[1] ?? '').trim().replace(/^["']|["']$/g, '');
    const description = (frontmatter.match(/^description:\s*(.+)$/m)?.[1] ?? '')
      .trim()
      .replace(/^["']|["']$/g, '');
    assert.ok(title.length >= 25 && title.length <= 95, `${file}: useful title length`);
    assert.ok(description.length >= 80 && description.length <= 260, `${file}: useful description length`);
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
  assert.match(blogPage, /Related articles/);
  assert.match(blogPage, /rel="author"/);
  assert.match(seo, /isAccessibleForFree/);
  assert.match(seo, /about: tags\.map/);
  assert.match(robots, /User-agent: OAI-SearchBot/);
  assert.match(robots, /User-agent: PerplexityBot/);
  assert.match(robots, /Sitemap: https:\/\/onenova\.in\/sitemap-index\.xml/);
});

test('sitemap prioritizes discoverable individual articles', async () => {
  const config = await read('astro.config.mjs');
  assert.match(config, /path === '\/blog'/);
  assert.match(config, /item\.priority = 1/);
  assert.match(config, /item\.priority = 0\.9/);
  assert.doesNotMatch(config, /lastmod:\s*new Date\(\)/);
});
