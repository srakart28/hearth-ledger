// Hearth Ledger — main.ts
//
// The hand-in program for this entry (Node 22, standard library only).
// It takes the site in this repository — the static files under app/ and
// the four screenshots under screenshots/ — and lays them out in the
// grader's output directory, then writes the dossier the judge reads
// with the kit's vendored library.
//
// On top of the plain copy it does five things of its own, so a broken
// hand-in fails here, loudly, instead of failing silently at the gate:
//
//   1. validateHandin() — checks the entry against the gate's own caps
//      before anything is copied: app/index.html must exist, app/ must
//      hold at most 993 files and directories and 16 MiB, and
//      screenshots/ must hold 3 or 4 images, each at most 256 KiB.
//   2. validateReferences() — reads every page under app/ and checks
//      that each script, stylesheet and page it names by a local path
//      is a file that is really there, so a renamed file or a typo'd
//      link is caught here rather than by the gate's references row.
//   3. validateScreenshots() — reads each screenshot's own header (PNG
//      IHDR or JPEG SOF) and checks its pixel size against the gate's
//      rule: long side at most 1280, short side at least 360.
//   4. buildManifest() — writes a small, fully deterministic manifest
//      (file list with byte sizes and sha256 digests, no timestamps) next
//      to dossier.json, so two runs of this program can be compared byte
//      for byte and any drift in the output is caught at once.
//   5. summarise() — prints one short line per stage to stdout, so the
//      build log shows what was handed in without opening the output.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader MAKEFUN_OUTPUT_DIR is unset and /output is used.
//
// The entrypoint must stay deterministic: both grader runs write the
// same bytes, so nothing here reads the clock, the environment, or any
// file outside this repository.

import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The caps the gate enforces, kept here as named constants so the
// validation below reads as the rules it checks.
const APP_MAX_ENTRIES = 993;
const APP_MAX_BYTES = 16 * 1024 * 1024;
const SHOT_MAX_COUNT = 4;
const SHOT_MIN_COUNT = 3;
const SHOT_MAX_BYTES = 256 * 1024;
const DOSSIER_TEXT_CAP = 163840;

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Walk a directory tree and return every entry below it, files and
// directories together, as paths relative to the tree's root.
function walkTree(root: string, prefix = ""): string[] {
  const found: string[] = [];
  for (const name of readdirSync(join(root, prefix)).sort()) {
    const rel = prefix ? prefix + sep + name : name;
    const full = join(root, rel);
    const info = statSync(full);
    found.push(rel);
    if (info.isDirectory()) found.push(...walkTree(root, rel));
  }
  return found;
}

function sha256Of(file: string): string {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

// 1. Refuse a hand-in the gate would refuse, with a plain reason.
function validateHandin(): { appEntries: string[]; shotFiles: string[] } {
  const appDir = join(repoRoot, "app");
  const indexFile = join(appDir, "index.html");
  if (!existsSync(indexFile) || !statSync(indexFile).isFile()) {
    throw new Error("hand-in refused: app/index.html is missing");
  }

  const appEntries = walkTree(appDir);
  if (appEntries.length > APP_MAX_ENTRIES) {
    throw new Error(
      `hand-in refused: app/ holds ${appEntries.length} entries, over the cap of ${APP_MAX_ENTRIES}`,
    );
  }
  let appBytes = 0;
  for (const rel of appEntries) {
    const info = statSync(join(appDir, rel));
    if (info.isFile()) appBytes += info.size;
  }
  if (appBytes > APP_MAX_BYTES) {
    throw new Error(
      `hand-in refused: app/ is ${appBytes} bytes, over the cap of ${APP_MAX_BYTES}`,
    );
  }

  const shotDir = join(repoRoot, "screenshots");
  const shotFiles = existsSync(shotDir)
    ? readdirSync(shotDir)
        .filter((name) => !name.startsWith("."))
        .sort()
    : [];
  if (shotFiles.length < SHOT_MIN_COUNT || shotFiles.length > SHOT_MAX_COUNT) {
    throw new Error(
      `hand-in refused: screenshots/ holds ${shotFiles.length} images, need ${SHOT_MIN_COUNT} to ${SHOT_MAX_COUNT}`,
    );
  }
  for (const name of shotFiles) {
    const size = statSync(join(shotDir, name)).size;
    if (size > SHOT_MAX_BYTES) {
      throw new Error(
        `hand-in refused: screenshots/${name} is ${size} bytes, over the cap of ${SHOT_MAX_BYTES}`,
      );
    }
  }
  validateReferences(appDir);
  validateScreenshots(shotDir, shotFiles);
  return { appEntries, shotFiles };
}

// 2. Every local file a page names must exist under app/. Only src and
// href attributes with plain relative paths are checked: fragments,
// data: URIs and anything with a scheme are not files of the site (and
// a scheme would fail the gate on its own, so it is reported as such).
function validateReferences(appDir: string): void {
  const pages = walkTree(appDir).filter((rel) => /\.html?$/i.test(rel));
  const attribute = /(?:src|href)\s*=\s*"([^"]+)"/gi;
  for (const rel of pages) {
    const html = readFileSync(join(appDir, rel), "utf8");
    for (const match of html.matchAll(attribute)) {
      const target = match[1].trim();
      if (!target || target.startsWith("#") || target.startsWith("data:")) continue;
      if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("//")) {
        throw new Error(
          `hand-in refused: app/${rel} loads "${target}" from outside the site`,
        );
      }
      const path = target.split(/[?#]/)[0];
      if (!path) continue;
      const resolved = path.startsWith("/")
        ? join(appDir, path.slice(1))
        : join(appDir, rel.includes(sep) ? rel.slice(0, rel.lastIndexOf(sep)) : "", path);
      if (!existsSync(resolved) || !statSync(resolved).isFile()) {
        throw new Error(
          `hand-in refused: app/${rel} names "${target}", which is not a file under app/`,
        );
      }
    }
  }
}

