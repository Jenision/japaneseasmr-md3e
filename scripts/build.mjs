import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const pkg = JSON.parse(await fs.readFile(path.join(rootDir, 'package.json'), 'utf8'));
const targetBranch = String(pkg.version || '').includes('-dev') ? 'dev' : 'main';

const USER_SCRIPT_BANNER = `// ==UserScript==
// @name         Japanese ASMR — Material 3 Expressive Theme
// @namespace    https://japaneseasmr.com/
// @version      ${pkg.version}
// @description  为 Japanese ASMR 提供符合 Google Material 3 Expressive (MD3E) 规范的桌面端与移动端自适应界面风格与交互体验，支持全局与详情页独立配色、社团/CV/标签索引增强、增强音声播放器与全站页面适配。
// @author       Antigravity
// @license      MIT
// @match        https://japaneseasmr.com/*
// @match        http://japaneseasmr.com/*
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @connect      weeabo0.xyz
// @connect      japaneseasmr.com
// @connect      dlsite.com
// @connect      dlsite.jp
// ==/UserScript==
`;

const CHROMEXT_LOADER_SCRIPT = `// ==UserScript==
// @name         Japanese ASMR — Material 3 Expressive Theme (ChromeXt)
// @namespace    https://japaneseasmr.com/
// @version      ${pkg.version}
// @description  为 Japanese ASMR 提供 Material 3 Expressive (MD3E) 界面风格与交互增强（Android ChromeXt 轻量加载器）。
// @author       Antigravity
// @license      MIT
// @match        https://japaneseasmr.com/*
// @match        http://japaneseasmr.com/*
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @connect      weeabo0.xyz
// @connect      japaneseasmr.com
// @connect      dlsite.com
// @connect      dlsite.jp
// @require      https://cdn.jsdelivr.net/gh/Jenision/japaneseasmr-md3e@${targetBranch}/dist/japaneseasmr-md3e.user.js
// ==/UserScript==

// ChromeXt lightweight loader
void 0;
`;

const cssTextPlugin = {
    name: 'css-text-inline',
    setup(build) {
        build.onLoad({ filter: /\.css$/ }, async (args) => {
            const raw = await fs.readFile(args.path, 'utf8');
            const transformed = await esbuild.transform(raw, {
                loader: 'css',
                minifyWhitespace: true,
                minifySyntax: true
            });
            return {
                contents: `export default ${JSON.stringify(transformed.code.trim())};`,
                loader: 'js'
            };
        });
    }
};

const isWatch = process.argv.includes('--watch');

const buildOptions = {
    entryPoints: [path.join(rootDir, 'src/main.js')],
    outfile: path.join(rootDir, 'dist/japaneseasmr-md3e.user.js'),
    bundle: true,
    format: 'iife',
    target: ['es2020'],
    charset: 'utf8',
    minify: false,
    legalComments: 'none',
    banner: { js: USER_SCRIPT_BANNER },
    plugins: [cssTextPlugin]
};

if (isWatch) {
    const ctx = await esbuild.context(buildOptions);
    await ctx.watch();
    console.log('[md3e] Watching src/ for changes...');
} else {
    await esbuild.build(buildOptions);
    const chromextOutfile = path.join(rootDir, 'dist/japaneseasmr-md3e-chromext.user.js');
    await fs.writeFile(chromextOutfile, CHROMEXT_LOADER_SCRIPT, 'utf8');
    const stat = await fs.stat(buildOptions.outfile);
    const content = await fs.readFile(buildOptions.outfile, 'utf8');
    const lines = content.split('\n').length;
    console.log(`[md3e] Built dist/japaneseasmr-md3e.user.js (${lines} lines, ${(stat.size / 1024).toFixed(1)} KB) + dist/japaneseasmr-md3e-chromext.user.js`);
}
