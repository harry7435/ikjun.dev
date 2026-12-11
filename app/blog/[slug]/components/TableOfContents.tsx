"use client";

import { useEffect, useState } from "react";
import type { TocItem } from "../../lib/toc";

export default function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const els = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!els.length) return;

    // 고정 헤더 아래 기준선을 지난 마지막 소제목을 활성으로 본다.
    // IntersectionObserver 밴드 방식은 빠르게 스크롤해 소제목이 밴드를 건너뛰면 갱신되지 않는다.
    const OFFSET = 120;
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = els[0].id;
      for (const el of els) {
        if (el.getBoundingClientRect().top - OFFSET > 0) break;
        current = el.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <nav aria-label="목차" className="text-sm">
      <p className="mb-3 font-semibold text-stone-800 dark:text-gray-200">
        목차
      </p>
      <ul className="space-y-1.5 border-l border-stone-300 dark:border-gray-700">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={`-ml-px block border-l py-0.5 transition-colors ${
                item.depth === 3 ? "pl-6" : "pl-3"
              } ${
                active === item.id
                  ? "border-amber-600 font-medium text-amber-700 dark:border-amber-400 dark:text-amber-400"
                  : "border-transparent text-stone-500 hover:text-stone-800 dark:text-gray-400 dark:hover:text-gray-200"
              }`}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
