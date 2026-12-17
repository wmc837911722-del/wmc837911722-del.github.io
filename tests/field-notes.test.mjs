import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const origin = "https://wmc837911722-del.github.io";
const dist = new URL("../dist-github-pages/", import.meta.url);
const read = (path) => readFile(new URL(path, dist), "utf8");
const expected = new Map([
  ["pack-size", ["/#project-scm", "56 − 12 = 44 瓶"]],
  ["customer-handover", ["/#project-crm", "草稿持有人"]],
  ["product-research", ["/cases/ecommerce-research-agent/", "通勤杯"]],
  ["ticket-dispatch", ["/#project-bot", "排队"]],
  ["live-schedule", ["/#project-arena", "旧查询"]],
  ["factory-qa", ["/cases/enterprise-rag-mcp-assistant/", "可用量"]],
  ["verification-loop", ["/#vibe-coding", "AGENTS.md"]],
]);

for (const lang of ["", "en/"]) {
  test("home " + lang + " exposes both field note collections before hydration", async () => {
    const html = await read(lang + "index.html");
    for (const [id, count] of [["field-notes", 6], ["vibe-coding", 1]]) {
      const navigation = html.match(/<nav\b[^>]*id="primary-nav"[\s\S]*?<\/nav>/)?.[0];
      assert.ok(navigation?.includes('href="#' + id + '"'));
      const section = html.split('id="' + id + '"')[1].split("</section>")[0];
      const links = [...section.matchAll(/href="\/field-notes\/([a-z-]+)\/"/g)];
      assert.equal(new Set(links.map((link) => link[1])).size, count);
      if (id === "vibe-coding") {
        const note = await read("field-notes/verification-loop/index.html");
        const title = note.match(/<h1>(.*?)<\/h1>/)?.[1];
        assert.ok(lang ? section.includes("project repository") : title && section.includes(title));
        assert.match(section, /CRM/);
      }
      for (const [, slug] of links) {
        assert.ok(expected.has(slug));
        assert.equal(slug === "verification-loop", id === "vibe-coding");
      }
    }
    assert.ok(html.includes('id="fde-learning"'));
  });
}

for (const [slug, [backlink, sample]] of expected) {
  test("static note, links and metadata for " + slug, async () => {
    const path = "/field-notes/" + slug + "/";
    const html = await read(path.slice(1) + "index.html");
    const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
    assert.ok(article?.includes(sample));
    assert.equal((article.match(/<h1\b/g) ?? []).length, 1);
    assert.ok(article.includes("<table>") && article.includes("<caption>"));
    assert.ok((article.match(/<details\b/g) ?? []).length >= 3);
    assert.ok(html.includes('href="' + backlink + '"'));
    assert.ok(html.includes('rel="canonical" href="' + origin + path + '"'));
    assert.ok((await read("sitemap.xml")).includes("<loc>" + origin + path + "</loc>"));
    const json = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(json.mainEntityOfPage, origin + path);
    assert.equal(json.headline, article.match(/<h1>(.*?)<\/h1>/)[1]);
    for (const [, id] of article.matchAll(/href="#([^"]+)"/g)) {
      assert.ok(html.includes('id="' + id + '"'), "missing local target " + id);
    }
    if (backlink.includes("/cases/")) {
      assert.ok((await read(backlink.slice(1) + "index.html")).includes('href="' + path + '"'));
    }
    assert.doesNotMatch(article, /(?:\/Users\/|\.internal\b|https?:\/\/|\b1[3-9]\d{9}\b|[\w.-]+@[\w.-]+|\/api\/)/i);
    if (slug === "verification-loop") {
      assert.match(article, /Java[\s\S]*项目宪法[\s\S]*PRD\.md[\s\S]*TEST\.md/);
      assert.match(article, /查询超时[\s\S]*无权查看/);
      assert.match(json.description, /CRM/);
    }
    if (["pack-size", "customer-handover", "verification-loop"].includes(slug)) {
      assert.match(article, /虚构/);
      assert.doesNotMatch(article, /<img\b|<pre\b|<code\b|<iframe\b|\.git\b|\.java\b|\.py\b/i);
    }
  });
}
