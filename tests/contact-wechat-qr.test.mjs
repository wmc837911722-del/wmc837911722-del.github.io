import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";

const projectRoot = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, projectRoot), "utf8");

function contactSection(page) {
  const start = page.indexOf('<section className="contact" id="contact">');
  const end = page.indexOf("</section>", start);

  assert.notEqual(start, -1, "expected the contact section");
  assert.notEqual(end, -1, "expected the contact section to close");
  return page.slice(start, end);
}

test("contact copy identifies the QR as a personal WeChat contact without mislabeling profile region", async () => {
  const copy = await read("app/site-copy.ts");

  for (const key of ["wechatLabel", "wechatTitle", "wechatNote", "wechatImageAlt"]) {
    assert.equal(
      (copy.match(new RegExp(`${key}:`, "g")) ?? []).length,
      2,
      `expected ${key} in both locale dictionaries`,
    );
  }

  assert.match(copy, /wechatLabel:\s*"[^"]*微信[^"]*"/);
  assert.match(copy, /wechatTitle:\s*"扫码添加个人微信"/);
  assert.match(copy, /wechatNote:\s*"[^"]*(?:微信|扫码)[^"]*"/);
  assert.match(copy, /wechatImageAlt:\s*"[^"]*风雨[^"]*微信二维码[^"]*"/);

  assert.match(copy, /wechatLabel:\s*"[^"]*WECHAT[^"]*"/i);
  assert.match(copy, /wechatTitle:\s*"[^"]*WeChat[^"]*"/i);
  assert.match(copy, /wechatNote:\s*"[^"]*(?:scan|WeChat)[^"]*"/i);
  assert.match(
    copy,
    /wechatImageAlt:\s*"[^"]*WeChat QR code[^"]*Fengyu[^"]*"/i,
  );
  assert.doesNotMatch(copy, /显示名为|display name is/i);
  assert.doesNotMatch(copy, /微信资料所在地|瑞典|西曼兰/);
  assert.doesNotMatch(copy, /WeChat profile location|Västmanland|Sweden/i);
});

test("contact section renders one self-hosted, accessible and lazy WeChat QR image while retaining both emails", async () => {
  const page = await read("app/home.tsx");
  const contact = contactSection(page);
  const imageTag = contact.match(
    /<img\b(?=[^>]*className="contact-wechat-qr")[^>]*>/s,
  )?.[0];

  assert.ok(imageTag, "expected a WeChat QR image in the contact section");
  assert.match(imageTag, /src="(\/contact\/[a-z0-9-]+\.(?:avif|jpe?g|png|webp))"/i);
  assert.match(imageTag, /alt=\{copy\.contact\.wechatImageAlt\}/);
  assert.match(imageTag, /loading="lazy"/);
  assert.match(imageTag, /decoding="async"/);

  const width = Number(imageTag.match(/width=\{(\d+)\}/)?.[1]);
  const height = Number(imageTag.match(/height=\{(\d+)\}/)?.[1]);
  assert.ok(width >= 256, "QR intrinsic width should be explicitly declared");
  assert.ok(height >= 256, "QR intrinsic height should be explicitly declared");
  assert.equal(width, 752, "use the intrinsic width of the contact code");
  assert.equal(height, width, "only the square code is displayed, without a profile card");

  const source = imageTag.match(/src="([^"]+)"/)?.[1];
  assert.ok(source, "expected a literal local QR source");
  assert.match(source, /^\/contact\//);
  assert.doesNotMatch(source, /^(?:https?:)?\/\//i);
  const asset = await stat(new URL(`public${source}`, projectRoot));
  assert.ok(asset.isFile(), `${source} should resolve to a self-hosted image`);
  const jpeg = await readFile(new URL(`public${source}`, projectRoot));
  const frame = jpeg.indexOf(Buffer.from([0xff, 0xc0]));
  assert.ok(frame > 0, "expected a baseline JPEG");
  assert.equal(jpeg.readUInt16BE(frame + 5), height);
  assert.equal(jpeg.readUInt16BE(frame + 7), width);

  assert.match(page, /address:\s*"837911722@qq\.com"/);
  assert.match(page, /address:\s*"wmc837911722@gmail\.com"/);
  assert.match(contact, /contactEmails\.map/);
  assert.doesNotMatch(contact, /<img\b[^>]*src=(?:"|\{["'])(?:https?:)?\/\//i);
});

test("WeChat QR layout remains recognizable without overflowing desktop or mobile contact layouts", async () => {
  const css = await read("app/globals.css");
  const wrapperRule = css.match(/\.contact-wechat\s*\{([^}]*)\}/)?.[1];
  const imageRule = css.match(/\.contact-wechat-qr\s*\{([^}]*)\}/)?.[1];

  assert.ok(wrapperRule, "expected a contact-wechat layout rule");
  assert.match(wrapperRule, /min-width:\s*0/);
  assert.match(wrapperRule, /max-width:\s*100%/);

  assert.ok(imageRule, "expected a contact-wechat-qr image rule");
  assert.match(
    imageRule,
    /width:\s*clamp\(\s*(?:1[6-9]\d|2\d\d)px\s*,[^,]+,\s*\d+px\s*\)/,
    "the QR should retain at least a 160px recognizable target size",
  );
  assert.match(imageRule, /max-width:\s*100%/);
  assert.match(imageRule, /height:\s*auto/);

  assert.match(
    css,
    /@media\s*\(max-width:\s*\d+px\)[\s\S]*?\.contact-bottom\s*\{[^}]*grid-template-columns:\s*1fr/s,
  );
  assert.doesNotMatch(
    css,
    /\.(?:contact-wechat|contact-wechat-qr)[^{]*\{[^}]*width:\s*100vw/s,
  );
});

test("public WeChat ID is a copy action and never a telephone link", async () => {
  const mirror = new URL("../dist-github-pages/", import.meta.url);
  const home = await readFile(new URL("index.html", mirror), "utf8");
  const configured = !!process.env.VITE_PUBLIC_WECHAT_ID?.trim() || home.includes('class="wechat-id"');
  const pages = [
    ["index.html", "微信号", 2],
    ["en/index.html", "WeChat ID", 2],
    ["field-notes/verification-loop/index.html", "微信号", 1],
    ["field-notes/customer-handover/index.html", "微信号", 1],
  ];
  for (const [path, label, count] of pages) {
    const html = await readFile(new URL(path, mirror), "utf8");
    const controls = [...html.matchAll(/<button[^>]*class="wechat-id"[^>]*>(.*?)<\/button>/gs)];
    assert.equal(controls.length, configured ? count : 0);
    for (const [, content] of controls) {
      assert.ok(content.includes(label));
      const id = content.match(/<strong>([^<]+)<\/strong>/)?.[1];
      assert.ok(id && home.includes("<strong>" + id + "</strong>"));
      if (process.env.VITE_PUBLIC_WECHAT_ID) assert.equal(id, process.env.VITE_PUBLIC_WECHAT_ID.trim());
    }
    assert.ok(html.includes('content="telephone=no"'));
    assert.doesNotMatch(html, /href="tel:|"telephone"\s*:/i);
  }
});
