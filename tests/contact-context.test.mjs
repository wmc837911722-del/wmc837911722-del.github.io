import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../app/contact-context.ts", import.meta.url), "utf8");
const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { restoreInitialContactAnchor } = await import("data:text/javascript;base64," + Buffer.from(output).toString("base64"));
test("initial contact fragment is restored after layout without overriding newer navigation or user scrolling", () => {
  const initialUrl = "https://wmc837911722-del.github.io/?case=enterprise-rag-mcp-assistant#contact";
  const calls = [];
  const oldWindow = globalThis.window;
  const oldDocument = globalThis.document;
  globalThis.window = { location: { href: initialUrl, hash: "#contact" }, scrollY: 0 };
  globalThis.document = { getElementById: (id) => ({
    scrollIntoView: (options) => calls.push([id, "scroll", options]),
    focus: (options) => calls.push([id, "focus", options]),
  }) };
  try {
    restoreInitialContactAnchor(initialUrl);
    assert.deepEqual(calls, [
      ["contact", "scroll", { behavior: "instant", block: "start" }],
      ["contact-title", "focus", { preventScroll: true }],
    ]);
    calls.length = 0;
    window.scrollY = 282;
    restoreInitialContactAnchor(initialUrl);
    assert.equal(calls.length, 2, "partial native smooth scrolling must still reach contact");
    calls.length = 0;
    restoreInitialContactAnchor(initialUrl, true);
    window.scrollY = 0;
    window.location.href = "https://wmc837911722-del.github.io/#services";
    restoreInitialContactAnchor(initialUrl);
    window.location.href = initialUrl;
    window.location.hash = "";
    restoreInitialContactAnchor(initialUrl);
    assert.deepEqual(calls, []);
  } finally {
    if (oldWindow === undefined) delete globalThis.window; else globalThis.window = oldWindow;
    if (oldDocument === undefined) delete globalThis.document; else globalThis.document = oldDocument;
  }
});

test("homepage renders early selected work, direct guide links, and hiring contact links", async () => {
  for (const path of ["index.html", "en/index.html"]) {
    const html = await readFile(new URL(`../dist-github-pages/${path}`, import.meta.url), "utf8");
    assert.ok(html.indexOf('id="featured-work"') < html.indexOf('id="experience"'));
    assert.equal((html.match(/class="featured-work-card"/g) ?? []).length, 4);
    assert.match(html, /href="#featured-work"/);
    const experience = html.match(/<section[^>]*id="experience"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(experience);
    const roles = [...experience.matchAll(/<h3>([^<]+)<\/h3>/g)].map((match) => match[1]);
    const en = path.startsWith("en/");
    assert.deepEqual(roles, en
      ? ["Vibe Coding Engineer", "Java Full-Stack &amp; AI Application Engineer"]
      : ["Vibe Coding 工程师", "Java 全栈 &amp; AI 应用开发工程师"]);
    assert.ok(experience.includes(en ? "<h2>Experience</h2>" : "<h2>工作经历</h2>"));
    const dates = [...experience.replaceAll("<!-- -->", "").matchAll(/<span>([^<]+)<\/span>/g)]
      .map((match) => match[1]);
    assert.deepEqual(dates, [en ? "2025.08 – Present" : "2025.08 – 至今", "2024.09 – 2025.07"]);
    const currentRole = experience.split("</li>")[0];
    assert.ok(currentRole.includes("AGENTS.md"));
    assert.ok(currentRole.includes(en ? "shared AI skills" : "项目级 Skill"));
    assert.ok(currentRole.includes(en ? "engineering rules" : "项目宪法"));
    assert.match(html, /href="\/fengyu-fde\.pdf" download/);
    assert.match(html, /DeepSeek Bot/);
    assert.match(html, /Vibe Coding/);
    assert.equal((html.split("<dialog")[0].match(/内网已上线|Live on intranet/g) ?? []).length, 2);
    for (const art of ["bot", "scm", "crm", "arena"]) {
      assert.ok(html.includes(`id="project-${art}"`));
      assert.ok(html.includes(`/art/${art}.svg`));
      const svg = await readFile(new URL(`../dist-github-pages/art/${art}.svg`, import.meta.url), "utf8");
      assert.doesNotMatch(svg, /<script|<foreignObject/i);
    }
    const pdf = await readFile(new URL("../dist-github-pages/fengyu-fde.pdf", import.meta.url));
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
    assert.match(html, /class="fde-learning-actions"/);
    assert.doesNotMatch(html, /class="fde-learning-details"/);
    assert.doesNotMatch(html, /contact-brief|partner-ribbon|[?&](service|case)=|合作方式/);
    const emails = [...html.matchAll(/href="mailto:[^"]+\?subject=([^"]+)"/g)];
    assert.equal(emails.length, 2);
    for (const [, subject] of emails) {
      assert.match(decodeURIComponent(subject), en ? /FDE interview/ : /FDE 岗位/);
      assert.doesNotMatch(subject, /body=/);
    }
  }
});
