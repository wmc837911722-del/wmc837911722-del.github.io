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

function commercialClaims(copy) {
  return [
    copy.seo.description,
    copy.hero.intro,
    ...copy.services.map(({ description }) => description),
    copy.capabilitiesSection.intro,
    ...copy.capabilities.map(({ description }) => description),
    ...copy.partners.title,
    copy.partners.intro,
    copy.partners.aria,
    ...copy.partners.rows.flatMap(({ label, items }) => [
      label,
      ...items.flatMap(({ eyebrow, mark, name, note }) => [eyebrow, mark, name, note]),
    ]),
    ...copy.partners.tiles.flatMap(({ name, note }) => [name, note]),
    ...copy.caseStudy.title,
    copy.caseStudy.intro,
    copy.caseStudy.disclosure,
    ...copy.caseStudy.projects.flatMap(({ overview, contribution, summary, roleNote, facts }) => [
      overview, contribution, summary, roleNote, ...facts.map(({ value }) => value),
    ]),
    ...copy.process.title,
    ...copy.process.steps.map(({ description }) => description),
    copy.about.quote,
    copy.about.body,
    copy.header.fdeLearning,
    copy.fdeLearning.resourceName,
    copy.fdeLearning.intro,
    copy.contact.titleStart,
    copy.contact.titleEnd,
    copy.contact.body,
  ].join("\n");
}

test("Chinese case-study heading does not hard-code the project count", async () => {
  const { zh } = await loadSiteCopy();

  assert.doesNotMatch(zh.caseStudy.title.join(""), /四个/);
});

test("English case-study heading does not hard-code the project count", async () => {
  const { en } = await loadSiteCopy();

  assert.doesNotMatch(en.caseStudy.title.join(" "), /\bfour\b/i);
});

test("case studies use commercial delivery language instead of resume framing", async () => {
  const siteCopy = await loadSiteCopy();
  const publicCopy = [
    JSON.stringify(siteCopy),
    await readFile(new URL("../app/case-detail.tsx", import.meta.url), "utf8"),
    await readFile(new URL("../public/cases/ecommerce-research-agent.svg", import.meta.url), "utf8"),
    await readFile(new URL("../public/cases/enterprise-rag-mcp-assistant.svg", import.meta.url), "utf8"),
  ].join("\n");
  const careerDocumentFraming = new RegExp([
    ["简", "历"].join(""),
    ["res", "ume"].join(""),
  ].join("|"), "i");

  assert.doesNotMatch(publicCopy, careerDocumentFraming);
  assert.equal(siteCopy.zh.caseStudy.roleLabel, "DELIVERY SCOPE / 交付范围");
  assert.equal(siteCopy.en.caseStudy.roleLabel, "DELIVERY SCOPE");
  for (const project of siteCopy.zh.caseStudy.projects.slice(0, 3)) {
    assert.match(project.roleNote, /^(?:交付范围|参与范围)：/);
  }
  for (const project of siteCopy.en.caseStudy.projects.slice(0, 3)) {
    assert.match(project.roleNote, /^(?:Delivery scope|Contribution scope):/);
  }
});

