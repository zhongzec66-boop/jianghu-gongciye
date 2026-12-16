#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const REPO = 'zhongzec66-boop/jianghu-gongciye';
const REF = 'main';
const CDN = `https://cdn.jsdelivr.net/gh/${REPO}@${REF}/`;
const SITE_REF = process.env.SITE_REF || REF;
const SITE_CDN = `https://cdn.jsdelivr.net/gh/${REPO}@${SITE_REF}/`;
const GUILD_API = process.env.GUILD_API || 'https://chunfeng.duckdns.org';

// 先从源码目录重建 dist/index.html（在线版，手势模型外置），再生成两份产物：
//   site.html  —— 完整页面，由 jsDelivr CDN 提供，速度快
//   index.html —— 仅约 2 KB 的引导页，放在 GitHub Pages 上，负责拉取 site.html
execFileSync(process.execPath, [path.join(ROOT, '源码', 'rebuild.cjs')], { stdio: 'inherit' });

const dist = path.join(ROOT, '源码', 'dist', 'index.html');
let html = fs.readFileSync(dist, 'utf8');
const config = `<script>window.__HANDS_BASE__=${JSON.stringify(CDN + 'hands/')};window.__HANDS_TIMEOUT__=180000;window.__GUILD_API__=${JSON.stringify(GUILD_API)};</script>`;
if (!html.includes('<head>')) throw new Error('index.html 缺少 <head>');
html = html.replace('<head>', `<head>${config}`);
fs.writeFileSync(path.join(ROOT, 'site.html'), html);

const version = crypto.createHash('sha256').update(html).digest('hex').slice(0, 12);
const shell = fs.readFileSync(path.join(__dirname, 'online-shell.html'), 'utf8')
  .replace('__SITE_CDN__', SITE_CDN)
  .replace('__VERSION__', version);
fs.writeFileSync(path.join(ROOT, 'index.html'), shell);

console.log(`在线版已生成：site.html ${Buffer.byteLength(html)} 字节，index.html ${Buffer.byteLength(shell)} 字节，版本 ${version}`);
