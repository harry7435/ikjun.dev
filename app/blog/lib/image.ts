/** `assets/x.png`, `./assets/x.png` → `/blog/assets/x.png`. 그 외(외부 URL 등)는 그대로. */
export function resolveImageSrc(src: string): string {
  const m = /^(?:\.\/)?assets\/(.+)$/.exec(src);
  return m ? `/blog/assets/${m[1]}` : src;
}

/** alt가 캡션으로 쓸 만한 문장인가(파일명·붙여넣기 기본값이면 false). */
export function isCaptionAlt(alt: string | undefined): boolean {
  const a = (alt ?? "").trim();
  if (!a) return false;
  if (/\.(png|jpe?g|gif|webp|svg|avif|bmp)$/i.test(a)) return false;
  if (/^pasted image/i.test(a)) return false;
  return true;
}
