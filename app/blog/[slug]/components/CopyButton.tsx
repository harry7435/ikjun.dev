"use client";

import { useEffect, useRef, useState } from "react";

export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      // 클립보드 권한이 없으면 조용히 무시
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label="코드 복사"
      className="rounded px-2 py-0.5 text-xs text-stone-300 transition-colors hover:bg-white/10 hover:text-white"
    >
      {copied ? "복사됨" : "복사"}
    </button>
  );
}
