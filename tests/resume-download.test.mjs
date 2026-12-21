import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import test from "node:test";
import ts from "typescript";

const read = (file) => readFile(new URL("../" + file, import.meta.url));
const pdf = await read("public/fengyu-fde.pdf");
const source = ts.transpileModule((await read("app/resume-file.ts")).toString(), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const loadModule = (id) => import("data:text/javascript;base64," + Buffer.from(source).toString("base64") + "#" + id);

test("the public file is linearized, small and identical in the Pages output", async () => {
  assert.match(pdf.subarray(0, 512).toString("latin1"), /\/Linearized/);
  assert.ok(pdf.length > 0 && pdf.length < 210_000);
  assert.deepEqual(await read("dist-github-pages/fengyu-fde.pdf"), pdf);
});

test("a slow request is shared and the completed PDF is reused by both links", async (t) => {
  const { loadResume } = await loadModule("parallel");
  let deliver;
  const waiting = new Promise(resolve => { deliver = resolve; });
  const get = t.mock.method(globalThis, "fetch", (url) => {
    assert.equal(url, "/fengyu-fde.pdf");
    return waiting;
  });
  const first = loadResume();
  const second = loadResume();
  assert.equal(first, second);
  deliver(new Response(pdf));
  const result = await first;
  assert.equal(result.type, "application/pdf");
  assert.deepEqual(Buffer.from(await result.arrayBuffer()), pdf);
  assert.equal(await loadResume(), result);
  assert.equal(get.mock.callCount(), 1);
});

test("interruption, 404, partial response, HTML and truncation never block a retry", async (t) => {
  const { loadResume } = await loadModule("retry");
  const replies = [
    () => Promise.reject(new Error("Network error")),
    () => new Response(null, { status: 404 }),
    () => new Response(pdf, { status: 206 }),
    () => new Response("<html>error</html>"),
    () => new Response(pdf.subarray(0, Math.floor(pdf.length / 2))),
    () => new Response(pdf),
  ];
  t.mock.method(globalThis, "fetch", async () => replies.shift()());
  for (let i = 0; i < 5; i++) await assert.rejects(loadResume());
  assert.equal((await loadResume()).size, pdf.length);
});

test("preload uses the native download URL and respects mobile data saving and non-home pages", async () => {
  const html = (await read("dist-github-pages/index.html")).toString();
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(([, body]) => body.includes("anchor.href"))?.[1];
  assert.ok(script);
  const href = html.match(/<a [^>]*href="([^"]+)" download/)?.[1];
  for (const [home, connection, count] of [[true, {}, 1], [false, {}, 0], [true, {saveData:true}, 0], [true, {effectiveType:"slow-2g"}, 0]]) {
    const links = [];
    runInNewContext(script, {navigator:{connection},document:{
      querySelector: () => home ? {href} : null,
      createElement: () => ({}),
      head: {appendChild: element => links.push(element)},
    }});
    assert.equal(links.length, count);
    if (count) {
      assert.equal(links[0].as, "fetch");
      assert.equal(links[0].fetchPriority, "low");
      assert.equal(links[0].href, "/fengyu-fde.pdf");
    }
  }
});

test("focus, pointer and scheduled warmups respect data saving, but clicks still download", async (t) => {
  const component = (await read("app/resume-download.tsx")).toString();
  for (const trigger of ["onFocus={warmResume}", "onPointerEnter={warmResume}", "setTimeout(warmResume"]) {
    assert.ok(component.includes(trigger));
  }
  const get = t.mock.method(globalThis, "fetch", async () => new Response(pdf));
  const original = Object.getOwnPropertyDescriptor(navigator, "connection");
  t.after(() => {
    if (original) Object.defineProperty(navigator, "connection", original);
    else delete navigator.connection;
  });
  for (const [index, connection] of [{saveData:true}, {effectiveType:"slow-2g"}, {effectiveType:"2g"}, {effectiveType:"4g"}].entries()) {
    Object.defineProperty(navigator, "connection", {configurable:true, value:connection});
    const { warmResume, loadResume } = await loadModule("focus-" + index);
    warmResume();
    assert.equal(get.mock.callCount(), index + Number(connection.effectiveType === "4g"));
    assert.equal((await loadResume()).size, pdf.length);
    assert.equal(get.mock.callCount(), index + 1);
  }
});
