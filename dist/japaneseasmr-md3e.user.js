// ==UserScript==
// @name         Japanese ASMR — Material 3 Expressive Theme
// @namespace    https://japaneseasmr.com/
// @version      1.0.0
// @description  为 Japanese ASMR 提供符合 Google Material 3 Expressive (MD3E) 规范的桌面端与移动端自适应界面风格与交互体验，支持全局与详情页独立配色、社团/CV/标签索引增强、增强音声播放器与全站页面适配。
// @author       Jenision
// @icon         data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2032%2032%22%3E%3Crect%20x%3D%222%22%20y%3D%222%22%20width%3D%2228%22%20height%3D%2228%22%20rx%3D%2210%22%20fill%3D%22%23B81D3B%22%2F%3E%3Cpath%20d%3D%22M10.5%2023H8.5C7.67%2023%207%2022.33%207%2021.5V16C7%2011.03%2011.03%207%2016%207C20.97%207%2025%2011.03%2025%2016V21.5C25%2022.33%2024.33%2023%2023.5%2023H21.5C20.67%2023%2020%2022.33%2020%2021.5V17.5C20%2016.67%2020.67%2016%2021.5%2016H23C23%2012.13%2019.87%209%2016%209C12.13%209%209%2012.13%209%2016H10.5C11.33%2016%2012%2016.67%2012%2017.5V21.5C12%2022.33%2011.33%2023%2010.5%2023Z%22%20fill%3D%22%23FFF%22%2F%3E%3C%2Fsvg%3E
// @homepageURL  https://github.com/Jenision/japaneseasmr-md3e
// @supportURL   https://github.com/Jenision/japaneseasmr-md3e/issues
// @updateURL    https://raw.githubusercontent.com/Jenision/japaneseasmr-md3e/main/dist/japaneseasmr-md3e.user.js
// @downloadURL  https://raw.githubusercontent.com/Jenision/japaneseasmr-md3e/main/dist/japaneseasmr-md3e.user.js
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

