"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { Locale } from "./site-copy";
import { downloadResume, resumePath, warmResume } from "./resume-file";

function requestSave(pdf: Blob) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(pdf);
  link.download = "Fengyu-FDE.pdf";
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  }
}

export function ResumeDownload({ locale, primary = false, article = false }: { locale: Locale; primary?: boolean; article?: boolean }) {
  const zh = locale === "zh";
  const [state, setState] = useState<"idle" | "loading" | "sent" | "failed">("idle");
  const [progress, setProgress] = useState({ percent: 0, retry: false });
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    const timer = primary ? window.setTimeout(warmResume, 350) : undefined;
    return () => {
      mounted.current = false;
      window.clearTimeout(timer);
    };
  }, [primary]);

  async function download(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        !window.fetch || !window.AbortController || !window.ReadableStream || !URL.createObjectURL || !("download" in event.currentTarget)) return;
    event.preventDefault();
    if (state === "loading") return;
    setState("loading");
    try {
      await downloadResume((percent, retry) => {
        if (mounted.current) setProgress({ percent, retry });
      }, requestSave);
      if (!mounted.current) return;
      setState("sent");
    } catch {
      if (mounted.current) setState("failed");
    }
  }

  const loadingLabel = progress.retry
    ? (zh ? "正在重试" : "Retrying")
    : (zh ? "正在获取 PDF" : "Fetching PDF");
  return (
    <div className="resume-download">
      <a className={primary ? "fy-action strong" : "text-action"} href={resumePath} download
        onClick={download} onFocus={warmResume} onPointerEnter={warmResume} aria-busy={state === "loading"}>
        <svg className="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
        </svg>
        {state === "loading" ? (zh ? "正在下载…" : "Loading…") : (zh ? "下载简历" : "CV (中文)")}
      </a>
      {state !== "idle" && (
        <div className="resume-help">
          <span role="status">{state === "failed"
            ? (zh ? "下载中断，可重试" : "Download interrupted. Retry")
            : state === "loading" ? loadingLabel : (zh ? "已请求保存" : "Save requested")}</span>
          {state === "loading" && progress.percent > 0 && <span>{progress.percent}%</span>}
          <a href={resumePath} target="_blank" rel="noopener noreferrer">{zh ? "直接打开 PDF" : "Open PDF"}</a>
          {!article && <button type="button" onClick={() => window.print()}>{zh ? "打印简版" : "Print summary"}</button>}
        </div>
      )}
    </div>
  );
}
