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

const offset = 130897;
const etag = '"edition-1"';
const fullHeaders = { "content-length": String(pdf.length), etag };
const rangeHeaders = {
  "content-range": `bytes ${offset}-${pdf.length - 1}/${pdf.length}`,
  "content-length": String(pdf.length - offset), etag,
};

function interrupted(headers = fullHeaders) {
  let first = true;
  return new Response(new ReadableStream({
    pull(controller) {
      if (!first) return controller.error(new TypeError("network lost"));
      first = false;
      controller.enqueue(pdf.subarray(0, offset));
    },
  }), { headers });
}

test("one click resumes a broken stream at the exact byte with a strong validator", async (t) => {
  const { downloadResume, loadResume } = await loadModule("range");
  const updates = [];
  const get = t.mock.method(globalThis, "fetch", async (_, options) => {
    if (!options.headers) return interrupted();
    assert.equal(options.headers.Range, `bytes=${offset}-`);
    assert.equal(options.headers["If-Range"], etag);
    return new Response(pdf.subarray(offset), { status: 206, headers: rangeHeaders });
  });
  const result = await downloadResume((value, retry) => updates.push([value, retry]));
  assert.ok(updates.some(([value, retry]) => value === Math.floor(offset * 100 / pdf.length) && retry));
  assert.deepEqual(Buffer.from(await result.arrayBuffer()), pdf);
  assert.equal(await loadResume(), result);
  assert.equal(get.mock.callCount(), 2);
});

test("a replaced file starts from scratch and a bad range or changed entity is never spliced", async (t) => {
  for (const [id, headers] of [["changed", { ...rangeHeaders, etag: '"edition-2"' }],
    ["wrong", { ...rangeHeaders, "content-range": "bytes 5-8/9" }],
    ["ignored", null]]) {
    const { loadResume, downloadResume } = await loadModule(id);
    const replacement = Buffer.from("%PDF-1.7\nreplacement\n%%EOF");
    const mock = t.mock.method(globalThis, "fetch", async (_, options) => {
      if (!options.headers) return interrupted();
      if (headers) return new Response(pdf.subarray(offset), { status: 206, headers });
      return new Response(replacement, { headers: { etag: '"edition-2"' } });
    });
    const result = downloadResume(() => {});
    if (headers) {
      await assert.rejects(result);
      mock.mock.mockImplementation(async (_, options) => {
        assert.equal(options.headers, undefined);
        return new Response(replacement);
      });
      assert.equal((await loadResume()).size, replacement.length);
    } else assert.deepEqual(Buffer.from(await (await result).arrayBuffer()), replacement);
    mock.mock.restore();
  }
});

test("no unvalidated range, no passive loop and only one automatic retry per click", async (t) => {
  const { loadResume, downloadResume } = await loadModule("bounded");
  const get = t.mock.method(globalThis, "fetch", async (_, options) => {
    assert.equal(options.headers, undefined);
    return interrupted({ ...fullHeaders, etag: 'W/"weak"' });
  });
  await assert.rejects(loadResume());
  assert.equal(get.mock.callCount(), 1);
  await assert.rejects(downloadResume(() => {}));
  assert.equal(get.mock.callCount(), 3);
});

test("a connection that stops responding is retried without waiting for a second click", async (t) => {
  const { downloadResume } = await loadModule("timeout");
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const get = t.mock.method(globalThis, "fetch", (_, { signal }) => new Promise((_, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason));
  }));
  const result = downloadResume(() => {});
  get.mock.mockImplementation(async () => new Response(pdf));
  t.mock.timers.tick(10001);
  assert.equal((await result).size, pdf.length);
  assert.equal(get.mock.callCount(), 2);
});

test("a second disconnection before the first range byte preserves the original offset", async (t) => {
  const { loadResume, downloadResume } = await loadModule("twice-interrupted");
  const ranges = [];
  t.mock.method(globalThis, "fetch", async (_, options) => {
    ranges.push(options.headers?.Range);
    if (ranges.length === 1) return interrupted();
    if (ranges.length === 2) return new Response(new ReadableStream({
      start(controller) { controller.error(new TypeError("network lost again")); },
    }), { status: 206, headers: rangeHeaders });
    return new Response(pdf.subarray(offset), { status: 206, headers: rangeHeaders });
  });
  await assert.rejects(loadResume());
  const result = await downloadResume(() => {});
  assert.deepEqual(ranges, [undefined, `bytes=${offset}-`, `bytes=${offset}-`]);
  assert.deepEqual(Buffer.from(await result.arrayBuffer()), pdf);
});

test("overlapping buttons share one save, a later click can save again", async (t) => {
  const { downloadResume } = await loadModule("one-save");
  const get = t.mock.method(globalThis, "fetch", async () => new Response(pdf));
  const save = t.mock.fn();
  const click = () => downloadResume(() => {}, save);
  await Promise.all([click(), click()]);
  assert.equal(save.mock.callCount(), 1);
  await click();
  assert.equal(save.mock.callCount(), 2);
  assert.equal(get.mock.callCount(), 1);
});
