import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const pkg = JSON.parse(await fs.readFile(path.join(rootDir, 'package.json'), 'utf8'));

const svgDataIcon = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;

const SCRIPT_ICON = svgDataIcon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="2" width="28" height="28" rx="10" fill="#B81D3B"/><path d="M10.5 23H8.5C7.67 23 7 22.33 7 21.5V16C7 11.03 11.03 7 16 7C20.97 7 25 11.03 25 16V21.5C25 22.33 24.33 23 23.5 23H21.5C20.67 23 20 22.33 20 21.5V17.5C20 16.67 20.67 16 21.5 16H23C23 12.13 19.87 9 16 9C12.13 9 9 12.13 9 16H10.5C11.33 16 12 16.67 12 17.5V21.5C12 22.33 11.33 23 10.5 23Z" fill="#FFF"/></svg>');

function buildBanner() {
    const isDev = pkg.version.includes('dev');
    const branch = isDev ? 'dev' : 'main';
    const rawUrl = `https://raw.githubusercontent.com/Jenision/japaneseasmr-md3e/${branch}/dist/japaneseasmr-md3e.user.js`;
    return `// ==UserScript==
// @name         Japanese ASMR — Material 3 Expressive Theme
// @namespace    https://japaneseasmr.com/
// @version      ${pkg.version}
// @description  为 Japanese ASMR 提供符合 Google Material 3 Expressive (MD3E) 规范的桌面端与移动端自适应界面风格与交互体验，支持全局与详情页独立配色、社团/CV/标签索引增强、增强音声播放器与全站页面适配。
// @author       Jenision
// @icon         ${SCRIPT_ICON}
// @homepageURL  https://github.com/Jenision/japaneseasmr-md3e
// @supportURL   https://github.com/Jenision/japaneseasmr-md3e/issues
// @updateURL    ${rawUrl}
// @downloadURL  ${rawUrl}
// @license      MIT
// @match        https://japaneseasmr.com/*
// @match        http://japaneseasmr.com/*
// @match        https://www.japaneseasmr.com/*
// @match        http://www.japaneseasmr.com/*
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
}

const USER_SCRIPT_BANNER = buildBanner();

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
    const stat = await fs.stat(buildOptions.outfile);
    const content = await fs.readFile(buildOptions.outfile, 'utf8');
    const lines = content.split('\n').length;
    console.log(`[md3e] Built dist/japaneseasmr-md3e.user.js (${lines} lines, ${(stat.size / 1024).toFixed(1)} KB)`);
}
