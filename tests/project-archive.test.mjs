import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const { outputText } = ts.transpileModule(await read("app/site-copy.ts"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { siteCopy } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

// React escapes the ampersands and quotation marks in translated project names.
function expectText(markup, value, label) {
  assert.ok(value?.trim(), `${label} needs meaningful text`);
  const text = markup.replace(/<[^>]*>/g, "");
  assert.ok(text.includes(renderToStaticMarkup(value)), `missing ${label}: ${value}`);
}

for (const [locale, prefix] of [["zh", "/"], ["en", "/en/"]]) {
  test(`${locale} archive exposes seven readable project summaries without images or slideshow controls`, async () => {
    const html = await read(`dist-github-pages${prefix}index.html`);
    const section = html.match(/<section\b[^>]*\sid="case-study"[^>]*>[\s\S]*?<\/section>/)?.[0];
    assert.ok(section, "the archive must remain an anchor target");
    assert.match(section, /aria-labelledby="case-study-title"/);
    assert.match(section, /<h2\b[^>]*\sid="case-study-title"/);
    assert.match(section, /<div\b[^>]*\sid="project-archive"/);
    const expand = section.match(/<button\b[^>]*\saria-controls="project-archive"[^>]*>[\s\S]*?<\/button>/)?.[0];
    assert.ok(expand, "the group control should reference the archive it expands");
    expectText(expand, locale === "zh" ? "全部展开" : "Expand all", "group action");
    assert.doesNotMatch(section, /<(?:img|picture|figure|video|canvas)\b|aria-roledescription="(?:carousel|slide)"|case-carousel/i);
    assert.doesNotMatch(section, /(?:href|src)="(?:https?:)?\/\//i);

    const entries = [...section.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/g)];
    const projects = siteCopy[locale].caseStudy.projects;
    assert.equal(projects.length, 7);
    assert.equal(entries.length, projects.length);
    for (const project of projects) {
      const { id, year, title, role, overview } = project;
      const entry = entries.find(([, attrs]) => attrs.includes(` data-case-id="${id}"`));
      assert.ok(entry, `missing ${id}`);
      const [, attrs, content] = entry;
      assert.match(attrs, /\sclass="[^"]*\barchive-entry\b/);
      assert.ok(attrs.includes(` id="case-${id}"`), `${id} should retain its deep link`);
      assert.doesNotMatch(attrs, /\sopen\b/, "the initial archive must match its Expand all label");

      const disclosure = content.match(/^\s*<summary\b([^>]*)>([\s\S]*?)<\/summary>([\s\S]*)$/);
      assert.ok(disclosure, `${id} should begin with a native summary`);
      const [, summaryAttrs, summary, body] = disclosure;
      assert.doesNotMatch(attrs + summaryAttrs, /\s(?:hidden|inert)\b|aria-hidden="true"|tabindex="-1"/i);
      assert.doesNotMatch(summary, /<(?:a|button|input|select|textarea)\b/i);
      for (const [key, value] of Object.entries({ year, title, role, overview })) {
        expectText(summary, value, `${id} summary ${key}`);
      }
      expectText(body, project.contribution, `${id} contribution`);
      const stack = project.facts.find((fact) => fact.id === "stack");
      expectText(body, stack?.value, `${id} technology stack`);

      const links = body.match(/<a\b[^>]*>/g) ?? [];
      const detail = links.find((tag) => tag.includes(` href="/cases/${id}/"`));
      const contact = links.find((tag) => tag.includes(` href="${prefix}?case=${id}#contact"`));
      assert.ok(detail, `${id} needs a full case link`);
      assert.match(detail, /hreflang="zh-CN"/i);
      assert.ok(contact, `${id} needs a localized contact link with project context`);
      assert.match(contact, /class="system-case-cta"/);
      for (const link of [detail, contact]) {
        const label = link.match(/aria-label="([^"]+)"/)?.[1];
        assert.ok(label?.includes(renderToStaticMarkup(title)), `${id} link needs a project-specific accessible name`);
      }
      assert.doesNotMatch(detail + contact, /tabindex="-1"|aria-hidden="true"|\sinert\b/i);
    }
  });
}

test("case detail pages keep the local visuals, purpose, role and return link", async () => {
  const images = new Set();
  for (const project of siteCopy.zh.caseStudy.projects) {
    const { id, purpose, role, imageSrc, imageAlt } = project;
    const html = await read(`dist-github-pages/cases/${id}/index.html`);
    const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
    assert.ok(article, `${id} should render a readable case`);
    expectText(article, purpose, `${id} purpose`);
    expectText(article, role, `${id} role`);
    assert.match(html, /href="\/#case-study"/);

    assert.match(imageSrc, /^\/cases\/[a-z0-9-]+\.(?:avif|jpe?g|png|webp)$/i);
    const image = (html.match(/<img\b[^>]*>/g) ?? []).find((tag) => tag.includes(` src="${imageSrc}"`));
    assert.ok(image, `${id} should display its own image`);
    assert.ok(imageAlt.trim() && image.includes(` alt="${renderToStaticMarkup(imageAlt)}"`), `${id} needs a descriptive alt`);
    const asset = await stat(new URL(`public${imageSrc}`, root));
    assert.ok(asset.isFile() && asset.size >= 8_000, `${imageSrc} should resolve to a local project visual`);
    const localized = siteCopy.en.caseStudy.projects.find((item) => item.id === id);
    assert.equal(localized?.imageSrc, imageSrc, `${id} should use the same case image in both languages`);
    assert.ok(localized.imageAlt.trim() && localized.purpose.trim(), `${id} needs English text alternatives`);
    images.add(imageSrc);
  }
  assert.equal(images.size, 7);
});
