import assert from "node:assert/strict";

export function assertGuideSection(section, locale) {
  const zh = locale === "zh";
  assert.match(section, /aria-labelledby="fde-learning-title"/);
  assert.equal(section.match(/<h2 id="fde-learning-title">([^<]+)<\/h2>/)?.[1], zh ? "FDE 教程" : "FDE guide");
  assert.equal((section.match(/<p\b/g) ?? []).length, 1, "keep the preview to one paragraph");
  assert.match(section, zh ? /企业问答助手/ : /enterprise Q&amp;A assistant/);
  assert.doesNotMatch(section, /<(details|dl|ol|article)\b/);

  const links = [...section.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
  assert.equal(links.length, 2);
  const destinations = [
    ["https://wmc837911722-del.github.io/fde-learning/", zh ? "阅读教程" : "Read in Chinese"],
    ["https://github.com/wmc837911722-del/fde-learning/tree/main/templates", zh ? "获取模板" : "Get templates"],
  ];
  for (const [url, label] of destinations) {
    const link = links.find(([, attributes]) => attributes.includes('href="' + url + '"'));
    assert.ok(link, "missing guide destination " + url);
    const [, attributes, content] = link;
    assert.match(attributes, /target="_blank"/);
    assert.match(attributes, /rel="noopener noreferrer"/);
    assert.match(attributes, /hreflang="zh-CN"/i);
    assert.ok(content.includes(label));
    assert.match(content, zh ? /在新窗口打开/ : /Opens in a new window/);
  }
}
