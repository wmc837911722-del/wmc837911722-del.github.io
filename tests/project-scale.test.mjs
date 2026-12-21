import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

for (const lang of ["zh", "en"]) {
  test(lang + " static hero links real aggregate scale to the three anonymized case notes", async () => {
    const root = new URL("../dist-github-pages/", import.meta.url);
    const html = await readFile(new URL(lang === "zh" ? "index.html" : "en/index.html", root), "utf8");
    const hero = html.match(/<section[^>]+id="top"[^>]*>(.*?)<\/section>/s)?.[1];
    assert.ok(hero?.includes("FDE"));
    const entries = [...hero.matchAll(/<a href="\/field-notes\/([^"]+)"[^>]*><strong>([^<]+)<\/strong><span>([^<]+)<\/span>/g)];
    assert.deepEqual(entries.map(([, href]) => href), ["pack-size/#demo", "customer-handover/#demo", "live-schedule/"]);
    assert.deepEqual(entries.map(([, , number]) => number), lang === "zh" ? ["约 800 家", "约 20 名", "约 1 万名"] : ["≈800", "≈20", "≈10,000"]);
    assert.deepEqual(entries.map(([, , , label]) => label), lang === "zh" ? ["供应链覆盖门店", "CRM 销售用户", "赛事参与者"] : ["Stores served", "CRM sales users", "Participants"]);
    assert.doesNotMatch(hero, /5,000|120 个品牌|日活|月活|DAU|MAU|ticker-track/i);
    assert.match(html, /id="project-scm".*id="project-crm".*id="project-arena".*id="project-bot"/s);
    assert.doesNotMatch(html, /瑞典|西曼兰|Sweden|Västmanland|budget range|项目合作|承接项目|[?&]service=/i);
    assert.equal((html.match(/href="\/fengyu-fde\.pdf" download/g) || []).length, 2);
  });
}
