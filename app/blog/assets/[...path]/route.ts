import fs from "node:fs";
import path from "node:path";

export const dynamic = "force-static";

const ASSETS_DIR = path.join(process.cwd(), "content", "blog", "assets");

const TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
};

function listFiles(dir: string, prefix: string[] = []): string[][] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".")) return [];
    if (e.isDirectory())
      return listFiles(path.join(dir, e.name), [...prefix, e.name]);
    return [[...prefix, e.name].map((n) => n.normalize("NFC"))];
  });
}

export function generateStaticParams() {
  return listFiles(ASSETS_DIR).map((segments) => ({ path: segments }));
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await params;
  let decoded: string[];
  try {
    // macOS가 NFD로 쓴 한글 경로도 git·Vercel(NFC) 파일과 맞도록 NFC로 정규화한다.
    decoded = segments.map((s) => decodeURIComponent(s).normalize("NFC"));
  } catch {
    return new Response("Bad Request", { status: 400 });
  }

  const file = path.resolve(ASSETS_DIR, ...decoded);
  const type = TYPES[path.extname(file).toLowerCase()];
  if (
    !file.startsWith(ASSETS_DIR + path.sep) ||
    !type ||
    !fs.existsSync(file) ||
    !fs.statSync(file).isFile()
  ) {
    return new Response("Not Found", { status: 404 });
  }

  return new Response(new Uint8Array(fs.readFileSync(file)), {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
