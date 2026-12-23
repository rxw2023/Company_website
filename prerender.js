/**
 * 构建后脚本：回填线上 2026-12-22 最新版的预渲染 HTML 快照。
 *
 * 背景：线上当前版本有 47 个预渲染页面（首页、产品/案例/文章详情、列表页、
 * 品牌产品页、联系/邮箱页、FAQ、404、工具 iframe 等），旧本地脚本只覆盖
 * 产品/案例/FAQ 的 29 个。本地没有 sourcemap，逐页重写 SEO 模板风险较大；
 * 这里把线上 dist 的静态 HTML 正文与 meta 原样收进 prerender-snapshots/
 * （不包含 JS/CSS 等构建产物），构建时只做两件事：
 *
 *   1. 把快照里旧构建的入口 JS / CSS 文件名、旧哈希图片路径替换成本次构建的；
 *   2. 去掉快照里的 modulepreload，改用本次构建 index.html 的 preload。
 *
 * 好处：所有页面的 title/description/canonical/JSON-LD/noscript 与线上一致。
 * 注意：这是「线上快照回填」，不是数据驱动生成。以后改 products.json 等数据时，
 * 对应静态页的 SEO 文案需要同步更新快照（或改回按数据生成的 prerender）。
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, 'dist');
const snapDir = path.resolve(__dirname, 'prerender-snapshots');

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function prerender() {
  if (!fs.existsSync(snapDir)) {
    console.error('[Prerender] 找不到 prerender-snapshots/，无法回填静态 HTML');
    process.exit(1);
  }

  const builtIndex = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
  const entryJs = builtIndex.match(/<script[^>]*\btype="module"[^>]*\bsrc="([^"]+)"[^>]*>/);
  if (!entryJs) {
    console.error('[Prerender] 本次构建的 dist/index.html 里找不到入口 script，先运行 vite build');
    process.exit(1);
  }
  const newJs = entryJs[1];
  const cssMatch =
    builtIndex.match(/<link[^>]*rel="stylesheet"[^>]*crossorigin[^>]*href="([^"]+)"[^>]*>/) ||
    builtIndex.match(/<link[^>]*href="([^"]*\/assets\/index[^"]*\.css)"[^>]*>/);
  const newCss = cssMatch ? cssMatch[1] : '';

  const snapIndex = fs.readFileSync(path.join(snapDir, 'index.html'), 'utf-8');
  const oldJsMatch = snapIndex.match(/<script[^>]*\btype="module"[^>]*\bsrc="([^"]+)"[^>]*>/);
  const oldCssMatch = snapIndex.match(/<link[^>]*rel="stylesheet"[^>]*crossorigin[^>]*href="([^"]+)"[^>]*>/);
  const oldJs = oldJsMatch ? oldJsMatch[1] : '';
  const oldCss = oldCssMatch ? oldCssMatch[1] : '';

  // 旧快照里的哈希资源路径 → 本次构建的路径
  const oldManifest = readJson(path.join(snapDir, 'server-manifest.json'));
  const newManifest = readJson(path.join(distDir, '.vite', 'manifest.json'));
  const byName = new Map();
  for (const [key, val] of Object.entries(newManifest)) {
    if (val.name) byName.set(val.name, val.file);
    byName.set(key, val.file);
  }
  const fileMap = new Map();
  for (const [key, val] of Object.entries(oldManifest)) {
    const newFile = newManifest[key]?.file ?? byName.get(key) ?? (val.name && byName.get(val.name));
    if (newFile && newFile !== val.file) fileMap.set(`/assets/${val.file.replace(/^assets\//, '')}`, `/assets/${newFile.replace(/^assets\//, '')}`);
  }
  if (oldJs && newJs !== oldJs) fileMap.set(oldJs, newJs);
  if (oldCss && newCss !== oldCss) fileMap.set(oldCss, newCss);

  const newPreloads = builtIndex.match(/<link rel="modulepreload"[^>]*>\s*/g) || [];

  const files = walk(snapDir).filter((f) => f.endsWith('.html'));
  let replaced = 0;
  for (const f of files) {
    const rel = path.relative(snapDir, f);
    let html = fs.readFileSync(f, 'utf-8');
    // 旧 modulepreload 全是旧哈希 chunk，删掉；其余资源逐条替换成本次构建路径
    html = html.replace(/<link rel="modulepreload"[^>]*>\s*/g, '');
    for (const [from, to] of fileMap) {
      if (html.includes(from)) {
        html = html.split(from).join(to);
        replaced++;
      }
    }
    // 在入口 module script 前留出空行，并把新 preload 放到 </head> 前
    if (newPreloads.length > 0 && rel === 'index.html') {
      html = html.replace('</head>', `${newPreloads.join('')}</head>`);
    }
    const dest = path.join(distDir, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, html);
  }
  console.log(`[Prerender] 回填 ${files.length} 个静态 HTML 快照（入口 JS=${newJs}，CSS=${newCss}）`);
  console.log(`[Prerender] 替换 ${replaced} 处旧哈希资源引用`);

  fs.writeFileSync(path.join(distDir, 'build.flag'), '');
  console.log('[Prerender] Generated build.flag');
}

prerender();
