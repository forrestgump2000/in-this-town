// Builds public/index.html (the website) and dist/artifact.html (the Claude artifact) from src/app.html.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = p => fs.readFileSync(path.join(root, p), "utf8");

const prompt = read("lib/prompt.js").replace(/^\/\/.*\n/, "").replace(/^export /m, "");
const body = read("src/app.html").replace("/*@@PROMPT@@*/", prompt);

fs.mkdirSync(path.join(root, "dist"), { recursive: true });
fs.writeFileSync(path.join(root, "dist/artifact.html"), body);

const site = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL : "");
const desc = "Write an “In this town…” script and AI builds it as a blocky game world, then films it like a short with the classic narrator voice.";
const head = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="${desc}">
<meta name="theme-color" content="#11141f">
<meta property="og:type" content="website">
<meta property="og:title" content="In This Town">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${site}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="In This Town">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${site}/og.png">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}</style>
</head>
<body>
`;
fs.writeFileSync(path.join(root, "public/index.html"), head + body + "\n</body>\n</html>\n");
console.log("built public/index.html and dist/artifact.html" + (site ? " (site: " + site + ")" : ""));
