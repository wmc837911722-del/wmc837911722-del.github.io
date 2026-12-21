export const resumePath = "/fengyu-fde.pdf";
type Transfer = { chunks: Uint8Array<ArrayBuffer>[]; received: number; total: number; tag: string };
type Progress = (percent: number, retry: boolean) => void;
class InvalidFile extends Error {}

let pending: Promise<Blob> | undefined;
let partial: Transfer | undefined;
let saving: Promise<Blob> | undefined;
let retrying = false;
const listeners = new Set<Progress>();

function percent(data?: Transfer) {
  return data?.total ? Math.min(99, Math.floor(data.received * 100 / data.total)) : 0;
}

async function transfer() {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  function resetTimeout() {
    clearTimeout(timer);
    timer = setTimeout(() => controller.abort(), 10000);
  }

  // Keep only known bytes of one version. Never splice two different editions.
  const saved = partial;
  try {
    resetTimeout();
    const response = await fetch(resumePath, {
      signal: controller.signal, priority: "low",
      ...(saved && {
        cache: "no-store",
        headers: { Range: `bytes=${saved.received}-`, "If-Range": saved.tag },
      }),
    });
    const headers = response.headers;
    const tag = headers.get("etag") || "";
    const encoded = headers.has("content-encoding") && headers.get("content-encoding") !== "identity";
    let data: Transfer;
    if (response.status === 200) {
      partial = undefined;
      // The server ignored Range or the PDF changed. Start from byte zero.
      const length = encoded ? 0 : Number(headers.get("content-length"));
      data = { chunks: [], received: 0, total: Number.isSafeInteger(length) && length > 0 ? length : 0, tag };
    } else if (response.status === 206 && saved && !encoded && saved.tag === tag &&
      headers.get("content-range") === `bytes ${saved.received}-${saved.total - 1}/${saved.total}`) {
      data = saved;
    } else {
      throw new InvalidFile("Unexpected response or mismatched range");
    }

    const reader = response.body?.getReader();
    if (!reader) throw new InvalidFile("Empty response");
    try {
      while (true) {
        resetTimeout();
        const { done, value } = await reader.read();
        if (done) break;
        data.received += value.byteLength;
        if (data.total && data.received > data.total) throw new InvalidFile("Excess bytes");
        data.chunks.push(value);
        for (const update of listeners) update(percent(data), retrying);
        if (data.received > 0 && data.received < data.total && /^"[^"]+"$/.test(data.tag)) partial = data;
        else partial = undefined;
      }
    } finally {
      reader.releaseLock();
    }
    if (data.total && data.received < data.total) throw new Error("Transfer interrupted");
    const pdf = new Blob(data.chunks, { type: "application/pdf" });
    if ((await pdf.slice(0, 5).text()) !== "%PDF-" ||
        !(await pdf.slice(-1024).text()).includes("%%EOF")) {
      throw new InvalidFile("Incomplete resume");
    }
    return pdf;
  } catch (error) {
    if (error instanceof InvalidFile) partial = undefined;
    controller.abort();
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

// A warmup and all download buttons share one in-flight or validated PDF.
export function loadResume() {
  return pending ??= transfer().catch((error) => {
    pending = undefined;
    throw error;
  });
}

// Only explicit downloads can retry. Both buttons share one save action.
export async function downloadResume(report: Progress, save?: (pdf: Blob) => void) {
  listeners.add(report);
  try {
    report(percent(partial), retrying);
    saving ??= loadResume()
      .catch((error) => {
        if (error instanceof InvalidFile) throw error;
        retrying = true;
        for (const update of listeners) update(percent(partial), true);
        return loadResume();
      })
      .then((pdf) => {
        save?.(pdf);
        return pdf;
      })
      .finally(() => {
        retrying = false;
        saving = undefined;
      });
    return await saving;
  } finally {
    listeners.delete(report);
  }
}

export function warmResume() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (connection?.saveData || connection?.effectiveType?.includes("2g")) return;
  if (!globalThis.fetch || !globalThis.AbortController) return;
  void loadResume().catch(() => { /* Keep the native link usable. */ });
}
