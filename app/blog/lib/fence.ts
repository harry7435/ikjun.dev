/**
 * 마크다운에서 펜스 코드블록(``` / ~~~) 바깥 줄만 돌려준다. 펜스 안은 빈 줄로 대체해 줄 번호를 유지한다.
 */
export function maskFencedCode(markdown: string): string[] {
  const lines = markdown.split(/\r?\n/);
  let fenceChar = "";
  let fenceLen = 0;
  return lines.map((line) => {
    const m = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (fenceChar) {
      if (m && m[1][0] === fenceChar && m[1].length >= fenceLen) {
        fenceChar = "";
        fenceLen = 0;
      }
      return "";
    }
    if (m) {
      fenceChar = m[1][0];
      fenceLen = m[1].length;
      return "";
    }
    return line;
  });
}
