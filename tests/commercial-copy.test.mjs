import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const sourceUrl = new URL("../app/site-copy.ts", import.meta.url);

async function loadSiteCopy() {
  const source = await readFile(sourceUrl, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(output).toString("base64")}`;
  return (await import(moduleUrl)).siteCopy;
}

function assertUsefulText(value, label) {
  assert.equal(typeof value, "string", `${label} should be text`);
  assert.ok(value.trim().length >= 2, `${label} should not be empty`);
}

test("Chinese case-study heading does not hard-code the project count", async () => {
  const { zh } = await loadSiteCopy();

  assert.doesNotMatch(zh.caseStudy.title.join(""), /四个/);
});

test("English case-study heading does not hard-code the project count", async () => {
  const { en } = await loadSiteCopy();

  assert.doesNotMatch(en.caseStudy.title.join(" "), /\bfour\b/i);
});

test("case studies retain individual scope and contribution", async () => {
  const siteCopy = await loadSiteCopy();
  assert.equal(siteCopy.zh.caseStudy.roleLabel, "DELIVERY SCOPE / 交付范围");
  assert.equal(siteCopy.en.caseStudy.roleLabel, "DELIVERY SCOPE");
  for (const project of siteCopy.zh.caseStudy.projects.slice(0, 3)) {
    assert.match(project.roleNote, /^(?:交付范围|参与范围)：/);
  }
  for (const project of siteCopy.en.caseStudy.projects.slice(0, 3)) {
    assert.match(project.roleNote, /^(?:Delivery scope|Contribution scope):/);
  }
});

test("FDE profile removes sales and intake copy from both languages", async () => {
  const copy = await loadSiteCopy();
  for (const locale of ["zh", "en"]) {
    const page = copy[locale];
    for (const key of ["services", "partners", "ticker", "process", "capabilities"]) {
      assert.ok(!(key in page));
    }
    assert.match(page.seo.title, /FDE/);
    assert.match(page.seo.description, locale === "zh" ? /全职.*FDE/ : /full-time.*FDE/);
    assert.match(page.contact.mailSubject, /FDE/);
    assert.ok(!("mailTemplate" in page.contact));
    for (const label of [page.header.caseStudy, page.caseStudy.disclosure, page.contact.emailAria]) {
      assertUsefulText(label, locale);
    }
    assert.doesNotMatch(JSON.stringify(page), /项目合作|可承接|预算范围|类似需求|project brief|start a project|delivery projects/i);
  }
});
test("FDE guide previews one practical exercise in both languages", async () => {
  const { zh, en } = await loadSiteCopy();
  for (const guide of [zh.fdeLearning, en.fdeLearning]) {
    assertUsefulText(guide.resourceName, "guide name");
    assertUsefulText(guide.newWindow, "new window announcement");
    assert.notEqual(guide.primaryCta, guide.repositoryCta);
    assert.doesNotMatch(guide.intro, /(?:就业保证|guaranteed employment|20–28)/i);
  }
  assert.match(zh.fdeLearning.intro, /企业问答助手.*访谈.*评测.*验收/);
  assert.match(en.fdeLearning.intro, /Q&A assistant.*interviews.*evaluation.*launch checks/i);
  assert.ok(zh.fdeLearning.intro.length <= 45);
  assert.ok(en.fdeLearning.intro.split(/\s+/).length <= 24);
});

test("job search copy does not invent quantified outcomes or undisclosed clients", async () => {
  const siteCopy = await loadSiteCopy();
  const quantifiedOutcome = /\d+(?:\.\d+)?\s*(?:%|％|x\b|×|倍|万|亿|million\b|billion\b)/i;
  const unverifiedClientClaim = /服务过|合作客户|客户包括|知名客户|头部客户|世界\s*500\s*强|\bserved\b|\btrusted by\b|\bclients include\b|\bleading clients\b|\bfortune\s*500\b/i;

  for (const locale of ["zh", "en"]) {
    const copy = siteCopy[locale];
    const claims = [copy.seo.description.replace("约 1 万名参赛者", ""), copy.caseStudy.intro, copy.contact.mailSubject].join(" ");

    assert.doesNotMatch(claims, quantifiedOutcome);
    assert.doesNotMatch(claims, unverifiedClientClaim);
    for (const project of copy.caseStudy.projects) {
      assert.equal("client" in project, false, `${locale}.${project.id} should not name a client`);
      assert.equal("customer" in project, false, `${locale}.${project.id} should not name a customer`);
    }
  }

  const formerPartnerIdentifiers = /宁波复能稀土新材料股份有限公司|温州橙绘科技有限公司|复能稀土|橙绘科技|中检鉴定|belling|海丽达教育|广东交通集团|万科|南京大牌档|美心西饼|安宏基|石湾牌|MPE BEDDING|物银中国|ToyCity|中国工商银行|柏瑞康|顺丰速运|橙益用车|金蝶精斗云|绘王|澳康达|健康洪梅|哈文教育|杰科|美心|金地地产|周大福|华润置地|富印集团|北京大学临床研究所|博雅生命|有黔辣|Vanke|Nanjing Impressions|Maxim['’]s Cakes|AHOKE|SHI WAN PAI|monobank|ICBC|PROCARE|SF Express|Kingdee Jingdouyun|HUION|Gemdale|Chow Tai Fook|CR Land|Fuyin Group|PUCRI|Boyalife/i;

  assert.doesNotMatch(JSON.stringify(siteCopy), formerPartnerIdentifiers);
  assert.doesNotMatch(JSON.stringify(siteCopy), /瑞典|Västmanland|Sweden|partner-ribbons/i);
});
