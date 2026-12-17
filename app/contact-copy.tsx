/// <reference types="vite/client" />
"use client";

import { useEffect, useState } from "react";
import type { Locale } from "./site-copy";
import { Icon } from "./portfolio";

function CopyContact({ value, locale, wechat = false }: {
  value: string; locale: Locale; wechat?: boolean;
}) {
  const [result, setResult] = useState<"idle" | "ok" | "error">("idle");
  useEffect(() => {
    if (result === "idle") return;
    const timer = window.setTimeout(() => setResult("idle"), 2200);
    return () => window.clearTimeout(timer);
  }, [result]);
  const zh = locale === "zh";
  const label = wechat ? (zh ? "微信号" : "WeChat ID") : (zh ? "邮箱" : "email");
  const action = zh ? "复制" + label : "Copy " + label;
  const status = result === "ok" ? (zh ? "已复制" : "Copied")
    : result === "error" ? (zh ? "请手动复制" : "Copy manually") : "";

  return (
    <button
      type="button"
      className={wechat ? "wechat-id" : "copy-email"}
      title={status || action}
      aria-label={action + " " + value}
      onBlur={() => setResult("idle")}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setResult("ok");
        } catch {
          setResult("error");
        }
      }}
    >
      {wechat && <><span>{label}</span><strong>{value}</strong></>}
      <Icon name={result === "ok" ? "check" : "copy"} />
      <span role="status">{status}</span>
    </button>
  );
}

export function EmailCopy({ address, locale }: { address: string; locale: Locale }) {
  return <CopyContact value={address} locale={locale} />;
}

export function WeChatID({ locale }: { locale: Locale }) {
  const account = import.meta.env.VITE_PUBLIC_WECHAT_ID?.trim();
  return account ? <CopyContact value={account} locale={locale} wechat /> : null;
}