// 3. A screenshot's pixel size, read from its own header bytes: PNG
// keeps width and height in the IHDR chunk, JPEG in a start-of-frame
// segment. Anything else is not an image the gate would accept.
function imageSize(file: string): { width: number; height: number } {
  const bytes = readFileSync(file);
  if (bytes.length > 24 && bytes.toString("latin1", 1, 4) === "PNG") {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let at = 2;
    while (at + 9 < bytes.length) {
      if (bytes[at] !== 0xff) break;
      const marker = bytes[at + 1];
      const length = bytes.readUInt16BE(at + 2);
      const isFrame =
        marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isFrame) {
        return { height: bytes.readUInt16BE(at + 5), width: bytes.readUInt16BE(at + 7) };
      }
      at += 2 + length;
    }
  }
  throw new Error(`hand-in refused: ${file} is not a PNG or JPEG image`);
}

const SHOT_LONG_MAX = 1280;
const SHOT_SHORT_MIN = 360;

function validateScreenshots(shotDir: string, shotFiles: string[]): void {
  for (const name of shotFiles) {
    const { width, height } = imageSize(join(shotDir, name));
    const longSide = Math.max(width, height);
    const shortSide = Math.min(width, height);
    if (longSide > SHOT_LONG_MAX || shortSide < SHOT_SHORT_MIN) {
      throw new Error(
        `hand-in refused: screenshots/${name} is ${width}x${height}, outside the gate's size rule`,
      );
    }
  }
}

// 4. A deterministic manifest: the same repository always yields the
// same bytes, so the grader's two runs can be diffed directly.
function buildManifest(appEntries: string[], shotFiles: string[]): string {
  const appDir = join(repoRoot, "app");
  const shotDir = join(repoRoot, "screenshots");
  const lines: string[] = ["hearth-ledger build manifest", "format: manifest/v1"];
  const appFiles = appEntries
    .filter((rel) => statSync(join(appDir, rel)).isFile())
    .sort();
  lines.push(`app files: ${appFiles.length}`);
  for (const rel of appFiles) {
    const full = join(appDir, rel);
    lines.push(`app/${rel.replaceAll(sep, "/")} ${statSync(full).size} ${sha256Of(full)}`);
  }
  lines.push(`screenshots: ${shotFiles.length}`);
  for (const name of shotFiles) {
    const full = join(shotDir, name);
    lines.push(`screenshots/${name} ${statSync(full).size} ${sha256Of(full)}`);
  }
  return lines.join("\n") + "\n";
}

function summarise(appEntries: number, appBytes: number, shotFiles: string[]): void {
  console.log(`hearth-ledger: ${appEntries} app entries, ${appBytes} bytes`);
  console.log(`hearth-ledger: ${shotFiles.length} screenshots (${shotFiles.join(", ")})`);
  console.log(`hearth-ledger: dossier written to ${join(outputDir, "dossier.json")}`);
}

const checked = validateHandin();

const appDir = join(repoRoot, "app");
const appBytes = checked.appEntries
  .filter((rel) => statSync(join(appDir, rel)).isFile())
  .reduce((sum, rel) => sum + statSync(join(appDir, rel)).size, 0);

// Start from an empty output directory so a stale file from an earlier
// run can never leak into this hand-in. Only the directory's children
// are removed, never the directory itself: the grader mounts /output as
// its own filesystem, and removing a mount point fails outright.
function emptyOutputDir(): void {
  mkdirSync(outputDir, { recursive: true });
  for (const name of readdirSync(outputDir)) {
    rmSync(join(outputDir, name), { recursive: true, force: true });
  }
}

emptyOutputDir();
cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), {
    recursive: true,
  });
}

writeFileSync(join(outputDir, "build-manifest.txt"), buildManifest(checked.appEntries, checked.shotFiles));

writeFileSync(
  join(outputDir, "dossier.json"),
  buildDossier(outputDir, {
    text_max_bytes: DOSSIER_TEXT_CAP,
    screenshots: { max: SHOT_MAX_COUNT, max_bytes: SHOT_MAX_BYTES },
    app_max_files: APP_MAX_ENTRIES,
    app_max_bytes: APP_MAX_BYTES,
  }),
);

summarise(checked.appEntries.length, appBytes, checked.shotFiles);
