import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const portfolio = readFileSync(new URL("../app/portfolio.css", import.meta.url), "utf8");
const page = readFileSync(new URL("../app/home.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const copy = readFileSync(new URL("../app/site-copy.ts", import.meta.url), "utf8");
const seo = readFileSync(new URL("../app/seo.ts", import.meta.url), "utf8");
const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");

test("the new hero and direct case links replace the sales funnel", () => {
  assert.doesNotMatch(page, /contactPath|service-card|contact-brief|className="cooperation"|partner-ribbon/);
  assert.doesNotMatch(css, /\.service-card|\.partner-ribbon|\.ticker-group/);
  assert.match(page, /<ResumeDownload locale=\{locale\} primary/);
  assert.match(page, /<Reach locale=\{locale\}/);
});
test("the greeting uses local display fonts and has a mobile size", () => {
  assert.match(portfolio, /sign\.woff2/);
  assert.match(portfolio, /ink\.woff2/);
  assert.match(portfolio, /@media\s*\(max-width:\s*750px\)[\s\S]*?h1\.hello/);
});

test("contact section exposes both direct email links", () => {
  assert.match(page, /address: "837911722@qq\.com"/);
  assert.match(page, /address: "wmc837911722@gmail\.com"/);
  assert.match(page, /href={`mailto:\$\{address\}\?subject=/);
});

test("FDE learning guide is a semantic, ordered section between about and contact", () => {
  const aboutStart = page.indexOf('<section className="about" id="about">');
  const learningStart = page.indexOf(
    '<section className="section fde-learning" id="fde-learning" aria-labelledby="fde-learning-title">',
  );
  const contactStart = page.indexOf('<section className="contact" id="contact">');
  const learning = page.slice(learningStart, contactStart);
  const contact = page.slice(contactStart, page.indexOf("</section>", contactStart));

  assert.notEqual(aboutStart, -1, "expected the about section");
  assert.notEqual(learningStart, -1, "expected the FDE learning section");
  assert.notEqual(contactStart, -1, "expected the contact section");
  assert.ok(
    aboutStart < learningStart && learningStart < contactStart,
    "expected about < FDE learning < contact in document order",
  );
  assert.match(page, /<a href="#fde-learning">\{copy\.header\.fdeLearning\}<\/a>/);
  assert.match(learning, /<h2 id="fde-learning-title">/);
  assert.match(learning, /aria-labelledby="fde-learning-title"/);
  assert.match(contact, /id="contact-title"/);
  assert.match(learning, /<p className="fde-learning-intro">\{copy\.fdeLearning\.intro\}<\/p>/);
  assert.doesNotMatch(learning, /<(details|article|dl|ol)\b/);
});

test("FDE learning guide exposes two accurate, safe and responsive external actions", () => {
  const learningStart = page.indexOf(
    '<section className="section fde-learning" id="fde-learning"',
  );
  const contactStart = page.indexOf('<section className="contact" id="contact">');
  const learning = page.slice(learningStart, contactStart);
  const links = learning.match(/<a\s+[\s\S]*?>/g) ?? [];
  const primaryOrigin = seo.match(
    /export const PRIMARY_SITE_URL = "([^"]+)"/,
  )?.[1];
  const githubProfile = seo.match(
    /export const GITHUB_PROFILE_URL = "([^"]+)"/,
  )?.[1];
  const linkRule = portfolio.match(/\.text-action\s*\{([^}]*min-height:[^}]*)\}/)?.[1];
  const minHeight = Number(linkRule?.match(/min-height:\s*([\d.]+)px/)?.[1]);

  assert.equal(primaryOrigin, "https://wmc837911722-del.github.io");
  assert.equal(githubProfile, "https://github.com/wmc837911722-del");
  assert.match(
    seo,
    /export const FDE_LEARNING_URL = `\$\{PRIMARY_SITE_URL\}\/fde-learning\/`/,
  );
  assert.match(
    seo,
    /export const FDE_LEARNING_REPOSITORY_URL = `\$\{GITHUB_PROFILE_URL\}\/fde-learning`/,
  );
  assert.equal(`${primaryOrigin}/fde-learning/`, "https://wmc837911722-del.github.io/fde-learning/");
  assert.equal(`${githubProfile}/fde-learning`, "https://github.com/wmc837911722-del/fde-learning");
  assert.equal(links.length, 2, "expected one guide link and one repository link");
  assert.match(learning, /href=\{FDE_LEARNING_URL\}/);
  assert.match(learning, /href=\{FDE_TEMPLATES_URL\}/);
  for (const link of links) {
    assert.match(link, /hrefLang="zh-CN"/);
    assert.match(link, /target="_blank"/);
    assert.match(link, /rel="noopener noreferrer"/);
  }
  assert.equal(
    (learning.match(/className="sr-only">\{copy\.fdeLearning\.newWindow\}<\/span>/g) ?? []).length,
    2,
    "both links should announce that they open a new window",
  );
  assert.doesNotMatch(learning, /<button\b/);
  assert.ok(linkRule, "expected a shared FDE learning link rule");
  assert.ok(minHeight >= 44, "FDE learning links should have at least a 44px target");
  assert.equal((learning.match(/className="text-action"/g) ?? []).length, 2);
  assert.match(portfolio, /\.fde-learning-actions\s*\{[^}]*flex-wrap:\s*wrap/);
  assert.match(portfolio, /@media\s*\(max-width:\s*750px\)[\s\S]*?\.fde-learning\s*\{[^}]*grid-template-columns:\s*1fr/);
  assert.doesNotMatch(portfolio, /\.fde-learning(?:-[\w-]+)?[^{}]*\{[^}]*width:\s*100vw/);
});

test("all seven cases are complete on-site with explicit, safe actions", () => {
  assert.match(page, /<a href="#case-study">\{copy\.header\.caseStudy\}<\/a>/);
  assert.match(page, /id="case-study"/);
  assert.match(page, /href=\{casePath\(project.id\)\}/);
  for (const title of [
    "室内设计 AI 出图与工作流平台",
    "电商选品与内容自动化 Agent",
    "复能助手：企业级 RAG + MCP Agent",
    "大白 AI 心理健康平台",
    "工业合规知识平台",
    "智能 SRE 运维助手",
    "生成式内容调度平台",
  ]) {
    assert.ok(copy.includes(title));
  }
  assert.match(copy, /role: "项目主导者"/);
  assert.doesNotMatch(page, /wude-case-details/);
  for (const source of [page, copy, readme]) {
    assert.doesNotMatch(source, /cs-wude\.github\.io|github\.com\/CS-wude/i);
  }
  assert.equal((copy.match(/role: "项目主导者"/g) ?? []).length, 4);
  assert.equal((copy.match(/role: "Project lead"/g) ?? []).length, 4);
  assert.equal((copy.match(/role: "独立全栈开发"/g) ?? []).length, 1);
  assert.equal((copy.match(/role: "独立开发"/g) ?? []).length, 1);
  assert.equal((copy.match(/role: "全栈开发 \/ AI 应用开发"/g) ?? []).length, 1);
  assert.doesNotMatch(page, /project\.externalUrl|project\.externalLabel/);
  assert.doesNotMatch(copy, /团队项目参与者|Team project contributor/i);
  assert.doesNotMatch(copy, /风雨确认参与|Participation confirmed by Fengyu/i);
  assert.doesNotMatch(copy, /具体职责(?:边界)?、(?:参与)?周期与量化结果(?:尚)?未公开/);
  assert.doesNotMatch(copy, /scope, duration and measured outcomes are not publicly disclosed/i);
});

test("language and theme controls are accessible buttons with 44px targets", () => {
  assert.match(page, /className="preference-control language-control"[\s\S]*?type="button"/);
  assert.match(page, /className="preference-control theme-control"[\s\S]*?type="button"/);
  assert.match(page, /aria-pressed=\{theme === "light"\}/);
  assert.match(page, /document\.documentElement\.lang/);
  assert.match(page, /fengyu:locale:v1/);
  assert.match(page, /fengyu:theme:v1/);
  assert.match(css, /\.preference-control\s*\{[^}]*min-width:\s*44px[^}]*min-height:\s*44px/s);
  assert.match(css, /html\[data-theme="light"\]/);
});