(() => {
  // src/styles/tokens.css
  var tokens_default = ':root{--md-sys-typescale-font-brand: "Plus Jakarta Sans", "Noto Sans SC", "Noto Sans JP", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;--md-sys-typescale-font-plain: "Noto Sans SC", "Noto Sans JP", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;--md-sys-motion-spring-fast-spatial: .32s cubic-bezier(.34, 1.42, .64, 1);--md-sys-motion-spring-default-spatial: .48s cubic-bezier(.28, 1.32, .56, 1);--md-sys-motion-effects-fast: .18s cubic-bezier(.2, 0, 0, 1);--md-sys-motion-effects-default: .26s cubic-bezier(.2, 0, 0, 1);--md-sys-shape-corner-sm: 8px;--md-sys-shape-corner-md: 16px;--md-sys-shape-corner-lg: 24px;--md-sys-shape-corner-xl: 28px;--md-sys-shape-corner-full: 9999px;--md-sys-elevation-1: 0 1px 3px 1px rgba(0, 0, 0, .12), 0 1px 2px 0 rgba(0, 0, 0, .2);--md-sys-elevation-2: 0 2px 6px 2px rgba(0, 0, 0, .14), 0 1px 2px 0 rgba(0, 0, 0, .22);--md-sys-elevation-3: 0 6px 16px 4px rgba(0, 0, 0, .16), 0 2px 6px 0 rgba(0, 0, 0, .24)}@supports (transition-timing-function: linear(0,1)){:root{--md-sys-motion-spring-fast-spatial: .36s linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1.004 83.8%, 1);--md-sys-motion-spring-default-spatial: .5s linear(0, .006, .025 2.8%, .101 6.1%, .539 18.9%, .721 25.3%, .849 31.5%, .937 38.1%, .968 41.8%, .991 45.7%, 1.006 50.1%, 1.015 55%, 1.017 63.9%, 1.001 85.6%, 1)}}html[data-md3e-theme=light]{color-scheme:light;--md-sys-color-primary: #b81d3b;--md-sys-color-on-primary: #ffffff;--md-sys-color-primary-container: #ffd9de;--md-sys-color-on-primary-container: #40000d;--md-sys-color-secondary: #76565b;--md-sys-color-secondary-container: #ffd9de;--md-sys-color-on-secondary-container: #2c1519;--md-sys-color-tertiary-container: #ffddb9;--md-sys-color-on-tertiary-container: #2b1700;--md-sys-color-error-container: #ffdad6;--md-sys-color-on-error-container: #410002;--md-sys-color-surface: #fff8f8;--md-sys-color-surface-container-lowest: #ffffff;--md-sys-color-surface-container-low: #fdf0f1;--md-sys-color-surface-container: #f7eaeb;--md-sys-color-surface-container-high: #f2e4e5;--md-sys-color-surface-container-highest: #ecdee0;--md-sys-color-on-surface: #22191b;--md-sys-color-on-surface-variant: #524345;--md-sys-color-outline: #857375;--md-sys-color-outline-variant: #d7c1c4;--md-sys-color-inverse-surface: #382e2f;--md-sys-color-inverse-on-surface: #ffedee;--md-sys-color-inverse-primary: #ffb2bc;--md-sys-color-scrim: rgba(24, 12, 15, .45);--md-sys-color-safe-container: #d3e9d3;--md-sys-color-on-safe-container: #12361a}html[data-md3e-theme=dark]{color-scheme:dark;--md-sys-color-primary: #ffb2bc;--md-sys-color-on-primary: #67001b;--md-sys-color-primary-container: #910029;--md-sys-color-on-primary-container: #ffd9de;--md-sys-color-secondary: #e5bdc2;--md-sys-color-secondary-container: #5c3f44;--md-sys-color-on-secondary-container: #ffd9de;--md-sys-color-tertiary-container: #5f411c;--md-sys-color-on-tertiary-container: #ffddb9;--md-sys-color-error-container: #93000a;--md-sys-color-on-error-container: #ffdad6;--md-sys-color-surface: #181113;--md-sys-color-surface-container-lowest: #120c0d;--md-sys-color-surface-container-low: #21191b;--md-sys-color-surface-container: #251d1f;--md-sys-color-surface-container-high: #302829;--md-sys-color-surface-container-highest: #3c3234;--md-sys-color-on-surface: #f0dfe1;--md-sys-color-on-surface-variant: #d7c1c4;--md-sys-color-outline: #9f8c8e;--md-sys-color-outline-variant: #524345;--md-sys-color-inverse-surface: #f0dfe1;--md-sys-color-inverse-on-surface: #382e2f;--md-sys-color-inverse-primary: #b81d3b;--md-sys-color-scrim: rgba(0, 0, 0, .62);--md-sys-color-safe-container: #24472c;--md-sys-color-on-safe-container: #c5efc9}html[data-md3e-theme=light][data-md3e-palette=lavender]{--md-sys-color-primary: #6750a4;--md-sys-color-primary-container: #e9ddff;--md-sys-color-on-primary-container: #22005d;--md-sys-color-secondary: #625b71;--md-sys-color-secondary-container: #e8def8;--md-sys-color-on-secondary-container: #1e192b;--md-sys-color-surface: #fdf8ff;--md-sys-color-surface-container-low: #f7f2fa;--md-sys-color-surface-container: #f1ecf4;--md-sys-color-surface-container-high: #ebe6ee;--md-sys-color-surface-container-highest: #e6e0e9;--md-sys-color-on-surface: #1d1b20;--md-sys-color-on-surface-variant: #49454f;--md-sys-color-outline-variant: #cac4d0;--md-sys-color-inverse-surface: #322f35;--md-sys-color-inverse-on-surface: #f5eff7;--md-sys-color-inverse-primary: #cfbcff}html[data-md3e-theme=dark][data-md3e-palette=lavender]{--md-sys-color-primary: #cfbcff;--md-sys-color-on-primary: #381e72;--md-sys-color-primary-container: #4f378b;--md-sys-color-on-primary-container: #e9ddff;--md-sys-color-secondary: #cbc2db;--md-sys-color-secondary-container: #4a4458;--md-sys-color-on-secondary-container: #e8def8;--md-sys-color-surface: #141218;--md-sys-color-surface-container-low: #1d1b20;--md-sys-color-surface-container: #211f26;--md-sys-color-surface-container-high: #2b2930;--md-sys-color-surface-container-highest: #36343b;--md-sys-color-on-surface: #e6e1e5;--md-sys-color-on-surface-variant: #cac4d0;--md-sys-color-outline-variant: #49454f;--md-sys-color-inverse-surface: #e6e1e5;--md-sys-color-inverse-on-surface: #322f35;--md-sys-color-inverse-primary: #6750a4}html[data-md3e-theme=light][data-md3e-palette=matcha]{--md-sys-color-primary: #2d6a4f;--md-sys-color-primary-container: #b7f0d2;--md-sys-color-on-primary-container: #002113;--md-sys-color-secondary: #4e6357;--md-sys-color-secondary-container: #d0e8d9;--md-sys-color-on-secondary-container: #0c1f16;--md-sys-color-surface: #f5fbf6;--md-sys-color-surface-container-low: #eff5f0;--md-sys-color-surface-container: #e9efea;--md-sys-color-surface-container-high: #e3e9e4;--md-sys-color-surface-container-highest: #dde4df;--md-sys-color-on-surface: #171d19;--md-sys-color-on-surface-variant: #404943;--md-sys-color-outline-variant: #bfc9c1;--md-sys-color-inverse-surface: #2c322e;--md-sys-color-inverse-on-surface: #ecf2ed;--md-sys-color-inverse-primary: #9bd4b7}html[data-md3e-theme=dark][data-md3e-palette=matcha]{--md-sys-color-primary: #9bd4b7;--md-sys-color-on-primary: #003823;--md-sys-color-primary-container: #125138;--md-sys-color-on-primary-container: #b7f0d2;--md-sys-color-secondary: #b5ccbe;--md-sys-color-secondary-container: #374b40;--md-sys-color-on-secondary-container: #d0e8d9;--md-sys-color-surface: #0f1511;--md-sys-color-surface-container-low: #171d19;--md-sys-color-surface-container: #1b211d;--md-sys-color-surface-container-high: #252b27;--md-sys-color-surface-container-highest: #303632;--md-sys-color-on-surface: #dfe4df;--md-sys-color-on-surface-variant: #bfc9c1;--md-sys-color-outline-variant: #404943;--md-sys-color-inverse-surface: #dfe4df;--md-sys-color-inverse-on-surface: #2c322e;--md-sys-color-inverse-primary: #2d6a4f}html[data-md3e-theme=light][data-md3e-palette=cobalt]{--md-sys-color-primary: #1a5fc1;--md-sys-color-primary-container: #d8e2ff;--md-sys-color-on-primary-container: #001a41;--md-sys-color-secondary: #565e71;--md-sys-color-secondary-container: #dae2f9;--md-sys-color-on-secondary-container: #131b2c;--md-sys-color-surface: #f9f9ff;--md-sys-color-surface-container-low: #f2f3fa;--md-sys-color-surface-container: #eceef5;--md-sys-color-surface-container-high: #e6e8ef;--md-sys-color-surface-container-highest: #e1e2e9;--md-sys-color-on-surface: #191b22;--md-sys-color-on-surface-variant: #44474f;--md-sys-color-outline-variant: #c4c6d0;--md-sys-color-inverse-surface: #2e3038;--md-sys-color-inverse-on-surface: #eff0f7;--md-sys-color-inverse-primary: #adc6ff}html[data-md3e-theme=dark][data-md3e-palette=cobalt]{--md-sys-color-primary: #adc6ff;--md-sys-color-on-primary: #002e69;--md-sys-color-primary-container: #004494;--md-sys-color-on-primary-container: #d8e2ff;--md-sys-color-secondary: #bec6dc;--md-sys-color-secondary-container: #3e4759;--md-sys-color-on-secondary-container: #dae2f9;--md-sys-color-surface: #111318;--md-sys-color-surface-container-low: #191b22;--md-sys-color-surface-container: #1e2026;--md-sys-color-surface-container-high: #282a30;--md-sys-color-surface-container-highest: #33353b;--md-sys-color-on-surface: #e2e2e9;--md-sys-color-on-surface-variant: #c4c6d0;--md-sys-color-outline-variant: #44474f;--md-sys-color-inverse-surface: #e2e2e9;--md-sys-color-inverse-on-surface: #2e3038;--md-sys-color-inverse-primary: #1a5fc1}html[data-md3e-theme]{scrollbar-gutter:stable}html[data-md3e-theme],html[data-md3e-theme] body{background-color:var(--md-sys-color-surface)!important;background-image:none!important;color:var(--md-sys-color-on-surface)!important;font-family:var(--md-sys-typescale-font-plain);line-height:1.55;margin:0;padding:0;border:none;overflow-x:clip!important;-webkit-text-size-adjust:100%}html[data-md3e-theme][data-md3e-ready="1"],html[data-md3e-theme][data-md3e-ready="1"] body{transition:background-color var(--md-sys-motion-effects-default),color var(--md-sys-motion-effects-default)}html[data-md3e-theme]:not([data-md3e-ready="1"]) body>:not(#md3e-appbar-host):not(#md3e-overlay-host){opacity:0!important;pointer-events:none!important}html[data-md3e-theme] #site-masthead,html[data-md3e-theme] .site-section-masthead,html[data-md3e-theme] .page-intro-subscribe,html[data-md3e-theme] .slicknav_menu,.md3e-legacy-hidden{display:none!important;height:0!important;min-height:0!important;margin:0!important;padding:0!important;border:none!important;overflow:hidden!important}html[data-md3e-hide-ads=true] .code-block,html[data-md3e-hide-ads=true] .ai-viewports,html[data-md3e-hide-ads=true] .ai-viewport-0,html[data-md3e-hide-ads=true] .ai-viewport-1,html[data-md3e-hide-ads=true] .ai-viewport-2,html[data-md3e-hide-ads=true] .ai-viewport-3,html[data-md3e-hide-ads=true] .ai-track,html[data-md3e-hide-ads=true] [class*=ai-insert-],html[data-md3e-hide-ads=true] ins[data-zoneid],html[data-md3e-hide-ads=true] ins[class^=eas],html[data-md3e-hide-ads=true] .exo-native-widget,html[data-md3e-hide-ads=true] .msg-native-widget,html[data-md3e-hide-ads=true] [id^=ai_widget],html[data-md3e-hide-ads=true] ul.site-archive-posts>:not(li.site-archive-post){display:none!important;height:0!important;margin:0!important;padding:0!important}@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}';

  // src/styles/core.css
  var core_default = "html.md3e-overlay-open,body.md3e-overlay-open{overflow:hidden!important}*,*:before,*:after{box-sizing:border-box}a,button,[role=button],.md3e-ripple-host,li.site-archive-post{-webkit-tap-highlight-color:transparent;touch-action:manipulation}.entry-content,#jp-desc,#jp-desc-active,#englishDesc,.comments-area .comment-body{overflow-wrap:break-word}html[data-md3e-theme] body{font-size:15px;text-align:left}html[data-md3e-theme] #site-main .entry-content :is(iframe,table,video){max-width:100%}html[data-md3e-theme] a{color:var(--md-sys-color-primary);text-decoration:none;transition:color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main a{text-decoration:none}html[data-md3e-theme] #site-main a:focus{font-size:inherit}html[data-md3e-theme] #site-main :is(a,button,[role=button]):focus-visible{outline:2px solid var(--md-sys-color-primary);outline-offset:2px}html[data-md3e-theme] #site-main button[class*=md3e-]{opacity:1;line-height:1.2;box-shadow:none}html[data-md3e-theme] #site-main hr{background-color:var(--md-sys-color-outline-variant)!important;border:none;height:1px}html[data-md3e-theme] #site-main .page-title-span{color:inherit!important}html[data-md3e-hide-ads=false] ul.site-archive-posts>:not(li.site-archive-post){grid-column:1 / -1!important}html[data-md3e-theme] :is(.site-wrapper-all,.site-wrapper-all.site-wrapper-boxed,#site-main,#site-main .site-page-content,#site-main .site-section-wrapper,#site-main .site-section-wrapper-main,#site-main .site-column,#site-main .site-column-content,#site-main .site-column-aside,#site-main .site-column-wrapper){background:transparent!important;background-image:none!important;border:none!important;box-shadow:none!important}html[data-md3e-theme] .site-wrapper-all.site-wrapper-boxed{max-width:100%!important;width:100%!important;margin:0!important;padding:0!important}html[data-md3e-theme] :is(.site-wrapper-all,#site-main,.site-page-content,.site-section-wrapper-main,.clearfix):before,html[data-md3e-theme] :is(.site-wrapper-all,#site-main,.site-page-content,.site-section-wrapper-main,.clearfix):after{display:none!important;content:none!important}html[data-md3e-theme] #site-main{max-width:1400px!important;margin:0 auto!important;padding:20px 24px 80px!important}html[data-md3e-theme] #site-main :is(.site-page-content,.site-section-wrapper-main){width:100%!important;max-width:100%!important;margin:0!important;padding:0!important}html[data-md3e-theme] #site-main .site-section-wrapper-main{display:grid!important;grid-template-columns:minmax(0,1fr) 310px!important;gap:28px!important;align-items:start!important}html[data-md3e-theme] #site-main :is(.site-column-content,.site-column-aside,.site-column-wrapper){width:100%!important;float:none!important;margin:0!important;padding:0!important}html[data-md3e-theme] #site-main :is(.md3e-archive-context-title,.site-column-aside .widget-title,h1.page-title,h1.archives-title,.page-title-span):before,html[data-md3e-theme] #site-main :is(.md3e-archive-context-title,.site-column-aside .widget-title,h1.page-title,h1.archives-title,.page-title-span):after{display:none!important;content:none!important}.md3e-ripple-host{position:relative;overflow:hidden}.md3e-ripple-ink{position:absolute;border-radius:50%;background:currentColor;opacity:.16;transform:scale(0);pointer-events:none;animation:md3e-ripple-anim .52s cubic-bezier(.2,0,0,1) forwards}@keyframes md3e-ripple-anim{to{transform:scale(2.6);opacity:0}}html[data-md3e-theme] #site-main .md3e-filter-chip{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px;border-radius:12px;border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface-container-lowest);color:var(--md-sys-color-on-surface-variant)!important;font-size:.85rem;font-weight:600;white-space:nowrap;flex-shrink:0;cursor:pointer;transition:background-color var(--md-sys-motion-effects-fast),border-radius var(--md-sys-motion-spring-fast-spatial),color var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial)}html[data-md3e-theme] #site-main .md3e-filter-chip:hover{background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface)!important}html[data-md3e-theme] #site-main .md3e-filter-chip.is-selected{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)!important;border-color:transparent;border-radius:var(--md-sys-shape-corner-full)}.md3e-connected-group{display:inline-flex;align-items:center;gap:3px;background:transparent;flex-shrink:0}html[data-md3e-theme] #site-main .md3e-seg-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:38px;padding:0 14px;border:none;background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface-variant)!important;font-family:var(--md-sys-typescale-font-brand);font-size:.84rem;font-weight:600;cursor:pointer;white-space:nowrap;border-radius:var(--md-sys-shape-corner-sm);transition:background-color var(--md-sys-motion-effects-fast),border-radius var(--md-sys-motion-spring-fast-spatial),color var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial)}html[data-md3e-theme] #site-main .md3e-seg-btn:first-child{border-top-left-radius:var(--md-sys-shape-corner-full);border-bottom-left-radius:var(--md-sys-shape-corner-full)}html[data-md3e-theme] #site-main .md3e-seg-btn:last-child{border-top-right-radius:var(--md-sys-shape-corner-full);border-bottom-right-radius:var(--md-sys-shape-corner-full)}html[data-md3e-theme] #site-main .md3e-seg-btn:hover{background:var(--md-sys-color-surface-container-highest);color:var(--md-sys-color-on-surface)!important}html[data-md3e-theme] #site-main .md3e-seg-btn:is(.active,.is-active){background:var(--md-sys-color-primary);color:var(--md-sys-color-on-primary)!important;border-radius:var(--md-sys-shape-corner-full)}html[data-md3e-theme] #site-main .md3e-seg-btn svg{width:17px;height:17px;fill:currentColor}html[data-md3e-theme] #site-main .md3e-action-chip{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px;border-radius:var(--md-sys-shape-corner-full);border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface-container);color:var(--md-sys-color-on-surface)!important;font-family:var(--md-sys-typescale-font-brand);font-size:.84rem;font-weight:600;cursor:pointer;transition:background-color var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial),border-color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main .md3e-action-chip:hover{background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)!important;border-color:transparent}html[data-md3e-theme] #site-main .md3e-action-chip:active{transform:scale(.95)}html[data-md3e-theme] #site-main .md3e-action-chip svg{width:16px;height:16px;fill:currentColor;flex-shrink:0}html[data-md3e-theme] #site-main nav.navigation.pagination{margin:32px 0 12px;padding:0;text-align:center}html[data-md3e-theme] #site-main nav.navigation.pagination .nav-links{display:inline-flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;padding:8px 12px;background:var(--md-sys-color-surface-container-low);border-radius:var(--md-sys-shape-corner-full);border:1px solid var(--md-sys-color-outline-variant)}html[data-md3e-theme] #site-main nav.navigation.pagination .page-numbers{display:inline-flex;align-items:center;justify-content:center;min-width:40px;height:40px;padding:0 12px;border-radius:var(--md-sys-shape-corner-full);font-family:var(--md-sys-typescale-font-brand);font-variant-numeric:tabular-nums;font-size:.88rem;font-weight:700;color:var(--md-sys-color-on-surface-variant)!important;background:transparent;border:none;margin:0;transition:background-color var(--md-sys-motion-effects-fast),color var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial)}html[data-md3e-theme] #site-main nav.navigation.pagination .page-numbers:is(.next,.prev){background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface)!important;padding:0 16px}html[data-md3e-theme] #site-main nav.navigation.pagination a.page-numbers:hover{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)!important;transform:scale(1.06)}html[data-md3e-theme] #site-main nav.navigation.pagination .page-numbers.current{background:var(--md-sys-color-primary);color:var(--md-sys-color-on-primary)!important;box-shadow:var(--md-sys-elevation-1)}html[data-md3e-theme] #site-main .site-column-aside .widget{background:var(--md-sys-color-surface-container-low);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);padding:18px;margin-bottom:20px;box-shadow:none}html[data-md3e-theme] #site-main .site-column-aside .widget:has(.yarpp-related-none){display:none!important}html[data-md3e-theme] #site-main .site-column-aside .widget-title{font-family:var(--md-sys-typescale-font-brand);font-size:1rem;font-weight:800;color:var(--md-sys-color-on-surface);margin:0 0 14px;padding:0;border:none;text-transform:none;letter-spacing:-.01em}html[data-md3e-theme] #site-main #text-57 .textwidget{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}html[data-md3e-theme] #site-main #text-57 .textwidget p{margin:0}html[data-md3e-theme] #site-main #text-57 .textwidget a{display:block;border-radius:14px;overflow:hidden;aspect-ratio:4 / 3;background:var(--md-sys-color-surface-container-highest)}html[data-md3e-theme] #site-main #text-57 .textwidget img{width:100%!important;height:100%!important;object-fit:cover;border:none!important;margin:0;display:block;transition:transform .32s cubic-bezier(.2,0,0,1)}html[data-md3e-theme] #site-main #text-57 .textwidget a:hover img{transform:scale(1.06)}html[data-md3e-theme] #site-main .site-column-aside .yarpp-related-widget ul{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px}html[data-md3e-theme] #site-main .site-column-aside .yarpp-related-widget li{background:var(--md-sys-color-surface-container)!important;color:var(--md-sys-color-on-surface)!important;border-radius:16px;padding:10px;margin:0;border:1px solid transparent;transition:background-color var(--md-sys-motion-effects-fast),border-color var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial)}html[data-md3e-theme] #site-main .site-column-aside .yarpp-related-widget li:hover{background:var(--md-sys-color-surface-container-high)!important;border-color:var(--md-sys-color-outline-variant);transform:translate(3px)}html[data-md3e-theme] #site-main .site-column-aside .yarpp-related-widget li a{display:grid;grid-template-columns:72px minmax(0,1fr);gap:10px;align-items:center;background:transparent!important;color:var(--md-sys-color-on-surface)!important;text-align:left;text-decoration:none}html[data-md3e-theme] #site-main .site-column-aside .yarpp-related-widget img.crp_thumb{order:-1;width:72px;height:72px;object-fit:cover;border-radius:12px;margin:0}html[data-md3e-theme] #site-main .site-column-aside .yarpp-related-widget span.crp_title{color:var(--md-sys-color-on-surface)!important;background:transparent!important;text-align:left;font-size:.84rem;font-weight:700;line-height:1.38;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;transition:color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main .site-column-aside .yarpp-related-widget li:hover span.crp_title{color:var(--md-sys-color-primary)!important}html[data-md3e-theme] #site-main .site-column-aside .yarpp-related-widget span.crp_date{display:block;margin-top:6px;padding-left:82px;font-size:.74rem;color:var(--md-sys-color-on-surface-variant)!important;background:transparent!important;text-align:left}html[data-md3e-theme] #site-footer-credit{background:var(--md-sys-color-surface-container-low)!important;border-top:1px solid var(--md-sys-color-outline-variant)!important;color:var(--md-sys-color-on-surface-variant)!important;padding:28px 20px calc(28px + env(safe-area-inset-bottom,0px))!important;text-align:center}html[data-md3e-theme] #site-footer-credit a{color:var(--md-sys-color-primary)!important;font-weight:600}@media(hover:none)and (pointer:coarse){html[data-md3e-theme] #site-main .site-column-aside .yarpp-related-widget li:hover{transform:none}}@media(max-width:1060px){html[data-md3e-theme] #site-main .site-section-wrapper-main{grid-template-columns:minmax(0,1fr)!important}html[data-md3e-theme] #site-main{padding:14px 16px 88px!important}}@media(max-width:1060px)and (min-width:641px){html[data-md3e-theme] #site-main .site-column-aside .yarpp-related-widget ul{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}}@media(max-width:640px){html[data-md3e-theme] #site-main{padding:12px 12px calc(88px + env(safe-area-inset-bottom,0px))!important}html[data-md3e-theme] #site-main .md3e-filter-chip{height:34px;padding:0 11px;font-size:.8rem}html[data-md3e-theme] #site-main .md3e-action-chip{min-height:36px;height:auto;padding:6px 12px;max-width:100%;font-size:.8rem;white-space:normal;word-break:break-word}html[data-md3e-theme] #site-main nav.navigation.pagination{margin:22px 0 8px}html[data-md3e-theme] #site-main nav.navigation.pagination .nav-links{width:100%;border-radius:20px;padding:8px;gap:4px}html[data-md3e-theme] #site-main nav.navigation.pagination .page-numbers{min-width:36px;height:36px;padding:0 10px;font-size:.84rem}html[data-md3e-theme] #site-main nav.navigation.pagination .page-numbers:is(.next,.prev){padding:0 12px}html[data-md3e-theme] #site-main .site-column-aside .widget{padding:14px;border-radius:20px;margin-bottom:14px}}";

  // src/styles/archive.css
  var archive_default = "#site-main .md3e-archive-toolbar{display:flex;flex-direction:column;gap:10px;margin-bottom:20px;padding:12px 16px;background:var(--md-sys-color-surface-container-low);color:var(--md-sys-color-on-surface);border-radius:var(--md-sys-shape-corner-xl);border:1px solid var(--md-sys-color-outline-variant)}.md3e-archive-bar-row{display:flex;flex-wrap:nowrap;align-items:center;justify-content:space-between;gap:12px}.md3e-chip-strip{display:flex;align-items:center;gap:8px;overflow-x:auto;flex:1 1 auto;min-width:0;padding-bottom:2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.md3e-chip-strip::-webkit-scrollbar{display:none}.md3e-toolbar-divider{width:1px;height:22px;background:var(--md-sys-color-outline-variant);flex-shrink:0;margin:0 2px}.md3e-dir-jump-group{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}html[data-md3e-theme] #site-main .md3e-dir-jump-chip{display:inline-flex;align-items:center;gap:5px;height:34px;padding:0 12px;border-radius:12px;border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface-variant)!important;font-size:.82rem;font-weight:600;white-space:nowrap;flex-shrink:0;cursor:pointer;transition:background-color var(--md-sys-motion-effects-fast),color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main .md3e-dir-jump-chip:hover{background:var(--md-sys-color-tertiary-container);color:var(--md-sys-color-on-tertiary-container)!important;border-color:transparent}.md3e-dir-jump-chip svg{width:15px;height:15px;fill:currentColor;flex-shrink:0}.md3e-dir-jump-chip .md3e-jump-arrow svg{width:13px;height:13px;opacity:.65}.md3e-archive-context-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 14px;padding-top:10px;border-top:1px solid color-mix(in srgb,var(--md-sys-color-outline-variant) 65%,transparent)}.md3e-archive-context-meta{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px;min-width:0}html[data-md3e-theme] #site-main .md3e-archive-context-title{font-family:var(--md-sys-typescale-font-brand);font-size:clamp(1.06rem,1.6vw,1.28rem);font-weight:800;color:var(--md-sys-color-on-surface);margin:0;padding:0;border:none;background:transparent;line-height:1.3}.md3e-archive-context-desc{font-size:.84rem;font-weight:500;color:var(--md-sys-color-on-surface-variant)}.md3e-sort-group{flex-wrap:wrap}html[data-md3e-theme] #site-main .md3e-sort-btn{height:32px;padding:0 12px;font-size:.8rem}#site-main .md3e-empty-state{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:12px;padding:52px 24px;background:var(--md-sys-color-surface-container-low);color:var(--md-sys-color-on-surface);border-radius:var(--md-sys-shape-corner-xl);border:1px solid var(--md-sys-color-outline-variant)}.md3e-empty-state-icon{width:56px;height:56px;border-radius:18px;display:inline-flex;align-items:center;justify-content:center;background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container);margin-bottom:4px}.md3e-empty-state-icon svg{width:28px;height:28px;fill:currentColor}html[data-md3e-theme] #site-main .md3e-empty-state-title{margin:0;padding:0;border:none;font-family:var(--md-sys-typescale-font-brand);font-size:clamp(1.08rem,1.8vw,1.28rem);font-weight:800;color:var(--md-sys-color-on-surface);line-height:1.35}.md3e-empty-state-desc{margin:0;max-width:460px;font-size:.9rem;line-height:1.65;color:var(--md-sys-color-on-surface-variant)}.md3e-empty-state-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;margin-top:8px}html[data-md3e-theme] #site-main .md3e-empty-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:0 20px;border-radius:var(--md-sys-shape-corner-full);font-size:.875rem;font-weight:700;text-decoration:none;transition:transform var(--md-sys-motion-spring-fast-spatial),filter var(--md-sys-motion-effects-fast),background-color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main .md3e-empty-btn-primary{background:var(--md-sys-color-primary);color:var(--md-sys-color-on-primary)!important}html[data-md3e-theme] #site-main .md3e-empty-btn-primary:hover{filter:brightness(1.06)}html[data-md3e-theme] #site-main .md3e-empty-btn-tonal{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)!important}html[data-md3e-theme] #site-main .md3e-empty-btn-tonal:hover{filter:brightness(.96)}html[data-md3e-theme] #site-main ul.site-archive-posts{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:20px!important;list-style:none;margin:0;padding:0;width:100%}html[data-md3e-theme][data-md3e-density=compact] #site-main ul.site-archive-posts{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:14px!important}html[data-md3e-theme][data-md3e-density=list] #site-main ul.site-archive-posts{grid-template-columns:minmax(0,1fr)!important;gap:12px!important}html[data-md3e-theme] #site-main ul.site-archive-posts>li.site-archive-post{width:100%!important;margin:0!important;padding:0!important;float:none!important;background:var(--md-sys-color-surface-container-low);border-radius:var(--md-sys-shape-corner-lg);border:1px solid var(--md-sys-color-outline-variant);overflow:hidden;display:flex!important;flex-direction:column;box-shadow:none;cursor:pointer;transition:transform var(--md-sys-motion-spring-default-spatial),border-radius var(--md-sys-motion-spring-fast-spatial),box-shadow var(--md-sys-motion-effects-default),background-color var(--md-sys-motion-effects-default),border-color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main ul.site-archive-posts>li.site-archive-post:hover{transform:translateY(-4px);border-radius:var(--md-sys-shape-corner-xl);background:var(--md-sys-color-surface-container);border-color:var(--md-sys-color-primary);box-shadow:var(--md-sys-elevation-2)}html[data-md3e-theme] #site-main ul.site-archive-posts>li.site-archive-post:active{transform:scale(.985);border-radius:18px}.md3e-card-media{position:relative;width:100%;aspect-ratio:4 / 3;background:var(--md-sys-color-surface-container-highest);overflow:hidden}html[data-md3e-theme] #site-main .md3e-card-cover-link{display:block;width:100%;height:100%}html[data-md3e-theme] #site-main .md3e-card-media img{width:100%;height:100%;object-fit:cover;display:block;margin:0;border:none;transition:transform .42s cubic-bezier(.2,0,0,1),opacity .26s ease}li.site-archive-post:hover .md3e-card-media img{transform:scale(1.045)}.md3e-card-badges{position:absolute;top:10px;left:10px;display:flex;flex-wrap:wrap;gap:6px;z-index:2}.md3e-rating-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:var(--md-sys-shape-corner-full);font-size:.72rem;font-weight:800;letter-spacing:.03em;backdrop-filter:blur(8px);box-shadow:0 2px 6px #00000038}.md3e-rating-badge.is-nsfw{background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container)}.md3e-rating-badge.is-sfw{background:var(--md-sys-color-safe-container);color:var(--md-sys-color-on-safe-container)}.md3e-rating-badge.is-r15{background:var(--md-sys-color-tertiary-container);color:var(--md-sys-color-on-tertiary-container)}.md3e-rating-badge.is-req{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)}html[data-md3e-theme] #site-main button.md3e-rj-chip{position:absolute;bottom:10px;right:10px;display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:var(--md-sys-shape-corner-full);border:1px solid rgba(255,255,255,.18);background:#120c0ec2;backdrop-filter:blur(8px);color:#fff;font-family:var(--md-sys-typescale-font-brand);font-variant-numeric:tabular-nums;font-size:.74rem;font-weight:700;cursor:pointer;z-index:2;transition:background-color var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial)}html[data-md3e-theme] #site-main button.md3e-rj-chip:hover{background:var(--md-sys-color-primary);color:var(--md-sys-color-on-primary);transform:scale(1.05)}.md3e-rj-chip svg{width:13px;height:13px;fill:currentColor}.md3e-card-body{padding:14px 16px 16px;display:flex;flex-direction:column;gap:10px;flex:1}html[data-md3e-density=compact] .md3e-card-body{padding:11px 12px 12px;gap:8px}html[data-md3e-theme] #site-main .md3e-card-title{margin:0;font-family:var(--md-sys-typescale-font-brand);font-size:.98rem;font-weight:700;line-height:1.42;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-align:left}html[data-md3e-theme] #site-main .md3e-card-title a{color:var(--md-sys-color-on-surface)!important}html[data-md3e-theme] #site-main li.site-archive-post:hover .md3e-card-title a{color:var(--md-sys-color-primary)!important}.md3e-card-meta-chips{display:flex;flex-wrap:wrap;gap:6px}html[data-md3e-theme] #site-main .md3e-tonal-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:10px;background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface-variant)!important;font-size:.76rem;font-weight:600;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transition:background-color var(--md-sys-motion-effects-fast),color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main a.md3e-tonal-pill:hover{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)!important}.md3e-tonal-pill svg{width:13px;height:13px;fill:currentColor;flex-shrink:0}.md3e-card-footer{margin-top:auto;display:flex;align-items:center;justify-content:space-between;font-size:.76rem;color:var(--md-sys-color-on-surface-variant)}html[data-md3e-theme][data-md3e-density=list] #site-main ul.site-archive-posts>li.site-archive-post{flex-direction:row;align-items:stretch}html[data-md3e-density=list] .md3e-card-media{width:210px;flex-shrink:0;aspect-ratio:4 / 3}@media(hover:none)and (pointer:coarse){html[data-md3e-theme] #site-main ul.site-archive-posts>li.site-archive-post:hover{transform:none;box-shadow:none}li.site-archive-post:hover .md3e-card-media img{transform:none}}@media(max-width:1240px){html[data-md3e-theme] #site-main ul.site-archive-posts{grid-template-columns:repeat(2,minmax(0,1fr))!important}html[data-md3e-theme][data-md3e-density=compact] #site-main ul.site-archive-posts{grid-template-columns:repeat(3,minmax(0,1fr))!important}}@media(max-width:768px){.md3e-archive-bar-row{flex-wrap:wrap}}@media(max-width:640px){#site-main .md3e-archive-toolbar{padding:10px 12px;gap:8px;margin-bottom:14px;border-radius:20px}.md3e-archive-bar-row{gap:8px}.md3e-chip-strip{width:100%;flex:1 1 100%;gap:6px}html[data-md3e-theme] #site-main .md3e-dir-jump-chip{height:32px;padding:0 10px;font-size:.78rem}.md3e-archive-context-row{flex-direction:column;align-items:stretch;gap:8px;padding-top:8px}.md3e-sort-group{flex-wrap:nowrap;overflow-x:auto;max-width:100%;padding-bottom:2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.md3e-sort-group::-webkit-scrollbar{display:none}.md3e-sort-btn{flex-shrink:0}#site-main .md3e-empty-state{padding:36px 18px}.md3e-empty-state-actions{width:100%}html[data-md3e-theme] #site-main .md3e-empty-btn{flex:1 1 auto}html[data-md3e-theme] #site-main ul.site-archive-posts{grid-template-columns:minmax(0,1fr)!important;gap:14px!important}html[data-md3e-theme][data-md3e-density=compact] #site-main ul.site-archive-posts{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}html[data-md3e-density=compact] .md3e-card-body{padding:9px 10px 10px;gap:6px}html[data-md3e-theme][data-md3e-density=compact] #site-main .md3e-card-title{font-size:.84rem;line-height:1.35}html[data-md3e-density=compact] .md3e-card-badges{top:6px;left:6px;gap:4px}html[data-md3e-density=compact] .md3e-rating-badge{font-size:.65rem;padding:2px 7px}html[data-md3e-theme][data-md3e-density=compact] #site-main button.md3e-rj-chip{bottom:6px;right:6px;padding:2px 7px;font-size:.66rem;gap:3px}html[data-md3e-density=compact] .md3e-rj-chip svg{width:11px;height:11px}html[data-md3e-theme][data-md3e-density=compact] #site-main .md3e-tonal-pill{font-size:.7rem;padding:2px 7px}html[data-md3e-density=compact] .md3e-card-footer{font-size:.7rem}html[data-md3e-theme][data-md3e-density=list] #site-main ul.site-archive-posts{gap:10px!important}html[data-md3e-density=list] .md3e-card-media{width:118px;aspect-ratio:auto;min-height:92px;align-self:stretch}html[data-md3e-density=list] .md3e-card-badges{top:6px;left:6px}html[data-md3e-density=list] .md3e-rating-badge{font-size:.64rem;padding:2px 6px}html[data-md3e-theme][data-md3e-density=list] #site-main button.md3e-rj-chip{bottom:6px;right:6px;padding:2px 6px;font-size:.64rem}html[data-md3e-density=list] .md3e-card-body{padding:10px 12px;gap:6px;min-width:0}html[data-md3e-theme][data-md3e-density=list] #site-main .md3e-card-title{font-size:.88rem}}";

  // src/styles/directory.css
  var directory_default = "#site-main .md3e-dir-controls{background:var(--md-sys-color-surface-container-low);color:var(--md-sys-color-on-surface);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);padding:18px 20px;margin-bottom:16px;display:flex;flex-direction:column;gap:14px}.md3e-dir-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}.md3e-dir-title-wrap{display:flex;align-items:center;gap:10px}.md3e-dir-actions-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}html[data-md3e-theme] #site-main .md3e-dir-title{font-family:var(--md-sys-typescale-font-brand);font-size:1.35rem;font-weight:800;margin:0;padding:0;border:none;background:transparent;color:var(--md-sys-color-on-surface)}.md3e-dir-stats{display:inline-flex;align-items:center;padding:4px 12px;border-radius:var(--md-sys-shape-corner-full);background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container);font-family:var(--md-sys-typescale-font-brand);font-variant-numeric:tabular-nums;font-size:.78rem;font-weight:700}.md3e-dir-search-row{display:flex;flex-wrap:wrap;align-items:center;gap:12px}.md3e-dir-input-box{flex:1 1 260px;display:flex;align-items:center;height:44px;padding:0 12px 0 16px;border-radius:var(--md-sys-shape-corner-full);background:var(--md-sys-color-surface-container-high);border:1.5px solid transparent;transition:background-color var(--md-sys-motion-effects-fast),border-color var(--md-sys-motion-effects-fast)}.md3e-dir-input-box:focus-within{background:var(--md-sys-color-surface-container-lowest);border-color:var(--md-sys-color-primary)}.md3e-dir-input-box svg{width:18px;height:18px;fill:var(--md-sys-color-on-surface-variant);margin-right:8px;flex-shrink:0}html[data-md3e-theme] #site-main input.md3e-dir-input{flex:1;min-width:0;border:none;outline:none;background:transparent;color:var(--md-sys-color-on-surface);font-size:.9rem;padding:0;margin:0;box-shadow:none}html[data-md3e-theme] #site-main input.md3e-dir-input:focus{border:none;outline:none;background:transparent;box-shadow:none}html[data-md3e-theme] #site-main input.md3e-dir-input::placeholder{color:var(--md-sys-color-on-surface-variant);opacity:.8}html[data-md3e-theme] #site-main button.md3e-dir-clear{display:none;width:32px;height:32px;padding:0;border:none;border-radius:50%;background:transparent;color:var(--md-sys-color-on-surface-variant);cursor:pointer;align-items:center;justify-content:center;flex-shrink:0}html[data-md3e-theme] #site-main button.md3e-dir-clear.visible{display:inline-flex}html[data-md3e-theme] #site-main button.md3e-dir-clear:hover{background:color-mix(in srgb,var(--md-sys-color-on-surface) 10%,transparent)}button.md3e-dir-clear svg{width:18px;height:18px;fill:currentColor;margin:0}.md3e-dir-index-strip{display:flex;align-items:center;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.md3e-dir-index-strip::-webkit-scrollbar{display:none}html[data-md3e-theme] #site-main button.md3e-dir-idx-chip{height:30px;padding:0 11px;border-radius:10px;border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface-container);color:var(--md-sys-color-on-surface-variant);font-family:var(--md-sys-typescale-font-brand);font-size:.78rem;font-weight:700;white-space:nowrap;flex-shrink:0;cursor:pointer;transition:background-color var(--md-sys-motion-effects-fast),color var(--md-sys-motion-effects-fast),border-radius var(--md-sys-motion-spring-fast-spatial)}html[data-md3e-theme] #site-main button.md3e-dir-idx-chip:hover{background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface)}html[data-md3e-theme] #site-main button.md3e-dir-idx-chip.is-selected{background:var(--md-sys-color-primary);color:var(--md-sys-color-on-primary);border-color:transparent;border-radius:var(--md-sys-shape-corner-full)}.md3e-dir-footer-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}.md3e-dir-nav-pills{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.md3e-dir-tip{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 14px;border-radius:14px;background:var(--md-sys-color-surface-container);color:var(--md-sys-color-on-surface-variant);font-size:.82rem;font-weight:500}.md3e-dir-tip code{padding:1px 6px;border-radius:6px;background:var(--md-sys-color-surface-container-highest);color:var(--md-sys-color-on-surface);font-weight:700}.md3e-dir-stage{margin-bottom:20px}.md3e-dir-panel{background:var(--md-sys-color-surface-container-low);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);padding:20px}.md3e-dir-grid{display:flex;flex-wrap:wrap;gap:8px}html[data-md3e-theme] #site-main .md3e-dir-stage a.md3e-dir-chip{display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:14px;background:var(--md-sys-color-surface-container);border:1px solid var(--md-sys-color-outline-variant);color:var(--md-sys-color-on-surface)!important;font-size:.85rem;font-weight:600;text-decoration:none;transition:background-color var(--md-sys-motion-effects-fast),border-color var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial),border-radius var(--md-sys-motion-spring-fast-spatial)}html[data-md3e-theme] #site-main .md3e-dir-stage a.md3e-dir-chip:hover{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)!important;border-color:transparent;border-radius:var(--md-sys-shape-corner-full);transform:translateY(-1px)}html[data-md3e-theme] #site-main .md3e-dir-stage a.md3e-dir-chip.is-hot{background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)!important;border-color:transparent}.md3e-dir-count{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:20px;padding:0 6px;border-radius:var(--md-sys-shape-corner-full);background:var(--md-sys-color-surface-container-highest);color:var(--md-sys-color-on-surface-variant);font-family:var(--md-sys-typescale-font-brand);font-variant-numeric:tabular-nums;font-size:.72rem;font-weight:700}a.md3e-dir-chip.is-hot .md3e-dir-count{background:var(--md-sys-color-primary);color:var(--md-sys-color-on-primary)}.md3e-dir-more-bar{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin-top:18px}.md3e-dir-empty{text-align:center;padding:32px;color:var(--md-sys-color-on-surface-variant);font-weight:600}.md3e-tags-groups-list{display:flex;flex-direction:column;gap:14px}.md3e-tag-group-card{background:var(--md-sys-color-surface-container-low);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);overflow:hidden}html[data-md3e-theme] #site-main button.md3e-tag-group-head{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 20px;border:none;background:transparent;color:var(--md-sys-color-on-surface);cursor:pointer;text-align:left;transition:background-color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main button.md3e-tag-group-head:hover{background:var(--md-sys-color-surface-container)}.md3e-tag-group-head-left{display:flex;align-items:center;flex-wrap:wrap;gap:10px;min-width:0}.md3e-tag-group-title{font-family:var(--md-sys-typescale-font-brand);font-size:1.02rem;font-weight:800;color:var(--md-sys-color-on-surface)}.md3e-tag-group-sub{font-size:.8rem;font-weight:500;color:var(--md-sys-color-on-surface-variant)}.md3e-tag-group-badge{display:inline-flex;align-items:center;padding:2px 10px;border-radius:var(--md-sys-shape-corner-full);background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container);font-family:var(--md-sys-typescale-font-brand);font-variant-numeric:tabular-nums;font-size:.74rem;font-weight:700}.md3e-tag-group-chevron svg{width:20px;height:20px;fill:var(--md-sys-color-on-surface-variant);display:block;transition:transform var(--md-sys-motion-spring-fast-spatial)}.md3e-tag-group-card.is-collapsed .md3e-tag-group-chevron svg{transform:rotate(-90deg)}.md3e-tag-group-body{padding:4px 20px 18px}.md3e-tag-group-card.is-collapsed .md3e-tag-group-body{display:none}.md3e-monthly-card{background:var(--md-sys-color-surface-container-low);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);padding:20px;margin-top:20px}.md3e-monthly-card:first-child{margin-top:0}.md3e-monthly-header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}html[data-md3e-theme] #site-main .md3e-monthly-title{display:flex;align-items:center;gap:8px;margin:0;font-family:var(--md-sys-typescale-font-brand);font-size:1.1rem;font-weight:800;color:var(--md-sys-color-on-surface);background:transparent;border:none}.md3e-monthly-title svg{width:20px;height:20px;fill:var(--md-sys-color-primary)}.md3e-year-strip{display:flex;flex-wrap:wrap;gap:8px}.md3e-monthly-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:10px}html[data-md3e-theme] #site-main a.md3e-monthly-chip{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 14px;border-radius:16px;background:var(--md-sys-color-surface-container);border:1px solid var(--md-sys-color-outline-variant);color:var(--md-sys-color-on-surface)!important;text-decoration:none;transition:background-color var(--md-sys-motion-effects-fast),border-color var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial),border-radius var(--md-sys-motion-spring-fast-spatial)}html[data-md3e-theme] #site-main a.md3e-monthly-chip:hover{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)!important;border-color:transparent;border-radius:var(--md-sys-shape-corner-full);transform:translateY(-1px)}.md3e-monthly-label{display:flex;flex-direction:column;min-width:0}.md3e-monthly-main{font-family:var(--md-sys-typescale-font-brand);font-size:.88rem;font-weight:700;color:inherit}.md3e-monthly-sub{font-size:.72rem;font-weight:500;color:var(--md-sys-color-on-surface-variant)}a.md3e-monthly-chip:hover .md3e-monthly-sub{color:inherit;opacity:.85}.md3e-monthly-count{display:inline-flex;align-items:center;justify-content:center;padding:2px 9px;border-radius:var(--md-sys-shape-corner-full);background:var(--md-sys-color-surface-container-highest);color:var(--md-sys-color-on-surface-variant);font-family:var(--md-sys-typescale-font-brand);font-variant-numeric:tabular-nums;font-size:.74rem;font-weight:700;flex-shrink:0}@media(max-width:768px){html[data-md3e-theme] #site-main input.md3e-dir-input{font-size:16px}}@media(max-width:640px){#site-main .md3e-dir-controls{padding:14px;gap:10px;border-radius:20px}html[data-md3e-theme] #site-main .md3e-dir-title{font-size:1.15rem}.md3e-dir-search-row{gap:8px}.md3e-dir-input-box{flex:1 1 100%;height:42px}.md3e-dir-tip{font-size:.78rem;padding:8px 12px}.md3e-dir-panel,.md3e-monthly-card{padding:14px;border-radius:20px}.md3e-tag-group-card{border-radius:20px}html[data-md3e-theme] #site-main button.md3e-tag-group-head{padding:12px 14px}.md3e-tag-group-body{padding:4px 14px 14px}.md3e-monthly-grid{grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:8px}html[data-md3e-theme] #site-main a.md3e-monthly-chip{padding:9px 11px;border-radius:14px;gap:6px}.md3e-monthly-main{font-size:.82rem}}";

  // src/styles/detail.css
  var detail_default = "#site-main .md3e-hero-card{background:var(--md-sys-color-surface-container-low);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);padding:24px 26px;margin-bottom:20px}html[data-md3e-theme] #site-main p.entry-tagline{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px;font-size:.82rem;color:var(--md-sys-color-on-surface-variant);background:transparent}html[data-md3e-theme] #site-main p.entry-tagline .post-meta-span-time{display:inline-flex;align-items:center;background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-full);padding:3px 12px;font-size:.78rem;font-weight:700;line-height:1.4;box-shadow:none}html[data-md3e-theme] #site-main p.entry-tagline .post-meta-span-time time{background:transparent;color:var(--md-sys-color-on-surface);border:none;padding:0;font-weight:inherit}html[data-md3e-theme] #site-main p.entry-tagline .post-meta-span-category{display:inline-flex;flex-wrap:wrap;gap:6px}html[data-md3e-theme] #site-main p.entry-tagline .post-meta-span-category a{display:inline-flex;align-items:center;padding:3px 11px;border-radius:var(--md-sys-shape-corner-full);background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)!important;font-weight:700;font-size:.76rem}html[data-md3e-theme] #site-main h1.page-title{font-family:var(--md-sys-typescale-font-brand);font-size:clamp(1.38rem,2.5vw,1.95rem);font-weight:800;line-height:1.32;letter-spacing:-.02em;color:var(--md-sys-color-on-surface);margin:0 0 14px;text-align:left}.md3e-hero-sub{font-size:.9rem;color:var(--md-sys-color-on-surface-variant);margin:0 0 16px}.md3e-hero-pills{display:flex;flex-wrap:wrap;gap:8px}html[data-md3e-theme] #site-main .entry-content :is(.fotorama,#img_cover){background:var(--md-sys-color-surface-container-lowest);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);padding:12px;margin:0 0 22px;overflow:hidden;text-align:center}html[data-md3e-theme] #site-main .entry-content #img_cover img{max-width:100%;height:auto;border-radius:var(--md-sys-shape-corner-md);display:block;margin:0 auto}.fotorama__thumb-border{border-color:var(--md-sys-color-primary)!important;border-radius:10px!important}.fotorama__thumb{border-radius:10px!important}.md3e-player-hub,#cleanp_audio,.cleanPlayer{--plyr-color-main: var(--md-sys-color-primary);--plyr-video-background: var(--md-sys-color-surface-container-highest);--plyr-audio-controls-background: var(--md-sys-color-surface-container);--plyr-audio-control-color: var(--md-sys-color-on-surface);--plyr-audio-control-color-hover: var(--md-sys-color-on-primary);--plyr-control-radius: 9999px}#site-main .md3e-player-hub{background:var(--md-sys-color-surface-container-low);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);padding:20px 22px;margin:0 0 24px;scroll-margin-top:calc(84px + env(safe-area-inset-top,0px))}html[data-md3e-theme] #site-main .md3e-select-source-label{margin:0 0 8px;font-family:var(--md-sys-typescale-font-brand);font-size:.84rem;font-weight:700;color:var(--md-sys-color-on-surface-variant);text-align:center}.md3e-source-switcher,html[data-md3e-theme] #site-main #select-id{margin:0 0 16px;text-align:center}html[data-md3e-theme] #site-main #select-id p.select-p{display:inline-flex;flex-wrap:wrap;justify-content:center;gap:3px;margin:0;padding:0}html[data-md3e-theme] #site-main #select-id a.select-a{display:inline-flex;align-items:center;justify-content:center;height:40px;padding:0 20px;background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface-variant)!important;border:none;border-radius:var(--md-sys-shape-corner-sm);font-family:var(--md-sys-typescale-font-brand);font-size:.88rem;font-weight:700;margin:0;cursor:pointer;transition:background-color var(--md-sys-motion-effects-fast),color var(--md-sys-motion-effects-fast),border-radius var(--md-sys-motion-spring-fast-spatial)}html[data-md3e-theme] #site-main #select-id a.select-a:first-child{border-top-left-radius:var(--md-sys-shape-corner-full);border-bottom-left-radius:var(--md-sys-shape-corner-full)}html[data-md3e-theme] #site-main #select-id a.select-a:last-child{border-top-right-radius:var(--md-sys-shape-corner-full);border-bottom-right-radius:var(--md-sys-shape-corner-full)}html[data-md3e-theme] #site-main #select-id a.select-a:hover{background:var(--md-sys-color-surface-container-highest);color:var(--md-sys-color-on-surface)!important}html[data-md3e-theme] #site-main #select-id a.select-a.active{background:var(--md-sys-color-primary);color:var(--md-sys-color-on-primary)!important;border-radius:var(--md-sys-shape-corner-full)}html[data-md3e-theme] #site-main :is(#cleanp_audio,.cleanPlayer,#audioplayer){background:var(--md-sys-color-surface-container);border-radius:var(--md-sys-shape-corner-lg);padding:14px;border:1px solid var(--md-sys-color-outline-variant)}html[data-md3e-theme] #site-main #cleanp_audio .plyr{max-width:100%;width:100%}html[data-md3e-theme] #site-main .plyr__video-wrapper.plyr__video-wrapper--fixed-ratio{padding-bottom:75%!important}html[data-md3e-theme] #site-main [data-plyr=pip]{display:none!important}html[data-md3e-theme] #site-main .plyr__poster{opacity:unset!important}html[data-md3e-theme] #site-main #audioplayer audio{position:relative;width:100%;height:revert!important;border-radius:9999px}.md3e-audio-controls{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;padding:10px 14px;background:var(--md-sys-color-surface-container);border-radius:var(--md-sys-shape-corner-lg);border:1px solid var(--md-sys-color-outline-variant)}.md3e-audio-transport{display:flex;align-items:center;gap:6px}html[data-md3e-theme] #site-main button.md3e-play-morph-btn{display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;min-width:0;padding:0!important;flex-shrink:0;border:none;border-radius:50%;background:var(--md-sys-color-primary);color:var(--md-sys-color-on-primary);cursor:pointer;box-shadow:var(--md-sys-elevation-1);transition:border-radius var(--md-sys-motion-spring-fast-spatial),transform var(--md-sys-motion-spring-fast-spatial),background-color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main button.md3e-play-morph-btn.is-playing{border-radius:15px;background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)}html[data-md3e-theme] #site-main button.md3e-play-morph-btn:active{transform:scale(.92)}html[data-md3e-theme] #site-main button.md3e-play-morph-btn svg{width:24px;height:24px;min-width:24px;fill:currentColor;flex-shrink:0}html[data-md3e-theme] #site-main button.md3e-seek-btn{display:inline-flex;align-items:center;gap:3px;height:36px;padding:0 11px;border-radius:var(--md-sys-shape-corner-full);border:none;background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface);font-family:var(--md-sys-typescale-font-brand);font-size:.78rem;font-weight:700;cursor:pointer;transition:background-color var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial)}html[data-md3e-theme] #site-main button.md3e-seek-btn:hover{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)}html[data-md3e-theme] #site-main button.md3e-seek-btn:active{transform:scale(.94)}.md3e-seek-btn svg{width:16px;height:16px;fill:currentColor}.md3e-audio-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px}html[data-md3e-theme] #site-main button.md3e-tool-pill{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border-radius:var(--md-sys-shape-corner-full);border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface-container-lowest);color:var(--md-sys-color-on-surface-variant);font-family:var(--md-sys-typescale-font-brand);font-variant-numeric:tabular-nums;font-size:.78rem;font-weight:700;cursor:pointer;transition:background-color var(--md-sys-motion-effects-fast),color var(--md-sys-motion-effects-fast),border-color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main button.md3e-tool-pill.is-active{background:var(--md-sys-color-tertiary-container);color:var(--md-sys-color-on-tertiary-container);border-color:transparent}.md3e-tool-pill svg{width:15px;height:15px;fill:currentColor}html[data-md3e-theme] #site-main :is(#cleanp_audio,#audioplayer) hr.post-hr{border:none;height:1px;background:var(--md-sys-color-outline-variant);margin:14px 0}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist){width:100%;border-collapse:separate;border-spacing:0 6px;margin:0;background:transparent}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) tr{background:var(--md-sys-color-surface-container-low);transition:background-color var(--md-sys-motion-effects-fast);cursor:pointer}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) tr:first-child{background:transparent;cursor:default}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) tr:not(:first-child):hover{background:var(--md-sys-color-surface-container-high)}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) tr.md3e-chapter-active{background:var(--md-sys-color-secondary-container)}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) td{padding:10px 12px;border:none;vertical-align:middle}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) td:first-child{border-top-left-radius:14px;border-bottom-left-radius:14px;width:96px;white-space:nowrap;overflow-wrap:normal}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) td:last-child{border-top-right-radius:14px;border-bottom-right-radius:14px}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) td.start_time a{display:inline-flex;padding:3px 9px;border-radius:8px;background:var(--md-sys-color-surface-container-highest);color:var(--md-sys-color-on-surface-variant)!important;font-family:var(--md-sys-typescale-font-brand);font-variant-numeric:tabular-nums;font-size:.78rem;font-weight:700;white-space:nowrap;overflow-wrap:normal}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) tr.md3e-chapter-active td.start_time a{background:var(--md-sys-color-primary);color:var(--md-sys-color-on-primary)!important}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) td.chapter_title{font-weight:600;color:var(--md-sys-color-on-surface);text-align:left}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) td.chapter_title a{color:var(--md-sys-color-on-surface)!important;display:flex;align-items:center;justify-content:space-between;gap:8px}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) tr.md3e-chapter-active td.chapter_title a{color:var(--md-sys-color-on-secondary-container)!important;font-weight:700}html[data-md3e-theme] #site-main .chp .chp__playlist{background:transparent;margin:14px 0 0;padding:0;display:flex;flex-direction:column;gap:6px;border:none;font-family:var(--md-sys-typescale-font-plain)}html[data-md3e-theme] #site-main .chp .chp__playlist .chp__item{background:var(--md-sys-color-surface-container-low)!important;color:var(--md-sys-color-on-surface)!important;border-radius:14px;margin:0;padding:0;transition:background-color var(--md-sys-motion-effects-fast),color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main .chp .chp__playlist .chp__item:hover{background:var(--md-sys-color-surface-container-high)!important}html[data-md3e-theme] #site-main .chp .chp__playlist .chp__item.chp__item--active{background:var(--md-sys-color-secondary-container)!important;color:var(--md-sys-color-on-secondary-container)!important}html[data-md3e-theme] #site-main .chp .chp__playlist .chp__item__title{display:flex;align-items:center;gap:10px;padding:11px 14px;font-size:.9rem;font-weight:600;line-height:1.4;white-space:normal}html[data-md3e-theme] #site-main .chp .chp__playlist .chp__item.chp__item--active .chp__item__title{font-weight:700}html[data-md3e-theme] #site-main .chp .chp__playlist .chp__item__descr{font-size:.8rem;color:var(--md-sys-color-on-surface-variant);opacity:.9}html[data-md3e-theme] #site-main .chp .chp__playlist .chp__item.chp__item--active .chp__item__descr{color:var(--md-sys-color-on-secondary-container);opacity:.85}.chp .chp__playlist .chp__item .md3e-eq{margin-left:auto;flex-shrink:0}.md3e-eq{display:inline-flex;align-items:flex-end;gap:2px;height:14px}.md3e-eq span{width:3px;background:var(--md-sys-color-primary);border-radius:2px;animation:md3e-eq-bar .8s ease-in-out infinite alternate}.md3e-eq span:nth-child(2){animation-delay:.2s}.md3e-eq span:nth-child(3){animation-delay:.4s}@keyframes md3e-eq-bar{0%{height:4px}to{height:14px}}html[data-md3e-theme] #site-main #dl_links{background:var(--md-sys-color-surface-container);border-radius:var(--md-sys-shape-corner-lg);padding:20px;border:1px solid var(--md-sys-color-outline-variant)}html[data-md3e-theme] #site-main #dl_links a{display:inline-flex;align-items:center;gap:8px;padding:12px 26px;border-radius:var(--md-sys-shape-corner-full);background:var(--md-sys-color-primary);color:var(--md-sys-color-on-primary)!important;font-family:var(--md-sys-typescale-font-brand);font-weight:700;box-shadow:var(--md-sys-elevation-1);transition:transform var(--md-sys-motion-spring-fast-spatial),box-shadow var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main #dl_links a:hover{transform:translateY(-2px);box-shadow:var(--md-sys-elevation-2)}#dl_links a svg{width:18px;height:18px;fill:currentColor}html[data-md3e-theme] #site-main :is(#button-desc,#hide-desc,#pr_dsc_en,[id=pr_dsc]){margin:0 0 10px!important}html[data-md3e-theme] #site-main :is(#button-desc,#hide-desc,#pr_dsc_en,[id=pr_dsc]):hover{transform:none}html[data-md3e-theme] #site-main :is(#button-desc,#hide-desc,#pr_dsc_en,[id=pr_dsc]) :is(a,button),html[data-md3e-theme] #site-main #hide-desc-button{display:inline-flex;align-items:center;gap:8px;padding:8px 18px;border:none;border-radius:var(--md-sys-shape-corner-full);background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)!important;font-family:var(--md-sys-typescale-font-brand);font-weight:700;font-size:.92rem;line-height:1.25;opacity:1;cursor:pointer;transition:background-color var(--md-sys-motion-effects-fast),color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main :is(#button-desc,#hide-desc,#pr_dsc_en,[id=pr_dsc]) :is(a,button):hover,html[data-md3e-theme] #site-main #hide-desc-button:hover{background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)!important;transform:none}#hr-desc{display:none!important}html[data-md3e-theme] #site-main :is(#jp-desc,#jp-desc-active,#englishDesc){background:var(--md-sys-color-surface-container-low);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);padding:20px 24px;margin-bottom:22px;color:var(--md-sys-color-on-surface);line-height:1.7}html[data-md3e-theme] #site-main #jp-desc{max-height:300px;overflow:clip;-webkit-mask-image:linear-gradient(180deg,#fff 20%,transparent);mask-image:linear-gradient(180deg,#fff 20%,transparent)}html[data-md3e-theme] #site-main #jp-desc-active{max-height:none;overflow:visible;-webkit-mask-image:none;mask-image:none}html[data-md3e-theme] #site-main :is(#jp-desc,#jp-desc-active,#englishDesc) a{color:var(--md-sys-color-primary)!important;text-decoration:underline;text-underline-offset:2px}html[data-md3e-theme] #site-main :is(#jp-desc,#jp-desc-active,#englishDesc) img{max-width:100%;height:auto;border-radius:var(--md-sys-shape-corner-md);margin:10px auto;display:block;cursor:zoom-in;transition:transform var(--md-sys-motion-spring-fast-spatial)}html[data-md3e-theme] #site-main :is(#jp-desc,#jp-desc-active,#englishDesc) img:hover{transform:scale(1.01)}html[data-md3e-theme] #site-main p.post-meta.post-tags{background:var(--md-sys-color-surface-container-low);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);padding:16px 20px!important;display:flex;flex-wrap:wrap;align-items:center;gap:8px;line-height:1.5;margin:20px 0!important}p.post-meta.post-tags strong{font-family:var(--md-sys-typescale-font-brand);font-size:.85rem;color:var(--md-sys-color-on-surface-variant);margin-right:4px}html[data-md3e-theme] #site-main :is(p.post-meta.post-tags a,button.md3e-tag-toggle){display:inline-flex;align-items:center;padding:5px 12px;border-radius:10px;background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface)!important;border:1px solid var(--md-sys-color-outline-variant);font-size:.8rem;font-weight:600;cursor:pointer;transition:background-color var(--md-sys-motion-effects-fast),border-radius var(--md-sys-motion-spring-fast-spatial),color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main :is(p.post-meta.post-tags a,button.md3e-tag-toggle):hover{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)!important;border-color:transparent;border-radius:var(--md-sys-shape-corner-full)}html[data-md3e-theme] #site-main p.post-meta.post-tags a.md3e-tag-hidden{display:none}.md3e-post-nav{display:flex;justify-content:space-between;gap:12px;margin:20px 0}html[data-md3e-theme] #site-main .md3e-post-nav :is(.alignLeftNav,.alignRightNav){float:none;margin:0}html[data-md3e-theme] #site-main .md3e-post-nav a{display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:var(--md-sys-shape-corner-full);background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface)!important;font-weight:700;font-size:.86rem;border:1px solid var(--md-sys-color-outline-variant)}html[data-md3e-theme] #site-main .md3e-post-nav a:hover{background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)!important}#site-main .md3e-random-card{display:flex;align-items:center;gap:16px;padding:14px 18px;margin:20px 0;background:var(--md-sys-color-surface-container-low);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl)}.md3e-random-card-title{font-weight:800;font-size:.98rem;margin-bottom:4px}.md3e-random-card-sub{font-size:.84rem;color:var(--md-sys-color-on-surface-variant)}.md3e-random-card-go{margin-left:auto}html[data-md3e-theme] #site-main .md3e-random-card img{width:112px;height:84px;object-fit:cover;border-radius:14px;border:none;margin:0}@media(max-width:640px){#site-main .md3e-hero-card{padding:16px;border-radius:20px;margin-bottom:14px}html[data-md3e-theme] #site-main h1.page-title{font-size:1.24rem;margin-bottom:10px}.md3e-hero-sub{font-size:.84rem;margin-bottom:12px}html[data-md3e-theme] #site-main .entry-content :is(.fotorama,#img_cover){padding:8px;border-radius:18px;margin-bottom:16px}#site-main .md3e-player-hub{padding:14px 12px;border-radius:20px;margin-bottom:16px;scroll-margin-top:calc(70px + env(safe-area-inset-top,0px))}html[data-md3e-theme] #site-main #select-id p.select-p,.md3e-source-switcher .md3e-connected-group{display:flex;width:100%}html[data-md3e-theme] #site-main #select-id a.select-a,html[data-md3e-theme] #site-main .md3e-source-switcher .md3e-seg-btn{flex:1 1 auto;height:38px;padding:0 10px;font-size:.82rem}html[data-md3e-theme] #site-main :is(#cleanp_audio,#audioplayer){padding:10px;border-radius:16px}.md3e-audio-controls{padding:10px;gap:10px;margin-top:12px}.md3e-audio-transport{width:100%;justify-content:center;gap:5px}html[data-md3e-theme] #site-main button.md3e-play-morph-btn{width:44px;height:44px}html[data-md3e-theme] #site-main button.md3e-seek-btn{height:34px;padding:0 9px;font-size:.74rem}.md3e-audio-tools{width:100%;justify-content:center;gap:6px}html[data-md3e-theme] #site-main button.md3e-tool-pill{flex:1 1 auto;justify-content:center;padding:0 10px;font-size:.75rem}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) td{padding:9px 8px}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) td:first-child{width:72px}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) td.start_time a{font-size:.72rem;padding:3px 7px}html[data-md3e-theme] #site-main :is(#plyr-chapter-playlist,#basic-chapter-playlist) td.chapter_title{font-size:.84rem;word-break:break-word}html[data-md3e-theme] #site-main #dl_links{padding:14px}html[data-md3e-theme] #site-main #dl_links a{width:100%;justify-content:center}html[data-md3e-theme] #site-main :is(#jp-desc,#jp-desc-active,#englishDesc){padding:14px 16px;border-radius:18px;margin-bottom:16px;font-size:.92rem}html[data-md3e-theme] #site-main p.post-meta.post-tags{padding:12px 14px!important;border-radius:18px;gap:6px;margin:14px 0!important}.md3e-post-nav{gap:8px;margin:14px 0}html[data-md3e-theme] #site-main .md3e-post-nav a{padding:9px 14px;font-size:.82rem}#site-main .md3e-random-card{flex-wrap:wrap;padding:12px 14px;gap:12px;border-radius:20px}html[data-md3e-theme] #site-main .md3e-random-card img{width:84px;height:63px;border-radius:12px}.md3e-random-card>div{flex:1 1 150px;min-width:0}.md3e-random-card-go{width:100%;justify-content:center;margin-left:0}}@media(max-width:520px){#cleanp_audio .plyr__controls{flex-wrap:wrap!important;gap:4px!important}}@media(max-width:380px){html[data-md3e-theme] #site-main button.md3e-seek-btn{padding:0 7px;font-size:.7rem}.md3e-seek-btn svg{display:none}}";

  // src/styles/comments.css
  var comments_default = 'html[data-md3e-theme] #site-main #ilovewp-comments:not(.comments-area){background:transparent!important;border:none;padding:0;margin-top:24px;box-shadow:none}html[data-md3e-theme] #site-main #ilovewp-comments.comments-area,html[data-md3e-theme] #site-main .comments-area{background:var(--md-sys-color-surface-container-low)!important;color:var(--md-sys-color-on-surface)!important;border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);padding:22px 24px;margin-top:20px}html[data-md3e-theme] #site-main #ilovewp-comments hr{border:none;height:1px;background:var(--md-sys-color-outline-variant);margin:20px 0}html[data-md3e-theme] #site-main #ilovewp-comments :is(.comments-title,.comment-reply-title,h2,h3){font-family:var(--md-sys-typescale-font-brand);color:var(--md-sys-color-on-surface)!important;opacity:1;background:transparent!important;border:none;margin:0 0 12px}html[data-md3e-theme] #site-main #ilovewp-comments :is(.comment-list,.commentlist,.children){list-style:none;padding-left:0;margin:14px 0 0;display:flex;flex-direction:column;gap:12px}html[data-md3e-theme] #site-main #ilovewp-comments .children{padding-left:22px;margin-top:10px}html[data-md3e-theme] #site-main #ilovewp-comments li.comment,html[data-md3e-theme] #site-main #ilovewp-comments .children .comment{background:transparent!important;border:none;border-left:none;padding:0;margin:0}html[data-md3e-theme] #site-main #ilovewp-comments .comment-body,html[data-md3e-theme] #site-main #ilovewp-comments li.comment:not(:has(.comment-body)){background:var(--md-sys-color-surface-container)!important;border:1px solid var(--md-sys-color-outline-variant);border-radius:18px;padding:14px 16px;color:var(--md-sys-color-on-surface)!important}html[data-md3e-theme] #site-main #ilovewp-comments :is(.comment-author,.comment-author b,.comment-author .fn,.comment-author cite,.comment-author a){color:var(--md-sys-color-on-surface)!important;font-weight:700;font-style:normal;opacity:1;background:transparent!important}html[data-md3e-theme] #site-main #ilovewp-comments :is(.comment-metadata,.comment-metadata a,.comment-metadata time,.comment-meta a){color:var(--md-sys-color-primary)!important;font-size:.78rem;font-weight:600;opacity:1;background:transparent!important}html[data-md3e-theme] #site-main #ilovewp-comments :is(.comment-content,.comment-content p,.comment-body p,.comment-awaiting-moderation){color:var(--md-sys-color-on-surface)!important;opacity:1;line-height:1.65;margin:6px 0 0;background:transparent!important}html[data-md3e-theme] #site-main #ilovewp-comments .reply{margin-top:8px}#ilovewp-comments #reply-title:has(#cancel-comment-reply-link[style*="display:none"]),#ilovewp-comments #reply-title:has(#cancel-comment-reply-link[style*="display: none"]){margin:0;min-height:0}html[data-md3e-theme] #site-main #ilovewp-comments :is(.reply a,.comment-reply-link){display:inline-flex}#cancel-comment-reply-link{display:inline-flex}html[data-md3e-theme] #site-main #ilovewp-comments :is(.reply a,.comment-reply-link,#cancel-comment-reply-link){align-items:center;padding:4px 12px;border-radius:var(--md-sys-shape-corner-full);background:var(--md-sys-color-secondary-container)!important;color:var(--md-sys-color-on-secondary-container)!important;font-size:.78rem;font-weight:700;opacity:1;text-decoration:none;transition:background-color var(--md-sys-motion-effects-fast),color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main #ilovewp-comments :is(.reply a,.comment-reply-link,#cancel-comment-reply-link):hover{background:var(--md-sys-color-primary)!important;color:var(--md-sys-color-on-primary)!important}html[data-md3e-theme] #site-main #ilovewp-comments img.avatar{border-radius:50%;border:2px solid var(--md-sys-color-outline-variant)}html[data-md3e-theme] #site-main #ilovewp-comments #commentform p{float:none;clear:both;margin:0 0 14px!important}html[data-md3e-theme] #site-main #ilovewp-comments #commentform p:has(+p.form-submit),html[data-md3e-theme] #site-main #ilovewp-comments #commentform p.form-submit{margin-bottom:0!important}html[data-md3e-theme] #site-main #ilovewp-comments #commentform label{display:block;font-family:var(--md-sys-typescale-font-brand);font-size:.85rem;font-weight:700;color:var(--md-sys-color-on-surface)!important;margin-bottom:6px}html[data-md3e-theme] #site-main #ilovewp-comments #commentform :is(textarea,input[type=text],input[type=email],input[type=url]){display:block;width:100%;background:var(--md-sys-color-surface-container-highest)!important;color:var(--md-sys-color-on-surface)!important;border:1.5px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-md);padding:12px 14px;font-family:var(--md-sys-typescale-font-plain);font-size:.92rem;outline:none;transition:border-color var(--md-sys-motion-effects-fast),background-color var(--md-sys-motion-effects-fast)}html[data-md3e-theme] #site-main #ilovewp-comments #commentform :is(textarea,input)::placeholder{color:var(--md-sys-color-on-surface-variant)!important;opacity:.8}html[data-md3e-theme] #site-main #ilovewp-comments #commentform :is(textarea,input[type=text],input[type=email],input[type=url]):focus{border-width:1.5px;border-color:var(--md-sys-color-primary);background:var(--md-sys-color-surface-container-lowest)!important;box-shadow:none}html[data-md3e-theme] #site-main #ilovewp-comments #commentform :is(input[type=submit],#submit){display:inline-flex;align-items:center;justify-content:center;height:42px;margin-top:14px;padding:0 24px;border-radius:var(--md-sys-shape-corner-full);background:var(--md-sys-color-primary)!important;color:var(--md-sys-color-on-primary)!important;border:none;font-family:var(--md-sys-typescale-font-brand);font-weight:700;line-height:1.2;opacity:1;box-shadow:none;cursor:pointer}@media(max-width:768px){html[data-md3e-theme] #site-main #ilovewp-comments #commentform :is(textarea,input[type=text],input[type=email],input[type=url]){font-size:16px}}@media(max-width:640px){html[data-md3e-theme] #site-main #ilovewp-comments.comments-area,html[data-md3e-theme] #site-main .comments-area{padding:16px 14px;border-radius:20px}html[data-md3e-theme] #site-main #ilovewp-comments .children{padding-left:12px}html[data-md3e-theme] #site-main #ilovewp-comments .comment-body,html[data-md3e-theme] #site-main #ilovewp-comments li.comment:not(:has(.comment-body)){padding:12px;border-radius:14px}html[data-md3e-theme] #site-main #ilovewp-comments #commentform :is(input[type=submit],#submit){width:100%}}';

  // src/styles/page.css
  var page_default = "#site-main .md3e-static-page-card{background:var(--md-sys-color-surface-container-low);color:var(--md-sys-color-on-surface);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);padding:24px 28px}html[data-md3e-theme] #site-main .md3e-static-page-card h1.page-title{font-family:var(--md-sys-typescale-font-brand);font-size:clamp(1.32rem,2.2vw,1.75rem);font-weight:800;color:var(--md-sys-color-on-surface);margin:0 0 18px;padding-bottom:12px;border-bottom:1px solid var(--md-sys-color-outline-variant);text-align:left}html[data-md3e-theme] #site-main .md3e-static-page-card .entry-content{color:var(--md-sys-color-on-surface);line-height:1.75}html[data-md3e-theme] #site-main .md3e-static-page-card .entry-content :is(h2,h3){font-family:var(--md-sys-typescale-font-brand);color:var(--md-sys-color-on-surface);font-weight:800;margin:20px 0 10px}html[data-md3e-theme] #site-main .md3e-static-page-card .entry-content hr{border:none;height:1px;background:var(--md-sys-color-outline-variant);margin:18px 0}html[data-md3e-theme] #site-main .md3e-static-page-card .entry-content a{color:var(--md-sys-color-primary)!important;text-decoration:underline;text-underline-offset:2px}html[data-md3e-theme] #site-main .md3e-static-page-card .entry-content ul{columns:auto!important}html[data-md3e-theme] #site-main .md3e-static-page-card .entry-content code{padding:2px 7px;border-radius:6px;background:var(--md-sys-color-surface-container-highest);color:var(--md-sys-color-on-surface);font-size:.88em;font-weight:600}@media(max-width:640px){#site-main .md3e-static-page-card{padding:16px;border-radius:20px}}";

  // src/core/store.js
  var STORE_PREFIX = "md3e_jasmr_";
  var DEFAULT_SETTINGS = Object.freeze({
    globalColorMode: "auto",
    // 'auto' | 'light' | 'dark'
    globalPalette: "sakura",
    // 'sakura' | 'lavender' | 'matcha' | 'cobalt'
    detailUseSeparate: true,
    // true = independent detail page scheme; false = follow global
    detailColorMode: "auto",
    // 'auto' | 'light' | 'dark'
    detailPalette: "dynamic",
    // 'dynamic' | 'sakura' | 'lavender' | 'matcha' | 'cobalt'
    density: "comfortable",
    // 'comfortable' | 'compact' | 'list'
    hideAds: true,
    autoPlayOnChapter: true
  });
  var store = {
    get(key, fallback) {
      try {
        if (typeof GM_getValue === "function") {
          const val = GM_getValue(key, void 0);
          if (val !== void 0) return val;
        }
      } catch (_) {
      }
      try {
        const raw = localStorage.getItem(STORE_PREFIX + key);
        if (raw !== null) return JSON.parse(raw);
      } catch (_) {
      }
      return fallback;
    },
    set(key, value) {
      let savedViaGM = false;
      try {
        if (typeof GM_setValue === "function") {
          GM_setValue(key, value);
          savedViaGM = true;
        }
      } catch (_) {
      }
      if (!savedViaGM) {
        try {
          localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value));
        } catch (_) {
        }
      }
    }
  };
  var VALID_COLOR_MODES = /* @__PURE__ */ new Set(["auto", "light", "dark"]);
  var VALID_GLOBAL_PALETTES = /* @__PURE__ */ new Set(["sakura", "lavender", "matcha", "cobalt"]);
  var VALID_DETAIL_PALETTES = /* @__PURE__ */ new Set(["dynamic", "sakura", "lavender", "matcha", "cobalt"]);
  var VALID_DENSITIES = /* @__PURE__ */ new Set(["comfortable", "compact", "list"]);
  function migrateSettings(raw) {
    const base = raw && typeof raw === "object" ? raw : {};
    const rawGlobalMode = base.globalColorMode ?? base.colorMode;
    const rawGlobalPalette = base.globalPalette ?? (base.palette === "dynamic" ? "sakura" : base.palette);
    return {
      globalColorMode: VALID_COLOR_MODES.has(rawGlobalMode) ? rawGlobalMode : DEFAULT_SETTINGS.globalColorMode,
      globalPalette: VALID_GLOBAL_PALETTES.has(rawGlobalPalette) ? rawGlobalPalette : DEFAULT_SETTINGS.globalPalette,
      detailUseSeparate: typeof base.detailUseSeparate === "boolean" ? base.detailUseSeparate : DEFAULT_SETTINGS.detailUseSeparate,
      detailColorMode: VALID_COLOR_MODES.has(base.detailColorMode) ? base.detailColorMode : DEFAULT_SETTINGS.detailColorMode,
      detailPalette: VALID_DETAIL_PALETTES.has(base.detailPalette) ? base.detailPalette : DEFAULT_SETTINGS.detailPalette,
      density: VALID_DENSITIES.has(base.density) ? base.density : DEFAULT_SETTINGS.density,
      hideAds: typeof base.hideAds === "boolean" ? base.hideAds : DEFAULT_SETTINGS.hideAds,
      autoPlayOnChapter: typeof base.autoPlayOnChapter === "boolean" ? base.autoPlayOnChapter : DEFAULT_SETTINGS.autoPlayOnChapter
    };
  }
  var currentSettings = migrateSettings(store.get("settings", {}));
  var settingsListeners = /* @__PURE__ */ new Set();
  function getSettings() {
    return currentSettings;
  }
  function onSettingsChange(listener) {
    settingsListeners.add(listener);
    return () => settingsListeners.delete(listener);
  }
  function saveSettings(patch) {
    currentSettings = migrateSettings({ ...currentSettings, ...patch });
    store.set("settings", currentSettings);
    settingsListeners.forEach((fn) => {
      try {
        fn(currentSettings, patch);
      } catch (_) {
      }
    });
    return currentSettings;
  }
  function createLruStore(storageKey, maxEntries = 100, backingStore = store) {
    const readMap = () => {
      const raw = backingStore.get(storageKey, null);
      return raw && typeof raw === "object" && !Array.isArray(raw) ? { ...raw } : {};
    };
    const writeMap = (map) => {
      const entries = Object.entries(map);
      if (entries.length > maxEntries) {
        entries.sort((a, b) => (b[1] && b[1].updated || 0) - (a[1] && a[1].updated || 0));
        const trimmed = Object.fromEntries(entries.slice(0, maxEntries));
        backingStore.set(storageKey, trimmed);
        return;
      }
      backingStore.set(storageKey, map);
    };
    return {
      get(id) {
        if (!id) return null;
        const map = readMap();
        return map[id] || null;
      },
      set(id, payload) {
        if (!id) return;
        const map = readMap();
        map[id] = { ...payload, updated: Date.now() };
        writeMap(map);
      },
      remove(id) {
        if (!id) return;
        const map = readMap();
        if (Object.prototype.hasOwnProperty.call(map, id)) {
          delete map[id];
          writeMap(map);
        }
      }
    };
  }
  var progressLru = createLruStore("playback_progress", 100);
  var hueLru = createLruStore("dynamic_hue_cache", 150);
  var progressStore = {
    get(postKey) {
      const entry = progressLru.get(postKey);
      if (entry && typeof entry.time === "number") return entry;
      const legacy = store.get("progress_" + postKey, null);
      return legacy && typeof legacy.time === "number" ? legacy : null;
    },
    set(postKey, timeSec) {
      progressLru.set(postKey, { time: Math.floor(timeSec) });
    },
    clear(postKey) {
      if (!postKey) return;
      progressLru.remove(postKey);
      if (store.get("progress_" + postKey, null) !== null) {
        store.set("progress_" + postKey, null);
      }
    }
  };
  var hueCache = {
    get(coverSrc) {
      const entry = hueLru.get(coverSrc);
      return entry && typeof entry.hue === "number" ? entry.hue : null;
    },
    set(coverSrc, hue) {
      if (typeof hue === "number" && Number.isFinite(hue)) {
        hueLru.set(coverSrc, { hue: Math.round(hue) });
      }
    }
  };
  var searchHistoryStore = {
    get() {
      const list = store.get("search_history", []);
      return Array.isArray(list) ? list : [];
    },
    set(list) {
      store.set("search_history", list.slice(0, 8));
    },
    add(term) {
      const clean = (term || "").trim();
      if (!clean) return;
      this.set([clean, ...this.get().filter((t) => t !== clean)]);
    },
    remove(term) {
      this.set(this.get().filter((t) => t !== term));
    },
    clear() {
      this.set([]);
    }
  };

  // src/core/route.js
  function isDetailUrl(pathname) {
    return /^\/\d+\/?$/.test(pathname || "");
  }
  function isDirectoryUrl(pathname) {
    return /^\/(tags|cv|circles)\/?$/i.test(pathname || "");
  }
  function isExtendedSearchUrl(pathname) {
    return /^\/extended-search\/?$/i.test(pathname || "");
  }
  function isDateArchiveUrl(pathname) {
    return /^\/(?:date\/)?\d{4}(?:\/\d{2})?(?:\/page\/\d+)?\/?$/.test(pathname || "");
  }
  function isDetailPage(doc = typeof document !== "undefined" ? document : null, pathname = typeof window !== "undefined" ? window.location.pathname : "") {
    if (doc && doc.body) {
      const cls = doc.body.classList;
      if (cls.contains("single-post") || cls.contains("single") || doc.getElementById("select-id") || doc.getElementById("selectSource") || doc.getElementById("cleanp_audio")) {
        return true;
      }
      if (cls.contains("home") || cls.contains("archive") || cls.contains("page")) {
        return false;
      }
    }
    return isDetailUrl(pathname);
  }
  function detectRoute(doc = typeof document !== "undefined" ? document : null, loc = typeof window !== "undefined" ? window.location : { pathname: "/", search: "" }) {
    const pathname = loc && loc.pathname || "/";
    const searchParams = new URLSearchParams(loc && loc.search || "");
    const searchTerm = (searchParams.get("s") || "").trim();
    const bodyCls = doc && doc.body ? doc.body.classList : null;
    const hasTagCloud = Boolean(doc && doc.querySelector && doc.querySelector(".tag-groups-cloud"));
    const hasArchiveList = Boolean(doc && doc.querySelector && doc.querySelector("ul.site-archive-posts"));
    const hasComments = Boolean(doc && doc.querySelector && doc.querySelector("#ilovewp-comments, .comments-area"));
    const isDetail = isDetailPage(doc, pathname);
    const isSearch = Boolean(searchTerm || bodyCls && bodyCls.contains("search"));
    const isHome = (pathname === "/" || pathname.startsWith("/page/")) && !isSearch;
    const isDateArchive = isDateArchiveUrl(pathname) || Boolean(bodyCls && bodyCls.contains("date"));
    const isExtendedSearch = isExtendedSearchUrl(pathname);
    const isDirectory = !isDetail && (hasTagCloud || isDirectoryUrl(pathname));
    const isArchiveRoute = isHome || isSearch || isDateArchive || pathname.startsWith("/category/") || pathname.startsWith("/tag/") || pathname.startsWith("/author/") || Boolean(bodyCls && (bodyCls.contains("archive") || bodyCls.contains("home")));
    let type = "page";
    if (isDetail) {
      type = "detail";
    } else if (isDirectory) {
      type = "directory";
    } else if (isExtendedSearch) {
      type = "extended-search";
    } else if (hasArchiveList || isArchiveRoute && !(bodyCls && bodyCls.contains("page"))) {
      type = "archive";
    }
    return {
      type,
      isDetail,
      isHome,
      isSearch,
      isDateArchive,
      isExtendedSearch,
      isDirectory,
      hasTagCloud,
      hasArchiveList,
      hasComments,
      pathname,
      searchParams,
      searchTerm
    };
  }

  // src/core/theme.js
  var DYNAMIC_PROP_KEYS = [
    "--md-sys-color-primary",
    "--md-sys-color-on-primary",
    "--md-sys-color-primary-container",
    "--md-sys-color-on-primary-container",
    "--md-sys-color-secondary",
    "--md-sys-color-secondary-container",
    "--md-sys-color-on-secondary-container",
    "--md-sys-color-surface",
    "--md-sys-color-surface-container-low",
    "--md-sys-color-surface-container",
    "--md-sys-color-surface-container-high",
    "--md-sys-color-surface-container-highest",
    "--md-sys-color-inverse-surface",
    "--md-sys-color-inverse-on-surface",
    "--md-sys-color-inverse-primary"
  ];
  var ALLOWED_DYNAMIC_DOMAINS = ["weeabo0.xyz", "japaneseasmr.com", "dlsite.com", "dlsite.jp"];
  var lastDynamicHue = null;
  var dynamicSamplingInFlight = false;
  var dynamicSamplingAttemptedSrc = "";
  var themeAppliedListeners = /* @__PURE__ */ new Set();
  function onThemeApplied(cb) {
    themeAppliedListeners.add(cb);
    return () => themeAppliedListeners.delete(cb);
  }
  function resolveThemeMode(mode) {
    if (mode === "light" || mode === "dark") return mode;
    try {
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch (_) {
      return "dark";
    }
  }
  function getEffectiveTheme(settings = getSettings(), onDetail = isDetailPage()) {
    if (onDetail && settings.detailUseSeparate) {
      return {
        scope: "detail",
        colorMode: settings.detailColorMode,
        palette: settings.detailPalette
      };
    }
    return {
      scope: "global",
      colorMode: settings.globalColorMode,
      palette: settings.globalPalette
    };
  }
  function isAllowedDynamicHost(urlStr, origin = window.location.origin) {
    if (!urlStr) return false;
    try {
      const host = new URL(urlStr, origin).hostname.toLowerCase();
      return ALLOWED_DYNAMIC_DOMAINS.some((domain) => host === domain || host.endsWith("." + domain));
    } catch (_) {
      return false;
    }
  }
  function getFallbackDynamicHue(pathname = typeof window !== "undefined" && window.location.pathname || "/") {
    let hash = 0;
    for (let i = 0; i < pathname.length; i++) {
      hash = hash * 31 + pathname.charCodeAt(i) >>> 0;
    }
    return hash % 300 + 20;
  }
  function findPrimaryCoverSrc(doc = document) {
    if (!doc) return "";
    const candidates = [
      () => doc.querySelector(".fotorama a#img_cover")?.getAttribute("href"),
      () => doc.querySelector(".fotorama img.fotorama__img")?.getAttribute("src"),
      () => {
        const img = doc.querySelector("#img_cover img, #img_cover_thumbnail img");
        return img?.getAttribute("data-src") || img?.getAttribute("src");
      },
      () => {
        const vid = doc.querySelector(".cleanPlayer video[data-poster], .cleanPlayer video[poster]");
        return vid?.getAttribute("data-poster") || vid?.getAttribute("poster");
      },
      () => {
        const img = doc.querySelector(".site-archive-post img");
        return img?.getAttribute("data-src") || img?.getAttribute("src");
      }
    ];
    for (const get of candidates) {
      const src = (get() || "").trim();
      if (src && !src.startsWith("data:")) return src;
    }
    return "";
  }
  function clearDynamicTokens() {
    const html = document.documentElement;
    if (!html) return;
    DYNAMIC_PROP_KEYS.forEach((k) => html.style.removeProperty(k));
  }
  function applyDynamicTokensFromHue(hue) {
    if (typeof hue !== "number" || Number.isNaN(hue)) return;
    lastDynamicHue = hue;
    const html = document.documentElement;
    const effective = getEffectiveTheme();
    if (!html || effective.palette !== "dynamic") return;
    const isDark = resolveThemeMode(effective.colorMode) === "dark";
    const h = Math.round((hue % 360 + 360) % 360);
    const hSec = (h + 24) % 360;
    const lightPrimaryL = h >= 50 && h <= 175 ? 28 : 40;
    const tokens = isDark ? {
      "--md-sys-color-primary": `hsl(${h} 90% 80%)`,
      "--md-sys-color-on-primary": `hsl(${h} 85% 20%)`,
      "--md-sys-color-primary-container": `hsl(${h} 65% 30%)`,
      "--md-sys-color-on-primary-container": `hsl(${h} 95% 90%)`,
      "--md-sys-color-secondary": `hsl(${hSec} 45% 78%)`,
      "--md-sys-color-secondary-container": `hsl(${hSec} 35% 28%)`,
      "--md-sys-color-on-secondary-container": `hsl(${hSec} 80% 88%)`,
      "--md-sys-color-surface": `hsl(${h} 18% 8%)`,
      "--md-sys-color-surface-container-low": `hsl(${h} 16% 11%)`,
      "--md-sys-color-surface-container": `hsl(${h} 16% 14%)`,
      "--md-sys-color-surface-container-high": `hsl(${h} 16% 18%)`,
      "--md-sys-color-surface-container-highest": `hsl(${h} 16% 22%)`,
      "--md-sys-color-inverse-surface": `hsl(${h} 20% 90%)`,
      "--md-sys-color-inverse-on-surface": `hsl(${h} 16% 18%)`,
      "--md-sys-color-inverse-primary": `hsl(${h} 72% ${lightPrimaryL}%)`
    } : {
      "--md-sys-color-primary": `hsl(${h} 72% ${lightPrimaryL}%)`,
      "--md-sys-color-on-primary": "#ffffff",
      "--md-sys-color-primary-container": `hsl(${h} 92% 90%)`,
      "--md-sys-color-on-primary-container": `hsl(${h} 85% 18%)`,
      "--md-sys-color-secondary": `hsl(${hSec} 35% 42%)`,
      "--md-sys-color-secondary-container": `hsl(${hSec} 55% 89%)`,
      "--md-sys-color-on-secondary-container": `hsl(${hSec} 60% 18%)`,
      "--md-sys-color-surface": `hsl(${h} 45% 98%)`,
      "--md-sys-color-surface-container-low": `hsl(${h} 38% 96%)`,
      "--md-sys-color-surface-container": `hsl(${h} 32% 93%)`,
      "--md-sys-color-surface-container-high": `hsl(${h} 28% 90%)`,
      "--md-sys-color-surface-container-highest": `hsl(${h} 24% 86%)`,
      "--md-sys-color-inverse-surface": `hsl(${h} 16% 20%)`,
      "--md-sys-color-inverse-on-surface": `hsl(${h} 35% 95%)`,
      "--md-sys-color-inverse-primary": `hsl(${h} 90% 80%)`
    };
    Object.entries(tokens).forEach(([k, v]) => html.style.setProperty(k, v));
  }
  function extractDominantHueFromImageElement(img) {
    const canvas = document.createElement("canvas");
    canvas.width = 24;
    canvas.height = 24;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, 24, 24);
    const data = ctx.getImageData(0, 0, 24, 24).data;
    let sinSum = 0;
    let cosSum = 0;
    let weightSum = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] / 255;
      const g = data[i + 1] / 255;
      const b = data[i + 2] / 255;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const d = max - min;
      if (d < 0.12) continue;
      const l = (max + min) / 2;
      if (l < 0.12 || l > 0.9) continue;
      let h = 0;
      if (max === r) h = (g - b) / d % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
      const rad = h * Math.PI / 180;
      sinSum += Math.sin(rad) * d;
      cosSum += Math.cos(rad) * d;
      weightSum += d;
    }
    if (weightSum <= 0) return null;
    const avgHue = Math.atan2(sinSum, cosSum) * 180 / Math.PI;
    return avgHue < 0 ? avgHue + 360 : avgHue;
  }
  function applyDynamicCoverTokens() {
    const effective = getEffectiveTheme();
    if (effective.palette !== "dynamic") return;
    if (lastDynamicHue !== null) {
      applyDynamicTokensFromHue(lastDynamicHue);
      return;
    }
    if (dynamicSamplingInFlight || typeof document === "undefined" || !document.body) return;
    const coverSrc = findPrimaryCoverSrc();
    if (!coverSrc || coverSrc === dynamicSamplingAttemptedSrc) return;
    const cachedHue = hueCache.get(coverSrc);
    if (cachedHue !== null) {
      applyDynamicTokensFromHue(cachedHue);
      return;
    }
    dynamicSamplingAttemptedSrc = coverSrc;
    dynamicSamplingInFlight = true;
    const finishWithFallback = () => {
      dynamicSamplingInFlight = false;
      if (lastDynamicHue === null) {
        applyDynamicTokensFromHue(getFallbackDynamicHue());
      }
    };
    const sampleFromUrl = (url, shouldRevoke, fallbackAttempt) => {
      const img = new Image();
      if (!shouldRevoke) img.crossOrigin = "anonymous";
      const cleanup = () => {
        if (shouldRevoke) {
          try {
            URL.revokeObjectURL(url);
          } catch (_) {
          }
        }
      };
      img.onload = () => {
        let extracted = false;
        try {
          const hue = extractDominantHueFromImageElement(img);
          if (hue !== null) {
            hueCache.set(coverSrc, hue);
            applyDynamicTokensFromHue(hue);
            extracted = true;
          }
        } catch (_) {
          cleanup();
          if (fallbackAttempt) {
            fallbackAttempt();
            return;
          }
        }
        cleanup();
        if (extracted) dynamicSamplingInFlight = false;
        else finishWithFallback();
      };
      img.onerror = () => {
        cleanup();
        if (fallbackAttempt) fallbackAttempt();
        else finishWithFallback();
      };
      img.src = url;
    };
    try {
      if (typeof GM_xmlhttpRequest === "function" && isAllowedDynamicHost(coverSrc)) {
        GM_xmlhttpRequest({
          method: "GET",
          url: coverSrc,
          anonymous: true,
          responseType: "blob",
          timeout: 6e3,
          onload(res) {
            if (res && res.status >= 200 && res.status < 300 && res.response instanceof Blob && res.response.size > 0) {
              try {
                const objUrl = URL.createObjectURL(res.response);
                sampleFromUrl(objUrl, true, finishWithFallback);
                return;
              } catch (_) {
              }
            }
            sampleFromUrl(coverSrc, false, finishWithFallback);
          },
          onerror: () => sampleFromUrl(coverSrc, false, finishWithFallback),
          ontimeout: finishWithFallback,
          onabort: finishWithFallback
        });
        return;
      }
    } catch (_) {
    }
    sampleFromUrl(coverSrc, false, finishWithFallback);
  }
  function applyThemeAttributes() {
    const html = document.documentElement;
    if (!html) return;
    const settings = getSettings();
    const effective = getEffectiveTheme(settings);
    const resolvedMode = resolveThemeMode(effective.colorMode);
    html.setAttribute("data-md3e-theme", resolvedMode);
    html.setAttribute("data-md3e-palette", effective.palette || "sakura");
    html.setAttribute("data-md3e-scope", effective.scope);
    html.setAttribute("data-md3e-density", settings.density || "comfortable");
    html.setAttribute("data-md3e-hide-ads", settings.hideAds ? "true" : "false");
    if (effective.palette !== "dynamic") {
      clearDynamicTokens();
    } else {
      applyDynamicCoverTokens();
    }
    themeAppliedListeners.forEach((fn) => {
      try {
        fn(effective, resolvedMode);
      } catch (_) {
      }
    });
  }
  function toggleCurrentScopeColorMode(notify) {
    const effective = getEffectiveTheme();
    const next = resolveThemeMode(effective.colorMode) === "dark" ? "light" : "dark";
    if (effective.scope === "detail") {
      saveSettings({ detailColorMode: next });
      if (notify) notify(`详情页已切换至${next === "dark" ? "深色" : "浅色"}模式`);
    } else {
      saveSettings({ globalColorMode: next });
      if (notify) notify(`总体页面已切换至${next === "dark" ? "深色" : "浅色"}模式`);
    }
  }
  function watchSystemColorScheme() {
    try {
      const mql = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");
      if (mql && mql.addEventListener) {
        mql.addEventListener("change", () => {
          if (getEffectiveTheme().colorMode === "auto") applyThemeAttributes();
        });
      }
    } catch (_) {
    }
  }

  // src/core/i18n.js
  var MONTH_MAP = Object.freeze({
    january: 1,
    jan: 1,
    february: 2,
    feb: 2,
    march: 3,
    mar: 3,
    april: 4,
    apr: 4,
    may: 5,
    june: 6,
    jun: 6,
    july: 7,
    jul: 7,
    august: 8,
    aug: 8,
    september: 9,
    sep: 9,
    sept: 9,
    october: 10,
    oct: 10,
    november: 11,
    nov: 11,
    december: 12,
    dec: 12
  });
  function formatMonthArchiveLabel(text) {
    const clean = (text || "").trim();
    const m = clean.match(/^([A-Za-z]+)\s+(\d{4})$/);
    if (m && MONTH_MAP[m[1].toLowerCase()]) {
      return { zh: `${m[2]}年${MONTH_MAP[m[1].toLowerCase()]}月`, raw: clean };
    }
    return { zh: clean, raw: "" };
  }
  function formatCommentDateLabel(text) {
    const clean = (text || "").trim();
    const m = clean.match(/^([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})(?:\s+at\s+(\d{1,2}:\d{2}(?:\s*[ap]m)?))?$/i);
    if (m && MONTH_MAP[m[1].toLowerCase()]) {
      const monthNum = MONTH_MAP[m[1].toLowerCase()];
      const dayNum = parseInt(m[2], 10);
      const timePart = m[4] ? ` ${m[4].trim()}` : "";
      return `${m[3]}年${monthNum}月${dayNum}日${timePart}`;
    }
    return clean;
  }
  function localizeSortLabel(rawText, href, origin = "https://japaneseasmr.com") {
    const clean = (rawText || "").trim().toLowerCase();
    let orderby = "";
    let date = "";
    let order = "";
    try {
      const u = new URL(href, origin);
      orderby = (u.searchParams.get("orderby") || "").toLowerCase();
      date = (u.searchParams.get("date") || "").toLowerCase();
      order = (u.searchParams.get("order") || "").toLowerCase();
    } catch (_) {
    }
    if (orderby === "comment_count") {
      const suffix = {
        week: "本周热评",
        "2_weeks": "两周热评",
        month: "本月热评",
        "6_months": "半年热评",
        year: "年度热评"
      }[date] || "热评总榜";
      return { label: suffix, order: 7 };
    }
    if (orderby === "title") {
      return { label: order === "desc" ? "标题 Z–A" : "标题 A–Z", order: 8 };
    }
    if (orderby === "date" && order === "asc") {
      return { label: "最早发布", order: 9 };
    }
    if (orderby === "post_views" && date === "recent") {
      return { label: "近期热门", order: 1 };
    }
    if (clean === "recent" || !orderby && order === "desc") {
      return { label: "最新", order: 0 };
    }
    if (date === "day" || clean === "day" || clean === "today") {
      return { label: "今日热门", order: 1.5 };
    }
    if (date === "week" || clean === "week") {
      return { label: "本周热门", order: 2 };
    }
    if (date === "month" || clean === "month") {
      return { label: "本月热门", order: 3 };
    }
    if (date === "6_months" || clean === "6 months") {
      return { label: "半年热门", order: 3.5 };
    }
    if (date === "year" || clean === "year") {
      return { label: "年度热门", order: 4 };
    }
    if (orderby === "post_views" && !date || clean === "all time") {
      return { label: "总榜热门", order: 5 };
    }
    if (orderby === "rand" || clean === "random") {
      return { label: "随机", order: 6 };
    }
    return { label: (rawText || "").trim() || "排序", order: 10 };
  }
  var TAG_GROUP_PREFIX_MAP = [
    ["release date", "发售年份"],
    ["rating", "分级"],
    ["focus/appeals", "こだわり / 特色"],
    ["items/tools", "道具 / 工具"],
    ["character/clothing", "角色 / 属性"],
    ["outfits/occupations", "服装 / 职业"],
    ["situations/tastes", "情境 / 风格"],
    ["actions/sexual", "玩法 / 倾向"],
    ["physical characteristics", "外貌 / 特征"],
    ["brutality/abnormality", "重口 / 异常"],
    ["translation", "翻译 / 字幕"],
    ["other", "其他"]
  ];
  function localizeTagGroupTitle(rawTitle) {
    const clean = (rawTitle || "").trim();
    const lower = clean.toLowerCase();
    for (const [prefix, zh] of TAG_GROUP_PREFIX_MAP) {
      if (lower === prefix || prefix !== "other" && prefix !== "rating" && prefix !== "release date" && lower.startsWith(prefix)) {
        return zh;
      }
    }
    return clean;
  }
  var SIDEBAR_TITLE_MAP = Object.freeze({
    "more like this": "相关推荐",
    "featured posts": "精选推荐"
  });
  function localizeSidebarWidgets(root = document) {
    if (!root) return;
    root.querySelectorAll(".site-column-aside .widget .widget-title").forEach((el) => {
      const mapped = SIDEBAR_TITLE_MAP[(el.textContent || "").trim().toLowerCase()];
      if (mapped && el.textContent !== mapped) {
        el.textContent = mapped;
      }
    });
  }

  // src/core/dom.js
  var injectedStyleEls = /* @__PURE__ */ new Map();
  function onDocumentElementReady(cb) {
    if (typeof document === "undefined") return;
    if (document.documentElement) {
      cb(document.documentElement);
      return;
    }
    if (typeof MutationObserver === "function") {
      const obs = new MutationObserver(() => {
        if (document.documentElement) {
          obs.disconnect();
          cb(document.documentElement);
        }
      });
      obs.observe(document, { childList: true });
    } else {
      document.addEventListener("DOMContentLoaded", () => {
        if (document.documentElement) cb(document.documentElement);
      }, { once: true });
    }
  }
  function injectStyle(id, cssText) {
    if (typeof document === "undefined") return null;
    let styleEl = injectedStyleEls.get(id) || document.getElementById(id);
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = id;
      styleEl.textContent = cssText;
      injectedStyleEls.set(id, styleEl);
      const mountTarget = document.head || document.documentElement;
      if (mountTarget) {
        mountTarget.appendChild(styleEl);
      } else {
        onDocumentElementReady((rootEl) => {
          if (!styleEl.parentNode) (document.head || rootEl).appendChild(styleEl);
        });
      }
    } else if (styleEl.textContent !== cssText) {
      styleEl.textContent = cssText;
    }
    return styleEl;
  }
  function ensureStylesLast() {
    if (!document.head) return;
    injectedStyleEls.forEach((styleEl) => {
      if (styleEl && styleEl.parentNode !== document.head) {
        document.head.appendChild(styleEl);
      }
    });
    injectedStyleEls.forEach((styleEl, id) => {
      if (id !== "md3e-tokens-css" && styleEl && document.head.lastElementChild !== styleEl) {
        document.head.appendChild(styleEl);
      }
    });
  }
  function injectFonts() {
    if (!document.head || document.getElementById("md3e-google-fonts")) return;
    const link = document.createElement("link");
    link.id = "md3e-google-fonts";
    link.rel = "stylesheet";
    link.media = "print";
    link.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;800&family=Noto+Sans+JP:wght@400;500;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap";
    link.addEventListener("load", () => {
      link.media = "all";
    }, { once: true });
    document.head.appendChild(link);
  }
  function ensureMobileViewportMeta() {
    if (!document.head) return;
    let meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "viewport";
      meta.content = "width=device-width, initial-scale=1, viewport-fit=cover";
      document.head.prepend(meta);
      return;
    }
    const content = meta.getAttribute("content") || "";
    const parts = [];
    if (!/width\s*=/i.test(content)) parts.push("width=device-width");
    if (!/initial-scale\s*=/i.test(content)) parts.push("initial-scale=1");
    if (!/viewport-fit\s*=/i.test(content)) parts.push("viewport-fit=cover");
    if (parts.length) {
      meta.setAttribute("content", content ? `${content}, ${parts.join(", ")}` : parts.join(", "));
    }
  }
  var rippleRoots = /* @__PURE__ */ new WeakSet();
  function installRippleDelegation(root) {
    if (!root || rippleRoots.has(root)) return;
    rippleRoots.add(root);
    root.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      const rawTarget = e.target;
      const host = rawTarget && rawTarget.closest ? rawTarget.closest("[data-md3e-ripple]") : null;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      if (!size) return;
      const ink = document.createElement("span");
      ink.className = "md3e-ripple-ink";
      ink.style.width = ink.style.height = `${size}px`;
      ink.style.left = `${e.clientX - rect.left - size / 2}px`;
      ink.style.top = `${e.clientY - rect.top - size / 2}px`;
      host.appendChild(ink);
      setTimeout(() => ink.remove(), 550);
    }, { passive: true });
  }
  function markRipple(el) {
    if (!el) return el;
    el.setAttribute("data-md3e-ripple", "1");
    el.classList.add("md3e-ripple-host");
    return el;
  }
  async function copyText(text, label, notify) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:-9999px;opacity:0;";
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        document.execCommand("copy");
        ta.remove();
      }
      if (notify) notify(`已复制 ${label || text}`);
      return true;
    } catch (_) {
      if (notify) notify("复制失败，请手动选择复制");
      return false;
    }
  }
  function isLegacyCustomStylesheet(link) {
    if (!link || link.tagName !== "LINK") return false;
    const rel = (link.getAttribute("rel") || "").toLowerCase();
    if (rel && !rel.split(/\s+/).includes("stylesheet")) return false;
    return link.id === "custom-style-css" || /\/themes\/podcast\/css\/custom\.css\b/i.test(link.getAttribute("href") || "");
  }
  function disableStylesheetLink(link) {
    link.disabled = true;
    link.media = "not all";
    if (link.sheet) link.sheet.disabled = true;
    if (link.dataset.md3eCssBlocked !== "1") {
      link.dataset.md3eCssBlocked = "1";
      link.addEventListener("load", () => {
        link.disabled = true;
        if (link.sheet) link.sheet.disabled = true;
      }, { once: true });
    }
  }
  function disableLegacyCustomStylesheet(root = typeof document !== "undefined" ? document : null) {
    if (!root || !root.querySelectorAll) return false;
    let disabledAny = false;
    root.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
      if (isLegacyCustomStylesheet(link)) {
        disableStylesheetLink(link);
        disabledAny = true;
      }
    });
    return disabledAny;
  }
  function installCustomCssBlocker() {
    if (typeof document === "undefined" || typeof MutationObserver !== "function") return () => {
    };
    disableLegacyCustomStylesheet(document);
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (!node || node.nodeType !== 1) continue;
          if (node.tagName === "LINK") {
            if (isLegacyCustomStylesheet(node)) disableStylesheetLink(node);
          } else if (node.tagName === "HEAD" && node.querySelectorAll) {
            disableLegacyCustomStylesheet(node);
          }
        }
      }
    });
    observer.observe(document, { childList: true, subtree: true });
    return () => observer.disconnect();
  }
  function promoteLazyImages(root = document) {
    if (!root) return;
    const imgs = Array.from(root.querySelectorAll("img[data-src]")).filter((img) => {
      const curSrc = img.getAttribute("src") || "";
      return !(img.complete && img.naturalWidth > 0 && curSrc && !curSrc.startsWith("data:"));
    });
    if (!imgs.length) return;
    const reveal = (img) => {
      const ds = img.getAttribute("data-src");
      if (ds && img.getAttribute("src") !== ds) {
        img.setAttribute("src", ds);
      }
      const dss = img.getAttribute("data-srcset");
      if (dss) {
        img.setAttribute("srcset", dss);
      } else if ((img.getAttribute("srcset") || "").startsWith("data:")) {
        img.removeAttribute("srcset");
      }
      const source = img.parentElement && img.parentElement.querySelector("source[data-srcset]");
      if (source) {
        const srcset = source.getAttribute("data-srcset");
        if (srcset) source.setAttribute("srcset", srcset);
      }
      img.classList.remove("lazy");
    };
    if ("IntersectionObserver" in window) {
      let remaining = imgs.length;
      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target);
            obs.unobserve(entry.target);
            remaining -= 1;
            if (remaining <= 0) obs.disconnect();
          }
        });
      }, { rootMargin: "240px 0px" });
      imgs.forEach((img) => io.observe(img));
    } else {
      imgs.forEach(reveal);
    }
  }
  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const s = Math.floor(sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor(s % 3600 / 60);
    const r = s % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
  }
  function extractRjCode(text, fallbackUrl = "") {
    const m = (text || "").match(/\b([RBV]J\d{6,8})\b/i) || (fallbackUrl || "").match(/([RBV]J\d{6,8})/i);
    return m ? m[1].toUpperCase() : "";
  }

  // src/styles/shadow-base.css
  var shadow_base_default = ":host{font-family:var(--md-sys-typescale-font-plain);font-size:16px;text-align:left;color:var(--md-sys-color-on-surface);line-height:1.5;-webkit-text-size-adjust:100%}*,*:before,*:after{box-sizing:border-box}a,button,[role=button],.md3e-ripple-host{-webkit-tap-highlight-color:transparent;touch-action:manipulation}a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;margin:0;padding:0;background:transparent;border:none;cursor:pointer}:is(a,button,[role=button]):focus-visible{outline:2px solid var(--md-sys-color-primary);outline-offset:2px}.md3e-ripple-host{position:relative;overflow:hidden}.md3e-ripple-ink{position:absolute;border-radius:50%;background:currentColor;opacity:.16;transform:scale(0);pointer-events:none;animation:md3e-ripple-anim .52s cubic-bezier(.2,0,0,1) forwards}@keyframes md3e-ripple-anim{to{transform:scale(2.6);opacity:0}}@keyframes md3e-pop-in{0%{opacity:0;transform:translateY(-6px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}.md3e-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:var(--md-sys-shape-corner-full);color:var(--md-sys-color-on-surface-variant);flex-shrink:0;transition:background-color var(--md-sys-motion-effects-fast),border-radius var(--md-sys-motion-spring-fast-spatial),color var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial)}.md3e-icon-btn:hover{background-color:color-mix(in srgb,var(--md-sys-color-on-surface) 8%,transparent);color:var(--md-sys-color-on-surface)}.md3e-icon-btn:active{transform:scale(.92);border-radius:var(--md-sys-shape-corner-md)}.md3e-icon-btn svg{width:20px;height:20px;fill:currentColor;flex-shrink:0}@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms;transition-duration:.01ms}}@media(max-width:640px){.md3e-icon-btn{width:40px;height:40px}}@media(max-width:380px){.md3e-icon-btn{width:38px;height:38px}}";

  // src/styles/appbar-shadow.css
  var appbar_shadow_default = "#md3e-appbar{width:100%;padding-top:env(safe-area-inset-top,0px);padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);background-color:var(--md-sys-color-surface);border-bottom:1px solid transparent;transition:background-color var(--md-sys-motion-effects-default),box-shadow var(--md-sys-motion-effects-default),border-color var(--md-sys-motion-effects-default)}#md3e-appbar.is-scrolled{background-color:color-mix(in srgb,var(--md-sys-color-surface-container) 92%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom-color:var(--md-sys-color-outline-variant);box-shadow:var(--md-sys-elevation-1)}.md3e-appbar-inner{max-width:1400px;margin:0 auto;height:68px;padding:0 24px;display:flex;align-items:center;gap:12px}.md3e-brand{display:inline-flex;align-items:center;gap:10px;padding:6px 14px 6px 8px;border-radius:var(--md-sys-shape-corner-full);color:var(--md-sys-color-on-surface);font-family:var(--md-sys-typescale-font-brand);font-weight:800;font-size:1.05rem;letter-spacing:-.02em;flex-shrink:0;transition:background-color var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial)}.md3e-brand:hover{background-color:var(--md-sys-color-surface-container-high)}.md3e-brand-mark{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:12px;background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container);transition:border-radius var(--md-sys-motion-spring-fast-spatial)}.md3e-brand-mark svg{width:20px;height:20px;fill:currentColor}.md3e-brand:hover .md3e-brand-mark{border-radius:50%}.md3e-search-wrap{position:relative;flex:1 1 320px;min-width:0;max-width:480px;margin:0 auto}.md3e-search-form{display:flex;align-items:center;height:46px;background-color:var(--md-sys-color-surface-container-high);border-radius:var(--md-sys-shape-corner-full);padding:0 8px 0 16px;border:1.5px solid transparent;transition:background-color var(--md-sys-motion-effects-fast),border-color var(--md-sys-motion-effects-fast),box-shadow var(--md-sys-motion-effects-fast)}.md3e-search-form:focus-within{background-color:var(--md-sys-color-surface-container-lowest);border-color:var(--md-sys-color-primary);box-shadow:var(--md-sys-elevation-1)}.md3e-search-icon{color:var(--md-sys-color-on-surface-variant);display:inline-flex;margin-right:10px}.md3e-search-icon svg{width:20px;height:20px;fill:currentColor}.md3e-search-input{flex:1;min-width:0;border:none;outline:none;background:transparent;color:var(--md-sys-color-on-surface);font-family:var(--md-sys-typescale-font-plain);font-size:.94rem;padding:0;margin:0;-webkit-appearance:none;appearance:none}.md3e-search-input::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none}.md3e-search-input::placeholder{color:var(--md-sys-color-on-surface-variant);opacity:.85}.md3e-search-kbd{font-size:.72rem;font-weight:700;padding:2px 7px;border-radius:6px;background:var(--md-sys-color-surface-container-highest);color:var(--md-sys-color-on-surface-variant);margin-right:4px;user-select:none}.md3e-search-form:focus-within .md3e-search-kbd{display:none}.md3e-search-clear{display:none;width:32px;height:32px;border-radius:50%;color:var(--md-sys-color-on-surface-variant);align-items:center;justify-content:center}.md3e-search-clear.visible{display:inline-flex}.md3e-search-clear:hover{background:color-mix(in srgb,var(--md-sys-color-on-surface) 10%,transparent)}.md3e-search-clear svg{width:18px;height:18px;fill:currentColor}.md3e-search-history{position:absolute;top:calc(100% + 8px);left:0;right:0;background:var(--md-sys-color-surface-container-high);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);box-shadow:var(--md-sys-elevation-3);padding:8px;display:none;z-index:950;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.md3e-search-history.open{display:block;animation:md3e-pop-in var(--md-sys-motion-spring-fast-spatial)}.md3e-history-header{display:flex;justify-content:space-between;align-items:center;padding:6px 12px;font-size:.78rem;font-weight:700;color:var(--md-sys-color-on-surface-variant)}.md3e-history-clear-btn{color:var(--md-sys-color-primary);font-size:.78rem;font-weight:600;padding:2px 8px;border-radius:9999px}.md3e-history-clear-btn:hover{background:color-mix(in srgb,var(--md-sys-color-primary) 12%,transparent)}.md3e-history-item{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:14px;color:var(--md-sys-color-on-surface);font-size:.9rem;cursor:pointer}.md3e-history-item:hover{background:var(--md-sys-color-surface-container-highest)}.md3e-history-del{color:var(--md-sys-color-on-surface-variant);padding:4px;border-radius:50%;display:inline-flex}.md3e-history-del svg{width:16px;height:16px;fill:currentColor}.md3e-nav-actions{display:flex;align-items:center;gap:6px;flex-shrink:0}.md3e-nav-dropdowns{display:flex;align-items:center;gap:4px}.md3e-menu-anchor{position:relative}.md3e-nav-pill{display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 14px;border-radius:var(--md-sys-shape-corner-full);color:var(--md-sys-color-on-surface-variant);font-family:var(--md-sys-typescale-font-brand);font-size:.88rem;font-weight:600;white-space:nowrap;transition:background-color var(--md-sys-motion-effects-fast),color var(--md-sys-motion-effects-fast)}.md3e-nav-pill:hover,.md3e-nav-pill[aria-expanded=true]{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)}.md3e-nav-pill svg{width:18px;height:18px;fill:currentColor}.md3e-dropdown{position:absolute;top:calc(100% + 8px);right:0;min-width:240px;max-height:70vh;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:var(--md-sys-color-surface-container);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);box-shadow:var(--md-sys-elevation-3);padding:8px;display:none;z-index:960}.md3e-dropdown.open{display:block;animation:md3e-pop-in var(--md-sys-motion-spring-fast-spatial)}.md3e-dropdown-item{display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border-radius:14px;color:var(--md-sys-color-on-surface);font-size:.88rem;font-weight:500;transition:background-color var(--md-sys-motion-effects-fast)}.md3e-dropdown-item:hover{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)}.md3e-dropdown-divider{height:1px;background:var(--md-sys-color-outline-variant);margin:6px 8px}@media(hover:none)and (pointer:coarse){.md3e-search-kbd{display:none}}@media(max-width:960px){.md3e-nav-desktop-only{display:none}.md3e-appbar-inner{padding:0 12px;gap:8px}.md3e-brand-text{display:none}}@media(max-width:768px){.md3e-search-kbd{display:none}.md3e-search-input{font-size:16px}}@media(max-width:640px){.md3e-appbar-inner{height:58px;padding:0 8px;gap:4px}.md3e-brand{padding:4px;gap:0}.md3e-brand-mark{width:32px;height:32px;border-radius:10px}.md3e-search-wrap{flex:1 1 auto;max-width:none}.md3e-search-form{height:40px;padding:0 6px 0 12px}.md3e-search-icon{margin-right:6px}.md3e-search-icon svg{width:18px;height:18px}.md3e-nav-actions{gap:2px}.md3e-search-history{position:fixed;top:calc(64px + env(safe-area-inset-top,0px));left:10px;right:10px;max-height:58dvh;overflow-y:auto}}@media(max-width:380px){.md3e-brand{display:none}}";

  // src/core/icons.js
  var ICONS = Object.freeze({
    menu: '<svg viewBox="0 0 24 24"><path d="M4 18q-.425 0-.712-.288T3 17t.288-.712T4 16h16q.425 0 .713.288T21 17t-.288.713T20 18zm0-5q-.425 0-.712-.288T3 12t.288-.712T4 11h16q.425 0 .713.288T21 12t-.288.713T20 13zm0-5q-.425 0-.712-.288T3 7t.288-.712T4 6h16q.425 0 .713.288T21 7t-.288.713T20 8z"/></svg>',
    search: '<svg viewBox="0 0 24 24"><path d="M9.5 16q-2.725 0-4.612-1.888T3 9.5t1.888-4.612T9.5 3t4.613 1.888T16 9.5q0 1.1-.35 2.075T14.7 13.3l5.6 5.6q.275.275.275.7t-.275.7t-.7.275t-.7-.275l-5.6-5.6q-.75.6-1.725.95T9.5 16m0-2q1.875 0 3.188-1.312T14 9.5t-1.312-3.187T9.5 5T6.313 6.313T5 9.5t1.313 3.188T9.5 14"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="m12 13.4l-4.9 4.9q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7l4.9-4.9l-4.9-4.9q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.9 4.9l4.9-4.9q.275-.275.7-.275t.7.275t.275.7t-.275.7L13.4 12l4.9 4.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275z"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><path d="M12 17q-2.075 0-3.537-1.463T7 12t1.463-3.537T12 7t3.538 1.463T17 12t-1.463 3.538T12 17m-7-4H2q-.425 0-.712-.288T1 12t.288-.712T2 11h3q.425 0 .713.288T6 12t-.288.713T5 13m17 0h-3q-.425 0-.712-.288T18 12t.288-.712T19 11h3q.425 0 .713.288T23 12t-.288.713T22 13M12 6q-.425 0-.712-.288T11 5V2q0-.425.288-.712T12 1t.713.288T13 2v3q0 .425-.288.713T12 6m0 17q-.425 0-.712-.288T11 22v-3q0-.425.288-.712T12 18t.713.288T13 19v3q0 .425-.288.713T12 23M5.65 7.05L3.9 5.3q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l1.75 1.75q.275.275.275.7t-.275.7t-.7.275t-.7-.275m13.05 13.05l-1.75-1.75q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l1.75 1.75q.275.275.275.7t-.275.7t-.7.275t-.7-.275M16.95 7.05q-.275-.275-.275-.7t.275-.7L18.7 3.9q.275-.275.7-.275t.7.275t.275.7t-.275.7l-1.75 1.75q-.275.275-.7.275t-.7-.275M3.9 20.1q-.275-.275-.275-.7t.275-.7l1.75-1.75q.275-.275.7-.275t.7.275t.275.7t-.275.7L5.3 20.1q-.275.275-.7.275t-.7-.275"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M12 21q-3.75 0-6.375-2.625T3 12t2.625-6.375T12 3q.35 0 .688.025t.662.075q-1.025.725-1.638 1.888T11.1 7.5q0 2.25 1.575 3.825T16.5 12.9q1.375 0 2.525-.613T20.9 10.65q.05.325.075.662T21 12q0 3.75-2.625 6.375T12 21"/></svg>',
    palette: '<svg viewBox="0 0 24 24"><path d="M12 22q-2.05 0-3.875-.788t-3.187-2.15t-2.15-3.187T2 12q0-2.075.813-3.9t2.2-3.175T8.25 2.788T12.2 2q2 0 3.775.688t3.113 1.9t2.125 2.875T22 11.05q0 2.875-1.75 4.413T16 17h-1.85q-.225 0-.312.125t-.088.275q0 .3.375.863t.375 1.287q0 1.25-.687 1.85T12 22m-5.5-9q.65 0 1.075-.425T8 11.5t-.425-1.075T6.5 10t-1.075.425T5 11.5t.425 1.075T6.5 13m3-4q.65 0 1.075-.425T11 7.5t-.425-1.075T9.5 6t-1.075.425T8 7.5t.425 1.075T9.5 9m5 0q.65 0 1.075-.425T16 7.5t-.425-1.075T14.5 6t-1.075.425T13 7.5t.425 1.075T14.5 9m3 4q.65 0 1.075-.425T19 11.5t-.425-1.075T17.5 10t-1.075.425T16 11.5t.425 1.075T17.5 13"/></svg>',
    expandMore: '<svg viewBox="0 0 24 24"><path d="M12 14.975q-.2 0-.375-.062T11.3 14.7l-4.6-4.6q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l3.9 3.9l3.9-3.9q.275-.275.7-.275t.7.275t.275.7t-.275.7l-4.6 4.6q-.15.15-.325.213t-.375.062"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><path d="M5 11q-.825 0-1.412-.587T3 9V5q0-.825.588-1.412T5 3h4q.825 0 1.413.588T11 5v4q0 .825-.587 1.413T9 11zm0 10q-.825 0-1.412-.587T3 19v-4q0-.825.588-1.412T5 13h4q.825 0 1.413.588T11 15v4q0 .825-.587 1.413T9 21zm10-10q-.825 0-1.412-.587T13 9V5q0-.825.588-1.412T15 3h4q.825 0 1.413.588T21 5v4q0 .825-.587 1.413T19 11zm0 10q-.825 0-1.412-.587T13 19v-4q0-.825.588-1.412T15 13h4q.825 0 1.413.588T21 15v4q0 .825-.587 1.413T19 21z"/></svg>',
    compact: '<svg viewBox="0 0 24 24"><path d="M3 11V5h5v6zm7 0V5h4v6zm6 0V5h5v6zM3 19v-6h5v6zm7 0v-6h4v6zm6 0v-6h5v6z"/></svg>',
    list: '<svg viewBox="0 0 24 24"><path d="M4 18q-.425 0-.712-.288T3 17t.288-.712T4 16h16q.425 0 .713.288T21 17t-.288.713T20 18zm0-5q-.425 0-.712-.288T3 12t.288-.712T4 11h16q.425 0 .713.288T21 12t-.288.713T20 13zm0-5q-.425 0-.712-.288T3 7t.288-.712T4 6h16q.425 0 .713.288T21 7t-.288.713T20 8z"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 17.175V6.825q0-.425.3-.713t.7-.287q.125 0 .263.037t.262.113l8.15 5.175q.225.15.338.375t.112.475t-.112.475t-.338.375l-8.15 5.175q-.125.075-.262.113T9 18.175q-.4 0-.7-.288t-.3-.712"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M16 19q-.825 0-1.412-.587T14 17V7q0-.825.588-1.412T16 5t1.413.588T18 7v10q0 .825-.587 1.413T16 19m-8 0q-.825 0-1.412-.587T6 17V7q0-.825.588-1.412T8 5t1.413.588T10 7v10q0 .825-.587 1.413T8 19"/></svg>',
    replay10: '<svg viewBox="0 0 24 24"><path d="M12 21q-3.75 0-6.375-2.625T3 12h2q0 2.9 2.05 4.95T12 19t4.95-2.05T19 12t-2.05-4.95T12 5h-.45l1.55 1.55L11.7 8L7.7 4l4-4l1.4 1.45L11.55 3H12q3.75 0 6.375 2.625T21 12t-2.625 6.375T12 21"/></svg>',
    forward10: '<svg viewBox="0 0 24 24"><path d="M12 21q-3.75 0-6.375-2.625T3 12t2.625-6.375T12 3h.45L10.9 1.45L12.3 0l4 4l-4 4l-1.4-1.45L12.45 5H12Q9.1 5 7.05 7.05T5 12t2.05 4.95T12 19t4.95-2.05T19 12h2q0 3.75-2.625 6.375T12 21"/></svg>',
    speed: '<svg viewBox="0 0 24 24"><path d="M12 20q-3.325 0-5.663-2.337T4 12t2.338-5.663T12 4t5.663 2.338T20 12t-2.337 5.663T12 20m1.425-6.575l2.825-4.25q.2-.3-.063-.562t-.562-.063l-4.25 2.825q-.425.275-.425.775t.35.85t.85.35t.775-.425"/></svg>',
    timer: '<svg viewBox="0 0 24 24"><path d="M12 22q-3.75 0-6.375-2.625T3 13t2.625-6.375T12 4q1.575 0 3.013.525T17.7 6.05l1.4-1.4l1.4 1.4l-1.4 1.4q.85 1.15 1.375 2.538T21 13q0 3.75-2.625 6.375T12 22m0-2q2.9 0 4.95-2.05T19 13t-2.05-4.95T12 6T7.05 8.05T5 13t2.05 4.95T12 20m-1-6v-5q0-.425.288-.712T12 8t.713.288T13 9v5q0 .425-.288.713T12 15t-.712-.288T11 14M9 3q-.425 0-.712-.288T8 2t.288-.712T9 1h6q.425 0 .713.288T16 2t-.288.713T15 3z"/></svg>',
    repeat: '<svg viewBox="0 0 24 24"><path d="M7 22l-4-4l4-4l1.4 1.45L6.85 17H17v-4h2v6H6.85l1.55 1.55zM5 11V5h12.15L15.6 3.45L17 2l4 4l-4 4l-1.4-1.45L17.15 7H7v4z"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><path d="M9 18q-.825 0-1.412-.587T7 16V4q0-.825.588-1.412T9 2h9q.825 0 1.413.588T20 4v12q0 .825-.587 1.413T18 18zm0-2h9V4H9zm-4 6q-.825 0-1.412-.587T3 20V6h2v14h11v2z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m9.55 15.15l8.475-8.475q.3-.3.7-.3t.7.3t.3.713t-.3.712l-9.175 9.2q-.3.3-.7.3t-.7-.3L4.55 13q-.3-.3-.288-.712t.313-.713t.713-.3t.712.3z"/></svg>',
    download: '<svg viewBox="0 0 24 24"><path d="m12 15.575l-4.275-4.275q-.3-.3-.288-.712t.313-.713q.3-.275.7-.288t.7.288L11 11.7V5q0-.425.288-.712T12 4t.713.288T13 5v6.7l1.85-1.825q.3-.3.7-.288t.7.288q.3.3.313.713t-.288.712zM6 20q-.825 0-1.412-.587T4 18v-2q0-.425.288-.712T5 15t.713.288T6 16v2h12v-2q0-.425.288-.712T19 15t.713.288T20 16v2q0 .825-.587 1.413T18 20z"/></svg>',
    arrowUp: '<svg viewBox="0 0 24 24"><path d="M11 19V7.825l-4.9 4.9q-.3.3-.712.288t-.713-.313q-.275-.3-.288-.7t.288-.7l6.6-6.6q.15-.15.325-.212T12 4.425t.375.063t.325.212l6.6 6.6q.275.275.275.688t-.275.712q-.3.3-.712.3t-.713-.3L13 7.825V19q0 .425-.288.713T12 20t-.712-.288T11 19"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M11 13H6q-.425 0-.712-.288T5 12t.288-.712T6 11h5V6q0-.425.288-.712T12 5t.713.288T13 6v5h5q.425 0 .713.288T19 12t-.288.713T18 13h-5v5q0 .425-.288.713T12 19t-.712-.288T11 18z"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><path d="M12 14q-1.25 0-2.125-.875T9 11V5q0-1.25.875-2.125T12 2t2.125.875T15 5v6q0 1.25-.875 2.125T12 14m-1 7v-3.075q-2.6-.35-4.3-2.325T5 11h2q0 2.075 1.463 3.538T12 16t3.538-1.463T17 11h2q0 2.625-1.7 4.6T13 17.925V21z"/></svg>',
    folder: '<svg viewBox="0 0 24 24"><path d="M4 20q-.825 0-1.412-.587T2 18V6q0-.825.588-1.412T4 4h6l2 2h8q.825 0 1.413.588T22 8v10q0 .825-.587 1.413T20 20z"/></svg>',
    openNew: '<svg viewBox="0 0 24 24"><path d="M5 21q-.825 0-1.412-.587T3 19V5q0-.825.588-1.412T5 3h7v2H5v14h14v-7h2v7q0 .825-.587 1.413T19 21zm4.7-5.3l-1.4-1.4L17.6 5H14V3h7v7h-2V6.4z"/></svg>',
    headphones: '<svg viewBox="0 0 24 24"><path d="M9 21H5q-.825 0-1.412-.587T3 19v-7q0-1.875.713-3.512t1.925-2.85t2.85-1.925T12 3t3.513.713t2.85 1.925t1.925 2.85T21 12v7q0 .825-.587 1.413T19 21h-4v-8h4v-1q0-2.925-2.037-4.962T12 5T7.038 7.038T5 12v1h4z"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24"><path d="m12 22l-2.5-5.5L4 14l5.5-2.5L12 6l2.5 5.5L20 14l-5.5 2.5zM5 8L3.75 5.25L1 4l2.75-1.25L5 0l1.25 2.75L9 4L6.25 5.25zm14 14l-1.25-2.75L15 18l2.75-1.25L19 14l1.25 2.75L23 18l-2.75 1.25z"/></svg>',
    tag: '<svg viewBox="0 0 24 24"><path d="m21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58s1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41s-.23-1.06-.59-1.42M5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4S7 4.67 7 5.5S6.33 7 5.5 7"/></svg>',
    calendar: '<svg viewBox="0 0 24 24"><path d="M5 22q-.825 0-1.412-.587T3 20V6q0-.825.588-1.412T5 4h1V2h2v2h8V2h2v2h1q.825 0 1.413.588T21 6v14q0 .825-.587 1.413T19 22zm0-2h14V10H5zM5 8h14V6H5zm0 0V6z"/></svg>',
    arrowOutward: '<svg viewBox="0 0 24 24"><path d="M6.4 18L5 16.6L14.6 7H6V5h12v12h-2V8.4z"/></svg>'
  });

  // src/styles/overlay-shadow.css
  var overlay_shadow_default = '.md3e-connected-group{display:inline-flex;align-items:center;gap:3px;width:100%}.md3e-seg-btn{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:38px;padding:0 14px;background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface-variant);font-family:var(--md-sys-typescale-font-brand);font-size:.84rem;font-weight:600;white-space:nowrap;border-radius:var(--md-sys-shape-corner-sm);transition:background-color var(--md-sys-motion-effects-fast),border-radius var(--md-sys-motion-spring-fast-spatial),color var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial)}.md3e-seg-btn:first-child{border-top-left-radius:var(--md-sys-shape-corner-full);border-bottom-left-radius:var(--md-sys-shape-corner-full)}.md3e-seg-btn:last-child{border-top-right-radius:var(--md-sys-shape-corner-full);border-bottom-right-radius:var(--md-sys-shape-corner-full)}.md3e-seg-btn:hover{background:var(--md-sys-color-surface-container-highest);color:var(--md-sys-color-on-surface)}.md3e-seg-btn.is-active{background:var(--md-sys-color-primary);color:var(--md-sys-color-on-primary);border-radius:var(--md-sys-shape-corner-full)}.md3e-scrim{position:fixed;inset:0;background:var(--md-sys-color-scrim);z-index:1000;opacity:0;pointer-events:none;transition:opacity var(--md-sys-motion-effects-default)}.md3e-scrim.open{opacity:1;pointer-events:auto}#md3e-drawer{position:fixed;top:0;left:0;bottom:0;width:min(340px,88vw);height:100dvh;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);padding-left:env(safe-area-inset-left,0px);background:var(--md-sys-color-surface-container-low);border-radius:0 28px 28px 0;box-shadow:var(--md-sys-elevation-3);z-index:1010;transform:translate(-104%);transition:transform var(--md-sys-motion-spring-default-spatial);display:flex;flex-direction:column;overflow:hidden}#md3e-drawer.open{transform:translate(0)}.md3e-drawer-header{display:flex;align-items:center;justify-content:space-between;padding:18px 18px 12px 22px;border-bottom:1px solid var(--md-sys-color-outline-variant)}.md3e-drawer-title{font-family:var(--md-sys-typescale-font-brand);font-weight:800;font-size:1.12rem;color:var(--md-sys-color-on-surface)}.md3e-drawer-body{flex:1;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:12px 14px 28px}.md3e-drawer-section{margin-bottom:16px}.md3e-drawer-section-title{padding:6px 14px;font-size:.78rem;font-weight:700;letter-spacing:.04em;color:var(--md-sys-color-primary)}.md3e-drawer-link{display:flex;align-items:center;gap:10px;padding:10px 16px;border-radius:var(--md-sys-shape-corner-full);color:var(--md-sys-color-on-surface);font-size:.92rem;font-weight:500;transition:background-color var(--md-sys-motion-effects-fast)}.md3e-drawer-link:hover,.md3e-drawer-link.is-active{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container);font-weight:700}#md3e-mini-player{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translate(-50%,140%);width:min(680px,calc(100vw - 100px));background:var(--md-sys-color-surface-container-highest);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-full);box-shadow:var(--md-sys-elevation-3);padding:8px 14px 8px 10px;display:flex;align-items:center;gap:12px;z-index:920;opacity:0;pointer-events:none;transition:transform var(--md-sys-motion-spring-default-spatial),opacity var(--md-sys-motion-effects-default)}#md3e-mini-player.visible{transform:translate(-50%);opacity:1;pointer-events:auto}.md3e-mini-thumb{width:44px;height:44px;border-radius:50%;object-fit:cover;flex-shrink:0}.md3e-mini-info{flex:1;min-width:0}.md3e-mini-title{font-size:.84rem;font-weight:700;color:var(--md-sys-color-on-surface);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.md3e-mini-progress-track{height:4px;border-radius:2px;background:var(--md-sys-color-outline-variant);margin-top:5px;overflow:hidden}.md3e-mini-progress-fill{height:100%;width:0%;background:var(--md-sys-color-primary);transition:width .2s linear}.md3e-mini-play-btn{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;flex-shrink:0;border-radius:50%;background:var(--md-sys-color-primary);color:var(--md-sys-color-on-primary);box-shadow:var(--md-sys-elevation-1);transition:border-radius var(--md-sys-motion-spring-fast-spatial),transform var(--md-sys-motion-spring-fast-spatial),background-color var(--md-sys-motion-effects-fast)}.md3e-mini-play-btn.is-playing{border-radius:13px;background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)}.md3e-mini-play-btn:active{transform:scale(.92)}.md3e-mini-play-btn svg{width:22px;height:22px;fill:currentColor}.md3e-mini-seek-btn{display:inline-flex;align-items:center;height:34px;padding:0 10px;border-radius:var(--md-sys-shape-corner-full);background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface);font-family:var(--md-sys-typescale-font-brand);font-size:.76rem;font-weight:700;transition:background-color var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial)}.md3e-mini-seek-btn:hover{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)}#md3e-fab-group{position:fixed;right:calc(22px + env(safe-area-inset-right,0px));bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:940;display:flex;flex-direction:column;align-items:flex-end;gap:10px;pointer-events:none}.md3e-fab-items{display:flex;flex-direction:column;align-items:flex-end;gap:10px;opacity:0;transform:translateY(16px) scale(.9);pointer-events:none;transition:opacity var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial)}#md3e-fab-group.open .md3e-fab-items{opacity:1;transform:translateY(0) scale(1)}#md3e-fab-group.open .md3e-fab-mini{pointer-events:auto}.md3e-fab-mini{display:inline-flex;align-items:center;gap:10px;height:44px;padding:0 16px;border-radius:var(--md-sys-shape-corner-full);border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container);font-family:var(--md-sys-typescale-font-brand);font-size:.84rem;font-weight:700;box-shadow:var(--md-sys-elevation-2);transition:transform var(--md-sys-motion-spring-fast-spatial)}.md3e-fab-mini:hover{transform:scale(1.04)}.md3e-fab-mini svg{width:18px;height:18px;fill:currentColor}.md3e-fab-main{width:56px;height:56px;border-radius:18px;background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container);box-shadow:var(--md-sys-elevation-3);display:inline-flex;align-items:center;justify-content:center;pointer-events:auto;transition:border-radius var(--md-sys-motion-spring-fast-spatial),transform var(--md-sys-motion-spring-fast-spatial),background-color var(--md-sys-motion-effects-fast)}#md3e-fab-group.open .md3e-fab-main{border-radius:50%;background:var(--md-sys-color-primary);color:var(--md-sys-color-on-primary);transform:rotate(45deg)}.md3e-fab-main svg{width:24px;height:24px;fill:currentColor;flex-shrink:0}#md3e-settings-sheet{position:fixed;top:16px;right:16px;bottom:16px;width:min(420px,calc(100vw - 32px));background:var(--md-sys-color-surface-container-low);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-sys-shape-corner-xl);box-shadow:var(--md-sys-elevation-3);z-index:1020;transform:translate(112%);transition:transform var(--md-sys-motion-spring-default-spatial);display:flex;flex-direction:column;overflow:hidden}#md3e-settings-sheet.open{transform:translate(0)}.md3e-sheet-handle{display:none;width:38px;height:4px;border-radius:9999px;background:var(--md-sys-color-outline-variant);margin:10px auto 2px;flex-shrink:0}.md3e-sheet-header{display:flex;align-items:center;justify-content:space-between;padding:18px 18px 14px 22px;border-bottom:1px solid var(--md-sys-color-outline-variant)}.md3e-sheet-title{font-family:var(--md-sys-typescale-font-brand);font-size:1.12rem;font-weight:800}.md3e-sheet-body{flex:1;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:18px 22px 28px;display:flex;flex-direction:column;gap:20px}.md3e-setting-label{font-family:var(--md-sys-typescale-font-brand);font-size:.82rem;font-weight:800;color:var(--md-sys-color-primary);margin-bottom:10px;display:flex;align-items:center;justify-content:space-between}.md3e-scope-badge{font-size:.72rem;padding:2px 8px;border-radius:9999px;background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)}.md3e-palette-panel{display:flex;flex-direction:column;gap:14px}.md3e-palette-panel.is-hidden{display:none}.md3e-subcontrols{display:flex;flex-direction:column;gap:14px}.md3e-subcontrols.is-disabled{opacity:.45;pointer-events:none}.md3e-palette-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.md3e-palette-card{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;border:1.5px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface-container);color:var(--md-sys-color-on-surface);font-size:.84rem;font-weight:700;transition:border-color var(--md-sys-motion-effects-fast),background-color var(--md-sys-motion-effects-fast),transform var(--md-sys-motion-spring-fast-spatial)}.md3e-palette-card.is-full-span{grid-column:span 2}.md3e-palette-card.is-selected{border-color:var(--md-sys-color-primary);background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)}.md3e-swatch{width:22px;height:22px;border-radius:50%;flex-shrink:0;border:2px solid rgba(255,255,255,.4)}.md3e-switch-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:6px 0}.md3e-switch-text{font-size:.9rem;font-weight:600}.md3e-switch{position:relative;width:52px;height:32px;border-radius:9999px;border:2px solid var(--md-sys-color-outline);background:var(--md-sys-color-surface-container-highest);flex-shrink:0;transition:background-color var(--md-sys-motion-effects-fast),border-color var(--md-sys-motion-effects-fast)}.md3e-switch:after{content:"";position:absolute;top:50%;left:6px;width:16px;height:16px;border-radius:50%;background:var(--md-sys-color-outline);transform:translateY(-50%);transition:left var(--md-sys-motion-spring-fast-spatial),width var(--md-sys-motion-spring-fast-spatial),height var(--md-sys-motion-spring-fast-spatial),background-color var(--md-sys-motion-effects-fast)}.md3e-switch.is-on{background:var(--md-sys-color-primary);border-color:var(--md-sys-color-primary)}.md3e-switch.is-on:after{left:24px;width:22px;height:22px;background:var(--md-sys-color-on-primary)}.md3e-shortcut-list{display:flex;flex-direction:column;gap:8px;font-size:.84rem;color:var(--md-sys-color-on-surface-variant)}.md3e-shortcut-row{display:flex;justify-content:space-between;align-items:center}.md3e-kbd{padding:2px 8px;border-radius:8px;background:var(--md-sys-color-surface-container-highest);color:var(--md-sys-color-on-surface);font-family:var(--md-sys-typescale-font-brand);font-size:.76rem;font-weight:700}#md3e-snackbar{position:fixed;left:50%;bottom:calc(26px + env(safe-area-inset-bottom,0px));transform:translate(-50%,140%);max-width:min(520px,calc(100vw - 32px));background:var(--md-sys-color-inverse-surface);color:var(--md-sys-color-inverse-on-surface);border-radius:16px;padding:12px 16px;box-shadow:var(--md-sys-elevation-3);display:flex;align-items:center;gap:14px;z-index:1100;font-size:.88rem;font-weight:500;opacity:0;pointer-events:none;transition:transform var(--md-sys-motion-spring-fast-spatial),opacity var(--md-sys-motion-effects-fast)}#md3e-snackbar.open{transform:translate(-50%);opacity:1;pointer-events:auto}.md3e-snackbar-action{color:var(--md-sys-color-inverse-primary);font-family:var(--md-sys-typescale-font-brand);font-weight:700;font-size:.86rem;padding:4px 10px;border-radius:9999px}.md3e-snackbar-action:hover{background:#ffffff1a}#md3e-lightbox{position:fixed;inset:0;background:#000000db;backdrop-filter:blur(8px);z-index:1200;display:none;align-items:center;justify-content:center;padding:calc(20px + env(safe-area-inset-top,0px)) calc(16px + env(safe-area-inset-right,0px)) calc(20px + env(safe-area-inset-bottom,0px)) calc(16px + env(safe-area-inset-left,0px))}#md3e-lightbox.open{display:flex;animation:md3e-pop-in var(--md-sys-motion-spring-fast-spatial)}#md3e-lightbox img{max-width:92vw;max-height:90dvh;border-radius:20px;box-shadow:var(--md-sys-elevation-3)}#md3e-lightbox-close{position:absolute;top:calc(20px + env(safe-area-inset-top,0px));right:calc(20px + env(safe-area-inset-right,0px));width:44px;height:44px;border-radius:50%;background:#ffffff29;color:#fff;display:inline-flex;align-items:center;justify-content:center}#md3e-lightbox-close svg{width:22px;height:22px;fill:currentColor}@media(hover:none)and (pointer:coarse){.md3e-shortcuts-section{display:none}}@media(max-width:720px){#md3e-mini-player{left:14px;right:84px;width:auto;transform:translateY(140%)}#md3e-mini-player.visible{transform:translate(0)}}@media(max-width:640px){#md3e-settings-sheet{inset:auto 0 0;width:100%;max-height:85dvh;padding-bottom:env(safe-area-inset-bottom,0px);border-radius:28px 28px 0 0;transform:translateY(104%)}#md3e-settings-sheet.open{transform:translateY(0)}.md3e-sheet-handle{display:block}.md3e-sheet-header{padding:10px 16px 12px 20px}.md3e-sheet-body{padding:14px 16px 24px;gap:16px}#md3e-fab-group{right:calc(12px + env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px))}.md3e-fab-main{width:50px;height:50px;border-radius:16px}.md3e-fab-mini{height:40px;padding:0 14px;font-size:.82rem}#md3e-mini-player{left:calc(10px + env(safe-area-inset-left,0px));right:calc(72px + env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));padding:6px 8px;gap:8px}.md3e-mini-thumb{width:36px;height:36px}.md3e-mini-title{font-size:.78rem}#md3e-mini-player .md3e-icon-btn{width:36px;height:36px}#md3e-snackbar{width:calc(100vw - 24px);justify-content:space-between;bottom:calc(20px + env(safe-area-inset-bottom,0px))}#md3e-lightbox img{max-width:96vw;max-height:86dvh;border-radius:14px}}@media(max-width:520px){.md3e-mini-seek-btn{display:none}}@media(max-width:380px){.md3e-mini-thumb{display:none}.md3e-palette-card{padding:8px 10px;gap:7px;font-size:.78rem}}';

  // src/features/overlay-host.js
  var overlayShadow = null;
  var scrimEl = null;
  var snackbarEl = null;
  var snackbarTimer = null;
  var lightboxEl = null;
  var overlayClosers = /* @__PURE__ */ new Set();
  function createShadowHost(id, cssText, hostStyleText = "") {
    let host = document.getElementById(id);
    if (host && host.shadowRoot) {
      return { host, shadow: host.shadowRoot };
    }
    host = document.createElement("div");
    host.id = id;
    if (hostStyleText) host.style.cssText = hostStyleText;
    const shadow = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = cssText;
    shadow.appendChild(style);
    installRippleDelegation(shadow);
    return { host, shadow };
  }
  function getOverlayShadow() {
    if (overlayShadow) return overlayShadow;
    const { host, shadow } = createShadowHost("md3e-overlay-host", shadow_base_default + overlay_shadow_default);
    document.body.appendChild(host);
    overlayShadow = shadow;
    scrimEl = document.createElement("div");
    scrimEl.className = "md3e-scrim";
    scrimEl.addEventListener("click", closeOverlays);
    overlayShadow.appendChild(scrimEl);
    return overlayShadow;
  }
  function registerOverlayCloser(fn) {
    overlayClosers.add(fn);
    return () => overlayClosers.delete(fn);
  }
  function setOverlayScrollLock(locked) {
    if (document.documentElement) {
      document.documentElement.classList.toggle("md3e-overlay-open", !!locked);
    }
    if (document.body) {
      document.body.classList.toggle("md3e-overlay-open", !!locked);
    }
  }
  function openScrim() {
    getOverlayShadow();
    if (scrimEl) scrimEl.classList.add("open");
    setOverlayScrollLock(true);
  }
  function closeOverlays() {
    if (scrimEl) scrimEl.classList.remove("open");
    if (lightboxEl) lightboxEl.classList.remove("open");
    overlayClosers.forEach((fn) => {
      try {
        fn();
      } catch (_) {
      }
    });
    setOverlayScrollLock(false);
  }
  function showSnackbar(message, actionLabel, actionCb, duration = 3400) {
    if (!document.body) return;
    const shadow = getOverlayShadow();
    if (!snackbarEl) {
      snackbarEl = document.createElement("div");
      snackbarEl.id = "md3e-snackbar";
      snackbarEl.setAttribute("role", "status");
      snackbarEl.setAttribute("aria-live", "polite");
      shadow.appendChild(snackbarEl);
    }
    snackbarEl.innerHTML = "";
    const msgSpan = document.createElement("span");
    msgSpan.textContent = message;
    snackbarEl.appendChild(msgSpan);
    if (actionLabel && typeof actionCb === "function") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "md3e-snackbar-action";
      btn.textContent = actionLabel;
      btn.addEventListener("click", () => {
        actionCb();
        hideSnackbar();
      });
      snackbarEl.appendChild(btn);
    }
    snackbarEl.classList.add("open");
    clearTimeout(snackbarTimer);
    snackbarTimer = setTimeout(hideSnackbar, duration);
  }
  function hideSnackbar() {
    if (snackbarEl) snackbarEl.classList.remove("open");
  }
  function openLightbox(src) {
    if (!src || !document.body) return;
    const shadow = getOverlayShadow();
    if (!lightboxEl) {
      lightboxEl = document.createElement("div");
      lightboxEl.id = "md3e-lightbox";
      lightboxEl.innerHTML = `<button type="button" id="md3e-lightbox-close" aria-label="关闭大图">${ICONS.close}</button><img src="" alt="Preview" />`;
      lightboxEl.addEventListener("click", (e) => {
        if (e.target === lightboxEl || e.target && e.target.closest && e.target.closest("#md3e-lightbox-close")) {
          lightboxEl.classList.remove("open");
          setOverlayScrollLock(false);
        }
      });
      shadow.appendChild(lightboxEl);
    }
    lightboxEl.querySelector("img").src = src;
    lightboxEl.classList.add("open");
    setOverlayScrollLock(true);
  }
  function bindSwipeDismiss(targets, direction, onDismiss, guardFn) {
    let startX = 0;
    let startY = 0;
    let tracking = false;
    const list = Array.isArray(targets) ? targets.filter(Boolean) : [targets].filter(Boolean);
    list.forEach((el) => {
      el.addEventListener("touchstart", (e) => {
        if (e.touches && e.touches.length === 1) {
          tracking = true;
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
        } else {
          tracking = false;
        }
      }, { passive: true });
      el.addEventListener("touchcancel", () => {
        tracking = false;
      }, { passive: true });
      el.addEventListener("touchend", (e) => {
        if (!tracking) return;
        tracking = false;
        if (!e.changedTouches || !e.changedTouches.length) return;
        if (guardFn && !guardFn()) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (direction === "left" && dx < -60 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          onDismiss();
        } else if (direction === "down" && dy > 50 && Math.abs(dy) > Math.abs(dx) * 1.2) {
          onDismiss();
        }
      }, { passive: true });
    });
  }

  // src/features/shell.js
  var appbarShadow = null;
  var drawerEl = null;
  var searchInputEl = null;
  var quickThemeBtnEl = null;
  function parseLegacyMenu() {
    const menuRoot = document.querySelector("#site-primary-menu") || document.querySelector("#menu-slide-in");
    const sections = [];
    if (!menuRoot) return sections;
    const topItems = Array.from(menuRoot.children).filter(
      (li) => li.tagName === "LI" && !li.classList.contains("search_menu")
    );
    topItems.forEach((li) => {
      const topLink = li.querySelector(":scope > a");
      if (!topLink) return;
      const title = topLink.textContent.trim();
      const href = topLink.getAttribute("href") || "";
      const items = [];
      const subUl = li.querySelector(":scope > ul.sub-menu");
      if (subUl) {
        Array.from(subUl.children).forEach((subLi) => {
          const subA = subLi.querySelector(":scope > a");
          if (!subA) return;
          const subSubUl = subLi.querySelector(":scope > ul.sub-menu");
          if (subSubUl) {
            const groupTitle = subA.textContent.trim();
            subSubUl.querySelectorAll("li > a").forEach((deepA) => {
              items.push({
                label: `${groupTitle} · ${deepA.textContent.trim()}`,
                href: deepA.getAttribute("href") || "#"
              });
            });
          } else {
            items.push({
              label: subA.textContent.trim(),
              href: subA.getAttribute("href") || "#"
            });
          }
        });
      }
      sections.push({ title, href, items });
    });
    return sections;
  }
  function closeAppbarPopups() {
    if (!appbarShadow) return;
    appbarShadow.querySelectorAll(".md3e-dropdown.open").forEach((d) => d.classList.remove("open"));
    appbarShadow.querySelectorAll('.md3e-nav-pill[aria-expanded="true"]').forEach((b) => b.setAttribute("aria-expanded", "false"));
    const hist = appbarShadow.querySelector("#md3e-search-history");
    if (hist) hist.classList.remove("open");
  }
  function updateAppbarThemeIcon() {
    if (!quickThemeBtnEl) return;
    const eff = getEffectiveTheme();
    const isDark = resolveThemeMode(eff.colorMode) === "dark";
    quickThemeBtnEl.innerHTML = isDark ? ICONS.sun : ICONS.moon;
    quickThemeBtnEl.title = eff.scope === "detail" ? "切换详情页浅/深色模式" : "切换总体浅/深色模式";
  }
  function focusSearch() {
    if (searchInputEl) searchInputEl.focus();
  }
  function setupSearchBar(appbar) {
    const form = appbar.querySelector("#md3e-search-form");
    const input = appbar.querySelector("#md3e-search-input");
    const clearBtn = appbar.querySelector("#md3e-search-clear");
    const historyBox = appbar.querySelector("#md3e-search-history");
    searchInputEl = input;
    try {
      const q = new URLSearchParams(window.location.search).get("s");
      if (q) input.value = q;
    } catch (_) {
    }
    const syncClear = () => {
      clearBtn.classList.toggle("visible", input.value.trim().length > 0);
    };
    syncClear();
    const renderHistory = () => {
      const list = searchHistoryStore.get();
      if (!list.length) {
        historyBox.classList.remove("open");
        return;
      }
      historyBox.innerHTML = `
            <div class="md3e-history-header">
                <span>最近搜索</span>
                <button type="button" class="md3e-history-clear-btn">清空</button>
            </div>
        `;
      historyBox.querySelector(".md3e-history-clear-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        searchHistoryStore.clear();
        historyBox.classList.remove("open");
      });
      list.forEach((term) => {
        const row = document.createElement("div");
        row.className = "md3e-history-item";
        const span = document.createElement("span");
        span.textContent = term;
        const del = document.createElement("button");
        del.type = "button";
        del.className = "md3e-history-del";
        del.innerHTML = ICONS.close;
        del.addEventListener("click", (e) => {
          e.stopPropagation();
          searchHistoryStore.remove(term);
          renderHistory();
        });
        row.appendChild(span);
        row.appendChild(del);
        row.addEventListener("click", () => {
          input.value = term;
          searchHistoryStore.add(term);
          form.submit();
        });
        historyBox.appendChild(row);
      });
      historyBox.classList.add("open");
    };
    input.addEventListener("input", syncClear);
    input.addEventListener("focus", renderHistory);
    clearBtn.addEventListener("click", () => {
      input.value = "";
      syncClear();
      input.focus();
    });
    form.addEventListener("submit", () => {
      searchHistoryStore.add(input.value);
    });
  }
  function buildAppBarAndDrawer({ onOpenSettings }) {
    if (document.getElementById("md3e-appbar-host")) return;
    const menuSections = parseLegacyMenu();
    const currentHref = window.location.href;
    const currentPath = window.location.pathname;
    const overlayShadow2 = getOverlayShadow();
    drawerEl = document.createElement("aside");
    drawerEl.id = "md3e-drawer";
    drawerEl.setAttribute("aria-label", "导航菜单");
    drawerEl.innerHTML = `
        <div class="md3e-drawer-header">
            <span class="md3e-drawer-title">Japanese ASMR</span>
            <button type="button" class="md3e-icon-btn" id="md3e-drawer-close" aria-label="关闭菜单">${ICONS.close}</button>
        </div>
        <div class="md3e-drawer-body">
            <div class="md3e-drawer-section">
                <div class="md3e-drawer-section-title">快速直达</div>
                <a class="md3e-drawer-link" href="/">首页 / 最新作品</a>
                <a class="md3e-drawer-link" href="/extended-search/">年/月热门排行</a>
            </div>
        </div>
    `;
    const drawerBody = drawerEl.querySelector(".md3e-drawer-body");
    const isSameLink = (href) => {
      if (!href || href === "#") return false;
      try {
        const u = new URL(href, window.location.origin);
        return u.href === currentHref || u.origin === window.location.origin && u.pathname === currentPath && !u.search && !window.location.search;
      } catch (_) {
        return false;
      }
    };
    drawerBody.querySelectorAll(".md3e-drawer-link").forEach((a) => {
      if (isSameLink(a.getAttribute("href"))) a.classList.add("is-active");
    });
    menuSections.forEach((sec) => {
      const secEl = document.createElement("div");
      secEl.className = "md3e-drawer-section";
      const titleEl = document.createElement("div");
      titleEl.className = "md3e-drawer-section-title";
      titleEl.textContent = sec.title;
      secEl.appendChild(titleEl);
      if (sec.href && sec.href !== "#") {
        const mainLink = document.createElement("a");
        mainLink.className = "md3e-drawer-link" + (isSameLink(sec.href) ? " is-active" : "");
        mainLink.href = sec.href;
        mainLink.textContent = sec.items.length ? `全部 ${sec.title}` : sec.title;
        secEl.appendChild(mainLink);
      }
      sec.items.forEach((it) => {
        const a = document.createElement("a");
        a.className = "md3e-drawer-link" + (isSameLink(it.href) ? " is-active" : "");
        a.href = it.href;
        a.textContent = it.label;
        secEl.appendChild(a);
      });
      drawerBody.appendChild(secEl);
    });
    overlayShadow2.appendChild(drawerEl);
    drawerEl.querySelector("#md3e-drawer-close").addEventListener("click", closeOverlays);
    bindSwipeDismiss(drawerEl, "left", closeOverlays, () => drawerEl.classList.contains("open"));
    const { host: appbarHost, shadow } = createShadowHost(
      "md3e-appbar-host",
      shadow_base_default + appbar_shadow_default,
      "position:sticky;top:0;z-index:900;display:block;width:100%;"
    );
    appbarShadow = shadow;
    const appbar = document.createElement("header");
    appbar.id = "md3e-appbar";
    appbar.innerHTML = `
        <div class="md3e-appbar-inner">
            <button type="button" class="md3e-icon-btn" id="md3e-menu-trigger" aria-label="打开导航菜单">${ICONS.menu}</button>
            <a href="/" class="md3e-brand" title="Japanese ASMR">
                <span class="md3e-brand-mark">${ICONS.headphones}</span>
                <span class="md3e-brand-text">Japanese ASMR</span>
            </a>
            <div class="md3e-search-wrap">
                <form role="search" method="get" action="/" class="md3e-search-form" id="md3e-search-form">
                    <span class="md3e-search-icon">${ICONS.search}</span>
                    <input type="search" enterkeyhint="search" name="s" id="md3e-search-input" class="md3e-search-input" placeholder="搜索作品名、CV、RJ号、社团..." autocomplete="off" />
                    <span class="md3e-search-kbd">/</span>
                    <button type="button" class="md3e-search-clear" id="md3e-search-clear" aria-label="清除搜索">${ICONS.close}</button>
                </form>
                <div class="md3e-search-history" id="md3e-search-history"></div>
            </div>
            <nav class="md3e-nav-actions" aria-label="主导航">
                <div class="md3e-nav-dropdowns md3e-nav-desktop-only" id="md3e-nav-dropdowns"></div>
                <button type="button" class="md3e-icon-btn" id="md3e-theme-quick-btn" title="切换浅色/深色模式" aria-label="切换浅色/深色模式">${ICONS.moon}</button>
                <button type="button" class="md3e-icon-btn" id="md3e-settings-trigger" title="MD3E 主题设置" aria-label="MD3E 主题设置">${ICONS.palette}</button>
            </nav>
        </div>
    `;
    shadow.appendChild(appbar);
    document.body.prepend(appbarHost);
    const navContainer = appbar.querySelector("#md3e-nav-dropdowns");
    const pillLabels = { Rating: "分级", "Sort posts by": "排序", Tags: "标签 / CV" };
    menuSections.forEach((sec) => {
      if (!sec.items.length || !pillLabels[sec.title]) return;
      const anchor = document.createElement("div");
      anchor.className = "md3e-menu-anchor";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "md3e-nav-pill";
      btn.setAttribute("aria-expanded", "false");
      btn.innerHTML = `<span>${pillLabels[sec.title]}</span>${ICONS.expandMore}`;
      markRipple(btn);
      const dd = document.createElement("div");
      dd.className = "md3e-dropdown";
      if (sec.href && sec.href !== "#") {
        const topA = document.createElement("a");
        topA.className = "md3e-dropdown-item";
        topA.href = sec.href;
        topA.textContent = `全部 ${sec.title}`;
        dd.appendChild(topA);
        const div = document.createElement("div");
        div.className = "md3e-dropdown-divider";
        dd.appendChild(div);
      }
      sec.items.forEach((it) => {
        const a = document.createElement("a");
        a.className = "md3e-dropdown-item";
        a.href = it.href;
        a.textContent = it.label;
        dd.appendChild(a);
      });
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = dd.classList.contains("open");
        closeAppbarPopups();
        if (!isOpen) {
          dd.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
      anchor.appendChild(btn);
      anchor.appendChild(dd);
      navContainer.appendChild(anchor);
    });
    document.addEventListener("click", (e) => {
      const path = e.composedPath ? e.composedPath() : [];
      const inMenu = path.some((n) => n && n.classList && n.classList.contains("md3e-menu-anchor"));
      const inSearch = path.some((n) => n && n.classList && n.classList.contains("md3e-search-wrap"));
      if (!inMenu && appbarShadow) {
        appbarShadow.querySelectorAll(".md3e-dropdown.open").forEach((d) => d.classList.remove("open"));
        appbarShadow.querySelectorAll('.md3e-nav-pill[aria-expanded="true"]').forEach((b) => b.setAttribute("aria-expanded", "false"));
      }
      if (!inSearch && appbarShadow) {
        const hist = appbarShadow.querySelector("#md3e-search-history");
        if (hist) hist.classList.remove("open");
      }
    });
    const menuBtn = markRipple(appbar.querySelector("#md3e-menu-trigger"));
    menuBtn.addEventListener("click", () => {
      closeOverlays();
      openScrim();
      drawerEl.classList.add("open");
    });
    quickThemeBtnEl = markRipple(appbar.querySelector("#md3e-theme-quick-btn"));
    quickThemeBtnEl.addEventListener("click", () => toggleCurrentScopeColorMode(showSnackbar));
    updateAppbarThemeIcon();
    const settingsBtn = markRipple(appbar.querySelector("#md3e-settings-trigger"));
    settingsBtn.addEventListener("click", () => {
      if (onOpenSettings) onOpenSettings();
    });
    setupSearchBar(appbar);
    const onScroll = () => appbar.classList.toggle("is-scrolled", window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    registerOverlayCloser(() => {
      if (drawerEl) drawerEl.classList.remove("open");
      closeAppbarPopups();
    });
  }

  // src/features/settings.js
  var COLOR_MODES = [
    { value: "auto", label: "跟随系统" },
    { value: "light", label: "浅色" },
    { value: "dark", label: "深色" }
  ];
  var PALETTES = [
    { value: "sakura", label: "樱红 Sakura", swatch: "#b81d3b" },
    { value: "lavender", label: "暮紫 Lavender", swatch: "#6750a4" },
    { value: "matcha", label: "抹茶 Matcha", swatch: "#2d6a4f" },
    { value: "cobalt", label: "深海 Cobalt", swatch: "#1a5fc1" }
  ];
  var DETAIL_PALETTES = [
    { value: "dynamic", label: "封面动态取色 Dynamic", swatch: "conic-gradient(#ff6b81,#a29bfe,#55efc4,#74b9ff,#ff6b81)", fullSpan: true },
    ...PALETTES
  ];
  var DENSITIES = [
    { value: "comfortable", label: "舒适" },
    { value: "compact", label: "紧凑" },
    { value: "list", label: "列表" }
  ];
  var SHORTCUTS = [
    ["聚焦搜索栏", "/"],
    ["播放 / 暂停 (详情页)", "Space"],
    ["快退 / 快进 10 秒", "← / →"],
    ["上一章 / 下一章", "[ / ]"],
    ["静音切换", "M"],
    ["关闭抽屉 / 弹窗", "Esc"]
  ];
  var fabGroupEl = null;
  var fabModeBtnEl = null;
  var settingsSheetEl = null;
  var activeSettingsTab = "global";
  function renderSegButtons(settingKey, options) {
    return options.map(
      (opt) => `<button type="button" class="md3e-seg-btn" data-setting-key="${settingKey}" data-setting-value="${opt.value}">${opt.label}</button>`
    ).join("");
  }
  function renderPaletteCards(settingKey, palettes) {
    return palettes.map(
      (p) => `<button type="button" class="md3e-palette-card${p.fullSpan ? " is-full-span" : ""}" data-setting-key="${settingKey}" data-setting-value="${p.value}">
            <span class="md3e-swatch" style="background:${p.swatch};"></span><span>${p.label}</span>
        </button>`
    ).join("");
  }
  function updateFabThemeIcon() {
    if (!fabModeBtnEl) return;
    const eff = getEffectiveTheme();
    const isDark = resolveThemeMode(eff.colorMode) === "dark";
    fabModeBtnEl.innerHTML = `${isDark ? ICONS.sun : ICONS.moon}<span>${eff.scope === "detail" ? "详情页深浅色" : "切换深浅色"}</span>`;
  }
  function syncSettingsUI() {
    const settings = getSettings();
    document.querySelectorAll("[data-md3e-density-btn]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.md3eDensityBtn === settings.density);
    });
    if (!settingsSheetEl) return;
    const scopeBadge = settingsSheetEl.querySelector("#md3e-current-scope-badge");
    if (scopeBadge) {
      scopeBadge.textContent = isDetailPage() ? "当前：作品详情页" : "当前：总体页面";
    }
    settingsSheetEl.querySelectorAll("[data-scope-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.scopeTab === activeSettingsTab);
    });
    settingsSheetEl.querySelector("#md3e-panel-global")?.classList.toggle("is-hidden", activeSettingsTab !== "global");
    settingsSheetEl.querySelector("#md3e-panel-detail")?.classList.toggle("is-hidden", activeSettingsTab !== "detail");
    settingsSheetEl.querySelectorAll("[data-setting-key]").forEach((btn) => {
      const key = btn.dataset.settingKey;
      if (btn.dataset.settingType === "toggle") {
        const on = Boolean(settings[key]);
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-checked", on ? "true" : "false");
      } else {
        const active = settings[key] === btn.dataset.settingValue;
        btn.classList.toggle(btn.classList.contains("md3e-palette-card") ? "is-selected" : "is-active", active);
      }
    });
    settingsSheetEl.querySelector("#md3e-detail-subcontrols")?.classList.toggle("is-disabled", !settings.detailUseSeparate);
  }
  function openSettingsSheet() {
    closeOverlays();
    activeSettingsTab = isDetailPage() ? "detail" : "global";
    syncSettingsUI();
    openScrim();
    if (settingsSheetEl) settingsSheetEl.classList.add("open");
  }
  function buildFabAndSettings() {
    const shadow = getOverlayShadow();
    if (shadow.querySelector("#md3e-fab-group")) return;
    activeSettingsTab = isDetailPage() ? "detail" : "global";
    fabGroupEl = document.createElement("div");
    fabGroupEl.id = "md3e-fab-group";
    fabGroupEl.innerHTML = `
        <div class="md3e-fab-items">
            <button type="button" class="md3e-fab-mini" id="md3e-fab-top">${ICONS.arrowUp}<span>回到顶部</span></button>
            <button type="button" class="md3e-fab-mini" id="md3e-fab-mode">${ICONS.moon}<span>切换深浅色</span></button>
            <button type="button" class="md3e-fab-mini" id="md3e-fab-settings">${ICONS.palette}<span>主题设置</span></button>
        </div>
        <button type="button" class="md3e-fab-main" id="md3e-fab-main" aria-label="快捷工具菜单">${ICONS.plus}</button>
    `;
    shadow.appendChild(fabGroupEl);
    fabModeBtnEl = fabGroupEl.querySelector("#md3e-fab-mode");
    const mainFab = markRipple(fabGroupEl.querySelector("#md3e-fab-main"));
    mainFab.addEventListener("click", (e) => {
      e.stopPropagation();
      fabGroupEl.classList.toggle("open");
    });
    fabGroupEl.querySelector("#md3e-fab-top").addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      fabGroupEl.classList.remove("open");
    });
    fabModeBtnEl.addEventListener("click", () => {
      toggleCurrentScopeColorMode(showSnackbar);
      fabGroupEl.classList.remove("open");
    });
    fabGroupEl.querySelector("#md3e-fab-settings").addEventListener("click", () => {
      fabGroupEl.classList.remove("open");
      openSettingsSheet();
    });
    document.addEventListener("click", (e) => {
      if (!fabGroupEl || !fabGroupEl.classList.contains("open")) return;
      const path = e.composedPath ? e.composedPath() : [];
      if (!path.includes(fabGroupEl)) {
        fabGroupEl.classList.remove("open");
      }
    });
    settingsSheetEl = document.createElement("aside");
    settingsSheetEl.id = "md3e-settings-sheet";
    settingsSheetEl.setAttribute("aria-label", "MD3E 主题设置");
    settingsSheetEl.innerHTML = `
        <div class="md3e-sheet-handle" aria-hidden="true"></div>
        <div class="md3e-sheet-header">
            <span class="md3e-sheet-title">Material 3 Expressive 设置</span>
            <button type="button" class="md3e-icon-btn" id="md3e-sheet-close" aria-label="关闭设置">${ICONS.close}</button>
        </div>
        <div class="md3e-sheet-body">
            <div>
                <div class="md3e-setting-label">
                    <span>配色作用域</span>
                    <span class="md3e-scope-badge" id="md3e-current-scope-badge"></span>
                </div>
                <div class="md3e-connected-group">
                    <button type="button" class="md3e-seg-btn" data-scope-tab="global">总体页面</button>
                    <button type="button" class="md3e-seg-btn" data-scope-tab="detail">作品详情页</button>
                </div>
            </div>

            <div class="md3e-palette-panel" id="md3e-panel-global">
                <div>
                    <div class="md3e-setting-label">总体外观模式</div>
                    <div class="md3e-connected-group">${renderSegButtons("globalColorMode", COLOR_MODES)}</div>
                </div>
                <div>
                    <div class="md3e-setting-label">总体色彩主题</div>
                    <div class="md3e-palette-grid">${renderPaletteCards("globalPalette", PALETTES)}</div>
                </div>
            </div>

            <div class="md3e-palette-panel" id="md3e-panel-detail">
                <div class="md3e-switch-row">
                    <span class="md3e-switch-text">启用详情页独立配色</span>
                    <button type="button" class="md3e-switch" data-setting-key="detailUseSeparate" data-setting-type="toggle" role="switch" aria-checked="true"></button>
                </div>
                <div class="md3e-subcontrols" id="md3e-detail-subcontrols">
                    <div>
                        <div class="md3e-setting-label">详情页外观模式</div>
                        <div class="md3e-connected-group">${renderSegButtons("detailColorMode", COLOR_MODES)}</div>
                    </div>
                    <div>
                        <div class="md3e-setting-label">详情页色彩主题</div>
                        <div class="md3e-palette-grid">${renderPaletteCards("detailPalette", DETAIL_PALETTES)}</div>
                    </div>
                </div>
            </div>

            <div>
                <div class="md3e-setting-label">列表视图密度</div>
                <div class="md3e-connected-group">${renderSegButtons("density", DENSITIES)}</div>
            </div>

            <div>
                <div class="md3e-setting-label">增强功能</div>
                <div class="md3e-switch-row">
                    <span class="md3e-switch-text">隐藏广告占位区块</span>
                    <button type="button" class="md3e-switch" data-setting-key="hideAds" data-setting-type="toggle" role="switch" aria-checked="true"></button>
                </div>
                <div class="md3e-switch-row">
                    <span class="md3e-switch-text">点击章节自动开始播放</span>
                    <button type="button" class="md3e-switch" data-setting-key="autoPlayOnChapter" data-setting-type="toggle" role="switch" aria-checked="true"></button>
                </div>
            </div>

            <div class="md3e-shortcuts-section">
                <div class="md3e-setting-label">键盘快捷键</div>
                <div class="md3e-shortcut-list">
                    ${SHORTCUTS.map(([desc, kbd]) => `<div class="md3e-shortcut-row"><span>${desc}</span><span class="md3e-kbd">${kbd}</span></div>`).join("")}
                </div>
            </div>
        </div>
    `;
    shadow.appendChild(settingsSheetEl);
    settingsSheetEl.querySelector("#md3e-sheet-close").addEventListener("click", closeOverlays);
    settingsSheetEl.addEventListener("click", (e) => {
      const target = e.target && e.target.closest ? e.target.closest("[data-scope-tab], [data-setting-key]") : null;
      if (!target) return;
      if (target.dataset.scopeTab) {
        activeSettingsTab = target.dataset.scopeTab;
        syncSettingsUI();
        return;
      }
      const key = target.dataset.settingKey;
      if (target.dataset.settingType === "toggle") {
        saveSettings({ [key]: !getSettings()[key] });
      } else {
        saveSettings({ [key]: target.dataset.settingValue });
      }
    });
    bindSwipeDismiss(
      [settingsSheetEl.querySelector(".md3e-sheet-handle"), settingsSheetEl.querySelector(".md3e-sheet-header")],
      "down",
      closeOverlays,
      () => settingsSheetEl.classList.contains("open") && window.innerWidth <= 640
    );
    registerOverlayCloser(() => {
      if (settingsSheetEl) settingsSheetEl.classList.remove("open");
      if (fabGroupEl) fabGroupEl.classList.remove("open");
    });
    syncSettingsUI();
    updateFabThemeIcon();
  }
  function setupGlobalShortcuts(getPlayerCtrl) {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeOverlays();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const activeTarget = e.composedPath && e.composedPath()[0] || e.target;
      const tag = activeTarget && activeTarget.tagName ? activeTarget.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select" || activeTarget && activeTarget.isContentEditable) return;
      if (e.key === "/") {
        e.preventDefault();
        focusSearch();
        return;
      }
      const ctrl = typeof getPlayerCtrl === "function" ? getPlayerCtrl() : null;
      if (!ctrl) return;
      const inPlyr = Boolean(activeTarget && activeTarget.closest && activeTarget.closest(".plyr"));
      if (e.key === "[") {
        e.preventDefault();
        ctrl.stepChapter(-1);
        return;
      }
      if (e.key === "]") {
        e.preventDefault();
        ctrl.stepChapter(1);
        return;
      }
      if (inPlyr) return;
      if (e.code === "Space") {
        if (tag === "button" || tag === "a" || tag === "summary" || activeTarget && activeTarget.getAttribute?.("role") === "button") {
          return;
        }
        e.preventDefault();
        ctrl.togglePlay();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        ctrl.seekBy(-10);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        ctrl.seekBy(10);
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        ctrl.toggleMute();
      }
    });
  }
  function registerTampermonkeyMenu() {
    try {
      if (typeof GM_registerMenuCommand === "function") {
        GM_registerMenuCommand("🎨 打开 MD3E 主题设置", openSettingsSheet);
        GM_registerMenuCommand("🌓 切换当前页面深浅色", () => toggleCurrentScopeColorMode(showSnackbar));
      }
    } catch (_) {
    }
  }

  // src/features/archive.js
  var SCOPE_FILTERS = [
    { label: "全部", href: "/", match: (p, q) => (p === "/" || p.startsWith("/page/")) && !(q && q.get("s")) },
    { label: "NSFW / R18", href: "/category/rating/maniax/", match: (p) => p.startsWith("/category/rating/maniax") },
    { label: "SFW / 全年齢", href: "/category/rating/sfw/", match: (p) => p.startsWith("/category/rating/sfw") },
    { label: "R-15", href: "/category/rating/r-15/", match: (p) => p.startsWith("/category/rating/r-15") }
  ];
  var DIR_JUMPS = [
    { label: "CV 声优", href: "/cv/", icon: ICONS.mic },
    { label: "社团", href: "/circles/", icon: ICONS.folder },
    { label: "标签", href: "/tags/", icon: ICONS.tag }
  ];
  var DENSITY_OPTS = [
    { id: "comfortable", icon: ICONS.grid, title: "舒适网格" },
    { id: "compact", icon: ICONS.compact, title: "紧凑网格" },
    { id: "list", icon: ICONS.list, title: "列表视图" }
  ];
  function classifyCategoryLink(text, href) {
    const clean = (text || "").trim();
    const lower = clean.toLowerCase();
    const path = (href || "").toLowerCase();
    if (path.includes("/category/rating/r-15") || lower === "r-15" || lower.includes("(r-15)")) {
      return { kind: "rating", variant: "is-r15", text: clean };
    }
    if (path.includes("/category/rating/sfw") || lower === "sfw") {
      return { kind: "rating", variant: "is-sfw", text: clean };
    }
    if (path.includes("/category/rating/extreme") || lower === "r-18g" || lower.includes("r-18g")) {
      return { kind: "rating", variant: "is-nsfw", text: clean };
    }
    if (path.includes("/category/rating/maniax") || path.includes("/category/rating/") || lower === "nsfw") {
      return { kind: "rating", variant: "is-nsfw", text: clean };
    }
    if (path.includes("/category/requested") || lower === "requested") {
      return { kind: "rating", variant: "is-req", text: clean };
    }
    return { kind: "circle", text: clean };
  }
  function buildHomepageSortItems(curQuery) {
    const curOrderby = (curQuery.get("orderby") || "").toLowerCase();
    const curDate = (curQuery.get("date") || "").toLowerCase();
    return [
      { label: "最新", href: "/", active: !curOrderby },
      { label: "近期热门", href: "/?orderby=post_views&order=desc&date=recent", active: curOrderby === "post_views" && curDate === "recent" },
      { label: "本周热门", href: "/?orderby=post_views&order=desc&date=week", active: curOrderby === "post_views" && curDate === "week" },
      { label: "本月热门", href: "/?orderby=post_views&order=desc&date=month", active: curOrderby === "post_views" && curDate === "month" },
      { label: "半年热门", href: "/?orderby=post_views&order=desc&date=6_months", active: curOrderby === "post_views" && curDate === "6_months" },
      { label: "年度热门", href: "/?orderby=post_views&order=desc&date=year", active: curOrderby === "post_views" && curDate === "year" },
      { label: "总榜热门", href: "/?orderby=post_views&order=desc", active: curOrderby === "post_views" && !curDate },
      { label: "随机", href: "/?orderby=rand", active: curOrderby === "rand" }
    ];
  }
  function isSortLinkActive(rawHref, rawText, curSearch, origin = "https://japaneseasmr.com") {
    try {
      const curParams = new URLSearchParams(curSearch || "");
      const curOrderby = (curParams.get("orderby") || "").toLowerCase();
      const curDate = (curParams.get("date") || "").toLowerCase();
      const curOrder = (curParams.get("order") || "").toLowerCase();
      const u = new URL(rawHref, origin);
      const o = (u.searchParams.get("orderby") || "").toLowerCase();
      const d = (u.searchParams.get("date") || "").toLowerCase();
      const ord = (u.searchParams.get("order") || "").toLowerCase();
      if (o !== curOrderby || d !== curDate) return false;
      if (!curOrderby) return (rawText || "").trim().toLowerCase() === "recent";
      if (ord && curOrder && ord !== curOrder) return false;
      if ((o === "title" || o === "date") && ord !== curOrder) return false;
      return true;
    } catch (_) {
      return false;
    }
  }
  function extractArchiveContext(container) {
    if (!container) return null;
    const colWrapper = container.classList?.contains("site-column-wrapper") ? container : container.closest(".site-column-wrapper");
    if (!colWrapper) return null;
    const titleEl = colWrapper.querySelector(":scope > h1.archives-title");
    const descEl = colWrapper.querySelector(":scope > .archives-content");
    const sortEl = colWrapper.querySelector(":scope > .sort-type");
    if (!titleEl && !descEl && !sortEl) return null;
    const title = titleEl ? titleEl.textContent.trim() : "";
    const desc = descEl ? descEl.textContent.trim() : "";
    const sortItems = [];
    if (sortEl) {
      sortEl.querySelectorAll("a").forEach((a) => {
        const rawHref = a.getAttribute("href") || "#";
        const rawText = a.textContent.trim();
        const localized = localizeSortLabel(rawText, rawHref, window.location.origin);
        const active = isSortLinkActive(rawHref, rawText, window.location.search, window.location.origin);
        sortItems.push({ label: localized.label, order: localized.order, href: rawHref, active });
      });
      sortItems.sort((a, b) => a.order - b.order);
      sortEl.classList.add("md3e-legacy-hidden");
    }
    if (titleEl) titleEl.classList.add("md3e-legacy-hidden");
    if (descEl) descEl.classList.add("md3e-legacy-hidden");
    return { title, desc, sortItems };
  }
  function buildArchiveEmptyState(curPath, curQuery, activeSortLabel) {
    const cleanPath = (curPath || "/").replace(/\/page\/\d+\/?$/, "/");
    const basePath = cleanPath.endsWith("/") ? cleanPath : `${cleanPath}/`;
    const searchTerm = (curQuery.get("s") || "").trim();
    const curOrderby = (curQuery.get("orderby") || "").toLowerCase();
    const curDate = (curQuery.get("date") || "").toLowerCase();
    let iconHtml = ICONS.search;
    let titleText = "当前筛选条件下暂无作品";
    let descText = "该分类或排序条件暂时没有可展示的作品，可以切换其他排序方式或返回首页。";
    let actions = [
      { label: "返回最新作品", href: "/", primary: true },
      { label: "查看本月热门", href: "/?orderby=post_views&order=desc&date=month", primary: false }
    ];
    if (searchTerm) {
      titleText = "未找到相关作品";
      descText = `没有找到与「${searchTerm}」匹配的作品，请尝试更换关键词或浏览全站最新作品。`;
    } else if (curOrderby === "post_views" && curDate) {
      const sortName = activeSortLabel || localizeSortLabel("", window.location.href, window.location.origin).label || "当前榜单";
      iconHtml = ICONS.calendar;
      titleText = `「${sortName}」暂无作品`;
      descText = "原站在该时间范围内暂时没有可展示的作品，可以切换到更长时间范围的热门榜单或查看最新作品。";
      actions = [
        curDate !== "month" ? { label: "查看本月热门", href: `${basePath}?orderby=post_views&order=desc&date=month`, primary: true } : { label: "查看年度热门", href: `${basePath}?orderby=post_views&order=desc&date=year`, primary: true },
        { label: "查看总榜热门", href: `${basePath}?orderby=post_views&order=desc`, primary: false },
        { label: "返回最新作品", href: basePath, primary: false }
      ];
    }
    const box = document.createElement("section");
    box.id = "md3e-empty-state";
    box.className = "md3e-empty-state";
    box.setAttribute("aria-live", "polite");
    box.innerHTML = `
        <div class="md3e-empty-state-icon" aria-hidden="true">${iconHtml}</div>
        <h2 class="md3e-empty-state-title"></h2>
        <p class="md3e-empty-state-desc"></p>
        <div class="md3e-empty-state-actions"></div>
    `;
    box.querySelector(".md3e-empty-state-title").textContent = titleText;
    box.querySelector(".md3e-empty-state-desc").textContent = descText;
    const actionsWrap = box.querySelector(".md3e-empty-state-actions");
    actions.forEach((act) => {
      const a = document.createElement("a");
      a.className = `md3e-empty-btn ${act.primary ? "md3e-empty-btn-primary" : "md3e-empty-btn-tonal"}`;
      a.href = act.href;
      a.textContent = act.label;
      markRipple(a);
      actionsWrap.appendChild(a);
    });
    return box;
  }
  function buildArchiveToolbar(route, effectiveTitle, effectiveDesc, effectiveSorts) {
    const settings = getSettings();
    const toolbar = document.createElement("div");
    toolbar.id = "md3e-archive-toolbar";
    toolbar.className = "md3e-archive-toolbar";
    const barRow = document.createElement("div");
    barRow.className = "md3e-archive-bar-row";
    const strip = document.createElement("div");
    strip.className = "md3e-chip-strip";
    SCOPE_FILTERS.forEach((f) => {
      const a = document.createElement("a");
      a.className = "md3e-filter-chip" + (f.match(route.pathname, route.searchParams) ? " is-selected" : "");
      a.href = f.href;
      a.textContent = f.label;
      markRipple(a);
      strip.appendChild(a);
    });
    const divider = document.createElement("span");
    divider.className = "md3e-toolbar-divider";
    divider.setAttribute("aria-hidden", "true");
    strip.appendChild(divider);
    const jumpGroup = document.createElement("div");
    jumpGroup.className = "md3e-dir-jump-group";
    jumpGroup.setAttribute("aria-label", "索引页跳转");
    DIR_JUMPS.forEach((j) => {
      const a = document.createElement("a");
      a.className = "md3e-dir-jump-chip";
      a.href = j.href;
      a.title = `跳转到${j.label}索引页`;
      a.innerHTML = `${j.icon}<span></span><span class="md3e-jump-arrow">${ICONS.arrowOutward}</span>`;
      a.querySelector("span").textContent = j.label;
      markRipple(a);
      jumpGroup.appendChild(a);
    });
    strip.appendChild(jumpGroup);
    const densityGroup = document.createElement("div");
    densityGroup.className = "md3e-connected-group";
    densityGroup.setAttribute("aria-label", "视图密度");
    DENSITY_OPTS.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "md3e-seg-btn" + (settings.density === opt.id ? " is-active" : "");
      btn.dataset.md3eDensityBtn = opt.id;
      btn.title = opt.title;
      btn.innerHTML = opt.icon;
      markRipple(btn);
      btn.addEventListener("click", () => saveSettings({ density: opt.id }));
      densityGroup.appendChild(btn);
    });
    barRow.appendChild(strip);
    barRow.appendChild(densityGroup);
    toolbar.appendChild(barRow);
    if (effectiveTitle || effectiveSorts.length) {
      const ctxRow = document.createElement("div");
      ctxRow.className = "md3e-archive-context-row";
      const metaWrap = document.createElement("div");
      metaWrap.className = "md3e-archive-context-meta";
      if (effectiveTitle) {
        const h1 = document.createElement("h1");
        h1.className = "md3e-archive-context-title";
        h1.textContent = effectiveTitle;
        metaWrap.appendChild(h1);
      }
      if (effectiveDesc) {
        const descSpan = document.createElement("span");
        descSpan.className = "md3e-archive-context-desc";
        descSpan.textContent = effectiveDesc;
        metaWrap.appendChild(descSpan);
      }
      ctxRow.appendChild(metaWrap);
      if (effectiveSorts.length) {
        const sortGroup = document.createElement("div");
        sortGroup.className = "md3e-connected-group md3e-sort-group";
        sortGroup.setAttribute("aria-label", "排序方式");
        effectiveSorts.forEach((it) => {
          const a = document.createElement("a");
          a.className = "md3e-seg-btn md3e-sort-btn" + (it.active ? " is-active" : "");
          a.href = it.href;
          a.textContent = it.label;
          markRipple(a);
          sortGroup.appendChild(a);
        });
        ctxRow.appendChild(sortGroup);
      }
      toolbar.appendChild(ctxRow);
    }
    return toolbar;
  }
  function enhanceArchiveCard(card) {
    if (card.dataset.md3eCard === "1") return;
    card.dataset.md3eCard = "1";
    const titleLink = card.querySelector("h2.entry-title a");
    const href = titleLink ? titleLink.getAttribute("href") : "#";
    const titleText = titleLink ? titleLink.textContent.trim() : "";
    const origImg = card.querySelector("img");
    const origSrc = origImg ? origImg.getAttribute("src") || "" : "";
    const imgSrc = origImg ? origImg.getAttribute("data-src") || origSrc : "";
    const timeEl = card.querySelector("time");
    const dateText = timeEl ? timeEl.textContent.trim() : "";
    const ratingCats = [];
    const circleCats = [];
    card.querySelectorAll(".post-meta-span-category a").forEach((a) => {
      const catHref = a.getAttribute("href") || "#";
      const info = classifyCategoryLink(a.textContent, catHref);
      if (info.kind === "rating") {
        ratingCats.push(info);
      } else {
        circleCats.push({ text: info.text, href: catHref });
      }
    });
    const rjCode = extractRjCode(card.textContent, imgSrc);
    let cvText = "";
    card.querySelectorAll("p").forEach((p) => {
      const t = p.textContent.trim();
      if (/^CV\s*:/i.test(t)) {
        cvText = t.replace(/^CV\s*:\s*/i, "").trim();
      }
    });
    const media = document.createElement("div");
    media.className = "md3e-card-media";
    if (origImg && imgSrc && !imgSrc.startsWith("data:")) {
      const alreadyLoaded = origSrc && !origSrc.startsWith("data:");
      const imgNode = origImg;
      imgNode.removeAttribute("width");
      imgNode.removeAttribute("height");
      imgNode.removeAttribute("style");
      imgNode.alt = titleText;
      imgNode.loading = "lazy";
      if (alreadyLoaded) {
        imgNode.className = "";
        if ((imgNode.getAttribute("srcset") || "").startsWith("data:")) imgNode.removeAttribute("srcset");
      } else {
        imgNode.className = "lazy";
        imgNode.setAttribute("data-src", imgSrc);
        imgNode.removeAttribute("srcset");
        imgNode.src = "data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%204%203%27%3E%3C/svg%3E";
      }
      if (href && href !== "#") {
        const coverLink = document.createElement("a");
        coverLink.className = "md3e-card-cover-link";
        coverLink.href = href;
        coverLink.tabIndex = -1;
        coverLink.setAttribute("aria-hidden", "true");
        coverLink.appendChild(imgNode);
        media.appendChild(coverLink);
      } else {
        media.appendChild(imgNode);
      }
    }
    if (ratingCats.length) {
      const badges = document.createElement("div");
      badges.className = "md3e-card-badges";
      ratingCats.forEach((rc) => {
        const b = document.createElement("span");
        b.className = `md3e-rating-badge ${rc.variant}`;
        b.textContent = rc.text;
        badges.appendChild(b);
      });
      media.appendChild(badges);
    }
    if (rjCode) {
      const rjBtn = document.createElement("button");
      rjBtn.type = "button";
      rjBtn.className = "md3e-rj-chip";
      rjBtn.title = `复制 ${rjCode}`;
      rjBtn.innerHTML = `${ICONS.copy}<span>${rjCode}</span>`;
      rjBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        copyText(rjCode, rjCode, showSnackbar);
      });
      media.appendChild(rjBtn);
    }
    const body = document.createElement("div");
    body.className = "md3e-card-body";
    const h2 = document.createElement("h2");
    h2.className = "md3e-card-title";
    const newTitleA = document.createElement("a");
    newTitleA.href = href;
    newTitleA.textContent = titleText;
    h2.appendChild(newTitleA);
    body.appendChild(h2);
    if (circleCats.length || cvText) {
      const metaRow = document.createElement("div");
      metaRow.className = "md3e-card-meta-chips";
      circleCats.forEach((cc) => {
        const ca = document.createElement("a");
        ca.className = "md3e-tonal-pill";
        ca.href = cc.href;
        ca.innerHTML = `${ICONS.folder}<span></span>`;
        ca.querySelector("span").textContent = cc.text;
        ca.addEventListener("click", (e) => e.stopPropagation());
        metaRow.appendChild(ca);
      });
      if (cvText) {
        const cvSpan = document.createElement("span");
        cvSpan.className = "md3e-tonal-pill";
        cvSpan.innerHTML = `${ICONS.mic}<span></span>`;
        cvSpan.querySelector("span").textContent = cvText;
        metaRow.appendChild(cvSpan);
      }
      body.appendChild(metaRow);
    }
    const footer = document.createElement("div");
    footer.className = "md3e-card-footer";
    const dateSpan = document.createElement("span");
    dateSpan.textContent = dateText;
    footer.appendChild(dateSpan);
    body.appendChild(footer);
    card.replaceChildren(media, body);
    card.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      const sel = window.getSelection ? window.getSelection().toString() : "";
      if (sel) return;
      if (!href || href === "#") return;
      if (e.metaKey || e.ctrlKey || e.shiftKey) {
        window.open(href, "_blank", "noopener");
      } else {
        window.location.href = href;
      }
    });
  }
  function enhanceArchivePage(route) {
    const archiveList = document.querySelector("ul.site-archive-posts");
    const colWrapper = archiveList && archiveList.closest(".site-column-wrapper") || document.querySelector(".site-column-content .site-column-wrapper") || document.querySelector(".site-column-content");
    if (!archiveList && !colWrapper) return;
    const archiveCtx = extractArchiveContext(archiveList || colWrapper);
    const effectiveTitle = archiveCtx && archiveCtx.title || (route.isSearch ? `搜索：${route.searchTerm}` : route.isHome ? "全部作品" : "");
    const effectiveDesc = archiveCtx && archiveCtx.desc || (route.isHome ? "全站最新与热门榜单" : "");
    const effectiveSorts = archiveCtx && archiveCtx.sortItems.length ? archiveCtx.sortItems : route.isHome ? buildHomepageSortItems(route.searchParams) : [];
    let toolbar = document.getElementById("md3e-archive-toolbar");
    if (!toolbar) {
      toolbar = buildArchiveToolbar(route, effectiveTitle, effectiveDesc, effectiveSorts);
      if (archiveList && archiveList.parentNode) {
        archiveList.parentNode.insertBefore(toolbar, archiveList);
      } else {
        colWrapper.prepend(toolbar);
      }
    }
    const cards = archiveList ? archiveList.querySelectorAll("li.site-archive-post") : [];
    if (!cards.length) {
      if (!document.getElementById("md3e-empty-state")) {
        const activeSort = effectiveSorts.find((it) => it.active);
        const emptyCard = buildArchiveEmptyState(route.pathname, route.searchParams, activeSort ? activeSort.label : "");
        if (toolbar && toolbar.parentNode) {
          toolbar.insertAdjacentElement("afterend", emptyCard);
        } else {
          colWrapper.appendChild(emptyCard);
        }
      }
      return;
    }
    cards.forEach(enhanceArchiveCard);
    promoteLazyImages(archiveList);
  }

  // src/features/directory.js
  var BATCH_SIZE = 240;
  var QUICK_NAV_LINKS = [
    { key: "home", label: "全部作品", href: "/" },
    { key: "cv", label: "CV 声优", href: "/cv/" },
    { key: "circles", label: "社团", href: "/circles/" },
    { key: "tags", label: "Tags 标签", href: "/tags/" }
  ];
  function getDirectoryBucket(label) {
    if (!label) return "OTHER";
    const ch = label.trim().charAt(0).toUpperCase();
    if (ch >= "A" && ch <= "Z") return ch;
    if (ch >= "0" && ch <= "9") return "0-9";
    return "OTHER";
  }
  function parseTagAnchor(a) {
    const label = (a.querySelector(".tag-groups-label") || a).textContent.trim();
    const href = a.getAttribute("href") || "#";
    const titleAttr = a.getAttribute("title") || "";
    const cntMatch = titleAttr.match(/\((\d+)\)\s*$/);
    const count = cntMatch ? parseInt(cntMatch[1], 10) : 0;
    return {
      label,
      lower: label.toLowerCase(),
      href,
      count,
      bucket: getDirectoryBucket(label),
      title: titleAttr
    };
  }
  function buildDirQuickNav(activeKey) {
    const nav = document.createElement("div");
    nav.className = "md3e-dir-nav-pills";
    QUICK_NAV_LINKS.forEach((it) => {
      const a = document.createElement("a");
      a.className = "md3e-filter-chip" + (it.key === activeKey ? " is-selected" : "");
      a.href = it.href;
      a.textContent = it.label;
      markRipple(a);
      nav.appendChild(a);
    });
    return nav;
  }
  function createDirChip(it, hotThreshold) {
    const a = document.createElement("a");
    a.className = "md3e-dir-chip" + (it.count >= hotThreshold ? " is-hot" : "");
    a.href = it.href;
    if (it.title) a.title = it.title;
    const nameSpan = document.createElement("span");
    nameSpan.textContent = it.label;
    a.appendChild(nameSpan);
    if (it.count > 0) {
      const cnt = document.createElement("span");
      cnt.className = "md3e-dir-count";
      cnt.textContent = String(it.count);
      a.appendChild(cnt);
    }
    return a;
  }
  function buildMonthlyCard(titleText, items) {
    const card = document.createElement("section");
    card.className = "md3e-monthly-card";
    card.innerHTML = `
        <div class="md3e-monthly-header">
            <h2 class="md3e-monthly-title">${ICONS.calendar}<span></span></h2>
            <span class="md3e-dir-stats">${items.length} 个月份</span>
        </div>
        <div class="md3e-monthly-grid"></div>
    `;
    card.querySelector(".md3e-monthly-title span").textContent = titleText;
    const grid = card.querySelector(".md3e-monthly-grid");
    items.forEach((it) => {
      const a = document.createElement("a");
      a.className = "md3e-monthly-chip";
      a.href = it.href;
      a.innerHTML = `
            <span class="md3e-monthly-label">
                <span class="md3e-monthly-main"></span>
                ${it.raw ? '<span class="md3e-monthly-sub"></span>' : ""}
            </span>
            ${it.count > 0 ? `<span class="md3e-monthly-count">${it.count}</span>` : ""}
        `;
      a.querySelector(".md3e-monthly-main").textContent = it.zh;
      const subEl = a.querySelector(".md3e-monthly-sub");
      if (subEl) subEl.textContent = it.raw;
      markRipple(a);
      grid.appendChild(a);
    });
    return card;
  }
  function enhanceMonthlyArchives(entryContent) {
    if (!entryContent || entryContent.querySelector(".md3e-monthly-card")) return;
    const heading = Array.from(entryContent.querySelectorAll("h3")).find((h) => /Monthly\s+Archives/i.test(h.textContent || ""));
    if (!heading) return;
    const items = [];
    const legacyEls = [heading];
    if (heading.previousElementSibling?.tagName === "HR") legacyEls.push(heading.previousElementSibling);
    let cur = heading.nextElementSibling;
    while (cur) {
      if (cur.tagName === "LI") {
        const a = cur.querySelector("a");
        if (a) {
          const fmt = formatMonthArchiveLabel(a.textContent.trim());
          const cntMatch = cur.textContent.trim().match(/\((\d+)\)\s*$/);
          items.push({
            href: a.getAttribute("href") || "#",
            zh: fmt.zh,
            raw: fmt.raw,
            count: cntMatch ? parseInt(cntMatch[1], 10) : 0
          });
        }
        legacyEls.push(cur);
      } else if (cur.tagName === "H3" || cur.classList.contains("tag-groups-cloud")) {
        break;
      }
      cur = cur.nextElementSibling;
    }
    if (!items.length) return;
    heading.parentNode.insertBefore(buildMonthlyCard("按月归档 · Monthly Archives", items), heading);
    legacyEls.forEach((el) => el.classList.add("md3e-legacy-hidden"));
  }
  function enhanceExtendedSearchPage() {
    const entryContent = document.querySelector(".entry-content");
    if (!entryContent || entryContent.dataset.md3eExtSearch === "1") return;
    entryContent.dataset.md3eExtSearch = "1";
    const yearLinks = [];
    const monthItems = [];
    entryContent.querySelectorAll('a[href*="/date/"]').forEach((a) => {
      const href = a.getAttribute("href") || "#";
      const txt = a.textContent.trim();
      if (/^\d{4}$/.test(txt)) {
        yearLinks.push({ label: `${txt} 年度热门`, href });
      } else {
        const fmt = formatMonthArchiveLabel(txt);
        monthItems.push({ href, zh: fmt.zh, raw: fmt.raw, count: 0 });
      }
    });
    if (!yearLinks.length && !monthItems.length) return;
    const controls = document.createElement("section");
    controls.className = "md3e-dir-controls";
    controls.innerHTML = `
        <div class="md3e-dir-top">
            <div class="md3e-dir-title-wrap">
                <h1 class="md3e-dir-title">年 / 月热门排行</h1>
                <span class="md3e-dir-stats">${yearLinks.length} 个年份 · ${monthItems.length} 个月份</span>
            </div>
        </div>
    `;
    controls.appendChild(buildDirQuickNav(""));
    const frag = document.createDocumentFragment();
    frag.appendChild(controls);
    if (yearLinks.length) {
      const yearCard = document.createElement("section");
      yearCard.className = "md3e-monthly-card";
      yearCard.innerHTML = `
            <div class="md3e-monthly-header">
                <h2 class="md3e-monthly-title">${ICONS.sparkles}<span>年度热门榜 · Most Popular of the Year</span></h2>
                <span class="md3e-dir-stats">${yearLinks.length} 年</span>
            </div>
            <div class="md3e-year-strip"></div>
        `;
      const strip = yearCard.querySelector(".md3e-year-strip");
      yearLinks.forEach((y) => {
        const a = document.createElement("a");
        a.className = "md3e-action-chip";
        a.href = y.href;
        a.textContent = y.label;
        markRipple(a);
        strip.appendChild(a);
      });
      frag.appendChild(yearCard);
    }
    if (monthItems.length) {
      frag.appendChild(buildMonthlyCard("月度热门榜 · Most Popular of the Month", monthItems));
    }
    Array.from(entryContent.children).forEach((ch) => ch.classList.add("md3e-legacy-hidden"));
    entryContent.prepend(frag);
  }
  function mountDirectoryBrowser({
    entryContent,
    title,
    activeKey,
    placeholder,
    tipHtml,
    allItems,
    groups,
    defaultSort,
    hotThreshold,
    indexChips
  }) {
    const hasGroups = Array.isArray(groups) && groups.length > 0;
    const state = {
      query: "",
      sort: defaultSort,
      view: hasGroups ? "grouped" : "flat",
      filterId: "ALL",
      limit: BATCH_SIZE,
      collapsed: /* @__PURE__ */ new Set()
    };
    const controls = document.createElement("section");
    controls.className = "md3e-dir-controls";
    controls.innerHTML = `
        <div class="md3e-dir-top">
            <div class="md3e-dir-title-wrap">
                <h1 class="md3e-dir-title"></h1>
                <span class="md3e-dir-stats" id="md3e-dir-stats">共 ${allItems.length} 项</span>
            </div>
            <div class="md3e-dir-actions-row">
                <div class="md3e-connected-group" aria-label="排序方式">
                    <button type="button" class="md3e-seg-btn${defaultSort === "count" ? " is-active" : ""}" data-dir-sort="count">按作品数 ↓</button>
                    <button type="button" class="md3e-seg-btn${defaultSort === "alpha" ? " is-active" : ""}" data-dir-sort="alpha">默认 A–Z</button>
                </div>
                ${hasGroups ? `
                <div class="md3e-connected-group" aria-label="展示模式">
                    <button type="button" class="md3e-seg-btn is-active" data-dir-view="grouped">按分类</button>
                    <button type="button" class="md3e-seg-btn" data-dir-view="flat">平铺</button>
                </div>` : ""}
            </div>
        </div>
        <div class="md3e-dir-search-row">
            <div class="md3e-dir-input-box">
                ${ICONS.search}
                <input type="text" class="md3e-dir-input" id="md3e-dir-filter" placeholder="${placeholder}" autocomplete="off" />
                <button type="button" class="md3e-dir-clear" id="md3e-dir-clear" aria-label="清除筛选">${ICONS.close}</button>
            </div>
        </div>
        <div class="md3e-dir-index-strip" id="md3e-dir-index"></div>
        <div class="md3e-dir-footer-row">
            ${tipHtml ? `<div class="md3e-dir-tip">${tipHtml}</div>` : ""}
        </div>
    `;
    controls.querySelector(".md3e-dir-title").textContent = title;
    controls.querySelector(".md3e-dir-footer-row").appendChild(buildDirQuickNav(activeKey));
    const idxStrip = controls.querySelector("#md3e-dir-index");
    indexChips.forEach((chip) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "md3e-dir-idx-chip" + (chip.id === "ALL" ? " is-selected" : "");
      btn.dataset.filterId = chip.id;
      btn.textContent = chip.label;
      idxStrip.appendChild(btn);
    });
    const stage = document.createElement("div");
    stage.className = "md3e-dir-stage";
    entryContent.insertBefore(stage, entryContent.firstChild);
    entryContent.insertBefore(controls, stage);
    const statsEl = controls.querySelector("#md3e-dir-stats");
    const sortList = (arr) => {
      if (state.sort === "count") {
        return arr.slice().sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
      }
      return arr.slice().sort((a, b) => a.label.localeCompare(b.label));
    };
    const render = (resetLimit) => {
      if (resetLimit) state.limit = BATCH_SIZE;
      const showGrouped = hasGroups && state.view === "grouped" && !state.query && state.filterId === "ALL";
      if (showGrouped) {
        statsEl.textContent = `共 ${allItems.length} 项 · ${groups.length} 分类`;
        const listWrap = document.createElement("div");
        listWrap.className = "md3e-tags-groups-list";
        groups.forEach((g) => {
          const card = document.createElement("section");
          card.className = "md3e-tag-group-card" + (state.collapsed.has(g.id) ? " is-collapsed" : "");
          const head = document.createElement("button");
          head.type = "button";
          head.className = "md3e-tag-group-head";
          head.innerHTML = `
                    <span class="md3e-tag-group-head-left">
                        <span class="md3e-tag-group-title"></span>
                        ${g.shortTitle !== g.rawTitle ? '<span class="md3e-tag-group-sub"></span>' : ""}
                        <span class="md3e-tag-group-badge">${g.items.length}</span>
                    </span>
                    <span class="md3e-tag-group-chevron">${ICONS.expandMore}</span>
                `;
          head.querySelector(".md3e-tag-group-title").textContent = g.shortTitle;
          const sub = head.querySelector(".md3e-tag-group-sub");
          if (sub) sub.textContent = g.rawTitle;
          head.addEventListener("click", () => {
            if (state.collapsed.has(g.id)) state.collapsed.delete(g.id);
            else state.collapsed.add(g.id);
            card.classList.toggle("is-collapsed", state.collapsed.has(g.id));
          });
          const body = document.createElement("div");
          body.className = "md3e-tag-group-body";
          const grid = document.createElement("div");
          grid.className = "md3e-dir-grid";
          sortList(g.items).forEach((it) => grid.appendChild(createDirChip(it, hotThreshold)));
          body.appendChild(grid);
          card.appendChild(head);
          card.appendChild(body);
          listWrap.appendChild(card);
        });
        stage.replaceChildren(listWrap);
        return;
      }
      let filtered = allItems;
      if (state.filterId === "HOT") {
        filtered = filtered.filter((it) => it.count >= hotThreshold);
      } else if (state.filterId !== "ALL") {
        if (hasGroups) {
          const grp = groups.find((g) => g.id === state.filterId);
          filtered = grp ? grp.items : [];
        } else {
          filtered = filtered.filter((it) => it.bucket === state.filterId);
        }
      }
      if (state.query) {
        const q = state.query.toLowerCase();
        filtered = filtered.filter((it) => it.lower.includes(q));
      }
      filtered = sortList(filtered);
      statsEl.textContent = filtered.length === allItems.length ? `共 ${allItems.length} 项` : `显示 ${filtered.length} / 共 ${allItems.length} 项`;
      const panel = document.createElement("div");
      panel.className = "md3e-dir-panel";
      const slice = filtered.slice(0, state.limit);
      if (slice.length) {
        const grid = document.createElement("div");
        grid.className = "md3e-dir-grid";
        slice.forEach((it) => grid.appendChild(createDirChip(it, hotThreshold)));
        panel.appendChild(grid);
        if (filtered.length > slice.length) {
          const moreBar = document.createElement("div");
          moreBar.className = "md3e-dir-more-bar";
          const moreBtn = markRipple(document.createElement("button"));
          moreBtn.type = "button";
          moreBtn.className = "md3e-action-chip";
          moreBtn.textContent = `加载更多 (+${Math.min(BATCH_SIZE, filtered.length - slice.length)})`;
          moreBtn.addEventListener("click", () => {
            state.limit += BATCH_SIZE;
            render(false);
          });
          const allBtn = markRipple(document.createElement("button"));
          allBtn.type = "button";
          allBtn.className = "md3e-action-chip";
          allBtn.textContent = `显示全部 (${filtered.length})`;
          allBtn.addEventListener("click", () => {
            state.limit = filtered.length;
            render(false);
          });
          moreBar.appendChild(moreBtn);
          moreBar.appendChild(allBtn);
          panel.appendChild(moreBar);
        }
      } else {
        const empty = document.createElement("div");
        empty.className = "md3e-dir-empty";
        empty.textContent = hasGroups ? "没有找到匹配的标签" : "没有找到匹配的条目";
        panel.appendChild(empty);
      }
      stage.replaceChildren(panel);
    };
    const filterInput = controls.querySelector("#md3e-dir-filter");
    const clearBtn = controls.querySelector("#md3e-dir-clear");
    let debounceTimer = null;
    filterInput.addEventListener("input", () => {
      clearBtn.classList.toggle("visible", filterInput.value.trim().length > 0);
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        state.query = filterInput.value.trim();
        render(true);
      }, 120);
    });
    clearBtn.addEventListener("click", () => {
      filterInput.value = "";
      clearBtn.classList.remove("visible");
      state.query = "";
      render(true);
      filterInput.focus();
    });
    controls.addEventListener("click", (e) => {
      const sortBtn = e.target.closest("[data-dir-sort]");
      if (sortBtn) {
        controls.querySelectorAll("[data-dir-sort]").forEach((b) => b.classList.remove("is-active"));
        sortBtn.classList.add("is-active");
        state.sort = sortBtn.dataset.dirSort;
        render(true);
        return;
      }
      const viewBtn = e.target.closest("[data-dir-view]");
      if (viewBtn) {
        controls.querySelectorAll("[data-dir-view]").forEach((b) => b.classList.remove("is-active"));
        viewBtn.classList.add("is-active");
        state.view = viewBtn.dataset.dirView;
        render(true);
        return;
      }
      const idxBtn = e.target.closest("[data-filter-id]");
      if (idxBtn) {
        idxStrip.querySelectorAll(".md3e-dir-idx-chip").forEach((b) => b.classList.remove("is-selected"));
        idxBtn.classList.add("is-selected");
        state.filterId = idxBtn.dataset.filterId;
        render(true);
      }
    });
    controls.querySelectorAll(".md3e-seg-btn").forEach(markRipple);
    render(true);
  }
  function enhanceDirectoryPage() {
    const entryContent = document.querySelector(".entry-content");
    if (!entryContent || entryContent.dataset.md3eDir === "1") return;
    enhanceMonthlyArchives(entryContent);
    const clouds = Array.from(entryContent.querySelectorAll(".tag-groups-cloud"));
    if (!clouds.length) return;
    entryContent.dataset.md3eDir = "1";
    const colWrapper = entryContent.closest(".site-column-wrapper");
    const legacyTitle = colWrapper?.querySelector(":scope > h1.page-title");
    if (legacyTitle) legacyTitle.classList.add("md3e-legacy-hidden");
    const accordionCloud = clouds.find(
      (c) => c.classList.contains("ui-accordion") || c.classList.contains("tag-groups-accordion") || Boolean(c.querySelector(":scope > h3"))
    );
    if (accordionCloud) {
      const seenHrefs = /* @__PURE__ */ new Set();
      const groups = [];
      const headers = accordionCloud.querySelectorAll(":scope > h3.ui-accordion-header, :scope > h3");
      headers.forEach((h3, idx) => {
        const panel = h3.nextElementSibling;
        if (!panel || !panel.classList.contains("ui-accordion-content") && panel.tagName !== "DIV") return;
        const rawTitle = h3.textContent.trim();
        const shortTitle = localizeTagGroupTitle(rawTitle);
        const items = [];
        panel.querySelectorAll(".tag-groups-tag a").forEach((a) => {
          const parsed = parseTagAnchor(a);
          seenHrefs.add(parsed.href);
          items.push(parsed);
        });
        if (items.length) groups.push({ id: `g${idx}`, rawTitle, shortTitle, items });
      });
      const extraItems = [];
      clouds.forEach((cloudEl) => {
        if (cloudEl !== accordionCloud) {
          cloudEl.querySelectorAll(".tag-groups-tag a").forEach((a) => {
            const href = a.getAttribute("href") || "#";
            if (seenHrefs.has(href)) return;
            seenHrefs.add(href);
            extraItems.push(parseTagAnchor(a));
          });
        }
        cloudEl.classList.add("md3e-legacy-hidden");
      });
      entryContent.querySelectorAll(":scope > hr").forEach((hr) => hr.classList.add("md3e-legacy-hidden"));
      if (extraItems.length && groups.length) {
        const otherGroup = groups.find((g) => g.shortTitle === "其他") || groups[groups.length - 1];
        otherGroup.items.push(...extraItems);
      }
      const allItems2 = groups.flatMap((g) => g.items);
      mountDirectoryBrowser({
        entryContent,
        title: "Tags · 标签索引",
        activeKey: "tags",
        placeholder: "实时筛选标签（支持英文 / 日文 / 假名 / 中文释义）...",
        tipHtml: "多标签组合：URL 添加 <code>+</code> 匹配多项，<code>-</code> 排除某项（例：<code>Binaural -2020</code>）",
        allItems: allItems2,
        groups,
        defaultSort: "count",
        hotThreshold: 500,
        indexChips: [
          { id: "ALL", label: `全部分类 (${groups.length})` },
          { id: "HOT", label: "热门 (500+)" },
          ...groups.map((g) => ({ id: g.id, label: `${g.shortTitle} (${g.items.length})` }))
        ]
      });
      return;
    }
    const seen = /* @__PURE__ */ new Set();
    const allItems = [];
    clouds.forEach((cloudEl) => {
      cloudEl.querySelectorAll(".tag-groups-tag a").forEach((a) => {
        const parsed = parseTagAnchor(a);
        if (seen.has(parsed.href)) return;
        seen.add(parsed.href);
        allItems.push(parsed);
      });
      cloudEl.classList.add("md3e-legacy-hidden");
    });
    entryContent.querySelectorAll(":scope > hr").forEach((hr) => hr.classList.add("md3e-legacy-hidden"));
    const path = (window.location.pathname || "").toLowerCase();
    let title = "索引目录";
    let activeKey = "home";
    if (path.includes("/circles")) {
      title = "Circles · 社团索引";
      activeKey = "circles";
    } else if (path.includes("/cv")) {
      title = "CV · 声优索引";
      activeKey = "cv";
    } else if (path.includes("/tags")) {
      title = "Tags · 标签索引";
      activeKey = "tags";
    }
    const bucketLabels = { ALL: "全部", HOT: "热门 (20+)", "0-9": "0-9", OTHER: "日文 / 其他" };
    const buckets = ["ALL", "HOT", "0-9", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), "OTHER"];
    mountDirectoryBrowser({
      entryContent,
      title,
      activeKey,
      placeholder: "实时筛选名称（支持英文 / 日文 / 假名）...",
      tipHtml: "",
      allItems,
      groups: null,
      defaultSort: "alpha",
      hotThreshold: 20,
      indexChips: buckets.map((b) => ({ id: b, label: bucketLabels[b] || b }))
    });
  }

  // src/features/detail/hero.js
  function getDlsiteWorkUrl(rjCode) {
    const code = (rjCode || "").trim().toUpperCase();
    if (!code) return "";
    const section = code.startsWith("BJ") ? "books" : code.startsWith("VJ") ? "pro" : "maniax";
    return `https://www.dlsite.com/${section}/work/=/product_id/${code}.html`;
  }
  function findLegacyMetadataParagraphs(entryContent) {
    let titleStrongP = null;
    let cvP = null;
    let rjP = null;
    entryContent.querySelectorAll(":scope > p").forEach((p) => {
      const text = (p.textContent || "").trim();
      if (!text) return;
      if (!rjP && /^RJ\s*Code\s*:/i.test(text)) {
        rjP = p;
        return;
      }
      if (!cvP && /^CV\s*:/i.test(text)) {
        cvP = p;
        return;
      }
      if (!titleStrongP && p.children.length === 1 && p.children[0].tagName === "STRONG" && text.length > 4 && !/^select\s*source/i.test(text)) {
        titleStrongP = p;
      }
    });
    return { titleStrongP, cvP, rjP };
  }
  function enhanceDescriptions() {
    ["#jp-desc", "#jp-desc-active", "#englishDesc"].forEach((sel) => {
      const box = document.querySelector(sel);
      if (!box) return;
      promoteLazyImages(box);
      box.querySelectorAll("a:not([href])").forEach((a) => {
        const txt = a.textContent.trim();
        if (/^https?:\/\//i.test(txt)) {
          a.setAttribute("href", txt);
          a.setAttribute("target", "_blank");
          a.setAttribute("rel", "noopener noreferrer");
        }
      });
      box.querySelectorAll("img").forEach((img) => {
        if (img.dataset.md3eLightbox === "1") return;
        img.dataset.md3eLightbox = "1";
        img.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const src = img.getAttribute("data-src") || img.getAttribute("src");
          if (src) openLightbox(src);
        });
      });
    });
  }
  function enhanceHeroAndSections(contentCol, entryContent) {
    const tagline = contentCol.querySelector(":scope > p.entry-tagline");
    const pageTitle = contentCol.querySelector(":scope > h1.page-title");
    const workTitleJp = document.getElementById("work_title_jp");
    const voiceActors = document.getElementById("voice_actors");
    const legacyMeta = findLegacyMetadataParagraphs(entryContent);
    const rjCode = extractRjCode(entryContent.textContent || "");
    const postIdMatch = document.body.className.match(/postid-(\d+)/);
    const postKey = postIdMatch ? postIdMatch[1] : rjCode || window.location.pathname;
    const workTitle = pageTitle ? pageTitle.textContent.trim() : "";
    if (pageTitle && !document.querySelector(".md3e-hero-card")) {
      const hero = document.createElement("section");
      hero.className = "md3e-hero-card";
      pageTitle.parentNode.insertBefore(hero, tagline || pageTitle);
      if (tagline) hero.appendChild(tagline);
      hero.appendChild(pageTitle);
      const subSourceEl = workTitleJp || legacyMeta.titleStrongP;
      if (subSourceEl) {
        const subText = subSourceEl.textContent.trim();
        if (subText && subText !== workTitle) {
          const sub = document.createElement("p");
          sub.className = "md3e-hero-sub";
          sub.textContent = subText;
          hero.appendChild(sub);
          subSourceEl.classList.add("md3e-legacy-hidden");
        }
      }
      const pills = document.createElement("div");
      pills.className = "md3e-hero-pills";
      if (rjCode) {
        const rjBtn = markRipple(document.createElement("button"));
        rjBtn.type = "button";
        rjBtn.className = "md3e-action-chip";
        rjBtn.innerHTML = `${ICONS.copy}<span>${rjCode}</span>`;
        rjBtn.addEventListener("click", async () => {
          const ok = await copyText(rjCode, rjCode, showSnackbar);
          if (ok) {
            rjBtn.innerHTML = `${ICONS.check}<span>已复制 ${rjCode}</span>`;
            setTimeout(() => {
              rjBtn.innerHTML = `${ICONS.copy}<span>${rjCode}</span>`;
            }, 1800);
          }
        });
        pills.appendChild(rjBtn);
        const dlsiteA = markRipple(document.createElement("a"));
        dlsiteA.className = "md3e-action-chip";
        dlsiteA.href = getDlsiteWorkUrl(rjCode);
        dlsiteA.target = "_blank";
        dlsiteA.rel = "noopener noreferrer";
        dlsiteA.innerHTML = `${ICONS.openNew}<span>DLsite 详情</span>`;
        pills.appendChild(dlsiteA);
      }
      const cvSourceEl = voiceActors || legacyMeta.cvP;
      if (cvSourceEl) {
        const cvChip = document.createElement("span");
        cvChip.className = "md3e-action-chip";
        cvChip.innerHTML = `${ICONS.mic}<span></span>`;
        cvChip.querySelector("span").textContent = cvSourceEl.textContent.trim();
        pills.appendChild(cvChip);
        cvSourceEl.classList.add("md3e-legacy-hidden");
      }
      if (legacyMeta.rjP) {
        legacyMeta.rjP.classList.add("md3e-legacy-hidden");
      }
      hero.appendChild(pills);
    }
    setTimeout(() => {
      try {
        window.dispatchEvent(new Event("resize"));
      } catch (_) {
      }
    }, 250);
    enhanceDescriptions();
    const postTags = contentCol.querySelector("p.post-meta.post-tags");
    if (postTags) {
      const tagLinks = Array.from(postTags.querySelectorAll("a"));
      if (tagLinks.length > 14 && !postTags.querySelector(".md3e-tag-toggle")) {
        tagLinks.slice(14).forEach((a) => a.classList.add("md3e-tag-hidden"));
        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "md3e-tag-toggle";
        let expanded = false;
        toggleBtn.textContent = `+${tagLinks.length - 14} 更多标签`;
        toggleBtn.addEventListener("click", () => {
          expanded = !expanded;
          tagLinks.slice(14).forEach((a) => a.classList.toggle("md3e-tag-hidden", !expanded));
          toggleBtn.textContent = expanded ? "收起标签" : `+${tagLinks.length - 14} 更多标签`;
        });
        postTags.appendChild(toggleBtn);
      }
    }
    const rightNav = contentCol.querySelector(":scope > .alignRightNav");
    const leftNav = contentCol.querySelector(":scope > .alignLeftNav");
    if ((rightNav || leftNav) && !contentCol.querySelector(".md3e-post-nav")) {
      const navWrap = document.createElement("div");
      navWrap.className = "md3e-post-nav";
      const anchor = leftNav || rightNav;
      anchor.parentNode.insertBefore(navWrap, anchor);
      if (leftNav) {
        const la = leftNav.querySelector("a");
        if (la) la.textContent = "← 上一篇作品";
        navWrap.appendChild(leftNav);
      }
      if (rightNav) {
        const ra = rightNav.querySelector("a");
        if (ra) ra.textContent = "下一篇作品 →";
        navWrap.appendChild(rightNav);
      }
    }
    const randomLink = contentCol.querySelector('a[title="Random post"]');
    if (randomLink && !randomLink.closest(".md3e-random-card")) {
      const prevP = randomLink.previousElementSibling;
      const card = document.createElement("div");
      card.className = "md3e-random-card";
      randomLink.parentNode.insertBefore(card, randomLink);
      card.appendChild(randomLink);
      const info = document.createElement("div");
      info.innerHTML = '<div class="md3e-random-card-title">随机推荐作品</div><div class="md3e-random-card-sub">点击封面探索另一部随机音声作品</div>';
      const goBtn = markRipple(document.createElement("a"));
      goBtn.href = randomLink.href;
      goBtn.className = "md3e-action-chip md3e-random-card-go";
      goBtn.innerHTML = `${ICONS.sparkles}<span>手气不错</span>`;
      card.appendChild(info);
      card.appendChild(goBtn);
      if (prevP && /Random post/i.test(prevP.textContent)) {
        prevP.classList.add("md3e-legacy-hidden");
      }
    }
    return { postKey, workTitle, rjCode };
  }

  // src/features/detail/media-adapter.js
  function isElVisible(el) {
    if (!el || !el.isConnected) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden";
  }
  function createMediaAdapter({ cleanAudio, audioPlayer, selectId, selectSource, onPlayState, onTimeUpdate, onRateChange, onSourceChange }) {
    let currentPlaybackRate = 1;
    const boundMedia = /* @__PURE__ */ new WeakSet();
    const getCleanMedia = () => cleanAudio ? cleanAudio.querySelector("video, audio") : null;
    const getBasicMediaEls = () => {
      const list = [];
      if (audioPlayer) {
        audioPlayer.querySelectorAll("audio, video").forEach((el) => {
          if (el.isConnected) list.push(el);
        });
      }
      const byId = document.getElementById("audio");
      if (byId && byId.isConnected && !list.includes(byId)) list.push(byId);
      return list;
    };
    const getBasicMedia = () => {
      const list = getBasicMediaEls();
      if (!list.length) return null;
      return list.find((m) => !m.paused && !m.ended) || list[0];
    };
    const getLiveMediaEls = () => {
      const list = [];
      const cm = getCleanMedia();
      if (cm && cm.isConnected) list.push(cm);
      getBasicMediaEls().forEach((bm) => {
        if (!list.includes(bm)) list.push(bm);
      });
      return list;
    };
    const getActiveMedia = () => {
      const cleanM = getCleanMedia();
      const basicM = getBasicMedia();
      if (cleanM && cleanM.isConnected && !cleanM.paused && !cleanM.ended) return cleanM;
      if (basicM && basicM.isConnected && !basicM.paused && !basicM.ended) return basicM;
      if (isElVisible(audioPlayer) && basicM && basicM.isConnected) return basicM;
      if (isElVisible(cleanAudio) && cleanM && cleanM.isConnected) return cleanM;
      return (cleanM && cleanM.isConnected ? cleanM : null) || (basicM && basicM.isConnected ? basicM : null);
    };
    const bindMediaElement = (m) => {
      if (!m || boundMedia.has(m)) return false;
      boundMedia.add(m);
      if (currentPlaybackRate !== 1) {
        m.playbackRate = currentPlaybackRate;
      }
      const emitPlayState = () => {
        if (onPlayState) onPlayState(m);
        if (onTimeUpdate) onTimeUpdate(m);
      };
      const emitTime = () => {
        if (onTimeUpdate) onTimeUpdate(m);
      };
      m.addEventListener("play", emitPlayState);
      m.addEventListener("pause", emitPlayState);
      m.addEventListener("ended", emitPlayState);
      m.addEventListener("timeupdate", emitTime);
      m.addEventListener("seeking", emitTime);
      m.addEventListener("seeked", emitTime);
      m.addEventListener("loadedmetadata", emitTime);
      m.addEventListener("durationchange", emitTime);
      m.addEventListener("ratechange", () => {
        if (m === getActiveMedia()) {
          currentPlaybackRate = m.playbackRate || 1;
          if (onRateChange) onRateChange(currentPlaybackRate);
        }
      });
      return true;
    };
    const bindAvailableMedia = (forceSync = false) => {
      let newlyBound = false;
      getLiveMediaEls().forEach((m) => {
        if (bindMediaElement(m)) newlyBound = true;
      });
      if (!newlyBound && !forceSync) return;
      const active = getActiveMedia();
      if (onPlayState) onPlayState(active);
      if (active) {
        if (onRateChange) onRateChange(active.playbackRate || currentPlaybackRate);
        if (onTimeUpdate) onTimeUpdate(active);
      }
    };
    if ("MutationObserver" in window) {
      const observer = new MutationObserver(() => bindAvailableMedia(false));
      if (cleanAudio) observer.observe(cleanAudio, { childList: true, subtree: true });
      if (audioPlayer) observer.observe(audioPlayer, { childList: true, subtree: true });
    }
    setTimeout(() => bindAvailableMedia(false), 300);
    setTimeout(() => bindAvailableMedia(false), 800);
    window.addEventListener("load", () => bindAvailableMedia(true), { once: true });
    const scheduleSourceSync = (delay = 0) => {
      setTimeout(() => {
        bindAvailableMedia(true);
        if (onSourceChange) onSourceChange();
      }, delay);
    };
    if (selectId) selectId.addEventListener("click", () => scheduleSourceSync(0));
    if (selectSource) selectSource.addEventListener("change", () => scheduleSourceSync(0));
    if (cleanAudio) {
      cleanAudio.addEventListener("click", (e) => {
        if (e.target?.closest?.(".chp__item, .chp__control__prev, .chp__control__next")) {
          scheduleSourceSync(50);
        }
      });
    }
    bindAvailableMedia(true);
    return {
      cleanAudio,
      audioPlayer,
      getCleanMedia,
      getBasicMedia,
      getLiveMediaEls,
      getActiveMedia,
      getPlaybackRate: () => currentPlaybackRate,
      setPlaybackRate(rate) {
        currentPlaybackRate = rate;
        getLiveMediaEls().forEach((m) => {
          m.playbackRate = rate;
        });
        if (onRateChange) onRateChange(rate);
      },
      togglePlay() {
        const m = getActiveMedia();
        if (!m) return;
        if (m.paused) m.play().catch(() => {
        });
        else m.pause();
        if (onPlayState) onPlayState(m);
      },
      seekBy(delta) {
        const m = getActiveMedia();
        if (!m) return;
        const cur = Number.isFinite(m.currentTime) ? m.currentTime : 0;
        let next = Math.max(0, cur + delta);
        if (Number.isFinite(m.duration) && m.duration > 0) next = Math.min(m.duration, next);
        m.currentTime = next;
        if (onTimeUpdate) onTimeUpdate(m);
      },
      pauseAll() {
        getLiveMediaEls().forEach((m) => {
          if (!m.paused) m.pause();
        });
      },
      bindAvailableMedia
    };
  }

  // src/features/detail/chapters.js
  var CHAPTER_EPSILON = 0.25;
  function parseChapterTime(raw, fallbackText = "") {
    const tryParse = (val) => {
      if (val === null || val === void 0) return NaN;
      const s = String(val).trim();
      if (!s) return NaN;
      if (/^\d+(?:\.\d+)?$/.test(s)) return Number(s);
      const parts = s.split(":").map((p) => p.trim());
      if ((parts.length === 2 || parts.length === 3) && parts.every((p) => /^\d+(?:\.\d+)?$/.test(p))) {
        return parts.reduce((acc, p) => acc * 60 + Number(p), 0);
      }
      return NaN;
    };
    const primary = tryParse(raw);
    return Number.isFinite(primary) ? primary : tryParse(fallbackText);
  }
  function findActiveChapterIdx(chapters, cur) {
    if (!chapters.length) return -1;
    let activeIdx = -1;
    for (let i = 0; i < chapters.length; i++) {
      if (cur + CHAPTER_EPSILON >= chapters[i].time) activeIdx = i;
    }
    return activeIdx === -1 ? 0 : activeIdx;
  }
  function parseChaptersFromTable(table) {
    if (!table) return [];
    const chapters = [];
    Array.from(table.querySelectorAll("tr")).forEach((tr, domIdx) => {
      const titleLink = tr.querySelector("td.chapter_title a");
      const timeLink = tr.querySelector("td.start_time a");
      const anyLink = titleLink || timeLink || tr.querySelector("td a[data-value]");
      if (!anyLink) return;
      let rawVal = titleLink ? titleLink.getAttribute("data-value") : null;
      if (rawVal === null && timeLink) rawVal = timeLink.getAttribute("data-value");
      if (rawVal === null) rawVal = anyLink.getAttribute("data-value");
      const time = parseChapterTime(rawVal, timeLink ? timeLink.textContent : "");
      if (!Number.isFinite(time)) return;
      const title = titleLink && (titleLink.getAttribute("data-track-title") || titleLink.textContent.trim()) || anyLink.getAttribute("data-track-title") || anyLink.textContent.trim() || "";
      chapters.push({ tr, link: titleLink || anyLink, time, title, domIdx });
    });
    chapters.sort((a, b) => a.time - b.time || a.domIdx - b.domIdx);
    return chapters;
  }
  function createEqNode() {
    const eq = document.createElement("span");
    eq.className = "md3e-eq";
    eq.innerHTML = "<span></span><span></span><span></span>";
    return eq;
  }
  function createChapterManager(adapter, onChapterSeek) {
    const { cleanAudio, audioPlayer } = adapter;
    const chapterCache = /* @__PURE__ */ new WeakMap();
    const tableUiState = /* @__PURE__ */ new WeakMap();
    let lastChpActiveEl = null;
    let lastChpPlaying = null;
    const getChapterTables = () => ["#plyr-chapter-playlist", "#basic-chapter-playlist"].map((sel) => document.querySelector(sel)).filter(Boolean);
    const getChapters = (table) => {
      if (!table) return [];
      const cached = chapterCache.get(table);
      const rowCount = table.rows ? table.rows.length : table.querySelectorAll("tr").length;
      if (cached && cached.rowCount === rowCount) return cached.chapters;
      const chapters = parseChaptersFromTable(table);
      chapterCache.set(table, { rowCount, chapters });
      return chapters;
    };
    const getTableForMedia = (m) => {
      if (m && cleanAudio && cleanAudio.contains(m)) {
        return document.getElementById("plyr-chapter-playlist");
      }
      if (m && audioPlayer && audioPlayer.contains(m)) {
        return document.getElementById("basic-chapter-playlist");
      }
      const tables = getChapterTables();
      return tables.find(isElVisible) || tables[0] || null;
    };
    const getMediaForTable = (table) => {
      if (table && table.id === "basic-chapter-playlist") return adapter.getBasicMedia() || adapter.getActiveMedia();
      if (table && table.id === "plyr-chapter-playlist") return adapter.getCleanMedia() || adapter.getActiveMedia();
      return adapter.getActiveMedia();
    };
    getChapterTables().forEach((table) => {
      table.addEventListener("click", (e) => {
        const tr = e.target.closest("tr");
        if (!tr || !table.contains(tr)) return;
        const ch = getChapters(table).find((c) => c.tr === tr);
        if (!ch) return;
        if (e.target.closest("a")) e.preventDefault();
        const m = getMediaForTable(table);
        if (!m) return;
        m.currentTime = ch.time;
        if (onChapterSeek) onChapterSeek(m);
        if (getSettings().autoPlayOnChapter && m.paused) {
          m.play().catch(() => {
          });
        }
      });
    });
    const syncTable = (table, m) => {
      const chapters = getChapters(table);
      if (!chapters.length) return "";
      const cur = Number.isFinite(m.currentTime) ? m.currentTime : 0;
      const isPlaying = !m.paused && !m.ended;
      const activeIdx = findActiveChapterIdx(chapters, cur);
      const activeTitle = chapters[activeIdx]?.title || "";
      const prev = tableUiState.get(table);
      if (prev && prev.activeIdx === activeIdx && prev.isPlaying === isPlaying) {
        return activeTitle;
      }
      tableUiState.set(table, { activeIdx, isPlaying });
      chapters.forEach((ch, idx) => {
        const isCur = idx === activeIdx;
        ch.tr.classList.toggle("md3e-chapter-active", isCur);
        const eq = ch.tr.querySelector(".md3e-eq");
        if (isCur && isPlaying && !eq && ch.link) {
          ch.link.appendChild(createEqNode());
        } else if ((!isCur || !isPlaying) && eq) {
          eq.remove();
        }
      });
      return activeTitle;
    };
    const syncChpPlaylist = (m) => {
      if (!cleanAudio || !m || !cleanAudio.contains(m)) return "";
      const playlistEl = cleanAudio.querySelector(".chp__playlist");
      if (!playlistEl) return "";
      const isPlaying = !m.paused && !m.ended;
      const activeItem = playlistEl.querySelector(".chp__item--active");
      const titleBox = activeItem?.querySelector(".chp__item__title");
      const firstSpan = titleBox?.querySelector("span:not(.md3e-eq)");
      const activeTrackTitle = titleBox ? (firstSpan ? firstSpan.textContent : titleBox.textContent).trim() : "";
      if (activeItem === lastChpActiveEl && isPlaying === lastChpPlaying) {
        return activeTrackTitle;
      }
      lastChpActiveEl = activeItem;
      lastChpPlaying = isPlaying;
      playlistEl.querySelectorAll(".chp__item").forEach((item) => {
        const isCur = item === activeItem;
        const eq = item.querySelector(".md3e-eq");
        const box = item.querySelector(".chp__item__title");
        if (isCur && isPlaying && !eq && box) {
          box.appendChild(createEqNode());
        } else if ((!isCur || !isPlaying) && eq) {
          eq.remove();
        }
      });
      return activeTrackTitle;
    };
    return {
      syncForMedia(m) {
        if (!m || !m.isConnected) return "";
        const table = getTableForMedia(m);
        return table ? syncTable(table, m) : syncChpPlaylist(m);
      },
      stepChapter(dir) {
        const m = adapter.getActiveMedia();
        const table = getTableForMedia(m);
        if (m && table) {
          const chapters = getChapters(table);
          if (!chapters.length) return;
          const cur = Number.isFinite(m.currentTime) ? m.currentTime : 0;
          const idx = findActiveChapterIdx(chapters, cur);
          const nextIdx = Math.max(0, Math.min(chapters.length - 1, idx + dir));
          m.currentTime = chapters[nextIdx].time;
          if (onChapterSeek) onChapterSeek(m);
          if (getSettings().autoPlayOnChapter && m.paused) m.play().catch(() => {
          });
          return;
        }
        const chpItems = cleanAudio ? Array.from(cleanAudio.querySelectorAll(".chp__playlist .chp__item")) : [];
        if (chpItems.length) {
          const curIdx = Math.max(0, chpItems.findIndex((el) => el.classList.contains("chp__item--active")));
          const nextIdx = Math.max(0, Math.min(chpItems.length - 1, curIdx + dir));
          if (chpItems[nextIdx]) chpItems[nextIdx].click();
        }
      }
    };
  }

  // src/features/detail/controls.js
  var SPEEDS = [1, 1.25, 1.5, 2, 0.75];
  var TIMER_MINUTES = [0, 15, 30, 45, 60];
  function mountAudioControls({ hub, postKey, workTitle, adapter, chapters }) {
    const bar = document.createElement("div");
    bar.className = "md3e-audio-controls";
    bar.innerHTML = `
        <div class="md3e-audio-transport">
            <button type="button" class="md3e-seek-btn" data-seek="-30" title="快退 30 秒">-30s</button>
            <button type="button" class="md3e-seek-btn" data-seek="-10" title="快退 10 秒">${ICONS.replay10}<span>10s</span></button>
            <button type="button" class="md3e-play-morph-btn" id="md3e-play-toggle" title="播放 / 暂停 (Space)">${ICONS.play}</button>
            <button type="button" class="md3e-seek-btn" data-seek="10" title="快进 10 秒"><span>10s</span>${ICONS.forward10}</button>
            <button type="button" class="md3e-seek-btn" data-seek="30" title="快进 30 秒">+30s</button>
        </div>
        <div class="md3e-audio-tools">
            <button type="button" class="md3e-tool-pill" id="md3e-speed-btn" title="切换播放倍速">${ICONS.speed}<span>1.0x</span></button>
            <button type="button" class="md3e-tool-pill" id="md3e-timer-btn" title="睡眠定时">${ICONS.timer}<span>定时: 关</span></button>
            <button type="button" class="md3e-tool-pill" id="md3e-ab-btn" title="A-B 片段循环">${ICONS.repeat}<span>A-B 循环</span></button>
        </div>
    `;
    const dlLinks = document.getElementById("dl_links");
    if (dlLinks && dlLinks.parentNode === hub) hub.insertBefore(bar, dlLinks);
    else hub.appendChild(bar);
    bar.querySelectorAll("button").forEach(markRipple);
    const shadow = getOverlayShadow();
    const mini = document.createElement("div");
    mini.id = "md3e-mini-player";
    const coverSrc = findPrimaryCoverSrc();
    mini.innerHTML = `
        <div class="md3e-mini-info">
            <div class="md3e-mini-title" id="md3e-mini-title"></div>
            <div class="md3e-mini-progress-track"><div class="md3e-mini-progress-fill" id="md3e-mini-fill"></div></div>
        </div>
        <button type="button" class="md3e-mini-seek-btn" data-mini-seek="-10">-10s</button>
        <button type="button" class="md3e-mini-play-btn" id="md3e-mini-play" aria-label="播放 / 暂停">${ICONS.play}</button>
        <button type="button" class="md3e-mini-seek-btn" data-mini-seek="10">+10s</button>
        <button type="button" class="md3e-icon-btn" id="md3e-mini-back" title="回到播放器" aria-label="回到播放器">${ICONS.arrowUp}</button>
    `;
    const attachMiniThumb = (src) => {
      if (!src || mini.querySelector(".md3e-mini-thumb")) return;
      const img = document.createElement("img");
      img.className = "md3e-mini-thumb";
      img.src = src;
      img.alt = "";
      mini.prepend(img);
    };
    attachMiniThumb(coverSrc);
    shadow.appendChild(mini);
    const playBtn = bar.querySelector("#md3e-play-toggle");
    const miniPlayBtn = mini.querySelector("#md3e-mini-play");
    const speedBtn = bar.querySelector("#md3e-speed-btn");
    const timerBtn = bar.querySelector("#md3e-timer-btn");
    const abBtn = bar.querySelector("#md3e-ab-btn");
    const miniFill = mini.querySelector("#md3e-mini-fill");
    const miniTitle = mini.querySelector("#md3e-mini-title");
    miniTitle.textContent = workTitle || "正在播放";
    let hubInView = true;
    let lastPlayingState = null;
    let lastMiniTitle = miniTitle.textContent;
    let speedIdx = 0;
    let timerIdx = 0;
    let sleepRemaining = 0;
    let sleepInterval = null;
    let abA = null;
    let abB = null;
    let lastSavedSec = 0;
    const resetAbLoop = (silent = false) => {
      if (abA === null && abB === null) return;
      abA = null;
      abB = null;
      abBtn.classList.remove("is-active");
      abBtn.querySelector("span").textContent = "A-B 循环";
      if (!silent) showSnackbar("A-B 循环已取消");
    };
    const updateMiniVisibility = () => {
      const m = adapter.getActiveMedia();
      const hasStarted = Boolean(m && ((m.currentTime || 0) > 0 || !m.paused));
      mini.classList.toggle("visible", !hubInView && hasStarted);
    };
    const syncPlayUI = () => {
      const m = adapter.getActiveMedia();
      const playing = Boolean(m && !m.paused && !m.ended);
      if (playing === lastPlayingState) return;
      lastPlayingState = playing;
      playBtn.classList.toggle("is-playing", playing);
      playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
      miniPlayBtn.classList.toggle("is-playing", playing);
      miniPlayBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
    };
    const syncSpeedUI = (rate) => {
      const r = Number.isFinite(rate) && rate > 0 ? rate : 1;
      const matchedIdx = SPEEDS.findIndex((s) => Math.abs(s - r) < 0.01);
      if (matchedIdx !== -1) speedIdx = matchedIdx;
      const formatted = Number.isInteger(r) ? `${r.toFixed(1)}x` : `${Number(r.toFixed(2))}x`;
      const labelEl = speedBtn.querySelector("span");
      if (labelEl && labelEl.textContent !== formatted) labelEl.textContent = formatted;
      speedBtn.classList.toggle("is-active", Math.abs(r - 1) > 0.01);
    };
    const syncProgress = (m) => {
      if (!m || !m.isConnected) return;
      const cur = Number.isFinite(m.currentTime) ? m.currentTime : 0;
      const dur = Number.isFinite(m.duration) ? m.duration : 0;
      const chapterTitle = chapters.syncForMedia(m);
      if (m !== adapter.getActiveMedia()) return;
      if (dur > 0) {
        miniFill.style.width = `${Math.min(100, Math.max(0, cur / dur * 100))}%`;
      } else {
        miniFill.style.width = "0%";
      }
      if (abA !== null && abB !== null && cur >= abB) {
        m.currentTime = abA;
      }
      const nextTitle = chapterTitle ? `${chapterTitle} · ${workTitle}` : workTitle || "正在播放";
      if (nextTitle !== lastMiniTitle) {
        lastMiniTitle = nextTitle;
        miniTitle.textContent = nextTitle;
      }
      if (m.ended || dur > 30 && cur >= dur - 15) {
        if (lastSavedSec > 0) {
          lastSavedSec = 0;
          progressStore.clear(postKey);
        }
      } else if (cur > 15 && Math.abs(cur - lastSavedSec) >= 5) {
        lastSavedSec = cur;
        progressStore.set(postKey, cur);
      }
    };
    const onSourceChange = () => {
      resetAbLoop(true);
      miniFill.style.width = "0%";
      updateMiniVisibility();
    };
    playBtn.addEventListener("click", () => adapter.togglePlay());
    miniPlayBtn.addEventListener("click", () => adapter.togglePlay());
    bar.querySelectorAll("[data-seek]").forEach((b) => {
      b.addEventListener("click", () => adapter.seekBy(Number(b.dataset.seek)));
    });
    mini.querySelectorAll("[data-mini-seek]").forEach((b) => {
      b.addEventListener("click", () => adapter.seekBy(Number(b.dataset.miniSeek)));
    });
    mini.querySelector("#md3e-mini-back").addEventListener("click", () => {
      hub.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    speedBtn.addEventListener("click", () => {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      adapter.setPlaybackRate(SPEEDS[speedIdx]);
    });
    timerBtn.addEventListener("click", () => {
      timerIdx = (timerIdx + 1) % TIMER_MINUTES.length;
      const mins = TIMER_MINUTES[timerIdx];
      clearInterval(sleepInterval);
      if (mins === 0) {
        sleepRemaining = 0;
        timerBtn.classList.remove("is-active");
        timerBtn.querySelector("span").textContent = "定时: 关";
        showSnackbar("睡眠定时已关闭");
        return;
      }
      sleepRemaining = mins * 60;
      timerBtn.classList.add("is-active");
      timerBtn.querySelector("span").textContent = formatTime(sleepRemaining);
      showSnackbar(`睡眠定时已设为 ${mins} 分钟`);
      sleepInterval = setInterval(() => {
        sleepRemaining -= 1;
        if (sleepRemaining <= 0) {
          clearInterval(sleepInterval);
          timerIdx = 0;
          timerBtn.classList.remove("is-active");
          timerBtn.querySelector("span").textContent = "定时: 关";
          adapter.pauseAll();
          showSnackbar("睡眠定时结束，已自动暂停播放");
        } else {
          timerBtn.querySelector("span").textContent = formatTime(sleepRemaining);
        }
      }, 1e3);
    });
    abBtn.addEventListener("click", () => {
      const m = adapter.getActiveMedia();
      if (!m) return;
      if (abA === null) {
        abA = m.currentTime || 0;
        abBtn.classList.add("is-active");
        abBtn.querySelector("span").textContent = `A ${formatTime(abA)} → B?`;
      } else if (abB === null) {
        const now = m.currentTime || 0;
        if (now <= abA + 0.5) {
          showSnackbar("B 点时间必须晚于 A 点");
          return;
        }
        abB = now;
        abBtn.querySelector("span").textContent = `${formatTime(abA)}–${formatTime(abB)}`;
        showSnackbar(`A-B 循环已开启 (${formatTime(abA)} - ${formatTime(abB)})`);
      } else {
        resetAbLoop(false);
      }
    });
    const saved = progressStore.get(postKey);
    if (saved && saved.time > 15) {
      lastSavedSec = saved.time;
      setTimeout(() => {
        showSnackbar(`上次听到 ${formatTime(saved.time)}`, "继续播放", () => {
          const m = adapter.getActiveMedia();
          if (!m) return;
          const seekAndSync = () => {
            const target = Number.isFinite(m.duration) && m.duration > 0 ? Math.min(saved.time, Math.max(0, m.duration - 1)) : saved.time;
            m.currentTime = target;
            syncProgress(m);
          };
          if (m.readyState >= 1) {
            seekAndSync();
            m.play().catch(() => {
            });
          } else {
            m.addEventListener("loadedmetadata", seekAndSync, { once: true });
            m.play().catch(() => {
            });
          }
        }, 7e3);
      }, 900);
    }
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          hubInView = entry.isIntersecting;
          updateMiniVisibility();
        });
      }, { threshold: 0.05 });
      io.observe(hub);
    }
    if (!coverSrc) {
      window.addEventListener("load", () => {
        attachMiniThumb(findPrimaryCoverSrc());
      }, { once: true });
    }
    return {
      syncPlayUI,
      syncSpeedUI,
      syncProgress,
      updateMiniVisibility,
      onSourceChange,
      controller: {
        togglePlay: () => adapter.togglePlay(),
        seekBy: (delta) => adapter.seekBy(delta),
        toggleMute: () => {
          const m = adapter.getActiveMedia();
          if (m) {
            m.muted = !m.muted;
            showSnackbar(m.muted ? "已静音" : "已取消静音");
          }
        },
        stepChapter: (dir) => chapters.stepChapter(dir)
      }
    };
  }

  // src/features/detail/index.js
  function filterSourceOptions(options) {
    return Array.from(options || []).map((opt, idx) => ({
      index: typeof opt.index === "number" ? opt.index : idx,
      label: (opt.textContent || opt.label || "").trim(),
      disabled: Boolean(opt.disabled)
    })).filter((opt) => {
      if (opt.disabled || !opt.label || /^[-–—_=\s]+$/.test(opt.label)) return false;
      if (opt.index === 0 && /^select(?:\s+source)?$/i.test(opt.label)) return false;
      return true;
    });
  }
  function mountLegacySourceSwitcher(hub, selectSource, selectSourceWrap) {
    const prevEl = hub.previousElementSibling;
    if (prevEl && prevEl.tagName === "P" && /select\s*source/i.test(prevEl.textContent || "")) {
      prevEl.classList.add("md3e-select-source-label");
      prevEl.textContent = "选择音源";
      hub.appendChild(prevEl);
    }
    hub.appendChild(selectSourceWrap);
    const validOptions = filterSourceOptions(selectSource.options);
    if (!validOptions.length) return;
    selectSource.classList.add("md3e-legacy-hidden");
    const switcher = document.createElement("div");
    switcher.className = "md3e-source-switcher";
    const group = document.createElement("div");
    group.className = "md3e-connected-group";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", "选择音源");
    const btns = validOptions.map((opt) => {
      const btn = markRipple(document.createElement("button"));
      btn.type = "button";
      btn.className = "md3e-seg-btn";
      btn.dataset.sourceIndex = String(opt.index);
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        if (selectSource.selectedIndex !== opt.index) {
          selectSource.selectedIndex = opt.index;
          selectSource.dispatchEvent(new Event("change", { bubbles: true }));
        }
        syncActive();
      });
      group.appendChild(btn);
      return btn;
    });
    const syncActive = () => {
      btns.forEach((b) => {
        b.classList.toggle("is-active", Number(b.dataset.sourceIndex) === selectSource.selectedIndex);
      });
    };
    selectSource.addEventListener("change", syncActive);
    syncActive();
    switcher.appendChild(group);
    hub.appendChild(switcher);
  }
  function enhanceSinglePostPage() {
    const contentCol = document.querySelector(".site-column-content .site-column-wrapper");
    const entryContent = document.querySelector(".entry-content");
    if (!contentCol || !entryContent) return null;
    const { postKey, workTitle } = enhanceHeroAndSections(contentCol, entryContent);
    const selectId = document.getElementById("select-id");
    const selectSource = document.getElementById("selectSource");
    const selectSourceWrap = selectSource ? selectSource.closest("div") || selectSource : null;
    const cleanAudio = document.getElementById("cleanp_audio") || entryContent.querySelector(".cleanPlayer");
    const audioPlayer = document.getElementById("audioplayer");
    const dlLinks = document.getElementById("dl_links");
    const hubAnchor = selectId || selectSourceWrap || cleanAudio || audioPlayer;
    if (!hubAnchor || !cleanAudio && !audioPlayer && !document.getElementById("audio")) {
      return null;
    }
    let hub = document.querySelector(".md3e-player-hub");
    if (hub) return null;
    hub = document.createElement("section");
    hub.className = "md3e-player-hub";
    hubAnchor.parentNode.insertBefore(hub, hubAnchor);
    if (selectId) {
      hub.appendChild(selectId);
      selectId.querySelectorAll("a.select-a").forEach(markRipple);
    } else if (selectSource && selectSourceWrap) {
      mountLegacySourceSwitcher(hub, selectSource, selectSourceWrap);
    }
    if (cleanAudio) hub.appendChild(cleanAudio);
    if (audioPlayer) hub.appendChild(audioPlayer);
    if (dlLinks) {
      hub.appendChild(dlLinks);
      dlLinks.querySelectorAll("a").forEach((a) => {
        if (!a.querySelector("svg")) {
          const label = a.textContent.trim();
          a.innerHTML = `${ICONS.download}<span></span>`;
          a.querySelector("span").textContent = label;
        }
        markRipple(a);
      });
    }
    let ui = null;
    const adapter = createMediaAdapter({
      cleanAudio,
      audioPlayer,
      selectId,
      selectSource,
      onPlayState: () => {
        if (ui) {
          ui.syncPlayUI();
          ui.updateMiniVisibility();
        }
      },
      onTimeUpdate: (m) => {
        if (ui) ui.syncProgress(m);
      },
      onRateChange: (rate) => {
        if (ui) ui.syncSpeedUI(rate);
      },
      onSourceChange: () => {
        if (ui) ui.onSourceChange();
      }
    });
    const chapters = createChapterManager(adapter, (m) => {
      if (ui) ui.syncProgress(m);
    });
    ui = mountAudioControls({ hub, postKey, workTitle, adapter, chapters });
    ui.syncPlayUI();
    const active = adapter.getActiveMedia();
    if (active) {
      ui.syncSpeedUI(active.playbackRate || adapter.getPlaybackRate());
      ui.syncProgress(active);
    }
    return ui.controller;
  }

  // src/features/comments.js
  function localizeCommentsArea() {
    const commentsRoot = document.querySelector("#ilovewp-comments, .comments-area");
    if (!commentsRoot) return;
    const cancelLink = commentsRoot.querySelector("#cancel-comment-reply-link");
    if (cancelLink && /^cancel reply$/i.test((cancelLink.textContent || "").trim())) {
      cancelLink.textContent = "取消回复";
    }
    const replyTitle = commentsRoot.querySelector("#reply-title");
    if (replyTitle) {
      replyTitle.childNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const m = node.textContent.trim().match(/^Leave a Reply(?:\s+to\s+(.+))?$/i);
          if (m) node.textContent = m[1] ? `回复 ${m[1]} ` : "发表评论 ";
        }
      });
    }
    const commentLabel = commentsRoot.querySelector('#commentform label[for="comment"]');
    if (commentLabel && /^comment$/i.test((commentLabel.textContent || "").trim())) {
      commentLabel.textContent = "评论内容";
    }
    const commentTextarea = commentsRoot.querySelector("#commentform textarea#comment");
    if (commentTextarea) {
      const ph = (commentTextarea.getAttribute("placeholder") || "").trim();
      if (/^your comment will be published after moderation\.?$/i.test(ph)) {
        commentTextarea.setAttribute("placeholder", "您的评论将在审核后发布");
      }
    }
    const authorLabel = commentsRoot.querySelector('#commentform label[for="author"]');
    if (authorLabel && /^name$/i.test((authorLabel.textContent || "").trim())) {
      authorLabel.textContent = "昵称";
    }
    const submitBtn = commentsRoot.querySelector('#commentform input[type="submit"], #commentform #submit');
    if (submitBtn && /^post comment$/i.test((submitBtn.value || "").trim())) {
      submitBtn.value = "发表评论";
    }
    const commentsTitle = commentsRoot.querySelector(".comments-title");
    if (commentsTitle) {
      const rawTitle = (commentsTitle.textContent || "").trim();
      const countMatch = rawTitle.match(/^([\d,]+)\s+comments?$/i);
      const thoughtMatch = rawTitle.match(/^([\d,]+|one)\s+thoughts?\s+on/i);
      if (countMatch) {
        commentsTitle.textContent = `${countMatch[1]} 条评论`;
      } else if (/^(no comments|0 comments)$/i.test(rawTitle)) {
        commentsTitle.textContent = "暂无评论";
      } else if (thoughtMatch) {
        const n = thoughtMatch[1].toLowerCase() === "one" ? "1" : thoughtMatch[1];
        commentsTitle.textContent = `${n} 条评论`;
      }
    }
    commentsRoot.querySelectorAll(".comment-metadata time, .comment-meta time").forEach((timeEl) => {
      const formatted = formatCommentDateLabel(timeEl.textContent);
      if (formatted && timeEl.textContent.trim() !== formatted) {
        timeEl.textContent = formatted;
      }
    });
    commentsRoot.querySelectorAll(".comment-reply-link, .reply a").forEach((replyEl) => {
      if (/^reply$/i.test((replyEl.textContent || "").trim())) {
        replyEl.textContent = "回复";
      }
      const aria = (replyEl.getAttribute("aria-label") || "").trim();
      if (/^reply to\s+/i.test(aria)) {
        replyEl.setAttribute("aria-label", aria.replace(/^reply to\s+/i, "回复 "));
      }
    });
    commentsRoot.querySelectorAll(".comment-awaiting-moderation").forEach((modEl) => {
      if (/awaiting moderation/i.test(modEl.textContent || "")) {
        modEl.textContent = "您的评论正在等待审核。";
      }
    });
    const navScreenText = commentsRoot.querySelector(".comment-navigation .screen-reader-text");
    if (navScreenText && /^comment navigation$/i.test((navScreenText.textContent || "").trim())) {
      navScreenText.textContent = "评论分页导航";
    }
    const prevPage = commentsRoot.querySelector(".comments-navigation a.prev");
    if (prevPage && /previous/i.test(prevPage.textContent || "")) {
      prevPage.textContent = "« 上一页";
    }
    const nextPage = commentsRoot.querySelector(".comments-navigation a.next");
    if (nextPage && /next/i.test(nextPage.textContent || "")) {
      nextPage.textContent = "下一页 »";
    }
  }

  // src/features/page.js
  function enhanceStaticPage() {
    const contentCol = document.querySelector(".site-column-content .site-column-wrapper");
    const entryContent = contentCol?.querySelector(":scope > .entry-content") || document.querySelector(".entry-content");
    if (!contentCol || !entryContent || entryContent.closest(".md3e-static-page-card")) return;
    const pageTitle = contentCol.querySelector(":scope > h1.page-title");
    const card = document.createElement("article");
    card.className = "md3e-static-page-card";
    const anchor = pageTitle || entryContent;
    anchor.parentNode.insertBefore(card, anchor);
    if (pageTitle) card.appendChild(pageTitle);
    card.appendChild(entryContent);
  }

  // src/main.js
  watchSystemColorScheme();
  var stopCustomCssBlocker = installCustomCssBlocker();
  var readyFallbackTimer = null;
  function markReady() {
    if (readyFallbackTimer) {
      clearTimeout(readyFallbackTimer);
      readyFallbackTimer = null;
    }
    if (document.documentElement) {
      document.documentElement.setAttribute("data-md3e-ready", "1");
    }
  }
  onDocumentElementReady(() => {
    applyThemeAttributes();
    injectStyle("md3e-tokens-css", tokens_default);
    injectRouteStyles(detectRoute(null, window.location));
    if (document.readyState === "loading") {
      readyFallbackTimer = setTimeout(markReady, 4e3);
    }
  });
  onSettingsChange(() => {
    applyThemeAttributes();
    syncSettingsUI();
  });
  onThemeApplied(() => {
    updateAppbarThemeIcon();
    updateFabThemeIcon();
  });
  var activePlayerCtrl = null;
  function injectRouteStyles(route) {
    injectStyle("md3e-core-css", core_default);
    if (route.type === "archive") {
      injectStyle("md3e-archive-css", archive_default);
    } else if (route.type === "directory" || route.type === "extended-search") {
      injectStyle("md3e-directory-css", directory_default);
    } else if (route.type === "detail") {
      injectStyle("md3e-detail-css", detail_default);
    } else if (route.type === "page") {
      injectStyle("md3e-page-css", page_default);
    }
    if (route.hasComments) {
      injectStyle("md3e-comments-css", comments_default);
    }
    ensureStylesLast();
  }
  function init() {
    try {
      disableLegacyCustomStylesheet();
      ensureMobileViewportMeta();
      injectFonts();
      installRippleDelegation(document);
      const route = detectRoute();
      injectRouteStyles(route);
      applyThemeAttributes();
      localizeSidebarWidgets();
      buildAppBarAndDrawer({ onOpenSettings: openSettingsSheet });
      buildFabAndSettings();
      if (route.type === "detail") {
        activePlayerCtrl = enhanceSinglePostPage();
        applyThemeAttributes();
      } else if (route.type === "directory") {
        enhanceDirectoryPage();
      } else if (route.type === "extended-search") {
        enhanceExtendedSearchPage();
      } else if (route.type === "archive") {
        enhanceArchivePage(route);
      } else if (route.type === "page") {
        enhanceStaticPage();
      }
      if (route.hasComments) {
        localizeCommentsArea();
      }
      promoteLazyImages(document);
      setupGlobalShortcuts(() => activePlayerCtrl);
      registerTampermonkeyMenu();
      window.addEventListener("load", () => {
        disableLegacyCustomStylesheet();
        stopCustomCssBlocker();
        ensureStylesLast();
        localizeSidebarWidgets();
        if (route.hasComments) localizeCommentsArea();
        if (route.type === "detail") applyDynamicCoverTokens();
      }, { once: true });
      window.addEventListener("pageshow", () => {
        disableLegacyCustomStylesheet();
        ensureStylesLast();
        applyThemeAttributes();
        markReady();
      });
    } finally {
      markReady();
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
