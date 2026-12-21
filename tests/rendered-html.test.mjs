import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { assertGuideSection } from "./guide-assertions.mjs";

function sectionById(html, id) {
  const section = html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?<\\/section>`))?.[0];
  assert.ok(section, `expected #${id} section`);
  return section;
}

function assertHomeSectionOrder(html) {
  const about = html.indexOf('id="about"');
  const learning = html.indexOf('id="fde-learning"');
  const contact = html.indexOf('id="contact"');

  assert.ok(about >= 0, "expected #about section");
  assert.ok(learning > about, "expected #fde-learning after #about");
  assert.ok(contact > learning, "expected #contact after #fde-learning");
}

async function render(path = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(new URL(path, "http://localhost/"), {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the English route with an English root document", async () => {
  const response = await render("/en/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html lang="en" data-theme="dark">/);
  assert.match(html, /<main[^>]*lang="en"/);
  assert.match(html, /<title>Fengyu \| FDE Resume · Hangzhou<\/title>/);
  assert.match(html, /Forward Deployed Engineer/);
  assert.match(html, /full-time FDE role/);
  assert.doesNotMatch(html, /project brief|id="partners"|id="services"/);
  assertGuideSection(sectionById(html, "fde-learning"), "en");
  assertHomeSectionOrder(html);
  assert.doesNotMatch(html, /\bwude\b/i);
  assert.doesNotMatch(html, /document\.documentElement\.lang\s*=/);
});

test("server-renders the complete FDE portfolio", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html lang="zh-CN" data-theme="dark">/);
  assert.match(html, /<title>风雨｜杭州 FDE 求职简历 · 企业 AI 应用<\/title>/);
  assert.match(html, /你好，我是/);
  assert.match(html, /id="experience"/);
  assert.doesNotMatch(html, /id="services"|id="partners"|partner-ribbon|合作方式/);
  assert.match(html, /全职 FDE/);
  assertGuideSection(sectionById(html, "fde-learning"), "zh");
  assertHomeSectionOrder(html);
  assert.doesNotMatch(html, /\bwude\b/i);
  assert.doesNotMatch(html, /星洋智慧|starocean(?:wisdom)?|VISUAL PLACEHOLDER|纯视觉占位/i);
  assert.match(html, /id="case-study"/);
  assert.match(html, /室内设计 AI 出图与工作流平台/);
  assert.match(html, /电商选品与内容自动化 Agent/);
  assert.match(html, /复能助手：企业级 RAG \+ MCP Agent/);
  assert.match(html, /大白 AI 心理健康平台/);
  assert.match(html, /工业合规知识平台/);
  assert.match(html, /智能 SRE 运维助手/);
  assert.match(html, /生成式内容调度平台/);
  assert.equal((html.match(/data-case-id=/g) ?? []).length, 7);
  assert.doesNotMatch(html, /system-case-cta|预算范围|接单/);
  assert.equal((html.match(/>项目主导者</g) ?? []).length, 4);
  assert.match(html, />独立全栈开发</);
  assert.match(html, />独立开发</);
  assert.match(html, />全栈开发 \/ AI 应用开发</);
  assert.doesNotMatch(html, /团队项目参与者|风雨确认参与/);
  assert.doesNotMatch(html, /具体职责(?:边界)?、(?:参与)?周期与量化结果(?:尚)?未公开/);
  assert.doesNotMatch(html, /wude-case-details/);
  assert.doesNotMatch(html, /cs-wude\.github\.io|github\.com\/CS-wude/i);
  assert.doesNotMatch(html, /id="process"/);
  assert.match(html, /id="about"/);
  assert.match(html, /id="contact"/);
  assert.match(html, /发送职位介绍/);
  assert.match(html, /我是风雨，前沿部署工程师/);
  assert.match(html, /class="preference-control language-control"/);
  assert.match(html, /class="preference-control theme-control"/);
  assert.doesNotMatch(html, /FENGYU|Feng Yu/);
  assert.doesNotMatch(html, /This page couldn.t load|id="__next_error__"/i);
  assert.doesNotMatch(html, /codex-preview/);
});

test("scroll progress uses native CSS and respects motion preferences", async () => {
  const page = await readFile(new URL("../app/home.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/portfolio.css", import.meta.url), "utf8");
  assert.doesNotMatch(page, /import\(["']gsap/);
  assert.match(css, /animation-timeline: scroll\(root\)/);
  assert.match(css, /prefers-reduced-motion:\s*no-preference/);
});
