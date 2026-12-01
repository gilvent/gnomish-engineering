import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const usage = "usage: node preview.mjs DIAGRAM.svg OUT.png [--dark] [--scale N]";

function fail(message) {
  console.error(`preview: ${message}`);
  process.exit(1);
}

const argv = process.argv.slice(2);
const dark = argv.includes("--dark");
const scaleAt = argv.indexOf("--scale");
const scale = scaleAt === -1 ? 2 : Number(argv[scaleAt + 1]);
const [input, output] = argv.filter((a, i) => !a.startsWith("--") && (scaleAt === -1 || i !== scaleAt + 1));
if (!input || !output) fail(usage);
if (!(scale > 0)) fail("--scale needs a positive number");

function findChrome() {
  if (process.env.CHROME) {
    if (fs.existsSync(process.env.CHROME)) return process.env.CHROME;
    fail(`CHROME is set to ${process.env.CHROME}, which does not exist`);
  }
  const tried = [];
  for (const name of ["chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "microsoft-edge"]) {
    tried.push(name);
    try {
      return execFileSync("sh", ["-c", `command -v ${name}`], { encoding: "utf8" }).trim();
    } catch {}
  }
  for (const file of [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe",
    "/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/mnt/c/Program Files/Microsoft/Edge/Application/msedge.exe",
  ]) {
    tried.push(file);
    if (fs.existsSync(file)) return file;
  }
  fail(`no Chrome, Chromium or Edge found. Tried: ${tried.join(", ")}. Set CHROME to its path.`);
}

const svg = fs.readFileSync(input, "utf8");
const root = svg.match(/<svg\b[^>]*>/)?.[0] ?? fail(`${input} has no <svg> element`);
const width = Number(root.match(/\swidth="([\d.]+)"/)?.[1]);
const height = Number(root.match(/\sheight="([\d.]+)"/)?.[1]);
if (!(width > 0 && height > 0)) fail(`${input}: the <svg> element has no numeric width and height`);

const chrome = findChrome();
const windows = chrome.endsWith(".exe");
const forChrome = (p) => (windows ? execFileSync("wslpath", ["-w", p], { encoding: "utf8" }).trim() : p);

const work = fs.mkdtempSync(path.join(os.tmpdir(), "diagram-preview-"));
try {
  const page = path.join(work, "page.html");
  const shot = path.join(work, "shot.png");
  fs.writeFileSync(
    page,
    `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:transparent}svg{display:block;max-width:none!important}</style>${svg}`,
  );
  const flags = [
    "--headless",
    "--disable-gpu",
    "--hide-scrollbars",
    "--no-first-run",
    "--no-default-browser-check",
    `--user-data-dir=${forChrome(path.join(work, "profile"))}`,
    `--window-size=${Math.ceil(width)},${Math.ceil(height)}`,
    `--force-device-scale-factor=${scale}`,
    `--blink-settings=preferredColorScheme=${dark ? 0 : 1}`,
    `--screenshot=${forChrome(shot)}`,
    windows ? forChrome(page) : `file://${page}`,
  ];
  try {
    execFileSync(chrome, flags, { stdio: "pipe", timeout: 60_000 });
  } catch (e) {
    if (!fs.existsSync(shot)) fail(`${chrome} failed: ${e.stderr?.toString().trim() || e.message}`);
  }
  if (!fs.existsSync(shot)) fail(`${chrome} exited without writing a screenshot`);
  fs.copyFileSync(shot, output);
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
console.log(`${output} (${Math.ceil(width * scale)}x${Math.ceil(height * scale)}, ${dark ? "dark" : "light"})`);