test("every commercial section has useful bilingual copy and a clear next action", async () => {
  const siteCopy = await loadSiteCopy();

  for (const locale of ["zh", "en"]) {
    const copy = siteCopy[locale];
    const sectionCopy = {
      services: [copy.servicesSection.title.join(" "), ...copy.services.map(({ description }) => description)],
      capabilities: [copy.capabilitiesSection.title.join(" "), copy.capabilitiesSection.intro],
      partners: [copy.partners.title.join(" "), copy.partners.intro],
      cases: [copy.caseStudy.title.join(" "), copy.caseStudy.intro],
      process: [copy.process.title.join(" "), ...copy.process.steps.map(({ description }) => description)],
      about: [copy.about.quote, copy.about.body],
      fdeLearning: [copy.header.fdeLearning, copy.fdeLearning.intro],
      contact: [`${copy.contact.titleStart} ${copy.contact.titleEnd}`, copy.contact.body],
    };

    for (const [section, values] of Object.entries(sectionCopy)) {
      assert.ok(values.length > 0, `${locale}.${section} should contain commercial copy`);
      values.forEach((value, index) =>
        assertUsefulText(value, `${locale}.${section}[${index}]`),
      );
    }

    const nextActions = {
      header: copy.header.contact,
      hero: copy.hero.cta,
      services: copy.serviceAria,
      partners: copy.partners.tiles.find(({ kind }) => kind === "cta")?.name,
      cases: copy.caseStudy.discuss,
      fdeLearning: copy.fdeLearning.primaryCta,
      fdeLearningRepository: copy.fdeLearning.repositoryCta,
      contact: copy.contact.copyIdle,
    };

    for (const [section, action] of Object.entries(nextActions)) {
      assertUsefulText(action, `${locale}.${section} CTA`);
    }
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

test("commercial copy does not invent quantified outcomes or undisclosed clients", async () => {
  const siteCopy = await loadSiteCopy();
  const quantifiedOutcome = /\d+(?:\.\d+)?\s*(?:%|％|x\b|×|倍|万|亿|million\b|billion\b)/i;
  const unverifiedClientClaim = /服务过|合作客户|客户包括|知名客户|头部客户|世界\s*500\s*强|\bserved\b|\btrusted by\b|\bclients include\b|\bleading clients\b|\bfortune\s*500\b/i;

  for (const locale of ["zh", "en"]) {
    const copy = siteCopy[locale];
    const claims = commercialClaims(copy);

    assert.doesNotMatch(claims, quantifiedOutcome);
    assert.doesNotMatch(claims, unverifiedClientClaim);
    for (const project of copy.caseStudy.projects) {
      assert.equal("client" in project, false, `${locale}.${project.id} should not name a client`);
      assert.equal("customer" in project, false, `${locale}.${project.id} should not name a customer`);
    }
  }

  const formerPartnerIdentifiers = /宁波复能稀土新材料股份有限公司|温州橙绘科技有限公司|复能稀土|橙绘科技|中检鉴定|belling|海丽达教育|广东交通集团|万科|南京大牌档|美心西饼|安宏基|石湾牌|MPE BEDDING|物银中国|ToyCity|中国工商银行|柏瑞康|顺丰速运|橙益用车|金蝶精斗云|绘王|澳康达|健康洪梅|哈文教育|杰科|美心|金地地产|周大福|华润置地|富印集团|北京大学临床研究所|博雅生命|有黔辣|Vanke|Nanjing Impressions|Maxim['’]s Cakes|AHOKE|SHI WAN PAI|monobank|ICBC|PROCARE|SF Express|Kingdee Jingdouyun|HUION|Gemdale|Chow Tai Fook|CR Land|Fuyin Group|PUCRI|Boyalife/i;

  for (const locale of ["zh", "en"]) {
    const { partners } = siteCopy[locale];
    const rowItems = partners.rows.flatMap(({ items }) => items);
    const partnerText = JSON.stringify(partners);

    assert.equal(partners.rows.length, 3, `${locale} should have three anonymized rows`);
    assert.deepEqual(
      partners.rows.map(({ items }) => items.length),
      [8, 8, 8],
      `${locale} should have eight items in every anonymized row`,
    );
    assert.equal(
      new Set(rowItems.map(({ id }) => id)).size,
      24,
      `${locale} anonymized item ids should be unique`,
    );
    assert.equal("ribbons" in partners, false, `${locale} should not expose image ribbons`);
    assert.equal(
      partners.tiles.some(({ kind }) => kind === "brand"),
      false,
      `${locale} should not contain brand tiles`,
    );
    for (const item of [...rowItems, ...partners.tiles]) {
      assert.notEqual(item.kind, "brand", `${locale}.${item.id} should not be a brand`);
      assert.equal("logoSrc" in item, false, `${locale}.${item.id} should not load a logo`);
      assert.equal("logoAlt" in item, false, `${locale}.${item.id} should not describe a logo`);
    }
    assert.doesNotMatch(partnerText, /partner-ribbons/i);
    assert.doesNotMatch(partnerText, formerPartnerIdentifiers);
    assert.doesNotMatch(
      partnerText,
      /确认并授权公开|获准公开展示|personally confirmed|approved for public display/i,
    );
  }

  assert.doesNotMatch(
    JSON.stringify(siteCopy),
    /\bwude\b|WUDE 项目团队|WUDE project team|星洋智慧|starocean(?:wisdom)?|visual placeholder|纯视觉占位/i,
  );
  assert.match(siteCopy.zh.partners.intro, /未经相关权利方(?:事先)?书面许可/);
  assert.match(siteCopy.zh.partners.intro, /不指向或暗示任何特定企业/);
  assert.match(siteCopy.zh.partners.intro, /不代表任何企业.*推荐或背书/);
  assert.match(siteCopy.zh.partners.aria, /不指向特定企业.*品牌背书/);
  assert.match(siteCopy.en.partners.intro, /prior written permission/i);
  assert.match(siteCopy.en.partners.intro, /does not identify or imply any specific organization/i);
  assert.match(siteCopy.en.partners.intro, /does not represent any organization.*endorsement.*recommendation/i);
  assert.match(siteCopy.en.partners.aria, /no specific organization or brand endorsement is implied/i);

  for (const retiredAsset of [
    "../public/brands/partner-ribbons/banner1.webp",
    "../public/brands/partner-ribbons/banner2.webp",
    "../public/brands/partner-ribbons/banner3.webp",
  ]) {
    await assert.rejects(readFile(new URL(retiredAsset, import.meta.url)), { code: "ENOENT" });
  }
});

test("WeChat copy identifies the profile field without turning it into an address", async () => {
  const siteCopy = await loadSiteCopy();

  assert.match(siteCopy.zh.contact.wechatNote, /^微信资料所在地：瑞典 西曼兰。/);
  assert.match(siteCopy.en.contact.wechatNote, /^WeChat profile location: Västmanland, Sweden\./);
  for (const locale of ["zh", "en"]) {
    assert.doesNotMatch(
      siteCopy[locale].contact.wechatNote,
      /办公地址|现居|当前所在地|服务区域|office address|current location|service area/i,
    );
  }
});
