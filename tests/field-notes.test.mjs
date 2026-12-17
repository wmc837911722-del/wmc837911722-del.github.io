import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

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
  ["project-constitution", ["/#vibe-coding", "前置请求"]],
  ["product-context", ["/#vibe-coding", "稍后提醒"]],
  ["paired-review", ["/#vibe-coding", "旧请求"]],
  ["permission-check", ["/#vibe-coding", "分配历史"]],
  ["bot-workflow", ["/#vibe-coding", "工作树"]],
]);

for (const lang of ["", "en/"]) {
  test("home " + lang + " exposes both field note collections before hydration", async () => {
    const html = await read(lang + "index.html");
    for (const [id, count] of [["field-notes", 6], ["vibe-coding", 6]]) {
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
        assert.equal(expected.get(slug)[0] === "/#vibe-coding", id === "vibe-coding");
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
    const checks = article.split('id="checks"')[1].split("</section>")[0];
    assert.ok((checks.match(/<details\b/g) ?? []).length >= 3);
    assert.ok(html.includes('href="' + backlink + '"'));
    assert.ok(html.includes('rel="canonical" href="' + origin + path + '"'));
    assert.ok((await read("sitemap.xml")).includes("<loc>" + origin + path + "</loc>"));
    assert.ok((await read("llms.txt")).includes(origin + path));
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
    assert.ok(article.includes('href="/fengyu-fde.pdf"'));
    assert.equal(json.articleSection, backlink === "/#vibe-coding" ? "Vibe Coding 实战复盘" : "FDE 实战复盘");
    if (slug === "verification-loop") {
      assert.match(article, /Java[\s\S]*项目宪法[\s\S]*PRD\.md[\s\S]*TEST\.md/);
      assert.match(article, /查询超时[\s\S]*无权查看/);
      assert.match(json.description, /CRM/);
    }
    if (["pack-size", "customer-handover"].includes(slug) || backlink === "/#vibe-coding") {
      assert.match(article, /虚构/);
      assert.doesNotMatch(article, /<img\b|<pre\b|<code\b|<iframe\b|\.git\b|\.java\b|\.py\b/i);
    }
  });
}

test("both demo entrances resolve, with fictional data and no data submission", async () => {
  for (const [slug, alt, label] of [["pack-size", "split", "旧单退货"], ["customer-handover", "assignment", "离职交接"]]) {
    const path = "field-notes/" + slug + "/";
    for (const page of ["index.html", "en/index.html"]) {
      const home = await read(page);
      const card = home.split('id="project-' + (slug === "pack-size" ? "scm" : "crm") + '"')[1].split("</article>")[0];
      const index = home.split('id="field-notes"')[1].split("</section>")[0];
      for (const area of [card, index]) assert.ok(area.includes('href="/' + path + '#demo"'));
    }
    const html = await read(path + "index.html");
    const demo = html.split('id="demo"')[1].split("</section>")[0];
    assert.ok(demo.includes(label));
    assert.ok(demo.includes('id="' + alt + '"'));
    assert.match(demo, /虚构数据 · 仅在浏览器内计算/);
    assert.doesNotMatch(demo, /<form|<iframe|<img|<script|type="text"/i);
  }
});

test("related articles and interactive scenarios keep working across both series", async () => {
  for (const [slug] of expected) {
    const html = await read("field-notes/" + slug + "/index.html");
    for (const [, target, anchor] of html.matchAll(/href="\/field-notes\/([a-z-]+)\/(?:#([\w-]+))?"/g)) {
      assert.ok(expected.has(target), target);
      if (anchor) assert.ok((await read("field-notes/" + target + "/index.html")).includes('id="' + anchor + '"'));
    }
  }
});

test("the secondary demo survives chapter navigation and links to its own business rule", async () => {
  const source = await readFile(new URL("../app/field-notes/demo-navigation.ts", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  const { selectAlternate, readingTarget } = await import(
    "data:text/javascript;base64," + Buffer.from(outputText).toString("base64")
  );
  for (const alternate of ["#assignment", "#split"]) {
    assert.equal(selectAlternate(alternate, alternate, false), true);
    assert.equal(selectAlternate("#demo", alternate, true), false);
    for (const chapter of ["#part-1", "#part-5", "#checks", "#reflection", "#start"]) {
      for (const current of [false, true]) assert.equal(selectAlternate(chapter, alternate, current), current);
    }
    assert.equal(readingTarget(alternate, false), "#part-1");
  }
  const target = readingTarget("#split", true);
  const supply = await read("field-notes/pack-size/index.html");
  assert.match(supply.split('id="' + target.slice(1) + '"')[1].split("</section>")[0], /拆成两张订单/);
  assert.match(await read(readingTarget("#assignment", true).slice(1) + "index.html"), /领取权/);
});
