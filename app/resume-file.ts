export const resumePath = "/fengyu-fde.pdf";
let pending: Promise<Blob> | undefined;

// Both links share one request per page. An interrupted transfer must not be
// cached as a successful download, and the next click must allow a retry.
export function loadResume() {
  if (pending) return pending;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  pending = fetch(resumePath, { signal: controller.signal, priority: "low" })
    .then(async (response) => {
      if (response.status !== 200) throw new Error("Resume unavailable");
      const pdf = await response.blob();
      if ((await pdf.slice(0, 5).text()) !== "%PDF-" ||
          !(await pdf.slice(-1024).text()).includes("%%EOF")) {
        throw new Error("Incomplete resume");
      }
      return pdf.slice(0, pdf.size, "application/pdf");
    })
    .catch((error) => {
      pending = undefined;
      throw error;
    })
    .finally(() => clearTimeout(timer));
  return pending;
}

export function warmResume() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (connection?.saveData || connection?.effectiveType?.includes("2g")) return;
  if (!globalThis.fetch || !globalThis.AbortController) return;
  void loadResume().catch(() => { /* Keep the native link usable. */ });
}
