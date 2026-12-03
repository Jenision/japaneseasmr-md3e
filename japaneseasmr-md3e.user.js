// ==UserScript==
// @name         Japanese ASMR — Material 3 Expressive Theme
// @namespace    https://japaneseasmr.com/
// @version      1.1.4
// @description  为 Japanese ASMR 提供符合 Google Material 3 Expressive (MD3E) 规范的桌面端与移动端自适应界面风格与交互体验，支持全局与详情页独立配色、社团/CV 索引增强与分类归档美化。
// @author       Antigravity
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

(function () {
    'use strict';

    // =========================================================================
    // 1. Storage, Settings & Dual-Scope Color Scheme Management
    // =========================================================================
    const STORE_PREFIX = 'md3e_jasmr_';
    const DEFAULT_SETTINGS = {
        globalColorMode: 'auto',   // 'auto' | 'light' | 'dark'
        globalPalette: 'sakura',   // 'sakura' | 'lavender' | 'matcha' | 'cobalt'
        detailUseSeparate: true,   // true = independent detail page scheme; false = follow global
        detailColorMode: 'dark',   // 'auto' | 'light' | 'dark'
        detailPalette: 'dynamic',  // 'dynamic' | 'sakura' | 'lavender' | 'matcha' | 'cobalt'
        density: 'comfortable',    // 'comfortable' | 'compact' | 'list'
        hideAds: true,
        autoPlayOnChapter: true
    };

    const store = {
        get(key, fallback) {
            try {
                if (typeof GM_getValue === 'function') {
                    const val = GM_getValue(key, undefined);
                    if (val !== undefined) return val;
                }
            } catch (_) { /* ignore */ }
            try {
                const raw = localStorage.getItem(STORE_PREFIX + key);
                if (raw !== null) return JSON.parse(raw);
            } catch (_) { /* ignore */ }
            return fallback;
        },
        set(key, value) {
            try {
                if (typeof GM_setValue === 'function') {
                    GM_setValue(key, value);
                }
            } catch (_) { /* ignore */ }
            try {
                localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value));
            } catch (_) { /* ignore */ }
        }
    };

    function loadMigratedSettings() {
        const raw = store.get('settings', {}) || {};
        const merged = Object.assign({}, DEFAULT_SETTINGS, raw);
        // Migrate v1.0.0 single-scope keys if present
        if (raw.colorMode && !raw.globalColorMode) {
            merged.globalColorMode = raw.colorMode;
        }
        if (raw.palette && !raw.globalPalette) {
            merged.globalPalette = raw.palette === 'dynamic' ? 'sakura' : raw.palette;
        }
        return merged;
    }

    let settings = loadMigratedSettings();

    function isDetailPage() {
        if (typeof document !== 'undefined' && document.body) {
            if (
                document.body.classList.contains('single-post') ||
                document.body.classList.contains('single') ||
                document.getElementById('select-id')
            ) {
                return true;
            }
            if (
                document.body.classList.contains('home') ||
                document.body.classList.contains('archive') ||
                document.body.classList.contains('page')
            ) {
                return false;
            }
        }
        return /^\/\d+\/?$/.test(window.location.pathname || '');
    }

    function resolveThemeMode(mode) {
        if (mode === 'light' || mode === 'dark') return mode;
        try {
            return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        } catch (_) {
            return 'dark';
        }
    }

    function getEffectiveTheme() {
        const onDetail = isDetailPage();
        if (onDetail && settings.detailUseSeparate) {
            return {
                scope: 'detail',
                colorMode: settings.detailColorMode,
                palette: settings.detailPalette
            };
        }
        return {
            scope: 'global',
            colorMode: settings.globalColorMode,
            palette: settings.globalPalette
        };
    }

    // Dynamic palette override storage
    const DYNAMIC_PROP_KEYS = [
        '--md-sys-color-primary',
        '--md-sys-color-on-primary',
        '--md-sys-color-primary-container',
        '--md-sys-color-on-primary-container',
        '--md-sys-color-secondary',
        '--md-sys-color-secondary-container',
        '--md-sys-color-on-secondary-container',
        '--md-sys-color-surface',
        '--md-sys-color-surface-container-low',
        '--md-sys-color-surface-container',
        '--md-sys-color-surface-container-high',
        '--md-sys-color-surface-container-highest'
    ];
    let lastDynamicHue = null;
    let dynamicSamplingInFlight = false;
    let dynamicSamplingAttemptedSrc = '';
    const ALLOWED_DYNAMIC_DOMAINS = ['weeabo0.xyz', 'japaneseasmr.com', 'dlsite.com', 'dlsite.jp'];

    function isAllowedDynamicHost(urlStr) {
        if (!urlStr) return false;
        try {
            const host = new URL(urlStr, window.location.origin).hostname.toLowerCase();
            return ALLOWED_DYNAMIC_DOMAINS.some(domain => host === domain || host.endsWith('.' + domain));
        } catch (_) {
            return false;
        }
    }

    function getFallbackDynamicHue() {
        const path = (window.location && window.location.pathname) || '/';
        let hash = 0;
        for (let i = 0; i < path.length; i++) {
            hash = ((hash * 31) + path.charCodeAt(i)) >>> 0;
        }
        return (hash % 300) + 20;
    }

    function clearDynamicTokens() {
        const html = document.documentElement;
        if (!html) return;
        DYNAMIC_PROP_KEYS.forEach(k => html.style.removeProperty(k));
    }

    function applyDynamicTokensFromHue(hue) {
        if (typeof hue !== 'number' || Number.isNaN(hue)) return;
        lastDynamicHue = hue;
        const html = document.documentElement;
        const effective = getEffectiveTheme();
        if (!html || effective.palette !== 'dynamic') return;
        const isDark = resolveThemeMode(effective.colorMode) === 'dark';
        const h = Math.round(((hue % 360) + 360) % 360);
        const hSec = (h + 24) % 360;
        if (isDark) {
            html.style.setProperty('--md-sys-color-primary', `hsl(${h} 90% 80%)`);
            html.style.setProperty('--md-sys-color-on-primary', `hsl(${h} 85% 20%)`);
            html.style.setProperty('--md-sys-color-primary-container', `hsl(${h} 65% 30%)`);
            html.style.setProperty('--md-sys-color-on-primary-container', `hsl(${h} 95% 90%)`);
            html.style.setProperty('--md-sys-color-secondary', `hsl(${hSec} 45% 78%)`);
            html.style.setProperty('--md-sys-color-secondary-container', `hsl(${hSec} 35% 28%)`);
            html.style.setProperty('--md-sys-color-on-secondary-container', `hsl(${hSec} 80% 88%)`);
            html.style.setProperty('--md-sys-color-surface', `hsl(${h} 18% 8%)`);
            html.style.setProperty('--md-sys-color-surface-container-low', `hsl(${h} 16% 11%)`);
            html.style.setProperty('--md-sys-color-surface-container', `hsl(${h} 16% 14%)`);
            html.style.setProperty('--md-sys-color-surface-container-high', `hsl(${h} 16% 18%)`);
            html.style.setProperty('--md-sys-color-surface-container-highest', `hsl(${h} 16% 22%)`);
        } else {
            html.style.setProperty('--md-sys-color-primary', `hsl(${h} 72% 40%)`);
            html.style.setProperty('--md-sys-color-on-primary', '#ffffff');
            html.style.setProperty('--md-sys-color-primary-container', `hsl(${h} 92% 90%)`);
            html.style.setProperty('--md-sys-color-on-primary-container', `hsl(${h} 85% 18%)`);
            html.style.setProperty('--md-sys-color-secondary', `hsl(${hSec} 35% 42%)`);
            html.style.setProperty('--md-sys-color-secondary-container', `hsl(${hSec} 55% 89%)`);
            html.style.setProperty('--md-sys-color-on-secondary-container', `hsl(${hSec} 60% 18%)`);
            html.style.setProperty('--md-sys-color-surface', `hsl(${h} 45% 98%)`);
            html.style.setProperty('--md-sys-color-surface-container-low', `hsl(${h} 38% 96%)`);
            html.style.setProperty('--md-sys-color-surface-container', `hsl(${h} 32% 93%)`);
            html.style.setProperty('--md-sys-color-surface-container-high', `hsl(${h} 28% 90%)`);
            html.style.setProperty('--md-sys-color-surface-container-highest', `hsl(${h} 24% 86%)`);
        }
    }

    function findPrimaryCoverSrc() {
        const el =
            document.querySelector('.fotorama a#img_cover') ||
            document.querySelector('#img_cover_thumbnail img') ||
            document.querySelector('.cleanPlayer video[poster]') ||
            document.querySelector('.site-archive-post img');
        if (!el) return '';
        return el.getAttribute('href') || el.getAttribute('poster') || el.getAttribute('data-src') || el.getAttribute('src') || '';
    }

    function extractDominantHueFromImageElement(img) {
        const canvas = document.createElement('canvas');
        canvas.width = 24;
        canvas.height = 24;
        const ctx = canvas.getContext('2d');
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
            if (max === r) h = ((g - b) / d) % 6;
            else if (max === g) h = (b - r) / d + 2;
            else h = (r - g) / d + 4;
            h *= 60;
            if (h < 0) h += 360;
            const rad = (h * Math.PI) / 180;
            sinSum += Math.sin(rad) * d;
            cosSum += Math.cos(rad) * d;
            weightSum += d;
        }
        if (weightSum <= 0) return null;
        const avgHue = (Math.atan2(sinSum, cosSum) * 180) / Math.PI;
        return avgHue < 0 ? avgHue + 360 : avgHue;
    }

    function applyDynamicCoverTokens() {
        const effective = getEffectiveTheme();
        if (effective.palette !== 'dynamic') return;
        if (lastDynamicHue !== null) {
            applyDynamicTokensFromHue(lastDynamicHue);
            return;
        }
        if (dynamicSamplingInFlight || typeof document === 'undefined' || !document.body) return;
        const coverSrc = findPrimaryCoverSrc();
        if (!coverSrc || coverSrc === dynamicSamplingAttemptedSrc) return;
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
            if (!shouldRevoke) img.crossOrigin = 'anonymous';
            img.onload = () => {
                let extracted = false;
                try {
                    const hue = extractDominantHueFromImageElement(img);
                    if (hue !== null) {
                        applyDynamicTokensFromHue(hue);
                        extracted = true;
                    }
                } catch (_) {
                    if (fallbackAttempt) {
                        if (shouldRevoke) {
                            try { URL.revokeObjectURL(url); } catch (_) { /* ignore */ }
                        }
                        fallbackAttempt();
                        return;
                    }
                }
                if (shouldRevoke) {
                    try { URL.revokeObjectURL(url); } catch (_) { /* ignore */ }
                }
                if (extracted) {
                    dynamicSamplingInFlight = false;
                } else {
                    finishWithFallback();
                }
            };
            img.onerror = () => {
                if (shouldRevoke) {
                    try { URL.revokeObjectURL(url); } catch (_) { /* ignore */ }
                }
                if (fallbackAttempt) fallbackAttempt();
                else finishWithFallback();
            };
            img.src = url;
        };

        try {
            if (typeof GM_xmlhttpRequest === 'function' && isAllowedDynamicHost(coverSrc)) {
                GM_xmlhttpRequest({
                    method: 'GET',
                    url: coverSrc,
                    responseType: 'blob',
                    timeout: 6000,
                    onload(res) {
                        if (res && res.response) {
                            const objUrl = URL.createObjectURL(res.response);
                            sampleFromUrl(objUrl, true, finishWithFallback);
                        } else {
                            sampleFromUrl(coverSrc, false, finishWithFallback);
                        }
                    },
                    onerror() {
                        sampleFromUrl(coverSrc, false, finishWithFallback);
                    },
                    ontimeout() {
                        finishWithFallback();
                    },
                    onabort() {
                        finishWithFallback();
                    }
                });
                return;
            }
        } catch (_) { /* fall through */ }

        sampleFromUrl(coverSrc, false, finishWithFallback);
    }

    function applyThemeAttributes() {
        const html = document.documentElement;
        if (!html) return;
        const effective = getEffectiveTheme();
        const resolvedMode = resolveThemeMode(effective.colorMode);
        html.setAttribute('data-md3e-theme', resolvedMode);
        html.setAttribute('data-md3e-palette', effective.palette || 'sakura');
        html.setAttribute('data-md3e-scope', effective.scope);
        html.setAttribute('data-md3e-density', settings.density || 'comfortable');
        html.setAttribute('data-md3e-hide-ads', settings.hideAds ? 'true' : 'false');
        if (effective.palette !== 'dynamic') {
            clearDynamicTokens();
        } else {
            applyDynamicCoverTokens();
        }
        updateQuickThemeIcons();
    }

    function saveSettings(patch) {
        settings = Object.assign({}, settings, patch);
        store.set('settings', settings);
        applyThemeAttributes();
        syncSettingsUI();
    }

    function toggleCurrentScopeColorMode() {
        const effective = getEffectiveTheme();
        const next = resolveThemeMode(effective.colorMode) === 'dark' ? 'light' : 'dark';
        if (effective.scope === 'detail') {
            saveSettings({ detailColorMode: next });
            showSnackbar(`详情页已切换至${next === 'dark' ? '深色' : '浅色'}模式`);
        } else {
            saveSettings({ globalColorMode: next });
            showSnackbar(`总体页面已切换至${next === 'dark' ? '深色' : '浅色'}模式`);
        }
    }

    // Immediate anti-FOUC bootstrap
    applyThemeAttributes();

    try {
        const mql = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
        if (mql && mql.addEventListener) {
            mql.addEventListener('change', () => {
                const eff = getEffectiveTheme();
                if (eff.colorMode === 'auto') applyThemeAttributes();
            });
        }
    } catch (_) { /* ignore */ }

    // =========================================================================
    // 2. Material 3 Expressive Stylesheets (Early Anti-FOUC + Cascade-Safe Main)
    // =========================================================================
    const MD3E_EARLY_CSS = `
html[data-md3e-theme="light"], html[data-md3e-theme="light"] body { background-color: #fff8f8 !important; color: #22191b !important; }
html[data-md3e-theme="light"][data-md3e-palette="lavender"], html[data-md3e-theme="light"][data-md3e-palette="lavender"] body { background-color: #fdf8ff !important; color: #1d1b20 !important; }
html[data-md3e-theme="light"][data-md3e-palette="matcha"], html[data-md3e-theme="light"][data-md3e-palette="matcha"] body { background-color: #f5fbf6 !important; color: #171d19 !important; }
html[data-md3e-theme="light"][data-md3e-palette="cobalt"], html[data-md3e-theme="light"][data-md3e-palette="cobalt"] body { background-color: #f9f9ff !important; color: #191b22 !important; }
html[data-md3e-theme="dark"], html[data-md3e-theme="dark"] body { background-color: #181113 !important; color: #f0dfe1 !important; }
html[data-md3e-theme="dark"][data-md3e-palette="lavender"], html[data-md3e-theme="dark"][data-md3e-palette="lavender"] body { background-color: #141218 !important; color: #e6e1e5 !important; }
html[data-md3e-theme="dark"][data-md3e-palette="matcha"], html[data-md3e-theme="dark"][data-md3e-palette="matcha"] body { background-color: #0f1511 !important; color: #dfe4df !important; }
html[data-md3e-theme="dark"][data-md3e-palette="cobalt"], html[data-md3e-theme="dark"][data-md3e-palette="cobalt"] body { background-color: #111318 !important; color: #e2e2e9 !important; }
html:not(.md3e-ready) body { opacity: 0 !important; visibility: hidden !important; }
html.md3e-ready body { opacity: 1 !important; visibility: visible !important; transition: opacity 140ms cubic-bezier(0.2, 0, 0, 1) !important; }
body #site-masthead, body .site-section-masthead, body .page-intro-subscribe, body .slicknav_menu, .md3e-legacy-hidden { display: none !important; height: 0 !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; border: none !important; overflow: hidden !important; }
html[data-md3e-hide-ads="true"] .code-block,
html[data-md3e-hide-ads="true"] .ai-viewports,
html[data-md3e-hide-ads="true"] .ai-viewport-0,
html[data-md3e-hide-ads="true"] .ai-viewport-1,
html[data-md3e-hide-ads="true"] .ai-viewport-2,
html[data-md3e-hide-ads="true"] .ai-viewport-3,
html[data-md3e-hide-ads="true"] .ai-track,
html[data-md3e-hide-ads="true"] [class*="ai-insert-"],
html[data-md3e-hide-ads="true"] ins[data-zoneid],
html[data-md3e-hide-ads="true"] [id^="ai_widget"] { display: none !important; }
`;

    const MD3E_CSS = `
/* --- MD3E Fonts & Root Tokens --- */
:root {
  --md-sys-typescale-font-brand: 'Plus Jakarta Sans', 'Noto Sans SC', 'Noto Sans JP', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --md-sys-typescale-font-plain: 'Noto Sans SC', 'Noto Sans JP', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

  /* Expressive Spring Physics */
  --md-sys-motion-spring-fast-spatial: 320ms cubic-bezier(0.34, 1.42, 0.64, 1);
  --md-sys-motion-spring-default-spatial: 480ms cubic-bezier(0.28, 1.32, 0.56, 1);
  --md-sys-motion-spring-slow-spatial: 600ms cubic-bezier(0.22, 1.25, 0.5, 1);
  --md-sys-motion-effects-fast: 180ms cubic-bezier(0.2, 0, 0, 1);
  --md-sys-motion-effects-default: 260ms cubic-bezier(0.2, 0, 0, 1);

  /* Expressive Shape Scale */
  --md-sys-shape-corner-xs: 4px;
  --md-sys-shape-corner-sm: 8px;
  --md-sys-shape-corner-md: 16px;
  --md-sys-shape-corner-lg: 24px;
  --md-sys-shape-corner-xl: 28px;
  --md-sys-shape-corner-xxl: 32px;
  --md-sys-shape-corner-full: 9999px;

  /* Elevation Shadows */
  --md-sys-elevation-1: 0 1px 3px 1px rgba(0, 0, 0, 0.12), 0 1px 2px 0 rgba(0, 0, 0, 0.20);
  --md-sys-elevation-2: 0 2px 6px 2px rgba(0, 0, 0, 0.14), 0 1px 2px 0 rgba(0, 0, 0, 0.22);
  --md-sys-elevation-3: 0 6px 16px 4px rgba(0, 0, 0, 0.16), 0 2px 6px 0 rgba(0, 0, 0, 0.24);
}

@supports (transition-timing-function: linear(0, 1)) {
  :root {
    --md-sys-motion-spring-fast-spatial: 360ms linear(0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%, 0.938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, 0.991, 0.977 51%, 0.974 53.8%, 0.975 57.1%, 0.997 69.8%, 1.003 76.9%, 1.004 83.8%, 1);
    --md-sys-motion-spring-default-spatial: 500ms linear(0, 0.006, 0.025 2.8%, 0.101 6.1%, 0.539 18.9%, 0.721 25.3%, 0.849 31.5%, 0.937 38.1%, 0.968 41.8%, 0.991 45.7%, 1.006 50.1%, 1.015 55%, 1.017 63.9%, 1.001 85.6%, 1);
  }
}

/* --- Palette 1: Sakura Crimson (Default, Light & Dark) --- */
html[data-md3e-theme="light"] {
  --md-sys-color-primary: #b81d3b;
  --md-sys-color-on-primary: #ffffff;
  --md-sys-color-primary-container: #ffd9de;
  --md-sys-color-on-primary-container: #40000d;
  --md-sys-color-secondary: #76565b;
  --md-sys-color-on-secondary: #ffffff;
  --md-sys-color-secondary-container: #ffd9de;
  --md-sys-color-on-secondary-container: #2c1519;
  --md-sys-color-tertiary: #795831;
  --md-sys-color-on-tertiary: #ffffff;
  --md-sys-color-tertiary-container: #ffddb9;
  --md-sys-color-on-tertiary-container: #2b1700;
  --md-sys-color-error: #ba1a1a;
  --md-sys-color-error-container: #ffdad6;
  --md-sys-color-on-error-container: #410002;
  --md-sys-color-surface: #fff8f8;
  --md-sys-color-surface-dim: #e7d6d7;
  --md-sys-color-surface-container-lowest: #ffffff;
  --md-sys-color-surface-container-low: #fdf0f1;
  --md-sys-color-surface-container: #f7eaeb;
  --md-sys-color-surface-container-high: #f2e4e5;
  --md-sys-color-surface-container-highest: #ecdee0;
  --md-sys-color-on-surface: #22191b;
  --md-sys-color-on-surface-variant: #524345;
  --md-sys-color-outline: #857375;
  --md-sys-color-outline-variant: #d7c1c4;
  --md-sys-color-inverse-surface: #382e2f;
  --md-sys-color-inverse-on-surface: #ffedee;
  --md-sys-color-inverse-primary: #ffb2bc;
  --md-sys-color-scrim: rgba(24, 12, 15, 0.45);
  --md-sys-color-safe-container: #d3e9d3;
  --md-sys-color-on-safe-container: #12361a;
}

html[data-md3e-theme="dark"] {
  --md-sys-color-primary: #ffb2bc;
  --md-sys-color-on-primary: #67001b;
  --md-sys-color-primary-container: #910029;
  --md-sys-color-on-primary-container: #ffd9de;
  --md-sys-color-secondary: #e5bdc2;
  --md-sys-color-on-secondary: #43292d;
  --md-sys-color-secondary-container: #5c3f44;
  --md-sys-color-on-secondary-container: #ffd9de;
  --md-sys-color-tertiary: #eabfa0;
  --md-sys-color-on-tertiary: #462b08;
  --md-sys-color-tertiary-container: #5f411c;
  --md-sys-color-on-tertiary-container: #ffddb9;
  --md-sys-color-error: #ffb4ab;
  --md-sys-color-error-container: #93000a;
  --md-sys-color-on-error-container: #ffdad6;
  --md-sys-color-surface: #181113;
  --md-sys-color-surface-dim: #140e0f;
  --md-sys-color-surface-container-lowest: #120c0d;
  --md-sys-color-surface-container-low: #21191b;
  --md-sys-color-surface-container: #251d1f;
  --md-sys-color-surface-container-high: #302829;
  --md-sys-color-surface-container-highest: #3c3234;
  --md-sys-color-on-surface: #f0dfe1;
  --md-sys-color-on-surface-variant: #d7c1c4;
  --md-sys-color-outline: #9f8c8e;
  --md-sys-color-outline-variant: #524345;
  --md-sys-color-inverse-surface: #f0dfe1;
  --md-sys-color-inverse-on-surface: #382e2f;
  --md-sys-color-inverse-primary: #b81d3b;
  --md-sys-color-scrim: rgba(0, 0, 0, 0.62);
  --md-sys-color-safe-container: #24472c;
  --md-sys-color-on-safe-container: #c5efc9;
}

/* --- Palette 2: Midnight Lavender --- */
html[data-md3e-theme="light"][data-md3e-palette="lavender"] {
  --md-sys-color-primary: #6750a4;
  --md-sys-color-on-primary: #ffffff;
  --md-sys-color-primary-container: #e9ddff;
  --md-sys-color-on-primary-container: #22005d;
  --md-sys-color-secondary: #625b71;
  --md-sys-color-secondary-container: #e8def8;
  --md-sys-color-on-secondary-container: #1e192b;
  --md-sys-color-surface: #fdf8ff;
  --md-sys-color-surface-container-low: #f7f2fa;
  --md-sys-color-surface-container: #f1ecf4;
  --md-sys-color-surface-container-high: #ebe6ee;
  --md-sys-color-surface-container-highest: #e6e0e9;
  --md-sys-color-outline-variant: #cac4d0;
}
html[data-md3e-theme="dark"][data-md3e-palette="lavender"] {
  --md-sys-color-primary: #cfbcff;
  --md-sys-color-on-primary: #381e72;
  --md-sys-color-primary-container: #4f378b;
  --md-sys-color-on-primary-container: #e9ddff;
  --md-sys-color-secondary: #cbc2db;
  --md-sys-color-secondary-container: #4a4458;
  --md-sys-color-on-secondary-container: #e8def8;
  --md-sys-color-surface: #141218;
  --md-sys-color-surface-container-low: #1d1b20;
  --md-sys-color-surface-container: #211f26;
  --md-sys-color-surface-container-high: #2b2930;
  --md-sys-color-surface-container-highest: #36343b;
  --md-sys-color-on-surface: #e6e1e5;
  --md-sys-color-on-surface-variant: #cac4d0;
  --md-sys-color-outline-variant: #49454f;
}

/* --- Palette 3: Matcha Sage --- */
html[data-md3e-theme="light"][data-md3e-palette="matcha"] {
  --md-sys-color-primary: #2d6a4f;
  --md-sys-color-on-primary: #ffffff;
  --md-sys-color-primary-container: #b7f0d2;
  --md-sys-color-on-primary-container: #002113;
  --md-sys-color-secondary: #4e6357;
  --md-sys-color-secondary-container: #d0e8d9;
  --md-sys-color-on-secondary-container: #0c1f16;
  --md-sys-color-surface: #f5fbf6;
  --md-sys-color-surface-container-low: #eff5f0;
  --md-sys-color-surface-container: #e9efea;
  --md-sys-color-surface-container-high: #e3e9e4;
  --md-sys-color-surface-container-highest: #dde4df;
  --md-sys-color-outline-variant: #bfc9c1;
}
html[data-md3e-theme="dark"][data-md3e-palette="matcha"] {
  --md-sys-color-primary: #9bd4b7;
  --md-sys-color-on-primary: #003823;
  --md-sys-color-primary-container: #125138;
  --md-sys-color-on-primary-container: #b7f0d2;
  --md-sys-color-secondary: #b5ccbe;
  --md-sys-color-secondary-container: #374b40;
  --md-sys-color-on-secondary-container: #d0e8d9;
  --md-sys-color-surface: #0f1511;
  --md-sys-color-surface-container-low: #171d19;
  --md-sys-color-surface-container: #1b211d;
  --md-sys-color-surface-container-high: #252b27;
  --md-sys-color-surface-container-highest: #303632;
  --md-sys-color-on-surface: #dfe4df;
  --md-sys-color-on-surface-variant: #bfc9c1;
  --md-sys-color-outline-variant: #404943;
}

/* --- Palette 4: Ocean Cobalt --- */
html[data-md3e-theme="light"][data-md3e-palette="cobalt"] {
  --md-sys-color-primary: #1a5fc1;
  --md-sys-color-on-primary: #ffffff;
  --md-sys-color-primary-container: #d8e2ff;
  --md-sys-color-on-primary-container: #001a41;
  --md-sys-color-secondary: #565e71;
  --md-sys-color-secondary-container: #dae2f9;
  --md-sys-color-on-secondary-container: #131b2c;
  --md-sys-color-surface: #f9f9ff;
  --md-sys-color-surface-container-low: #f2f3fa;
  --md-sys-color-surface-container: #eceef5;
  --md-sys-color-surface-container-high: #e6e8ef;
  --md-sys-color-surface-container-highest: #e1e2e9;
  --md-sys-color-outline-variant: #c4c6d0;
}
html[data-md3e-theme="dark"][data-md3e-palette="cobalt"] {
  --md-sys-color-primary: #adc6ff;
  --md-sys-color-on-primary: #002e69;
  --md-sys-color-primary-container: #004494;
  --md-sys-color-on-primary-container: #d8e2ff;
  --md-sys-color-secondary: #bec6dc;
  --md-sys-color-secondary-container: #3e4759;
  --md-sys-color-on-secondary-container: #dae2f9;
  --md-sys-color-surface: #111318;
  --md-sys-color-surface-container-low: #191b22;
  --md-sys-color-surface-container: #1e2026;
  --md-sys-color-surface-container-high: #282a30;
  --md-sys-color-surface-container-highest: #33353b;
  --md-sys-color-on-surface: #e2e2e9;
  --md-sys-color-on-surface-variant: #c4c6d0;
  --md-sys-color-outline-variant: #44474f;
}

/* --- Reduced Motion --- */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* --- Global Base Reset & Legacy Chrome Removal --- */
html, body {
  background-color: var(--md-sys-color-surface) !important;
  background-image: none !important;
  color: var(--md-sys-color-on-surface) !important;
  font-family: var(--md-sys-typescale-font-plain) !important;
  line-height: 1.55 !important;
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  overflow-x: clip;
  -webkit-text-size-adjust: 100%;
  transition: background-color var(--md-sys-motion-effects-default), color var(--md-sys-motion-effects-default);
}

html.md3e-overlay-open,
body.md3e-overlay-open {
  overflow: hidden !important;
}

*, *::before, *::after {
  box-sizing: border-box;
}

a, button, [role="button"], .md3e-ripple-host, li.site-archive-post {
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

.entry-content,
#jp-desc,
#englishDesc,
.comments-area .comment-body {
  overflow-wrap: break-word;
}
.entry-content iframe,
.entry-content table,
.entry-content video {
  max-width: 100% !important;
}

a {
  color: var(--md-sys-color-primary);
  text-decoration: none;
  transition: color var(--md-sys-motion-effects-fast);
}
a:hover {
  text-decoration: none;
}

/* Eliminate legacy black bar, masthead, slicknav & ad slots cleanly */
body #site-masthead,
body .site-section-masthead,
body .page-intro-subscribe,
body .slicknav_menu,
.md3e-legacy-hidden {
  display: none !important;
  height: 0 !important;
  min-height: 0 !important;
  padding: 0 !important;
  margin: 0 !important;
  border: none !important;
  overflow: hidden !important;
}

html[data-md3e-hide-ads="true"] .code-block,
html[data-md3e-hide-ads="true"] .ai-viewports,
html[data-md3e-hide-ads="true"] .ai-viewport-0,
html[data-md3e-hide-ads="true"] .ai-viewport-1,
html[data-md3e-hide-ads="true"] .ai-viewport-2,
html[data-md3e-hide-ads="true"] .ai-viewport-3,
html[data-md3e-hide-ads="true"] .ai-track,
html[data-md3e-hide-ads="true"] [class*="ai-insert-"],
html[data-md3e-hide-ads="true"] ins[data-zoneid],
html[data-md3e-hide-ads="true"] [id^="ai_widget"],
html[data-md3e-hide-ads="true"] ul.site-archive-posts > :not(li.site-archive-post) {
  display: none !important;
  height: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
}
html[data-md3e-hide-ads="false"] ul.site-archive-posts > :not(li.site-archive-post) {
  grid-column: 1 / -1 !important;
}

/* Strip all borders, backgrounds & shadows from WordPress layout wrappers */
.site-wrapper-all,
.site-wrapper-all.site-wrapper-boxed,
#site-main,
.site-page-content,
.site-section-wrapper,
.site-section-wrapper-main,
.site-column,
.site-column-content,
.site-column-aside,
.site-column-wrapper {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  border: none !important;
  box-shadow: none !important;
}
.site-wrapper-all.site-wrapper-boxed {
  max-width: 100% !important;
  width: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
}
.site-wrapper-all::before,
.site-wrapper-all::after,
#site-main::before,
#site-main::after,
.site-page-content::before,
.site-page-content::after,
.site-section-wrapper-main::after,
.site-section-wrapper-main::before,
.clearfix::after,
.clearfix::before {
  display: none !important;
  content: none !important;
}

#site-main {
  max-width: 1400px !important;
  margin: 0 auto !important;
  padding: 20px 24px 80px !important;
}
.site-page-content,
.site-section-wrapper-main {
  width: 100% !important;
  max-width: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
}
.site-section-wrapper-main {
  display: grid !important;
  grid-template-columns: minmax(0, 1fr) 310px !important;
  gap: 28px !important;
  align-items: start !important;
}
.site-column-content,
.site-column-aside,
.site-column-wrapper {
  width: 100% !important;
  float: none !important;
  margin: 0 !important;
  padding: 0 !important;
}

@media (max-width: 1060px) {
  .site-section-wrapper-main {
    grid-template-columns: minmax(0, 1fr) !important;
  }
  #site-main {
    padding: 14px 16px 88px !important;
  }
}

/* --- Material Ripple --- */
.md3e-ripple-host {
  position: relative;
  overflow: hidden;
}
.md3e-ripple-ink {
  position: absolute;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.16;
  transform: scale(0);
  pointer-events: none;
  animation: md3e-ripple-anim 520ms cubic-bezier(0.2, 0, 0, 1) forwards;
}
@keyframes md3e-ripple-anim {
  to {
    transform: scale(2.6);
    opacity: 0;
  }
}

/* --- MD3E Top App Bar --- */
#md3e-appbar {
  position: sticky;
  top: 0;
  z-index: 900;
  width: 100%;
  padding-top: env(safe-area-inset-top, 0px);
  padding-left: env(safe-area-inset-left, 0px);
  padding-right: env(safe-area-inset-right, 0px);
  background-color: var(--md-sys-color-surface) !important;
  border-bottom: 1px solid transparent;
  transition: background-color var(--md-sys-motion-effects-default), box-shadow var(--md-sys-motion-effects-default), border-color var(--md-sys-motion-effects-default);
}
#md3e-appbar.is-scrolled {
  background-color: color-mix(in srgb, var(--md-sys-color-surface-container) 92%, transparent) !important;
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom-color: var(--md-sys-color-outline-variant);
  box-shadow: var(--md-sys-elevation-1);
}
.md3e-appbar-inner {
  max-width: 1400px;
  margin: 0 auto;
  height: 68px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.md3e-icon-btn {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: var(--md-sys-shape-corner-full);
  border: none !important;
  background: transparent !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color var(--md-sys-motion-effects-fast), border-radius var(--md-sys-motion-spring-fast-spatial), color var(--md-sys-motion-effects-fast), transform var(--md-sys-motion-spring-fast-spatial);
}
.md3e-icon-btn:hover {
  background-color: color-mix(in srgb, var(--md-sys-color-on-surface) 8%, transparent) !important;
  color: var(--md-sys-color-on-surface) !important;
}
.md3e-icon-btn:active {
  transform: scale(0.92);
  border-radius: var(--md-sys-shape-corner-md);
}
.md3e-icon-btn svg, .md3e-btn svg {
  width: 20px;
  height: 20px;
  fill: currentColor;
  flex-shrink: 0;
}

#md3e-appbar a.md3e-brand {
  display: inline-flex !important;
  align-items: center !important;
  gap: 10px !important;
  padding: 6px 14px 6px 8px !important;
  border-radius: var(--md-sys-shape-corner-full) !important;
  color: var(--md-sys-color-on-surface) !important;
  background: transparent !important;
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-weight: 800 !important;
  font-size: 1.05rem !important;
  letter-spacing: -0.02em !important;
  flex-shrink: 0 !important;
  transition: background-color var(--md-sys-motion-effects-fast), transform var(--md-sys-motion-spring-fast-spatial);
}
#md3e-appbar a.md3e-brand:hover {
  background-color: var(--md-sys-color-surface-container-high) !important;
  color: var(--md-sys-color-on-surface) !important;
}
#md3e-appbar .md3e-brand-text {
  color: var(--md-sys-color-on-surface) !important;
  font-weight: 800 !important;
}
.md3e-brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 12px;
  background: var(--md-sys-color-primary-container);
  color: var(--md-sys-color-on-primary-container);
  transition: border-radius var(--md-sys-motion-spring-fast-spatial);
}
.md3e-brand-mark svg {
  width: 20px;
  height: 20px;
  fill: currentColor;
}
#md3e-appbar a.md3e-brand:hover .md3e-brand-mark {
  border-radius: 50%;
}

/* Search Bar */
.md3e-search-wrap {
  position: relative;
  flex: 1 1 320px;
  min-width: 0;
  max-width: 480px;
  margin: 0 auto;
}
.md3e-search-form {
  display: flex;
  align-items: center;
  height: 46px;
  background-color: var(--md-sys-color-surface-container-high);
  border-radius: var(--md-sys-shape-corner-full);
  padding: 0 8px 0 16px;
  border: 1.5px solid transparent;
  transition: background-color var(--md-sys-motion-effects-fast), border-color var(--md-sys-motion-effects-fast), box-shadow var(--md-sys-motion-effects-fast);
}
.md3e-search-form:focus-within {
  background-color: var(--md-sys-color-surface-container-lowest);
  border-color: var(--md-sys-color-primary);
  box-shadow: var(--md-sys-elevation-1);
}
.md3e-search-icon {
  color: var(--md-sys-color-on-surface-variant);
  display: inline-flex;
  margin-right: 10px;
}
.md3e-search-icon svg {
  width: 20px;
  height: 20px;
  fill: currentColor;
}
.md3e-search-input {
  flex: 1;
  min-width: 0;
  border: none !important;
  outline: none !important;
  background: transparent !important;
  color: var(--md-sys-color-on-surface) !important;
  font-family: var(--md-sys-typescale-font-plain) !important;
  font-size: 0.94rem !important;
  padding: 0 !important;
  margin: 0 !important;
  box-shadow: none !important;
  -webkit-appearance: none;
  appearance: none;
}
.md3e-search-input::-webkit-search-cancel-button {
  -webkit-appearance: none;
  appearance: none;
}
.md3e-search-input::placeholder {
  color: var(--md-sys-color-on-surface-variant) !important;
  opacity: 0.85;
}
.md3e-search-kbd {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 6px;
  background: var(--md-sys-color-surface-container-highest);
  color: var(--md-sys-color-on-surface-variant);
  margin-right: 4px;
  user-select: none;
}
.md3e-search-form:focus-within .md3e-search-kbd {
  display: none;
}
.md3e-search-clear {
  display: none;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--md-sys-color-on-surface-variant);
  cursor: pointer;
  align-items: center;
  justify-content: center;
}
.md3e-search-clear.visible {
  display: inline-flex;
}
.md3e-search-clear:hover {
  background: color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent);
}
.md3e-search-clear svg {
  width: 18px;
  height: 18px;
  fill: currentColor;
}
.md3e-search-history {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  background: var(--md-sys-color-surface-container-high);
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-xl);
  box-shadow: var(--md-sys-elevation-3);
  padding: 8px;
  display: none;
  z-index: 950;
}
.md3e-search-history.open {
  display: block;
  animation: md3e-pop-in var(--md-sys-motion-spring-fast-spatial);
}
.md3e-history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 12px;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--md-sys-color-on-surface-variant);
}
.md3e-history-clear-btn {
  border: none;
  background: transparent;
  color: var(--md-sys-color-primary);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  padding: 2px 8px;
  border-radius: 9999px;
}
.md3e-history-clear-btn:hover {
  background: color-mix(in srgb, var(--md-sys-color-primary) 12%, transparent);
}
.md3e-history-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-radius: 14px;
  color: var(--md-sys-color-on-surface);
  font-size: 0.9rem;
  cursor: pointer;
}
.md3e-history-item:hover {
  background: var(--md-sys-color-surface-container-highest);
}
.md3e-history-del {
  border: none;
  background: transparent;
  color: var(--md-sys-color-on-surface-variant);
  cursor: pointer;
  padding: 4px;
  border-radius: 50%;
  display: inline-flex;
}
.md3e-history-del svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

/* App Bar Actions & Dropdown Menus */
.md3e-nav-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.md3e-menu-anchor {
  position: relative;
}
.md3e-nav-pill {
  display: inline-flex !important;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 14px;
  border-radius: var(--md-sys-shape-corner-full);
  border: none !important;
  background: transparent !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-size: 0.88rem !important;
  font-weight: 600 !important;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color var(--md-sys-motion-effects-fast), color var(--md-sys-motion-effects-fast), border-radius var(--md-sys-motion-spring-fast-spatial);
}
.md3e-nav-pill:hover,
.md3e-nav-pill[aria-expanded="true"] {
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
}
.md3e-nav-pill svg {
  width: 18px;
  height: 18px;
  fill: currentColor;
}
.md3e-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 240px;
  max-height: 70vh;
  overflow-y: auto;
  background: var(--md-sys-color-surface-container);
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-xl);
  box-shadow: var(--md-sys-elevation-3);
  padding: 8px;
  display: none;
  z-index: 960;
}
.md3e-dropdown.open {
  display: block;
  animation: md3e-pop-in var(--md-sys-motion-spring-fast-spatial);
}
.md3e-dropdown-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 12px;
  border-radius: 14px;
  color: var(--md-sys-color-on-surface) !important;
  font-size: 0.88rem;
  font-weight: 500;
  transition: background-color var(--md-sys-motion-effects-fast);
}
.md3e-dropdown-item:hover {
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
}
.md3e-dropdown-divider {
  height: 1px;
  background: var(--md-sys-color-outline-variant);
  margin: 6px 8px;
}

@media (max-width: 960px) {
  .md3e-nav-desktop-only {
    display: none !important;
  }
  .md3e-appbar-inner {
    padding: 0 12px;
    gap: 8px;
  }
  .md3e-brand-text {
    display: none;
  }
}

/* --- Navigation Drawer --- */
.md3e-scrim {
  position: fixed;
  inset: 0;
  background: var(--md-sys-color-scrim);
  z-index: 1000;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--md-sys-motion-effects-default);
}
.md3e-scrim.open {
  opacity: 1;
  pointer-events: auto;
}
#md3e-drawer {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: min(340px, 88vw);
  background: var(--md-sys-color-surface-container-low);
  border-radius: 0 28px 28px 0;
  box-shadow: var(--md-sys-elevation-3);
  z-index: 1010;
  transform: translateX(-104%);
  transition: transform var(--md-sys-motion-spring-default-spatial);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
#md3e-drawer.open {
  transform: translateX(0);
}
.md3e-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 18px 12px 22px;
  border-bottom: 1px solid var(--md-sys-color-outline-variant);
}
.md3e-drawer-title {
  font-family: var(--md-sys-typescale-font-brand);
  font-weight: 800;
  font-size: 1.12rem;
  color: var(--md-sys-color-on-surface);
}
.md3e-drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px 14px 28px;
}
.md3e-drawer-section {
  margin-bottom: 16px;
}
.md3e-drawer-section-title {
  padding: 6px 14px;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--md-sys-color-primary);
}
.md3e-drawer-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border-radius: var(--md-sys-shape-corner-full);
  color: var(--md-sys-color-on-surface) !important;
  font-size: 0.92rem;
  font-weight: 500;
  transition: background-color var(--md-sys-motion-effects-fast);
}
.md3e-drawer-link:hover,
.md3e-drawer-link.is-active {
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  font-weight: 700;
}

/* --- Archive Context Header, Quick Filter Bar & Connected Groups --- */
.md3e-archive-toolbar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 20px;
  padding: 12px 16px;
  background: var(--md-sys-color-surface-container-low) !important;
  color: var(--md-sys-color-on-surface) !important;
  border-radius: var(--md-sys-shape-corner-xl);
  border: 1px solid var(--md-sys-color-outline-variant);
}
.md3e-archive-context-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 14px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, var(--md-sys-color-outline-variant) 65%, transparent);
}
.md3e-archive-context-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 12px;
  min-width: 0;
}
.md3e-archive-context-title {
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-size: clamp(1.06rem, 1.6vw, 1.28rem) !important;
  font-weight: 800 !important;
  color: var(--md-sys-color-on-surface) !important;
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  background: transparent !important;
  line-height: 1.3 !important;
}
.md3e-archive-context-title::before,
.md3e-archive-context-title::after,
.site-column-aside .widget-title::before,
.site-column-aside .widget-title::after,
h1.page-title::before,
h1.page-title::after,
h1.archives-title::before,
h1.archives-title::after,
.page-title-span::before,
.page-title-span::after {
  display: none !important;
  content: none !important;
}
.md3e-archive-context-desc {
  font-size: 0.84rem !important;
  font-weight: 500 !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  background: transparent !important;
}
.md3e-archive-bar-row {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
@media (max-width: 768px) {
  .md3e-archive-bar-row {
    flex-wrap: wrap;
  }
}
.md3e-chip-strip {
  display: flex;
  align-items: center;
  gap: 8px;
  overflow-x: auto;
  flex: 1 1 auto;
  min-width: 0;
  padding-bottom: 2px;
  scrollbar-width: none;
}
.md3e-chip-strip::-webkit-scrollbar { display: none; }
.md3e-toolbar-divider {
  width: 1px;
  height: 22px;
  background: var(--md-sys-color-outline-variant);
  flex-shrink: 0;
  margin: 0 2px;
}
.md3e-dir-jump-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.md3e-dir-jump-chip {
  display: inline-flex !important;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 0 12px;
  border-radius: 12px;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  background: var(--md-sys-color-surface-container-high) !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  font-size: 0.82rem;
  font-weight: 600;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: background-color var(--md-sys-motion-effects-fast), color var(--md-sys-motion-effects-fast), border-radius var(--md-sys-motion-spring-fast-spatial), transform var(--md-sys-motion-spring-fast-spatial);
}
.md3e-dir-jump-chip:hover {
  background: var(--md-sys-color-tertiary-container) !important;
  color: var(--md-sys-color-on-tertiary-container) !important;
  border-color: transparent !important;
}
.md3e-dir-jump-chip svg {
  width: 15px;
  height: 15px;
  fill: currentColor;
  flex-shrink: 0;
}
.md3e-dir-jump-chip .md3e-jump-arrow {
  width: 13px;
  height: 13px;
  opacity: 0.65;
}
.md3e-filter-chip {
  display: inline-flex !important;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  background: var(--md-sys-color-surface-container-lowest) !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  font-size: 0.85rem;
  font-weight: 600;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: background-color var(--md-sys-motion-effects-fast), border-radius var(--md-sys-motion-spring-fast-spatial), color var(--md-sys-motion-effects-fast), transform var(--md-sys-motion-spring-fast-spatial);
}
.md3e-filter-chip:hover {
  background: var(--md-sys-color-surface-container-high) !important;
  color: var(--md-sys-color-on-surface) !important;
}
.md3e-filter-chip.is-selected {
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  border-color: transparent !important;
  border-radius: var(--md-sys-shape-corner-full);
}

/* Connected Segmented Button Group (MD3E) */
.md3e-connected-group {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: transparent;
  flex-shrink: 0;
}
.md3e-sort-group {
  flex-wrap: wrap;
}
.md3e-seg-btn {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 38px;
  padding: 0 14px;
  border: none !important;
  background: var(--md-sys-color-surface-container-high) !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  font-family: var(--md-sys-typescale-font-brand);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  border-radius: var(--md-sys-shape-corner-sm);
  transition: background-color var(--md-sys-motion-effects-fast), border-radius var(--md-sys-motion-spring-fast-spatial), color var(--md-sys-motion-effects-fast), transform var(--md-sys-motion-spring-fast-spatial);
}
.md3e-sort-btn {
  height: 32px !important;
  padding: 0 12px !important;
  font-size: 0.8rem !important;
}
.md3e-seg-btn:first-child {
  border-top-left-radius: var(--md-sys-shape-corner-full);
  border-bottom-left-radius: var(--md-sys-shape-corner-full);
}
.md3e-seg-btn:last-child {
  border-top-right-radius: var(--md-sys-shape-corner-full);
  border-bottom-right-radius: var(--md-sys-shape-corner-full);
}
.md3e-seg-btn:hover {
  background: var(--md-sys-color-surface-container-highest) !important;
  color: var(--md-sys-color-on-surface) !important;
}
.md3e-seg-btn.active,
.md3e-seg-btn.is-active {
  background: var(--md-sys-color-primary) !important;
  color: var(--md-sys-color-on-primary) !important;
  border-radius: var(--md-sys-shape-corner-full) !important;
}
.md3e-seg-btn svg {
  width: 17px;
  height: 17px;
  fill: currentColor;
}

/* --- Archive Empty State Card --- */
.md3e-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 12px;
  padding: 52px 24px;
  background: var(--md-sys-color-surface-container-low) !important;
  color: var(--md-sys-color-on-surface) !important;
  border-radius: var(--md-sys-shape-corner-xl);
  border: 1px solid var(--md-sys-color-outline-variant);
}
.md3e-empty-state-icon {
  width: 56px;
  height: 56px;
  border-radius: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--md-sys-color-secondary-container);
  color: var(--md-sys-color-on-secondary-container);
  margin-bottom: 4px;
}
.md3e-empty-state-icon svg {
  width: 28px;
  height: 28px;
  fill: currentColor;
}
.md3e-empty-state-title {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-size: clamp(1.08rem, 1.8vw, 1.28rem) !important;
  font-weight: 800 !important;
  color: var(--md-sys-color-on-surface) !important;
  line-height: 1.35 !important;
}
.md3e-empty-state-desc {
  margin: 0 !important;
  max-width: 460px;
  font-size: 0.9rem !important;
  line-height: 1.65 !important;
  color: var(--md-sys-color-on-surface-variant) !important;
}
.md3e-empty-state-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 8px;
}
.md3e-empty-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 20px;
  border-radius: var(--md-sys-shape-corner-full);
  font-size: 0.875rem;
  font-weight: 700;
  text-decoration: none !important;
  position: relative;
  overflow: hidden;
  transition: transform var(--md-sys-motion-expressive-fast), filter var(--md-sys-motion-expressive-fast), background-color var(--md-sys-motion-expressive-fast);
}
.md3e-empty-btn-primary {
  background: var(--md-sys-color-primary) !important;
  color: var(--md-sys-color-on-primary) !important;
}
.md3e-empty-btn-primary:hover {
  filter: brightness(1.06);
}
.md3e-empty-btn-tonal {
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
}
.md3e-empty-btn-tonal:hover {
  filter: brightness(0.96);
}
@media (max-width: 640px) {
  .md3e-empty-state {
    padding: 36px 18px;
  }
  .md3e-empty-state-actions {
    width: 100%;
  }
  .md3e-empty-btn {
    flex: 1 1 auto;
  }
}

/* --- Archive Grid & Cards --- */
ul.site-archive-posts {
  display: grid !important;
  grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
  gap: 20px !important;
  list-style: none !important;
  margin: 0 !important;
  padding: 0 !important;
  width: 100% !important;
}
html[data-md3e-density="compact"] ul.site-archive-posts {
  grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
  gap: 14px !important;
}
html[data-md3e-density="list"] ul.site-archive-posts {
  grid-template-columns: minmax(0, 1fr) !important;
  gap: 12px !important;
}
@media (max-width: 1240px) {
  ul.site-archive-posts {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  }
  html[data-md3e-density="compact"] ul.site-archive-posts {
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
  }
}
@media (max-width: 640px) {
  ul.site-archive-posts,
  html[data-md3e-density="compact"] ul.site-archive-posts {
    grid-template-columns: minmax(0, 1fr) !important;
  }
}

li.site-archive-post {
  width: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
  float: none !important;
  background: var(--md-sys-color-surface-container-low) !important;
  border-radius: var(--md-sys-shape-corner-lg) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  overflow: hidden !important;
  display: flex !important;
  flex-direction: column !important;
  box-shadow: none !important;
  cursor: pointer;
  transition: transform var(--md-sys-motion-spring-default-spatial), border-radius var(--md-sys-motion-spring-fast-spatial), box-shadow var(--md-sys-motion-effects-default), background-color var(--md-sys-motion-effects-default), border-color var(--md-sys-motion-effects-fast) !important;
}
li.site-archive-post:hover {
  transform: translateY(-4px);
  border-radius: var(--md-sys-shape-corner-xl) !important;
  background: var(--md-sys-color-surface-container) !important;
  border-color: var(--md-sys-color-primary) !important;
  box-shadow: var(--md-sys-elevation-2) !important;
}
li.site-archive-post:active {
  transform: scale(0.985);
  border-radius: 18px !important;
}

.md3e-card-media {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  background: var(--md-sys-color-surface-container-highest);
  overflow: hidden;
}
.md3e-card-media img {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  display: block !important;
  transition: transform 420ms cubic-bezier(0.2, 0, 0, 1), opacity 260ms ease;
}
li.site-archive-post:hover .md3e-card-media img {
  transform: scale(1.045);
}

.md3e-card-badges {
  position: absolute;
  top: 10px;
  left: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  z-index: 2;
}
.md3e-rating-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: var(--md-sys-shape-corner-full);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.03em;
  backdrop-filter: blur(8px);
  box-shadow: 0 2px 6px rgba(0,0,0,0.22);
}
.md3e-rating-badge.is-nsfw {
  background: var(--md-sys-color-error-container);
  color: var(--md-sys-color-on-error-container);
}
.md3e-rating-badge.is-sfw {
  background: var(--md-sys-color-safe-container);
  color: var(--md-sys-color-on-safe-container);
}
.md3e-rating-badge.is-r15 {
  background: var(--md-sys-color-tertiary-container);
  color: var(--md-sys-color-on-tertiary-container);
}
.md3e-rating-badge.is-req {
  background: var(--md-sys-color-secondary-container);
  color: var(--md-sys-color-on-secondary-container);
}

.md3e-rj-chip {
  position: absolute;
  bottom: 10px;
  right: 10px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: var(--md-sys-shape-corner-full);
  border: 1px solid rgba(255,255,255,0.18);
  background: rgba(18, 12, 14, 0.76);
  backdrop-filter: blur(8px);
  color: #fff;
  font-family: var(--md-sys-typescale-font-brand);
  font-variant-numeric: tabular-nums;
  font-size: 0.74rem;
  font-weight: 700;
  cursor: pointer;
  z-index: 2;
  transition: background-color var(--md-sys-motion-effects-fast), transform var(--md-sys-motion-spring-fast-spatial);
}
.md3e-rj-chip:hover {
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
  transform: scale(1.05);
}
.md3e-rj-chip svg {
  width: 13px;
  height: 13px;
  fill: currentColor;
}

.md3e-card-body {
  padding: 14px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}
html[data-md3e-density="compact"] .md3e-card-body {
  padding: 11px 12px 12px;
  gap: 8px;
}
.md3e-card-title {
  margin: 0 !important;
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-size: 0.98rem !important;
  font-weight: 700 !important;
  line-height: 1.42 !important;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-align: left !important;
}
.md3e-card-title a {
  color: var(--md-sys-color-on-surface) !important;
}
li.site-archive-post:hover .md3e-card-title a {
  color: var(--md-sys-color-primary) !important;
}
.md3e-card-meta-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.md3e-tonal-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 10px;
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface-variant) !important;
  font-size: 0.76rem;
  font-weight: 600;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: background-color var(--md-sys-motion-effects-fast), color var(--md-sys-motion-effects-fast);
}
a.md3e-tonal-pill:hover {
  background: var(--md-sys-color-secondary-container);
  color: var(--md-sys-color-on-secondary-container) !important;
}
.md3e-tonal-pill svg {
  width: 13px;
  height: 13px;
  fill: currentColor;
  flex-shrink: 0;
}
.md3e-card-footer {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.76rem;
  color: var(--md-sys-color-on-surface-variant) !important;
  background: transparent !important;
}
.md3e-card-footer span,
.md3e-card-footer time {
  color: var(--md-sys-color-on-surface-variant) !important;
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
}

/* List View Density Layout */
html[data-md3e-density="list"] li.site-archive-post {
  flex-direction: row !important;
  align-items: stretch !important;
}
html[data-md3e-density="list"] .md3e-card-media {
  width: 210px;
  flex-shrink: 0;
  aspect-ratio: 4 / 3;
}
@media (max-width: 640px) {
  html[data-md3e-density="list"] .md3e-card-media {
    width: 132px;
  }
}

/* --- Circles / CV / Tags Directory Pages (.tag-groups-cloud) --- */
.tag-groups-cloud.ui-tabs,
.tag-groups-cloud.ui-widget,
.tag-groups-cloud.ui-widget-content {
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
  font-family: var(--md-sys-typescale-font-plain) !important;
  color: var(--md-sys-color-on-surface) !important;
}
.tag-groups-cloud .ui-tabs-nav.ui-widget-header {
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
  margin: 0 0 14px !important;
  display: flex !important;
  flex-wrap: wrap !important;
  gap: 8px !important;
}
.tag-groups-cloud .ui-tabs-nav li.ui-tabs-tab {
  background: var(--md-sys-color-surface-container-high) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  border-radius: var(--md-sys-shape-corner-full) !important;
  margin: 0 !important;
  padding: 0 !important;
  float: none !important;
}
.tag-groups-cloud .ui-tabs-nav li.ui-tabs-tab.ui-tabs-active {
  background: var(--md-sys-color-primary) !important;
  border-color: transparent !important;
}
.tag-groups-cloud .ui-tabs-nav li a.ui-tabs-anchor {
  color: var(--md-sys-color-on-surface) !important;
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-weight: 700 !important;
  font-size: 0.9rem !important;
  padding: 8px 18px !important;
  float: none !important;
  display: inline-block !important;
}
.tag-groups-cloud .ui-tabs-nav li.ui-tabs-active a.ui-tabs-anchor {
  color: var(--md-sys-color-on-primary) !important;
}
.tag-groups-cloud .ui-tabs-nav.md3e-single-tab-nav {
  display: none !important;
}
.tag-groups-cloud .ui-tabs-panel.ui-widget-content {
  background: var(--md-sys-color-surface-container-low) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  border-radius: var(--md-sys-shape-corner-xl) !important;
  padding: 20px !important;
  color: var(--md-sys-color-on-surface) !important;
}

.entry-content .md3e-dir-controls,
.md3e-dir-controls {
  background: var(--md-sys-color-surface-container-low) !important;
  color: var(--md-sys-color-on-surface) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  border-radius: var(--md-sys-shape-corner-xl);
  padding: 18px 20px;
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.md3e-dir-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.md3e-dir-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}
.entry-content .md3e-dir-title,
.md3e-dir-title {
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-size: 1.35rem !important;
  font-weight: 800 !important;
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  background: transparent !important;
  color: var(--md-sys-color-on-surface) !important;
}
.entry-content .md3e-dir-stats,
.md3e-dir-stats {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: var(--md-sys-shape-corner-full);
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  font-family: var(--md-sys-typescale-font-brand);
  font-variant-numeric: tabular-nums;
  font-size: 0.78rem;
  font-weight: 700;
}
.md3e-dir-search-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.entry-content .md3e-dir-input-box,
.md3e-dir-input-box {
  flex: 1 1 260px;
  display: flex;
  align-items: center;
  height: 44px;
  padding: 0 12px 0 16px;
  border-radius: var(--md-sys-shape-corner-full);
  background: var(--md-sys-color-surface-container-high) !important;
  border: 1.5px solid transparent;
  transition: background-color var(--md-sys-motion-effects-fast), border-color var(--md-sys-motion-effects-fast);
}
.entry-content .md3e-dir-input-box:focus-within,
.md3e-dir-input-box:focus-within {
  background: var(--md-sys-color-surface-container-lowest) !important;
  border-color: var(--md-sys-color-primary) !important;
}
.md3e-dir-input-box svg {
  width: 18px;
  height: 18px;
  fill: var(--md-sys-color-on-surface-variant);
  margin-right: 8px;
  flex-shrink: 0;
}
.md3e-dir-input {
  flex: 1;
  min-width: 0;
  border: none !important;
  outline: none !important;
  background: transparent !important;
  color: var(--md-sys-color-on-surface) !important;
  font-size: 0.9rem !important;
  padding: 0 !important;
  margin: 0 !important;
  box-shadow: none !important;
}
.md3e-dir-input::placeholder {
  color: var(--md-sys-color-on-surface-variant) !important;
  opacity: 0.8 !important;
}
.md3e-dir-controls .md3e-search-clear {
  background: transparent !important;
  color: var(--md-sys-color-on-surface-variant) !important;
}
.md3e-dir-index-strip {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
}
.md3e-dir-index-strip::-webkit-scrollbar { display: none; }
.entry-content button.md3e-dir-idx-chip,
.md3e-dir-idx-chip {
  height: 30px;
  padding: 0 11px;
  border-radius: 10px;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  background: var(--md-sys-color-surface-container) !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  font-family: var(--md-sys-typescale-font-brand);
  font-size: 0.78rem;
  font-weight: 700;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: background-color var(--md-sys-motion-effects-fast), color var(--md-sys-motion-effects-fast), border-radius var(--md-sys-motion-spring-fast-spatial);
}
.entry-content button.md3e-dir-idx-chip:hover,
.md3e-dir-idx-chip:hover {
  background: var(--md-sys-color-surface-container-high) !important;
  color: var(--md-sys-color-on-surface) !important;
}
.entry-content button.md3e-dir-idx-chip.is-selected,
.md3e-dir-idx-chip.is-selected {
  background: var(--md-sys-color-primary) !important;
  color: var(--md-sys-color-on-primary) !important;
  border-color: transparent !important;
  border-radius: var(--md-sys-shape-corner-full);
}

.md3e-dir-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.entry-content .tag-groups-cloud a.md3e-dir-chip,
.tag-groups-cloud a.md3e-dir-chip,
.entry-content .md3e-tags-stage a.md3e-dir-chip,
.md3e-tags-stage a.md3e-dir-chip {
  display: inline-flex !important;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  border-radius: 14px;
  background: var(--md-sys-color-surface-container) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  color: var(--md-sys-color-on-surface) !important;
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: none !important;
  transition: background-color var(--md-sys-motion-effects-fast), border-color var(--md-sys-motion-effects-fast), transform var(--md-sys-motion-spring-fast-spatial), border-radius var(--md-sys-motion-spring-fast-spatial);
}
.entry-content .tag-groups-cloud a.md3e-dir-chip > span:not(.md3e-dir-count),
.tag-groups-cloud a.md3e-dir-chip > span:not(.md3e-dir-count),
.entry-content .md3e-tags-stage a.md3e-dir-chip > span:not(.md3e-dir-count),
.md3e-tags-stage a.md3e-dir-chip > span:not(.md3e-dir-count) {
  color: inherit !important;
  background: transparent !important;
}
.entry-content .tag-groups-cloud a.md3e-dir-chip:hover,
.tag-groups-cloud a.md3e-dir-chip:hover,
.entry-content .md3e-tags-stage a.md3e-dir-chip:hover,
.md3e-tags-stage a.md3e-dir-chip:hover {
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  border-color: transparent !important;
  border-radius: var(--md-sys-shape-corner-full);
  transform: translateY(-1px);
}
.entry-content .tag-groups-cloud a.md3e-dir-chip.is-hot,
.tag-groups-cloud a.md3e-dir-chip.is-hot,
.entry-content .md3e-tags-stage a.md3e-dir-chip.is-hot,
.md3e-tags-stage a.md3e-dir-chip.is-hot {
  background: var(--md-sys-color-primary-container) !important;
  color: var(--md-sys-color-on-primary-container) !important;
  border-color: transparent !important;
}
.tag-groups-cloud .md3e-dir-count,
.md3e-tags-stage .md3e-dir-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 20px;
  padding: 0 6px;
  border-radius: var(--md-sys-shape-corner-full);
  background: var(--md-sys-color-surface-container-highest) !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  font-family: var(--md-sys-typescale-font-brand);
  font-variant-numeric: tabular-nums;
  font-size: 0.72rem;
  font-weight: 700;
}
.tag-groups-cloud .md3e-dir-chip.is-hot .md3e-dir-count,
.md3e-tags-stage .md3e-dir-chip.is-hot .md3e-dir-count {
  background: var(--md-sys-color-primary) !important;
  color: var(--md-sys-color-on-primary) !important;
}
.md3e-dir-more-bar {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 18px;
}

/* Directory Cross-Nav, Tags Stage & Monthly Archives */
.entry-content h3,
.entry-content > li,
.entry-content > li a,
.tag-groups-cloud .ui-accordion-header,
.tag-groups-cloud .ui-accordion-content,
.tag-groups-cloud .ui-accordion-content a {
  color: var(--md-sys-color-on-surface) !important;
  background: transparent !important;
}
.md3e-dir-nav-pills {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.md3e-dir-tip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 14px;
  background: var(--md-sys-color-surface-container) !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  font-size: 0.82rem;
  font-weight: 500;
}
.md3e-dir-tip code {
  padding: 1px 6px;
  border-radius: 6px;
  background: var(--md-sys-color-surface-container-highest);
  color: var(--md-sys-color-on-surface);
  font-weight: 700;
}
.md3e-tags-stage {
  margin-bottom: 20px;
}
.md3e-tags-groups-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.md3e-tag-group-card {
  background: var(--md-sys-color-surface-container-low) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  border-radius: var(--md-sys-shape-corner-xl);
  overflow: hidden;
}
.md3e-tag-group-head {
  width: 100%;
  display: flex !important;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px;
  border: none !important;
  background: transparent !important;
  color: var(--md-sys-color-on-surface) !important;
  cursor: pointer;
  text-align: left;
  transition: background-color var(--md-sys-motion-effects-fast);
}
.md3e-tag-group-head:hover {
  background: var(--md-sys-color-surface-container) !important;
}
.md3e-tag-group-head-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  min-width: 0;
}
.md3e-tag-group-title {
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-size: 1.02rem !important;
  font-weight: 800 !important;
  color: var(--md-sys-color-on-surface) !important;
}
.md3e-tag-group-sub {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--md-sys-color-on-surface-variant) !important;
}
.md3e-tag-group-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 10px;
  border-radius: var(--md-sys-shape-corner-full);
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  font-family: var(--md-sys-typescale-font-brand);
  font-variant-numeric: tabular-nums;
  font-size: 0.74rem;
  font-weight: 700;
}
.md3e-tag-group-chevron {
  width: 20px;
  height: 20px;
  fill: var(--md-sys-color-on-surface-variant);
  flex-shrink: 0;
  transition: transform var(--md-sys-motion-spring-fast-spatial);
}
.md3e-tag-group-card.is-collapsed .md3e-tag-group-chevron {
  transform: rotate(-90deg);
}
.md3e-tag-group-body {
  padding: 4px 20px 18px;
}
.md3e-tag-group-card.is-collapsed .md3e-tag-group-body {
  display: none;
}
.md3e-tags-flat-panel {
  background: var(--md-sys-color-surface-container-low) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  border-radius: var(--md-sys-shape-corner-xl);
  padding: 20px;
}

.md3e-monthly-card {
  background: var(--md-sys-color-surface-container-low) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  border-radius: var(--md-sys-shape-corner-xl);
  padding: 20px;
  margin-top: 20px;
}
.md3e-monthly-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}
.md3e-monthly-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 !important;
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-size: 1.1rem !important;
  font-weight: 800 !important;
  color: var(--md-sys-color-on-surface) !important;
  background: transparent !important;
  border: none !important;
}
.md3e-monthly-title svg {
  width: 20px;
  height: 20px;
  fill: var(--md-sys-color-primary);
}
.md3e-monthly-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
  gap: 10px;
}
.entry-content a.md3e-monthly-chip,
a.md3e-monthly-chip {
  display: flex !important;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 16px;
  background: var(--md-sys-color-surface-container) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  color: var(--md-sys-color-on-surface) !important;
  text-decoration: none !important;
  transition: background-color var(--md-sys-motion-effects-fast), border-color var(--md-sys-motion-effects-fast), transform var(--md-sys-motion-spring-fast-spatial), border-radius var(--md-sys-motion-spring-fast-spatial);
}
.entry-content a.md3e-monthly-chip:hover,
a.md3e-monthly-chip:hover {
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  border-color: transparent !important;
  border-radius: var(--md-sys-shape-corner-full);
  transform: translateY(-1px);
}
.md3e-monthly-label {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.md3e-monthly-main {
  font-family: var(--md-sys-typescale-font-brand);
  font-size: 0.88rem;
  font-weight: 700;
  color: inherit !important;
}
.md3e-monthly-sub {
  font-size: 0.72rem;
  font-weight: 500;
  color: var(--md-sys-color-on-surface-variant) !important;
}
a.md3e-monthly-chip:hover .md3e-monthly-sub {
  color: inherit !important;
  opacity: 0.85;
}
.md3e-monthly-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 9px;
  border-radius: var(--md-sys-shape-corner-full);
  background: var(--md-sys-color-surface-container-highest) !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  font-family: var(--md-sys-typescale-font-brand);
  font-variant-numeric: tabular-nums;
  font-size: 0.74rem;
  font-weight: 700;
  flex-shrink: 0;
}

/* --- Pagination --- */
nav.navigation.pagination {
  margin: 32px 0 12px !important;
  text-align: center !important;
}
nav.navigation.pagination .nav-links {
  display: inline-flex !important;
  flex-wrap: wrap !important;
  justify-content: center !important;
  align-items: center !important;
  gap: 6px !important;
  padding: 8px 12px !important;
  background: var(--md-sys-color-surface-container-low) !important;
  border-radius: var(--md-sys-shape-corner-full) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
}
nav.navigation.pagination .page-numbers {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  min-width: 40px !important;
  height: 40px !important;
  padding: 0 12px !important;
  border-radius: var(--md-sys-shape-corner-full) !important;
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-variant-numeric: tabular-nums !important;
  font-size: 0.88rem !important;
  font-weight: 700 !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  background: transparent !important;
  border: none !important;
  margin: 0 !important;
  transition: background-color var(--md-sys-motion-effects-fast), color var(--md-sys-motion-effects-fast), transform var(--md-sys-motion-spring-fast-spatial) !important;
}
nav.navigation.pagination a.page-numbers:hover {
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  transform: scale(1.06);
}
nav.navigation.pagination .page-numbers.current {
  background: var(--md-sys-color-primary) !important;
  color: var(--md-sys-color-on-primary) !important;
  box-shadow: var(--md-sys-elevation-1);
}
nav.navigation.pagination .page-numbers.next,
nav.navigation.pagination .page-numbers.prev {
  background: var(--md-sys-color-surface-container-high) !important;
  color: var(--md-sys-color-on-surface) !important;
  padding: 0 16px !important;
}

/* --- Sidebar Widgets --- */
.site-column-aside .widget {
  background: var(--md-sys-color-surface-container-low) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  border-radius: var(--md-sys-shape-corner-xl) !important;
  padding: 18px !important;
  margin-bottom: 20px !important;
  box-shadow: none !important;
}
.site-column-aside .widget:has(.yarpp-related-none) {
  display: none !important;
}
.site-column-aside .widget-title {
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-size: 1rem !important;
  font-weight: 800 !important;
  color: var(--md-sys-color-on-surface) !important;
  margin: 0 0 14px !important;
  padding: 0 !important;
  border: none !important;
  text-transform: none !important;
  letter-spacing: -0.01em !important;
}
#text-57 .textwidget {
  display: grid !important;
  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  gap: 10px !important;
}
#text-57 .textwidget p {
  margin: 0 !important;
}
#text-57 .textwidget a {
  display: block;
  border-radius: 14px;
  overflow: hidden;
  aspect-ratio: 4 / 3;
  background: var(--md-sys-color-surface-container-highest);
}
#text-57 .textwidget img {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  border: none !important;
  margin: 0 !important;
  display: block !important;
  transition: transform 320ms cubic-bezier(0.2, 0, 0, 1);
}
#text-57 .textwidget a:hover img {
  transform: scale(1.06);
}

/* YARPP "More Like This" Sidebar */
.site-column-aside .yarpp-related-widget ul {
  list-style: none !important;
  padding: 0 !important;
  margin: 0 !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
}
.site-column-aside .yarpp-related-widget li {
  background: var(--md-sys-color-surface-container) !important;
  color: var(--md-sys-color-on-surface) !important;
  border-radius: 16px !important;
  padding: 10px !important;
  margin: 0 !important;
  border: 1px solid transparent !important;
  transition: background-color var(--md-sys-motion-effects-fast), border-color var(--md-sys-motion-effects-fast), transform var(--md-sys-motion-spring-fast-spatial);
}
.site-column-aside .yarpp-related-widget li:hover {
  background: var(--md-sys-color-surface-container-high) !important;
  border-color: var(--md-sys-color-outline-variant) !important;
  transform: translateX(3px);
}
.site-column-aside .yarpp-related-widget li a {
  display: grid !important;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 10px;
  align-items: center;
  background: transparent !important;
  color: var(--md-sys-color-on-surface) !important;
  text-align: left !important;
  text-decoration: none !important;
}
.site-column-aside .yarpp-related-widget img.crp_thumb {
  order: -1;
  width: 72px !important;
  height: 72px !important;
  object-fit: cover !important;
  border-radius: 12px !important;
  margin: 0 !important;
}
.site-column-aside .yarpp-related-widget li a span.crp_title,
.yarpp-related-widget span.crp_title {
  color: var(--md-sys-color-on-surface) !important;
  background: transparent !important;
  text-align: left !important;
  font-size: 0.84rem !important;
  font-weight: 700 !important;
  line-height: 1.38 !important;
  display: -webkit-box !important;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color var(--md-sys-motion-effects-fast);
}
.site-column-aside .yarpp-related-widget li:hover a span.crp_title,
.site-column-aside .yarpp-related-widget li a:hover span.crp_title {
  color: var(--md-sys-color-primary) !important;
}
.site-column-aside .yarpp-related-widget span.crp_date,
.yarpp-related-widget span.crp_date {
  display: block !important;
  margin-top: 6px !important;
  padding-left: 82px;
  font-size: 0.74rem !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  background: transparent !important;
  text-align: left !important;
}

/* --- Single Post Page (Work Detail) --- */
.md3e-hero-card {
  background: var(--md-sys-color-surface-container-low);
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-xl);
  padding: 24px 26px;
  margin-bottom: 20px;
}
body.single-post p.entry-tagline {
  display: flex !important;
  flex-wrap: wrap !important;
  align-items: center !important;
  gap: 8px !important;
  margin: 0 0 12px !important;
  font-size: 0.82rem !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  background: transparent !important;
}
body.single-post p.entry-tagline .post-meta-span-time {
  display: inline-flex !important;
  align-items: center !important;
  background: var(--md-sys-color-surface-container-high) !important;
  background-color: var(--md-sys-color-surface-container-high) !important;
  color: var(--md-sys-color-on-surface) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  border-radius: var(--md-sys-shape-corner-full) !important;
  padding: 3px 12px !important;
  font-size: 0.78rem !important;
  font-weight: 700 !important;
  line-height: 1.4 !important;
  box-shadow: none !important;
}
body.single-post p.entry-tagline .post-meta-span-time time {
  background: transparent !important;
  color: var(--md-sys-color-on-surface) !important;
  border: none !important;
  padding: 0 !important;
  font-weight: inherit !important;
}
body.single-post p.entry-tagline .post-meta-span-category {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
}
body.single-post p.entry-tagline .post-meta-span-category a {
  display: inline-flex !important;
  align-items: center;
  padding: 3px 11px;
  border-radius: var(--md-sys-shape-corner-full);
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  font-weight: 700;
  font-size: 0.76rem;
}
body.single-post h1.page-title {
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-size: clamp(1.38rem, 2.5vw, 1.95rem) !important;
  font-weight: 800 !important;
  line-height: 1.32 !important;
  letter-spacing: -0.02em !important;
  color: var(--md-sys-color-on-surface) !important;
  margin: 0 0 14px !important;
  text-align: left !important;
}
.md3e-hero-sub {
  font-size: 0.9rem;
  color: var(--md-sys-color-on-surface-variant);
  margin: 0 0 16px;
}
.md3e-hero-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.md3e-action-chip {
  display: inline-flex !important;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: var(--md-sys-shape-corner-full);
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  background: var(--md-sys-color-surface-container) !important;
  color: var(--md-sys-color-on-surface) !important;
  font-family: var(--md-sys-typescale-font-brand);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color var(--md-sys-motion-effects-fast), transform var(--md-sys-motion-spring-fast-spatial), border-color var(--md-sys-motion-effects-fast);
}
.md3e-action-chip:hover {
  background: var(--md-sys-color-primary-container) !important;
  color: var(--md-sys-color-on-primary-container) !important;
  border-color: transparent !important;
}
.md3e-action-chip:active {
  transform: scale(0.95);
}
.md3e-action-chip svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

/* Gallery (.fotorama) */
.entry-content .fotorama {
  background: var(--md-sys-color-surface-container-lowest);
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-xl);
  padding: 12px;
  margin: 0 0 22px !important;
  overflow: hidden;
}
.fotorama__thumb-border {
  border-color: var(--md-sys-color-primary) !important;
  border-radius: 10px !important;
}
.fotorama__thumb {
  border-radius: 10px !important;
}

/* Player Hub */
.md3e-player-hub {
  background: var(--md-sys-color-surface-container-low);
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-xl);
  padding: 20px 22px;
  margin: 0 0 24px;
  --plyr-color-main: var(--md-sys-color-primary);
  --plyr-video-background: var(--md-sys-color-surface-container-highest);
  --plyr-audio-controls-background: var(--md-sys-color-surface-container);
  --plyr-audio-control-color: var(--md-sys-color-on-surface);
  --plyr-audio-control-color-hover: var(--md-sys-color-on-primary);
  --plyr-control-radius: 9999px;
}

#select-id {
  margin: 0 0 16px !important;
  text-align: center !important;
}
#select-id p.select-p {
  display: inline-flex !important;
  flex-wrap: wrap !important;
  justify-content: center !important;
  gap: 3px !important;
  margin: 0 !important;
  padding: 0 !important;
}
#select-id a.select-a {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  height: 40px !important;
  padding: 0 20px !important;
  background: var(--md-sys-color-surface-container-high) !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  border: none !important;
  border-radius: var(--md-sys-shape-corner-sm) !important;
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-size: 0.88rem !important;
  font-weight: 700 !important;
  margin: 0 !important;
  cursor: pointer !important;
  transition: background-color var(--md-sys-motion-effects-fast), color var(--md-sys-motion-effects-fast), border-radius var(--md-sys-motion-spring-fast-spatial) !important;
}
#select-id a.select-a:first-child {
  border-top-left-radius: var(--md-sys-shape-corner-full) !important;
  border-bottom-left-radius: var(--md-sys-shape-corner-full) !important;
}
#select-id a.select-a:last-child {
  border-top-right-radius: var(--md-sys-shape-corner-full) !important;
  border-bottom-right-radius: var(--md-sys-shape-corner-full) !important;
}
#select-id a.select-a:hover {
  background: var(--md-sys-color-surface-container-highest) !important;
  color: var(--md-sys-color-on-surface) !important;
}
#select-id a.select-a.active {
  background: var(--md-sys-color-primary) !important;
  color: var(--md-sys-color-on-primary) !important;
  border-radius: var(--md-sys-shape-corner-full) !important;
}

#cleanp_audio,
#audioplayer {
  background: var(--md-sys-color-surface-container) !important;
  border-radius: var(--md-sys-shape-corner-lg) !important;
  padding: 14px !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
}
#audioplayer audio#audio {
  width: 100% !important;
  border-radius: 9999px;
}

/* MD3E Expressive Audio Controls Bar */
.md3e-audio-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 14px;
  padding: 10px 14px;
  background: var(--md-sys-color-surface-container);
  border-radius: var(--md-sys-shape-corner-lg);
  border: 1px solid var(--md-sys-color-outline-variant);
}
.md3e-audio-transport {
  display: flex;
  align-items: center;
  gap: 6px;
}
.md3e-play-morph-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border: none;
  border-radius: 50%;
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
  cursor: pointer;
  box-shadow: var(--md-sys-elevation-1);
  transition: border-radius var(--md-sys-motion-spring-fast-spatial), transform var(--md-sys-motion-spring-fast-spatial), background-color var(--md-sys-motion-effects-fast);
}
.md3e-play-morph-btn.is-playing {
  border-radius: 15px;
  background: var(--md-sys-color-primary-container);
  color: var(--md-sys-color-on-primary-container);
}
.md3e-play-morph-btn:active {
  transform: scale(0.92);
}
.md3e-play-morph-btn svg {
  width: 24px;
  height: 24px;
  fill: currentColor;
}
.md3e-seek-btn {
  display: inline-flex !important;
  align-items: center;
  gap: 3px;
  height: 36px;
  padding: 0 11px;
  border-radius: var(--md-sys-shape-corner-full);
  border: none !important;
  background: var(--md-sys-color-surface-container-high) !important;
  color: var(--md-sys-color-on-surface) !important;
  font-family: var(--md-sys-typescale-font-brand);
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color var(--md-sys-motion-effects-fast), transform var(--md-sys-motion-spring-fast-spatial);
}
.md3e-seek-btn:hover {
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
}
.md3e-seek-btn:active {
  transform: scale(0.94);
}
.md3e-seek-btn svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}
.md3e-audio-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.md3e-tool-pill {
  display: inline-flex !important;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: var(--md-sys-shape-corner-full);
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  background: var(--md-sys-color-surface-container-lowest) !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  font-family: var(--md-sys-typescale-font-brand);
  font-variant-numeric: tabular-nums;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color var(--md-sys-motion-effects-fast), color var(--md-sys-motion-effects-fast), border-color var(--md-sys-motion-effects-fast);
}
.md3e-tool-pill.is-active {
  background: var(--md-sys-color-tertiary-container) !important;
  color: var(--md-sys-color-on-tertiary-container) !important;
  border-color: transparent !important;
}
.md3e-tool-pill svg {
  width: 15px;
  height: 15px;
  fill: currentColor;
}

/* Chapter Playlist Tables */
#cleanp_audio hr.post-hr,
#audioplayer hr.post-hr {
  border: none !important;
  height: 1px !important;
  background: var(--md-sys-color-outline-variant) !important;
  margin: 14px 0 !important;
}
#plyr-chapter-playlist,
#basic-chapter-playlist {
  width: 100% !important;
  border-collapse: separate !important;
  border-spacing: 0 6px !important;
  margin: 0 !important;
  background: transparent !important;
}
#plyr-chapter-playlist tr,
#basic-chapter-playlist tr {
  background: var(--md-sys-color-surface-container-low) !important;
  transition: background-color var(--md-sys-motion-effects-fast), transform var(--md-sys-motion-spring-fast-spatial);
  cursor: pointer;
}
#plyr-chapter-playlist tr:first-child,
#basic-chapter-playlist tr:first-child {
  background: transparent !important;
  cursor: default;
}
#plyr-chapter-playlist tr:not(:first-child):hover,
#basic-chapter-playlist tr:not(:first-child):hover {
  background: var(--md-sys-color-surface-container-high) !important;
}
#plyr-chapter-playlist tr.md3e-chapter-active,
#basic-chapter-playlist tr.md3e-chapter-active {
  background: var(--md-sys-color-secondary-container) !important;
}
#plyr-chapter-playlist td,
#basic-chapter-playlist td {
  padding: 10px 12px !important;
  border: none !important;
  vertical-align: middle !important;
}
#plyr-chapter-playlist td:first-child,
#basic-chapter-playlist td:first-child {
  border-top-left-radius: 14px;
  border-bottom-left-radius: 14px;
  width: 96px;
  white-space: nowrap;
  overflow-wrap: normal;
}
#plyr-chapter-playlist td:last-child,
#basic-chapter-playlist td:last-child {
  border-top-right-radius: 14px;
  border-bottom-right-radius: 14px;
}
#plyr-chapter-playlist td.start_time a,
#basic-chapter-playlist td.start_time a {
  display: inline-flex;
  padding: 3px 9px;
  border-radius: 8px;
  background: var(--md-sys-color-surface-container-highest);
  color: var(--md-sys-color-on-surface-variant) !important;
  font-family: var(--md-sys-typescale-font-brand);
  font-variant-numeric: tabular-nums;
  font-size: 0.78rem;
  font-weight: 700;
  white-space: nowrap;
  overflow-wrap: normal;
}
#plyr-chapter-playlist tr.md3e-chapter-active td.start_time a,
#basic-chapter-playlist tr.md3e-chapter-active td.start_time a {
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary) !important;
}
#plyr-chapter-playlist td.chapter_title,
#basic-chapter-playlist td.chapter_title {
  font-weight: 600;
  color: var(--md-sys-color-on-surface);
  text-align: left !important;
}
#plyr-chapter-playlist td.chapter_title a,
#basic-chapter-playlist td.chapter_title a {
  color: var(--md-sys-color-on-surface) !important;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
#plyr-chapter-playlist tr.md3e-chapter-active td.chapter_title a,
#basic-chapter-playlist tr.md3e-chapter-active td.chapter_title a {
  color: var(--md-sys-color-on-secondary-container) !important;
  font-weight: 700;
}

/* Equalizer Animation */
.md3e-eq {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 14px;
}
.md3e-eq span {
  width: 3px;
  background: var(--md-sys-color-primary);
  border-radius: 2px;
  animation: md3e-eq-bar 0.8s ease-in-out infinite alternate;
}
.md3e-eq span:nth-child(2) { animation-delay: 0.2s; }
.md3e-eq span:nth-child(3) { animation-delay: 0.4s; }
@keyframes md3e-eq-bar {
  0% { height: 4px; }
  100% { height: 14px; }
}

/* Download Section */
#dl_links {
  background: var(--md-sys-color-surface-container);
  border-radius: var(--md-sys-shape-corner-lg);
  padding: 20px;
  border: 1px solid var(--md-sys-color-outline-variant);
}
#dl_links a {
  display: inline-flex !important;
  align-items: center !important;
  gap: 8px !important;
  padding: 12px 26px !important;
  border-radius: var(--md-sys-shape-corner-full) !important;
  background: var(--md-sys-color-primary) !important;
  color: var(--md-sys-color-on-primary) !important;
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-weight: 700 !important;
  box-shadow: var(--md-sys-elevation-1);
  transition: transform var(--md-sys-motion-spring-fast-spatial), box-shadow var(--md-sys-motion-effects-fast);
}
#dl_links a:hover {
  transform: translateY(-2px);
  box-shadow: var(--md-sys-elevation-2);
}

/* Description & Tags */
#button-desc, #pr_dsc_en {
  margin: 0 0 10px !important;
}
#button-desc a, #pr_dsc_en a {
  display: inline-flex !important;
  align-items: center !important;
  gap: 8px !important;
  padding: 8px 18px !important;
  border-radius: var(--md-sys-shape-corner-full) !important;
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-weight: 700 !important;
  font-size: 0.92rem !important;
  cursor: pointer;
}
#hr-desc {
  display: none !important;
}
#jp-desc, #englishDesc {
  background: var(--md-sys-color-surface-container-low) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  border-radius: var(--md-sys-shape-corner-xl) !important;
  padding: 20px 24px !important;
  margin-bottom: 22px !important;
  color: var(--md-sys-color-on-surface) !important;
  line-height: 1.7 !important;
}
#jp-desc img, #englishDesc img {
  max-width: 100% !important;
  height: auto !important;
  border-radius: var(--md-sys-shape-corner-md) !important;
  margin: 10px auto !important;
  display: block;
  cursor: zoom-in;
  transition: transform var(--md-sys-motion-spring-fast-spatial);
}
#jp-desc img:hover {
  transform: scale(1.01);
}

p.post-meta.post-tags {
  background: var(--md-sys-color-surface-container-low) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  border-radius: var(--md-sys-shape-corner-xl) !important;
  padding: 16px 20px !important;
  display: flex !important;
  flex-wrap: wrap !important;
  align-items: center !important;
  gap: 8px !important;
  margin: 20px 0 !important;
}
p.post-meta.post-tags strong {
  font-family: var(--md-sys-typescale-font-brand);
  font-size: 0.85rem;
  color: var(--md-sys-color-on-surface-variant);
  margin-right: 4px;
}
p.post-meta.post-tags a,
.md3e-tag-toggle {
  display: inline-flex !important;
  align-items: center !important;
  padding: 5px 12px !important;
  border-radius: 10px !important;
  background: var(--md-sys-color-surface-container-high) !important;
  color: var(--md-sys-color-on-surface) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  font-size: 0.8rem !important;
  font-weight: 600 !important;
  cursor: pointer;
  transition: background-color var(--md-sys-motion-effects-fast), border-radius var(--md-sys-motion-spring-fast-spatial), color var(--md-sys-motion-effects-fast) !important;
}
p.post-meta.post-tags a:hover,
.md3e-tag-toggle:hover {
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  border-color: transparent !important;
  border-radius: var(--md-sys-shape-corner-full) !important;
}
p.post-meta.post-tags a.md3e-tag-hidden {
  display: none !important;
}

/* Prev / Next Bar */
.md3e-post-nav {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: 20px 0;
}
.md3e-post-nav .alignLeftNav,
.md3e-post-nav .alignRightNav {
  float: none !important;
  margin: 0 !important;
}
.md3e-post-nav a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: var(--md-sys-shape-corner-full);
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface) !important;
  font-weight: 700;
  font-size: 0.86rem;
  border: 1px solid var(--md-sys-color-outline-variant);
}
.md3e-post-nav a:hover {
  background: var(--md-sys-color-primary-container);
  color: var(--md-sys-color-on-primary-container) !important;
}

/* Random Post Card */
.md3e-random-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 18px;
  margin: 20px 0;
  background: var(--md-sys-color-surface-container-low);
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-xl);
}
.md3e-random-card img {
  width: 112px !important;
  height: 84px !important;
  object-fit: cover !important;
  border-radius: 14px !important;
  border: none !important;
  margin: 0 !important;
}

/* Comments Area */
#ilovewp-comments:not(.comments-area) {
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
  margin-top: 24px !important;
  box-shadow: none !important;
}
.comments-area {
  background: var(--md-sys-color-surface-container-low) !important;
  color: var(--md-sys-color-on-surface) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  border-radius: var(--md-sys-shape-corner-xl) !important;
  padding: 22px 24px !important;
  margin-top: 20px !important;
}
.comments-area hr {
  border: none !important;
  height: 1px !important;
  background: var(--md-sys-color-outline-variant) !important;
  margin: 20px 0 !important;
}
.comments-area .comments-title,
.comments-area .comment-reply-title,
.comments-area h2,
.comments-area h3 {
  font-family: var(--md-sys-typescale-font-brand) !important;
  color: var(--md-sys-color-on-surface) !important;
  opacity: 1 !important;
  background: transparent !important;
  border: none !important;
  margin: 0 0 12px !important;
}
.comments-area .comment-list,
.comments-area .commentlist,
.comments-area .children {
  list-style: none !important;
  padding-left: 0 !important;
  margin: 14px 0 0 !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 12px !important;
}
.comments-area .children {
  padding-left: 22px !important;
  margin-top: 10px !important;
}
.comments-area li.comment {
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
  margin: 0 !important;
}
.comments-area .comment-body,
.comments-area li.comment:not(:has(.comment-body)) {
  background: var(--md-sys-color-surface-container) !important;
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  border-radius: 18px !important;
  padding: 14px 16px !important;
  color: var(--md-sys-color-on-surface) !important;
}
.comments-area .comment-author,
.comments-area .comment-author b,
.comments-area .comment-author .fn,
.comments-area .comment-author cite,
.comments-area .comment-author a {
  color: var(--md-sys-color-on-surface) !important;
  font-weight: 700 !important;
  font-style: normal !important;
  opacity: 1 !important;
  background: transparent !important;
}
.comments-area .comment-metadata,
.comments-area .comment-metadata a,
.comments-area .comment-metadata time,
.comments-area .comment-meta a {
  color: var(--md-sys-color-primary) !important;
  font-size: 0.78rem !important;
  font-weight: 600 !important;
  opacity: 1 !important;
  background: transparent !important;
}
.comments-area .comment-content,
.comments-area .comment-content p,
.comments-area .comment-body p,
.comments-area .comment-awaiting-moderation {
  color: var(--md-sys-color-on-surface) !important;
  opacity: 1 !important;
  line-height: 1.65 !important;
  margin: 6px 0 0 !important;
  background: transparent !important;
}
.comments-area .reply {
  margin-top: 8px !important;
}
.comments-area #reply-title:has(#cancel-comment-reply-link[style*="display:none"]),
.comments-area #reply-title:has(#cancel-comment-reply-link[style*="display: none"]) {
  margin: 0 !important;
  min-height: 0 !important;
}
.comments-area .reply a,
.comments-area .comment-reply-link {
  display: inline-flex !important;
}
#cancel-comment-reply-link {
  display: inline-flex;
}
.comments-area .reply a,
.comments-area .comment-reply-link,
#cancel-comment-reply-link {
  align-items: center !important;
  padding: 4px 12px !important;
  border-radius: var(--md-sys-shape-corner-full) !important;
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  font-size: 0.78rem !important;
  font-weight: 700 !important;
  opacity: 1 !important;
  text-decoration: none !important;
  transition: background-color var(--md-sys-motion-effects-fast), color var(--md-sys-motion-effects-fast);
}
.comments-area .reply a:hover,
.comments-area .comment-reply-link:hover,
#cancel-comment-reply-link:hover {
  background: var(--md-sys-color-primary) !important;
  color: var(--md-sys-color-on-primary) !important;
}
.comments-area img.avatar {
  border-radius: 50% !important;
  border: 2px solid var(--md-sys-color-outline-variant) !important;
}
#commentform label {
  display: block;
  font-family: var(--md-sys-typescale-font-brand);
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--md-sys-color-on-surface) !important;
  margin-bottom: 6px;
}
#commentform textarea,
#commentform input[type="text"] {
  width: 100% !important;
  background: var(--md-sys-color-surface-container-highest) !important;
  color: var(--md-sys-color-on-surface) !important;
  border: 1.5px solid var(--md-sys-color-outline-variant) !important;
  border-radius: var(--md-sys-shape-corner-md) !important;
  padding: 12px 14px !important;
  font-family: var(--md-sys-typescale-font-plain) !important;
  font-size: 0.92rem !important;
  outline: none !important;
  transition: border-color var(--md-sys-motion-effects-fast), background-color var(--md-sys-motion-effects-fast);
}
#commentform textarea::placeholder,
#commentform input::placeholder {
  color: var(--md-sys-color-on-surface-variant) !important;
  opacity: 0.8 !important;
}
#commentform textarea:focus,
#commentform input[type="text"]:focus {
  border-color: var(--md-sys-color-primary) !important;
  background: var(--md-sys-color-surface-container-lowest) !important;
}
#commentform input[type="submit"],
#commentform #submit {
  height: 42px !important;
  padding: 0 24px !important;
  border-radius: var(--md-sys-shape-corner-full) !important;
  background: var(--md-sys-color-primary) !important;
  color: var(--md-sys-color-on-primary) !important;
  border: none !important;
  font-family: var(--md-sys-typescale-font-brand) !important;
  font-weight: 700 !important;
  cursor: pointer !important;
}

/* --- Floating Mini-Player Toolbar --- */
#md3e-mini-player {
  position: fixed;
  left: 50%;
  bottom: 20px;
  transform: translate(-50%, 140%);
  width: min(680px, calc(100vw - 100px));
  background: var(--md-sys-color-surface-container-highest);
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-full);
  box-shadow: var(--md-sys-elevation-3);
  padding: 8px 14px 8px 10px;
  display: flex;
  align-items: center;
  gap: 12px;
  z-index: 920;
  opacity: 0;
  pointer-events: none;
  transition: transform var(--md-sys-motion-spring-default-spatial), opacity var(--md-sys-motion-effects-default);
}
#md3e-mini-player.visible {
  transform: translate(-50%, 0);
  opacity: 1;
  pointer-events: auto;
}
@media (max-width: 720px) {
  #md3e-mini-player {
    left: 14px;
    right: 84px;
    width: auto;
    transform: translate(0, 140%);
  }
  #md3e-mini-player.visible {
    transform: translate(0, 0);
  }
}
.md3e-mini-thumb {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}
.md3e-mini-info {
  flex: 1;
  min-width: 0;
}
.md3e-mini-title {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--md-sys-color-on-surface);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.md3e-mini-progress-track {
  height: 4px;
  border-radius: 2px;
  background: var(--md-sys-color-outline-variant);
  margin-top: 5px;
  overflow: hidden;
}
.md3e-mini-progress-fill {
  height: 100%;
  width: 0%;
  background: var(--md-sys-color-primary);
  transition: width 200ms linear;
}

/* --- Expandable FAB Menu --- */
#md3e-fab-group {
  position: fixed;
  right: 22px;
  bottom: 22px;
  z-index: 940;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}
.md3e-fab-items {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  opacity: 0;
  transform: translateY(16px) scale(0.9);
  pointer-events: none;
  transition: opacity var(--md-sys-motion-effects-fast), transform var(--md-sys-motion-spring-fast-spatial);
}
#md3e-fab-group.open .md3e-fab-items {
  opacity: 1;
  transform: translateY(0) scale(1);
  pointer-events: auto;
}
.md3e-fab-mini {
  display: inline-flex !important;
  align-items: center;
  gap: 10px;
  height: 44px;
  padding: 0 16px;
  border-radius: var(--md-sys-shape-corner-full);
  border: 1px solid var(--md-sys-color-outline-variant) !important;
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  font-family: var(--md-sys-typescale-font-brand);
  font-size: 0.84rem;
  font-weight: 700;
  box-shadow: var(--md-sys-elevation-2);
  cursor: pointer;
  transition: transform var(--md-sys-motion-spring-fast-spatial);
}
.md3e-fab-mini:hover {
  transform: scale(1.04);
}
.md3e-fab-mini svg {
  width: 18px;
  height: 18px;
  fill: currentColor;
}
.md3e-fab-main {
  width: 56px;
  height: 56px;
  padding: 0 !important;
  border: none !important;
  border-radius: 18px;
  background: var(--md-sys-color-primary-container) !important;
  color: var(--md-sys-color-on-primary-container) !important;
  box-shadow: var(--md-sys-elevation-3);
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-radius var(--md-sys-motion-spring-fast-spatial), transform var(--md-sys-motion-spring-fast-spatial), background-color var(--md-sys-motion-effects-fast);
}
#md3e-fab-group.open .md3e-fab-main {
  border-radius: 50%;
  background: var(--md-sys-color-primary) !important;
  color: var(--md-sys-color-on-primary) !important;
  transform: rotate(45deg);
}
.md3e-fab-main svg {
  width: 24px;
  height: 24px;
  fill: currentColor;
  flex-shrink: 0;
}

/* --- Settings Modal Sheet --- */
#md3e-settings-sheet {
  position: fixed;
  top: 16px;
  right: 16px;
  bottom: 16px;
  width: min(420px, calc(100vw - 32px));
  background: var(--md-sys-color-surface-container-low);
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-xl);
  box-shadow: var(--md-sys-elevation-3);
  z-index: 1020;
  transform: translateX(112%);
  transition: transform var(--md-sys-motion-spring-default-spatial);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
#md3e-settings-sheet.open {
  transform: translateX(0);
}
@media (max-width: 640px) {
  #md3e-settings-sheet {
    top: auto;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    max-height: 85vh;
    border-radius: 28px 28px 0 0;
    transform: translateY(104%);
  }
  #md3e-settings-sheet.open {
    transform: translateY(0);
  }
}
.md3e-sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 18px 14px 22px;
  border-bottom: 1px solid var(--md-sys-color-outline-variant);
}
.md3e-sheet-title {
  font-family: var(--md-sys-typescale-font-brand);
  font-size: 1.12rem;
  font-weight: 800;
}
.md3e-sheet-body {
  flex: 1;
  overflow-y: auto;
  padding: 18px 22px 28px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.md3e-setting-label {
  font-family: var(--md-sys-typescale-font-brand);
  font-size: 0.82rem;
  font-weight: 800;
  color: var(--md-sys-color-primary);
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.md3e-scope-badge {
  font-size: 0.72rem;
  padding: 2px 8px;
  border-radius: 9999px;
  background: var(--md-sys-color-secondary-container);
  color: var(--md-sys-color-on-secondary-container);
}
.md3e-palette-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.md3e-palette-panel.is-hidden {
  display: none;
}
.md3e-subcontrols.is-disabled {
  opacity: 0.45;
  pointer-events: none;
}
.md3e-palette-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.md3e-palette-card {
  display: flex !important;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 16px;
  border: 1.5px solid var(--md-sys-color-outline-variant) !important;
  background: var(--md-sys-color-surface-container) !important;
  color: var(--md-sys-color-on-surface) !important;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  transition: border-color var(--md-sys-motion-effects-fast), background-color var(--md-sys-motion-effects-fast), transform var(--md-sys-motion-spring-fast-spatial);
}
.md3e-palette-card.is-selected {
  border-color: var(--md-sys-color-primary) !important;
  background: var(--md-sys-color-primary-container) !important;
  color: var(--md-sys-color-on-primary-container) !important;
}
.md3e-swatch {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 2px solid rgba(255,255,255,0.4);
}
.md3e-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 0;
}
.md3e-switch-text {
  font-size: 0.9rem;
  font-weight: 600;
}
.md3e-switch {
  position: relative;
  width: 52px;
  height: 32px;
  border-radius: 9999px;
  border: 2px solid var(--md-sys-color-outline);
  background: var(--md-sys-color-surface-container-highest);
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color var(--md-sys-motion-effects-fast), border-color var(--md-sys-motion-effects-fast);
}
.md3e-switch::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 6px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--md-sys-color-outline);
  transform: translateY(-50%);
  transition: left var(--md-sys-motion-spring-fast-spatial), width var(--md-sys-motion-spring-fast-spatial), height var(--md-sys-motion-spring-fast-spatial), background-color var(--md-sys-motion-effects-fast);
}
.md3e-switch.is-on {
  background: var(--md-sys-color-primary);
  border-color: var(--md-sys-color-primary);
}
.md3e-switch.is-on::after {
  left: 24px;
  width: 22px;
  height: 22px;
  background: var(--md-sys-color-on-primary);
}

.md3e-shortcut-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.84rem;
  color: var(--md-sys-color-on-surface-variant);
}
.md3e-shortcut-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.md3e-kbd {
  padding: 2px 8px;
  border-radius: 8px;
  background: var(--md-sys-color-surface-container-highest);
  color: var(--md-sys-color-on-surface);
  font-family: var(--md-sys-typescale-font-brand);
  font-size: 0.76rem;
  font-weight: 700;
}

/* --- Snackbar --- */
#md3e-snackbar {
  position: fixed;
  left: 50%;
  bottom: 26px;
  transform: translate(-50%, 140%);
  max-width: min(520px, calc(100vw - 32px));
  background: var(--md-sys-color-inverse-surface);
  color: var(--md-sys-color-inverse-on-surface);
  border-radius: 16px;
  padding: 12px 16px;
  box-shadow: var(--md-sys-elevation-3);
  display: flex;
  align-items: center;
  gap: 14px;
  z-index: 1100;
  font-size: 0.88rem;
  font-weight: 500;
  opacity: 0;
  pointer-events: none;
  transition: transform var(--md-sys-motion-spring-fast-spatial), opacity var(--md-sys-motion-effects-fast);
}
#md3e-snackbar.open {
  transform: translate(-50%, 0);
  opacity: 1;
  pointer-events: auto;
}
.md3e-snackbar-action {
  border: none;
  background: transparent;
  color: var(--md-sys-color-inverse-primary);
  font-family: var(--md-sys-typescale-font-brand);
  font-weight: 700;
  font-size: 0.86rem;
  cursor: pointer;
  padding: 4px 10px;
  border-radius: 9999px;
}
.md3e-snackbar-action:hover {
  background: rgba(255,255,255,0.1);
}

/* --- Image Lightbox --- */
#md3e-lightbox {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.86);
  backdrop-filter: blur(8px);
  z-index: 1200;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
#md3e-lightbox.open {
  display: flex;
  animation: md3e-pop-in var(--md-sys-motion-spring-fast-spatial);
}
#md3e-lightbox img {
  max-width: 92vw;
  max-height: 90vh;
  border-radius: 20px;
  box-shadow: var(--md-sys-elevation-3);
}
#md3e-lightbox-close {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: rgba(255,255,255,0.16);
  color: #fff;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* --- Footer --- */
#site-footer-credit {
  background: var(--md-sys-color-surface-container-low) !important;
  border-top: 1px solid var(--md-sys-color-outline-variant) !important;
  color: var(--md-sys-color-on-surface-variant) !important;
  padding: 28px 20px !important;
  text-align: center !important;
}
#site-footer-credit a {
  color: var(--md-sys-color-primary) !important;
  font-weight: 600;
}

/* --- Mobile Safe-Area, Touch Ergonomics & Responsive Adaptation --- */
#md3e-drawer {
  height: 100vh;
  height: 100dvh;
  padding-top: env(safe-area-inset-top, 0px);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  padding-left: env(safe-area-inset-left, 0px);
}
.md3e-drawer-body,
.md3e-sheet-body,
.md3e-search-history,
.md3e-dropdown {
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}
.md3e-chip-strip,
.md3e-dir-index-strip {
  -webkit-overflow-scrolling: touch;
}
.md3e-sheet-handle {
  display: none;
  width: 38px;
  height: 4px;
  border-radius: 9999px;
  background: var(--md-sys-color-outline-variant);
  margin: 10px auto 2px;
  flex-shrink: 0;
}
#md3e-fab-group {
  right: calc(22px + env(safe-area-inset-right, 0px));
  bottom: calc(22px + env(safe-area-inset-bottom, 0px));
}
#md3e-mini-player {
  bottom: calc(20px + env(safe-area-inset-bottom, 0px));
}
#md3e-snackbar {
  bottom: calc(26px + env(safe-area-inset-bottom, 0px));
}
#md3e-lightbox {
  padding: calc(20px + env(safe-area-inset-top, 0px)) calc(16px + env(safe-area-inset-right, 0px)) calc(20px + env(safe-area-inset-bottom, 0px)) calc(16px + env(safe-area-inset-left, 0px));
}
#md3e-lightbox img {
  max-height: 90dvh;
}
#md3e-lightbox-close {
  top: calc(20px + env(safe-area-inset-top, 0px));
  right: calc(20px + env(safe-area-inset-right, 0px));
}
#site-footer-credit {
  padding-bottom: calc(28px + env(safe-area-inset-bottom, 0px)) !important;
}
#cleanp_audio .plyr {
  max-width: 100% !important;
  width: 100% !important;
}

/* Neutralize sticky hover states on touch-only mobile devices */
@media (hover: none) and (pointer: coarse) {
  li.site-archive-post:hover {
    transform: none !important;
    box-shadow: none !important;
  }
  li.site-archive-post:hover .md3e-card-media img {
    transform: none !important;
  }
  .site-column-aside .yarpp-related-widget li:hover {
    transform: none !important;
  }
  .md3e-search-kbd,
  .md3e-shortcuts-section {
    display: none !important;
  }
}

/* Tablet stacked sidebar optimization */
@media (max-width: 1060px) and (min-width: 641px) {
  .site-column-aside .yarpp-related-widget ul {
    display: grid !important;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 12px !important;
  }
}

/* Mobile & Small Tablet (<= 768px) */
@media (max-width: 768px) {
  .md3e-search-kbd {
    display: none !important;
  }
  /* Prevent iOS Safari auto-zoom on form field focus (requires >= 16px) */
  .md3e-search-input,
  .md3e-dir-input,
  #commentform textarea,
  #commentform input[type="text"] {
    font-size: 16px !important;
  }
}

/* Mobile Phone Primary Breakpoint (<= 640px) */
@media (max-width: 640px) {
  #site-main {
    padding: 12px 12px calc(88px + env(safe-area-inset-bottom, 0px)) !important;
  }

  /* Compact Top App Bar */
  .md3e-appbar-inner {
    height: 58px;
    padding: 0 8px;
    gap: 4px;
  }
  .md3e-icon-btn {
    width: 40px;
    height: 40px;
  }
  #md3e-appbar a.md3e-brand {
    padding: 4px !important;
    gap: 0 !important;
  }
  .md3e-brand-mark {
    width: 32px;
    height: 32px;
    border-radius: 10px;
  }
  .md3e-search-wrap {
    flex: 1 1 auto;
    max-width: none;
  }
  .md3e-search-form {
    height: 40px;
    padding: 0 6px 0 12px;
  }
  .md3e-search-icon {
    margin-right: 6px;
  }
  .md3e-search-icon svg {
    width: 18px;
    height: 18px;
  }
  .md3e-nav-actions {
    gap: 2px;
  }
  .md3e-search-history {
    position: fixed;
    top: calc(58px + env(safe-area-inset-top, 0px) + 6px);
    left: 10px;
    right: 10px;
    max-height: 58vh;
    max-height: 58dvh;
    overflow-y: auto;
  }

  /* Archive Toolbar & Horizontally Scrollable Sort Strip */
  .md3e-archive-toolbar {
    padding: 10px 12px;
    gap: 8px;
    margin-bottom: 14px;
    border-radius: 20px;
  }
  .md3e-archive-bar-row {
    gap: 8px;
  }
  .md3e-chip-strip {
    width: 100%;
    flex: 1 1 100%;
    gap: 6px;
  }
  .md3e-filter-chip {
    height: 34px;
    padding: 0 11px;
    font-size: 0.8rem;
  }
  .md3e-dir-jump-chip {
    height: 32px;
    padding: 0 10px;
    font-size: 0.78rem;
  }
  .md3e-archive-context-row {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
    padding-top: 8px;
  }
  .md3e-sort-group {
    flex-wrap: nowrap !important;
    overflow-x: auto;
    max-width: 100%;
    padding-bottom: 2px;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }
  .md3e-sort-group::-webkit-scrollbar {
    display: none;
  }
  .md3e-sort-btn {
    flex-shrink: 0;
  }

  /* Distinct 3-Mode Archive Grids on Mobile */
  ul.site-archive-posts {
    grid-template-columns: minmax(0, 1fr) !important;
    gap: 14px !important;
  }
  html[data-md3e-density="compact"] ul.site-archive-posts {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 10px !important;
  }
  html[data-md3e-density="compact"] .md3e-card-body {
    padding: 9px 10px 10px;
    gap: 6px;
  }
  html[data-md3e-density="compact"] .md3e-card-title {
    font-size: 0.84rem !important;
    line-height: 1.35 !important;
  }
  html[data-md3e-density="compact"] .md3e-card-badges {
    top: 6px;
    left: 6px;
    gap: 4px;
  }
  html[data-md3e-density="compact"] .md3e-rating-badge {
    font-size: 0.65rem;
    padding: 2px 7px;
  }
  html[data-md3e-density="compact"] .md3e-rj-chip {
    bottom: 6px;
    right: 6px;
    padding: 2px 7px;
    font-size: 0.66rem;
    gap: 3px;
  }
  html[data-md3e-density="compact"] .md3e-rj-chip svg {
    width: 11px;
    height: 11px;
  }
  html[data-md3e-density="compact"] .md3e-tonal-pill {
    font-size: 0.7rem;
    padding: 2px 7px;
  }
  html[data-md3e-density="compact"] .md3e-card-footer {
    font-size: 0.7rem;
  }

  /* List View on Mobile */
  html[data-md3e-density="list"] ul.site-archive-posts {
    gap: 10px !important;
  }
  html[data-md3e-density="list"] .md3e-card-media {
    width: 118px;
    aspect-ratio: auto;
    min-height: 92px;
    align-self: stretch;
  }
  html[data-md3e-density="list"] .md3e-card-badges {
    top: 6px;
    left: 6px;
  }
  html[data-md3e-density="list"] .md3e-rating-badge {
    font-size: 0.64rem;
    padding: 2px 6px;
  }
  html[data-md3e-density="list"] .md3e-rj-chip {
    bottom: 6px;
    right: 6px;
    padding: 2px 6px;
    font-size: 0.64rem;
  }
  html[data-md3e-density="list"] .md3e-card-body {
    padding: 10px 12px;
    gap: 6px;
    min-width: 0;
  }
  html[data-md3e-density="list"] .md3e-card-title {
    font-size: 0.88rem !important;
  }

  /* Pagination */
  nav.navigation.pagination {
    margin: 22px 0 8px !important;
  }
  nav.navigation.pagination .nav-links {
    width: 100%;
    border-radius: 20px !important;
    padding: 8px !important;
    gap: 4px !important;
  }
  nav.navigation.pagination .page-numbers {
    min-width: 36px !important;
    height: 36px !important;
    padding: 0 10px !important;
    font-size: 0.84rem !important;
  }
  nav.navigation.pagination .page-numbers.next,
  nav.navigation.pagination .page-numbers.prev {
    padding: 0 12px !important;
  }

  /* Directory & Monthly Archives */
  .md3e-dir-controls,
  .entry-content .md3e-dir-controls {
    padding: 14px;
    gap: 10px;
    border-radius: 20px;
  }
  .md3e-dir-title,
  .entry-content .md3e-dir-title {
    font-size: 1.15rem !important;
  }
  .md3e-dir-search-row {
    gap: 8px;
  }
  .md3e-dir-input-box,
  .entry-content .md3e-dir-input-box {
    flex: 1 1 100%;
    height: 42px;
  }
  .md3e-dir-search-row .md3e-connected-group {
    width: 100%;
  }
  .md3e-dir-search-row .md3e-seg-btn {
    flex: 1;
  }
  .md3e-dir-tip {
    flex-wrap: wrap;
    font-size: 0.78rem;
    padding: 8px 12px;
  }
  .tag-groups-cloud .ui-tabs-panel.ui-widget-content,
  .md3e-tags-flat-panel,
  .md3e-monthly-card {
    padding: 14px !important;
    border-radius: 20px !important;
  }
  .md3e-tag-group-card {
    border-radius: 20px;
  }
  .md3e-tag-group-head {
    padding: 12px 14px;
  }
  .md3e-tag-group-body {
    padding: 4px 14px 14px;
  }
  .md3e-monthly-grid {
    grid-template-columns: repeat(auto-fill, minmax(138px, 1fr));
    gap: 8px;
  }
  .entry-content a.md3e-monthly-chip,
  a.md3e-monthly-chip {
    padding: 9px 11px;
    border-radius: 14px;
    gap: 6px;
  }
  .md3e-monthly-main {
    font-size: 0.82rem;
  }

  /* Single Post (Work Detail) */
  .md3e-hero-card {
    padding: 16px;
    border-radius: 20px;
    margin-bottom: 14px;
  }
  body.single-post h1.page-title {
    font-size: 1.24rem !important;
    margin-bottom: 10px !important;
  }
  .md3e-hero-sub {
    font-size: 0.84rem;
    margin-bottom: 12px;
  }
  .md3e-action-chip {
    min-height: 36px;
    height: auto;
    padding: 6px 12px;
    max-width: 100%;
    font-size: 0.8rem;
    white-space: normal;
    word-break: break-word;
  }
  .entry-content .fotorama {
    padding: 8px;
    border-radius: 18px;
    margin-bottom: 16px !important;
  }
  .md3e-player-hub {
    padding: 14px 12px;
    border-radius: 20px;
    margin-bottom: 16px;
  }
  #select-id p.select-p {
    display: flex !important;
    width: 100%;
  }
  #select-id a.select-a {
    flex: 1 1 auto;
    height: 38px !important;
    padding: 0 10px !important;
    font-size: 0.82rem !important;
  }
  #cleanp_audio,
  #audioplayer {
    padding: 10px !important;
    border-radius: 16px !important;
  }
  .md3e-audio-controls {
    padding: 10px;
    gap: 10px;
    margin-top: 12px;
  }
  .md3e-audio-transport {
    width: 100%;
    justify-content: center;
    gap: 5px;
  }
  .md3e-play-morph-btn {
    width: 44px;
    height: 44px;
  }
  .md3e-seek-btn {
    height: 34px;
    padding: 0 9px;
    font-size: 0.74rem;
  }
  .md3e-audio-tools {
    width: 100%;
    justify-content: center;
    gap: 6px;
  }
  .md3e-tool-pill {
    flex: 1 1 auto;
    justify-content: center;
    padding: 0 10px;
    font-size: 0.75rem;
  }
  #plyr-chapter-playlist td,
  #basic-chapter-playlist td {
    padding: 9px 8px !important;
  }
  #plyr-chapter-playlist td:first-child,
  #basic-chapter-playlist td:first-child {
    width: 72px;
    white-space: nowrap;
  }
  #plyr-chapter-playlist td.start_time a,
  #basic-chapter-playlist td.start_time a {
    font-size: 0.72rem;
    padding: 3px 7px;
  }
  #plyr-chapter-playlist td.chapter_title,
  #basic-chapter-playlist td.chapter_title {
    font-size: 0.84rem;
    word-break: break-word;
  }
  #dl_links {
    padding: 14px;
  }
  #dl_links a {
    width: 100%;
    justify-content: center !important;
  }
  #jp-desc,
  #englishDesc {
    padding: 14px 16px !important;
    border-radius: 18px !important;
    margin-bottom: 16px !important;
    font-size: 0.92rem;
  }
  p.post-meta.post-tags {
    padding: 12px 14px !important;
    border-radius: 18px !important;
    gap: 6px !important;
    margin: 14px 0 !important;
  }
  .md3e-post-nav {
    gap: 8px;
    margin: 14px 0;
  }
  .md3e-post-nav a {
    padding: 9px 14px;
    font-size: 0.82rem;
  }
  .md3e-random-card {
    flex-wrap: wrap;
    padding: 12px 14px;
    gap: 12px;
    border-radius: 20px;
  }
  .md3e-random-card img {
    width: 84px !important;
    height: 63px !important;
    border-radius: 12px !important;
  }
  .md3e-random-card > div {
    flex: 1 1 150px;
    min-width: 0;
  }
  .md3e-random-card > a.md3e-action-chip {
    width: 100%;
    justify-content: center;
    margin-left: 0 !important;
  }
  .comments-area {
    padding: 16px 14px !important;
    border-radius: 20px !important;
  }
  .comments-area .children {
    padding-left: 12px !important;
  }
  .comments-area .comment-body,
  .comments-area li.comment:not(:has(.comment-body)) {
    padding: 12px !important;
    border-radius: 14px !important;
  }
  #commentform input[type="submit"],
  #commentform #submit {
    width: 100% !important;
  }
  .site-column-aside .widget {
    padding: 14px !important;
    border-radius: 20px !important;
    margin-bottom: 14px !important;
  }

  /* Bottom Sheet Settings & Handle */
  #md3e-settings-sheet {
    max-height: 85vh;
    max-height: 85dvh;
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }
  .md3e-sheet-handle {
    display: block;
  }
  .md3e-sheet-header {
    padding: 10px 16px 12px 20px;
  }
  .md3e-sheet-body {
    padding: 14px 16px 24px;
    gap: 16px;
  }

  /* FAB & Floating Mini-Player Coordination */
  #md3e-fab-group {
    right: calc(12px + env(safe-area-inset-right, 0px));
    bottom: calc(14px + env(safe-area-inset-bottom, 0px));
  }
  .md3e-fab-main {
    width: 50px;
    height: 50px;
    border-radius: 16px;
  }
  .md3e-fab-mini {
    height: 40px;
    padding: 0 14px;
    font-size: 0.82rem;
  }
  #md3e-mini-player {
    left: calc(10px + env(safe-area-inset-left, 0px));
    right: calc(72px + env(safe-area-inset-right, 0px));
    bottom: calc(14px + env(safe-area-inset-bottom, 0px));
    padding: 6px 8px;
    gap: 8px;
  }
  .md3e-mini-thumb {
    width: 36px;
    height: 36px;
  }
  .md3e-mini-title {
    font-size: 0.78rem;
  }
  #md3e-mini-player .md3e-icon-btn {
    width: 36px;
    height: 36px;
  }

  /* Snackbar & Lightbox */
  #md3e-snackbar {
    width: calc(100vw - 24px);
    max-width: 520px;
    justify-content: space-between;
    bottom: calc(20px + env(safe-area-inset-bottom, 0px));
  }
  #md3e-lightbox img {
    max-width: 96vw;
    max-height: 86dvh;
    border-radius: 14px;
  }
}

/* Narrow Mobile Phones (<= 520px) */
@media (max-width: 520px) {
  #md3e-mini-player [data-mini-seek] {
    display: none !important;
  }
  #cleanp_audio .plyr__controls {
    flex-wrap: wrap !important;
    gap: 4px !important;
  }
}

/* Extra Narrow Mobile Phones (<= 380px) */
@media (max-width: 380px) {
  #md3e-appbar a.md3e-brand {
    display: none !important;
  }
  .md3e-icon-btn {
    width: 38px;
    height: 38px;
  }
  .md3e-seek-btn {
    padding: 0 7px;
    font-size: 0.7rem;
  }
  .md3e-seek-btn svg {
    display: none;
  }
  .md3e-mini-thumb {
    display: none;
  }
  .md3e-palette-card {
    padding: 8px 10px;
    gap: 7px;
    font-size: 0.78rem;
  }
}

@keyframes md3e-pop-in {
  from {
    opacity: 0;
    transform: translateY(-6px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
`;

    let earlyStyleEl = null;
    let mainStyleEl = null;
    let styleOrderObserver = null;
    let headWatcherObserver = null;

    function injectStyles() {
        const host = document.head || document.documentElement;
        if (!earlyStyleEl) {
            earlyStyleEl = document.createElement('style');
            earlyStyleEl.id = 'md3e-early-css';
            earlyStyleEl.textContent = MD3E_EARLY_CSS;
            host.appendChild(earlyStyleEl);
        }
        if (!mainStyleEl) {
            mainStyleEl = document.createElement('style');
            mainStyleEl.id = 'md3e-theme-css';
            mainStyleEl.textContent = MD3E_CSS;
            host.appendChild(mainStyleEl);
        }
    }

    function ensureStyleLast() {
        if (!document.head) return;
        if (earlyStyleEl && earlyStyleEl.parentNode !== document.head) {
            document.head.appendChild(earlyStyleEl);
        }
        if (mainStyleEl && document.head.lastElementChild !== mainStyleEl) {
            document.head.appendChild(mainStyleEl);
        }
    }

    function installStyleOrderObserver() {
        if (typeof MutationObserver !== 'function') return;
        const attachHeadObserver = () => {
            if (!document.head || styleOrderObserver) return;
            ensureStyleLast();
            styleOrderObserver = new MutationObserver((mutations) => {
                const addedOther = mutations.some((m) =>
                    Array.from(m.addedNodes).some((n) => n !== earlyStyleEl && n !== mainStyleEl && (n.tagName === 'STYLE' || n.tagName === 'LINK'))
                );
                if (addedOther) ensureStyleLast();
            });
            styleOrderObserver.observe(document.head, { childList: true });
        };

        if (document.head) {
            attachHeadObserver();
        } else if (document.documentElement && !headWatcherObserver) {
            headWatcherObserver = new MutationObserver(() => {
                if (document.head) {
                    attachHeadObserver();
                    headWatcherObserver.disconnect();
                    headWatcherObserver = null;
                }
            });
            headWatcherObserver.observe(document.documentElement, { childList: true });
        }
    }

    function markReady() {
        ensureStyleLast();
        if (document.documentElement) {
            document.documentElement.classList.add('md3e-ready');
        }
    }

    function injectFonts() {
        if (!document.head || document.getElementById('md3e-google-fonts')) return;
        const link = document.createElement('link');
        link.id = 'md3e-google-fonts';
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;800&family=Noto+Sans+JP:wght@400;500;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap';
        document.head.appendChild(link);
    }

    injectStyles();
    installStyleOrderObserver();
    setTimeout(markReady, 1800);

    // =========================================================================
    // 3. Inline SVG Icon Set (Material Symbols Rounded Paths)
    // =========================================================================
    const ICONS = {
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
    };

    // =========================================================================
    // 4. Global Helpers: Ripple, Snackbar, Clipboard, Lazy Images
    // =========================================================================
    function ensureMobileViewportMeta() {
        if (!document.head) return;
        let meta = document.querySelector('meta[name="viewport"]');
        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'viewport';
            meta.content = 'width=device-width, initial-scale=1, viewport-fit=cover';
            document.head.prepend(meta);
        } else {
            const content = meta.getAttribute('content') || '';
            const parts = [];
            if (!/width\s*=/i.test(content)) parts.push('width=device-width');
            if (!/initial-scale\s*=/i.test(content)) parts.push('initial-scale=1');
            if (!/viewport-fit\s*=/i.test(content)) parts.push('viewport-fit=cover');
            if (parts.length) {
                meta.setAttribute('content', content ? `${content}, ${parts.join(', ')}` : parts.join(', '));
            }
        }
    }

    function setOverlayScrollLock(locked) {
        if (document.documentElement) {
            document.documentElement.classList.toggle('md3e-overlay-open', !!locked);
        }
        if (document.body) {
            document.body.classList.toggle('md3e-overlay-open', !!locked);
        }
    }

    function attachRipple(el) {
        if (!el || el.dataset.md3eRipple) return;
        el.dataset.md3eRipple = '1';
        el.classList.add('md3e-ripple-host');
        el.addEventListener('pointerdown', (e) => {
            if (e.button !== 0) return;
            const rect = el.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const ink = document.createElement('span');
            ink.className = 'md3e-ripple-ink';
            ink.style.width = ink.style.height = `${size}px`;
            ink.style.left = `${e.clientX - rect.left - size / 2}px`;
            ink.style.top = `${e.clientY - rect.top - size / 2}px`;
            el.appendChild(ink);
            setTimeout(() => ink.remove(), 550);
        }, { passive: true });
    }

    let snackbarEl = null;
    let snackbarTimer = null;

    function showSnackbar(message, actionLabel, actionCb, duration = 3400) {
        if (!document.body) return;
        if (!snackbarEl) {
            snackbarEl = document.createElement('div');
            snackbarEl.id = 'md3e-snackbar';
            snackbarEl.setAttribute('role', 'status');
            snackbarEl.setAttribute('aria-live', 'polite');
            document.body.appendChild(snackbarEl);
        }
        snackbarEl.innerHTML = '';
        const msgSpan = document.createElement('span');
        msgSpan.textContent = message;
        snackbarEl.appendChild(msgSpan);

        if (actionLabel && typeof actionCb === 'function') {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'md3e-snackbar-action';
            btn.textContent = actionLabel;
            btn.addEventListener('click', () => {
                actionCb();
                hideSnackbar();
            });
            snackbarEl.appendChild(btn);
        }

        snackbarEl.classList.add('open');
        clearTimeout(snackbarTimer);
        snackbarTimer = setTimeout(hideSnackbar, duration);
    }

    function hideSnackbar() {
        if (snackbarEl) snackbarEl.classList.remove('open');
    }

    async function copyText(text, label) {
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
            } else {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.setAttribute('readonly', '');
                ta.style.position = 'fixed';
                ta.style.top = '-9999px';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                ta.setSelectionRange(0, text.length);
                document.execCommand('copy');
                ta.remove();
            }
            showSnackbar(`已复制 ${label || text}`);
            return true;
        } catch (_) {
            showSnackbar('复制失败，请手动选择复制');
            return false;
        }
    }

    function promoteLazyImages(root) {
        const scope = root || document;
        const imgs = scope.querySelectorAll('img[data-src]');
        if (!imgs.length) return;

        const reveal = (img) => {
            const ds = img.getAttribute('data-src');
            if (ds && img.getAttribute('src') !== ds) {
                img.setAttribute('src', ds);
            }
            const source = img.parentElement && img.parentElement.querySelector('source[data-srcset]');
            if (source) {
                const srcset = source.getAttribute('data-srcset');
                if (srcset) source.setAttribute('srcset', srcset);
            }
            img.classList.remove('lazy');
        };

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        reveal(entry.target);
                        obs.unobserve(entry.target);
                    }
                });
            }, { rootMargin: '240px 0px' });
            imgs.forEach(img => io.observe(img));
        } else {
            imgs.forEach(reveal);
        }
    }

    function formatTime(sec) {
        if (!Number.isFinite(sec) || sec < 0) return '00:00';
        const s = Math.floor(sec);
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const r = s % 60;
        const pad = n => String(n).padStart(2, '0');
        return h > 0 ? `${pad(h)}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
    }

    function cleanupEmptyWidgets() {
        document.querySelectorAll('.site-column-aside .widget').forEach((w) => {
            if (w.querySelector('.yarpp-related-none')) {
                w.style.display = 'none';
            }
        });
    }

    function localizeSidebarWidgets() {
        const titleMap = {
            'more like this': '相关推荐',
            'featured posts': '精选推荐'
        };
        document.querySelectorAll('.site-column-aside .widget .widget-title').forEach((el) => {
            const raw = (el.textContent || '').trim();
            const mapped = titleMap[raw.toLowerCase()];
            if (mapped && el.textContent !== mapped) {
                el.textContent = mapped;
            }
        });
    }

    // =========================================================================
    // 5. Global Shell: MD3E Top App Bar, Integrated Search, Menus & Drawer
    // =========================================================================
    let scrimEl = null;
    let drawerEl = null;
    let settingsSheetEl = null;

    function updateQuickThemeIcons() {
        if (typeof document === 'undefined') return;
        const eff = getEffectiveTheme();
        const isDark = resolveThemeMode(eff.colorMode) === 'dark';
        const quickBtn = document.getElementById('md3e-theme-quick-btn');
        if (quickBtn) {
            quickBtn.innerHTML = isDark ? ICONS.sun : ICONS.moon;
            quickBtn.title = eff.scope === 'detail' ? '切换详情页浅/深色模式' : '切换总体浅/深色模式';
        }
        const fabMode = document.getElementById('md3e-fab-mode');
        if (fabMode) {
            fabMode.innerHTML = `${isDark ? ICONS.sun : ICONS.moon}<span>${eff.scope === 'detail' ? '详情页深浅色' : '切换深浅色'}</span>`;
        }
    }

    function ensureScrim() {
        if (scrimEl) return scrimEl;
        scrimEl = document.createElement('div');
        scrimEl.className = 'md3e-scrim';
        scrimEl.addEventListener('click', closeOverlays);
        document.body.appendChild(scrimEl);
        return scrimEl;
    }

    function closeOverlays() {
        if (drawerEl) drawerEl.classList.remove('open');
        if (settingsSheetEl) settingsSheetEl.classList.remove('open');
        if (scrimEl) scrimEl.classList.remove('open');
        document.querySelectorAll('.md3e-dropdown.open').forEach(d => d.classList.remove('open'));
        document.querySelectorAll('.md3e-nav-pill[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
        const lb = document.getElementById('md3e-lightbox');
        if (lb) lb.classList.remove('open');
        const fab = document.getElementById('md3e-fab-group');
        if (fab) fab.classList.remove('open');
        setOverlayScrollLock(false);
    }

    function parseLegacyMenu() {
        const menuRoot = document.querySelector('#site-primary-menu') || document.querySelector('#menu-slide-in');
        const sections = [];
        if (!menuRoot) return sections;

        const topItems = Array.from(menuRoot.children).filter(li => li.tagName === 'LI' && !li.classList.contains('search_menu'));
        topItems.forEach((li) => {
            const topLink = li.querySelector(':scope > a');
            if (!topLink) return;
            const title = topLink.textContent.trim();
            const href = topLink.getAttribute('href') || '';
            const items = [];
            const subUl = li.querySelector(':scope > ul.sub-menu');
            if (subUl) {
                Array.from(subUl.children).forEach((subLi) => {
                    const subA = subLi.querySelector(':scope > a');
                    if (!subA) return;
                    const subSubUl = subLi.querySelector(':scope > ul.sub-menu');
                    if (subSubUl) {
                        const groupTitle = subA.textContent.trim();
                        Array.from(subSubUl.querySelectorAll('li > a')).forEach((deepA) => {
                            items.push({
                                label: `${groupTitle} · ${deepA.textContent.trim()}`,
                                href: deepA.getAttribute('href') || '#'
                            });
                        });
                    } else {
                        items.push({
                            label: subA.textContent.trim(),
                            href: subA.getAttribute('href') || '#'
                        });
                    }
                });
            }
            sections.push({ title, href, items });
        });
        return sections;
    }

    function buildAppBarAndDrawer() {
        if (document.getElementById('md3e-appbar')) return;
        const menuSections = parseLegacyMenu();
        const currentUrl = window.location.href;

        const scrim = ensureScrim();
        drawerEl = document.createElement('aside');
        drawerEl.id = 'md3e-drawer';
        drawerEl.setAttribute('aria-label', '导航菜单');
        drawerEl.innerHTML = `
            <div class="md3e-drawer-header">
                <span class="md3e-drawer-title">Japanese ASMR</span>
                <button type="button" class="md3e-icon-btn" id="md3e-drawer-close" aria-label="关闭菜单">${ICONS.close}</button>
            </div>
            <div class="md3e-drawer-body">
                <div class="md3e-drawer-section">
                    <div class="md3e-drawer-section-title">快速直达</div>
                    <a class="md3e-drawer-link" href="https://japaneseasmr.com/">首页 / 最新作品</a>
                    <a class="md3e-drawer-link" href="https://japaneseasmr.com/extended-search/">高级筛选 / 热门排行</a>
                </div>
            </div>
        `;
        const drawerBody = drawerEl.querySelector('.md3e-drawer-body');
        menuSections.forEach((sec) => {
            const secEl = document.createElement('div');
            secEl.className = 'md3e-drawer-section';
            const titleEl = document.createElement('div');
            titleEl.className = 'md3e-drawer-section-title';
            titleEl.textContent = sec.title;
            secEl.appendChild(titleEl);

            if (sec.href && sec.href !== '#') {
                const mainLink = document.createElement('a');
                mainLink.className = 'md3e-drawer-link';
                mainLink.href = sec.href;
                mainLink.textContent = sec.items.length ? `全部 ${sec.title}` : sec.title;
                if (currentUrl === sec.href) mainLink.classList.add('is-active');
                secEl.appendChild(mainLink);
            }
            sec.items.forEach((it) => {
                const a = document.createElement('a');
                a.className = 'md3e-drawer-link';
                a.href = it.href;
                a.textContent = it.label;
                if (currentUrl === it.href) a.classList.add('is-active');
                secEl.appendChild(a);
            });
            drawerBody.appendChild(secEl);
        });
        document.body.appendChild(drawerEl);
        drawerEl.querySelector('#md3e-drawer-close').addEventListener('click', closeOverlays);

        // Mobile touch swipe-left to close drawer
        let drawerTouchStartX = 0;
        let drawerTouchStartY = 0;
        drawerEl.addEventListener('touchstart', (e) => {
            if (e.touches && e.touches.length === 1) {
                drawerTouchStartX = e.touches[0].clientX;
                drawerTouchStartY = e.touches[0].clientY;
            }
        }, { passive: true });
        drawerEl.addEventListener('touchend', (e) => {
            if (!drawerEl.classList.contains('open') || !e.changedTouches || !e.changedTouches.length) return;
            const dx = e.changedTouches[0].clientX - drawerTouchStartX;
            const dy = e.changedTouches[0].clientY - drawerTouchStartY;
            if (dx < -60 && Math.abs(dx) > Math.abs(dy) * 1.3) {
                closeOverlays();
            }
        }, { passive: true });

        const appbar = document.createElement('header');
        appbar.id = 'md3e-appbar';
        appbar.innerHTML = `
            <div class="md3e-appbar-inner">
                <button type="button" class="md3e-icon-btn" id="md3e-menu-trigger" aria-label="打开导航菜单">${ICONS.menu}</button>
                <a href="https://japaneseasmr.com/" class="md3e-brand" title="Japanese ASMR">
                    <span class="md3e-brand-mark">${ICONS.headphones}</span>
                    <span class="md3e-brand-text">Japanese ASMR</span>
                </a>
                <div class="md3e-search-wrap">
                    <form role="search" method="get" action="https://japaneseasmr.com/" class="md3e-search-form" id="md3e-search-form">
                        <span class="md3e-search-icon">${ICONS.search}</span>
                        <input type="search" enterkeyhint="search" name="s" id="md3e-search-input" class="md3e-search-input" placeholder="搜索作品名、CV、RJ号、社团..." autocomplete="off" />
                        <span class="md3e-search-kbd">/</span>
                        <button type="button" class="md3e-search-clear" id="md3e-search-clear" aria-label="清除搜索">${ICONS.close}</button>
                    </form>
                    <div class="md3e-search-history" id="md3e-search-history"></div>
                </div>
                <nav class="md3e-nav-actions" aria-label="主导航">
                    <div class="md3e-menu-anchor md3e-nav-desktop-only" id="md3e-nav-dropdowns"></div>
                    <button type="button" class="md3e-icon-btn" id="md3e-theme-quick-btn" title="切换浅色/深色模式" aria-label="切换浅色/深色模式">${ICONS.moon}</button>
                    <button type="button" class="md3e-icon-btn" id="md3e-settings-trigger" title="MD3E 主题设置" aria-label="MD3E 主题设置">${ICONS.palette}</button>
                </nav>
            </div>
        `;
        document.body.prepend(appbar);

        const navContainer = appbar.querySelector('#md3e-nav-dropdowns');
        navContainer.style.display = 'flex';
        navContainer.style.alignItems = 'center';
        navContainer.style.gap = '4px';

        menuSections.forEach((sec) => {
            if (sec.items.length > 0 && (sec.title === 'Rating' || sec.title === 'Sort posts by' || sec.title === 'Tags')) {
                const anchor = document.createElement('div');
                anchor.className = 'md3e-menu-anchor';
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'md3e-nav-pill';
                btn.setAttribute('aria-expanded', 'false');
                const label = sec.title === 'Sort posts by' ? '排序' : sec.title === 'Rating' ? '分级' : '标签 / CV';
                btn.innerHTML = `<span>${label}</span>${ICONS.expandMore}`;
                attachRipple(btn);

                const dd = document.createElement('div');
                dd.className = 'md3e-dropdown';
                if (sec.href && sec.href !== '#') {
                    const topA = document.createElement('a');
                    topA.className = 'md3e-dropdown-item';
                    topA.href = sec.href;
                    topA.textContent = `全部 ${sec.title}`;
                    dd.appendChild(topA);
                    const div = document.createElement('div');
                    div.className = 'md3e-dropdown-divider';
                    dd.appendChild(div);
                }
                sec.items.forEach((it) => {
                    const a = document.createElement('a');
                    a.className = 'md3e-dropdown-item';
                    a.href = it.href;
                    a.textContent = it.label;
                    dd.appendChild(a);
                });

                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const isOpen = dd.classList.contains('open');
                    document.querySelectorAll('.md3e-dropdown.open').forEach(d => d.classList.remove('open'));
                    document.querySelectorAll('.md3e-nav-pill[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
                    if (!isOpen) {
                        dd.classList.add('open');
                        btn.setAttribute('aria-expanded', 'true');
                    }
                });

                anchor.appendChild(btn);
                anchor.appendChild(dd);
                navContainer.appendChild(anchor);
            }
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.md3e-menu-anchor')) {
                document.querySelectorAll('.md3e-dropdown.open').forEach(d => d.classList.remove('open'));
                document.querySelectorAll('.md3e-nav-pill[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
            }
            if (!e.target.closest('.md3e-search-wrap')) {
                const hist = document.getElementById('md3e-search-history');
                if (hist) hist.classList.remove('open');
            }
        });

        const menuBtn = appbar.querySelector('#md3e-menu-trigger');
        attachRipple(menuBtn);
        menuBtn.addEventListener('click', () => {
            closeOverlays();
            scrim.classList.add('open');
            drawerEl.classList.add('open');
            setOverlayScrollLock(true);
        });

        const quickThemeBtn = appbar.querySelector('#md3e-theme-quick-btn');
        attachRipple(quickThemeBtn);
        quickThemeBtn.addEventListener('click', toggleCurrentScopeColorMode);
        updateQuickThemeIcons();

        const settingsBtn = appbar.querySelector('#md3e-settings-trigger');
        attachRipple(settingsBtn);
        settingsBtn.addEventListener('click', openSettingsSheet);

        setupSearchBar(appbar);

        const onScroll = () => {
            appbar.classList.toggle('is-scrolled', window.scrollY > 12);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    function setupSearchBar(appbar) {
        const form = appbar.querySelector('#md3e-search-form');
        const input = appbar.querySelector('#md3e-search-input');
        const clearBtn = appbar.querySelector('#md3e-search-clear');
        const historyBox = appbar.querySelector('#md3e-search-history');

        try {
            const q = new URLSearchParams(window.location.search).get('s');
            if (q) input.value = q;
        } catch (_) { /* ignore */ }

        const syncClear = () => {
            clearBtn.classList.toggle('visible', input.value.trim().length > 0);
        };
        syncClear();

        const getHistory = () => store.get('search_history', []);
        const setHistory = (arr) => store.set('search_history', arr.slice(0, 8));

        const renderHistory = () => {
            const list = getHistory();
            if (!list.length) {
                historyBox.classList.remove('open');
                return;
            }
            historyBox.innerHTML = `
                <div class="md3e-history-header">
                    <span>最近搜索</span>
                    <button type="button" class="md3e-history-clear-btn">清空</button>
                </div>
            `;
            historyBox.querySelector('.md3e-history-clear-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                setHistory([]);
                historyBox.classList.remove('open');
            });
            list.forEach((term) => {
                const row = document.createElement('div');
                row.className = 'md3e-history-item';
                const span = document.createElement('span');
                span.textContent = term;
                const del = document.createElement('button');
                del.type = 'button';
                del.className = 'md3e-history-del';
                del.innerHTML = ICONS.close;
                del.addEventListener('click', (e) => {
                    e.stopPropagation();
                    setHistory(getHistory().filter(t => t !== term));
                    renderHistory();
                });
                row.appendChild(span);
                row.appendChild(del);
                row.addEventListener('click', () => {
                    input.value = term;
                    form.submit();
                });
                historyBox.appendChild(row);
            });
            historyBox.classList.add('open');
        };

        input.addEventListener('input', syncClear);
        input.addEventListener('focus', renderHistory);
        clearBtn.addEventListener('click', () => {
            input.value = '';
            syncClear();
            input.focus();
        });
        form.addEventListener('submit', () => {
            const val = input.value.trim();
            if (val) {
                const next = [val, ...getHistory().filter(t => t !== val)];
                setHistory(next);
            }
        });
    }

    // =========================================================================
    // 6. Archive / Category / Rating Grid, Context Header & Filter Strip
    // =========================================================================
    function localizeSortLabel(rawText, href) {
        const clean = (rawText || '').trim().toLowerCase();
        let orderby = '';
        let date = '';
        let order = '';
        try {
            const u = new URL(href, window.location.origin);
            orderby = (u.searchParams.get('orderby') || '').toLowerCase();
            date = (u.searchParams.get('date') || '').toLowerCase();
            order = (u.searchParams.get('order') || '').toLowerCase();
        } catch (_) { /* ignore */ }

        if (orderby === 'post_views' && date === 'recent') {
            return { label: '近期热门', order: 1 };
        }
        if (clean === 'recent' || (!orderby && order === 'desc')) {
            return { label: '最新', order: 0 };
        }
        if (date === 'day' || clean === 'day' || clean === 'today') {
            return { label: '今日热门', order: 1.5 };
        }
        if (date === 'week' || clean === 'week') {
            return { label: '本周热门', order: 2 };
        }
        if (date === 'month' || clean === 'month') {
            return { label: '本月热门', order: 3 };
        }
        if (date === '6_months' || clean === '6 months') {
            return { label: '半年热门', order: 3.5 };
        }
        if (date === 'year' || clean === 'year') {
            return { label: '年度热门', order: 4 };
        }
        if ((orderby === 'post_views' && !date) || clean === 'all time') {
            return { label: '总榜热门', order: 5 };
        }
        if (orderby === 'rand' || clean === 'random') {
            return { label: '随机', order: 6 };
        }
        return { label: (rawText || '').trim() || '排序', order: 10 };
    }

    function buildHomepageSortItems(curQuery) {
        const curOrderby = (curQuery.get('orderby') || '').toLowerCase();
        const curDate = (curQuery.get('date') || '').toLowerCase();
        return [
            {
                label: '最新',
                href: 'https://japaneseasmr.com/',
                active: !curOrderby
            },
            {
                label: '近期热门',
                href: 'https://japaneseasmr.com/?orderby=post_views&order=desc&date=recent',
                active: curOrderby === 'post_views' && curDate === 'recent'
            },
            {
                label: '本周热门',
                href: 'https://japaneseasmr.com/?orderby=post_views&order=desc&date=week',
                active: curOrderby === 'post_views' && curDate === 'week'
            },
            {
                label: '本月热门',
                href: 'https://japaneseasmr.com/?orderby=post_views&order=desc&date=month',
                active: curOrderby === 'post_views' && curDate === 'month'
            },
            {
                label: '年度热门',
                href: 'https://japaneseasmr.com/?orderby=post_views&order=desc&date=year',
                active: curOrderby === 'post_views' && curDate === 'year'
            },
            {
                label: '总榜热门',
                href: 'https://japaneseasmr.com/?orderby=post_views&order=desc',
                active: curOrderby === 'post_views' && !curDate
            }
        ];
    }

    function extractArchiveContext(container) {
        if (!container) return null;
        const colWrapper = (container.classList && container.classList.contains('site-column-wrapper'))
            ? container
            : container.closest('.site-column-wrapper');
        if (!colWrapper) return null;

        const titleEl = colWrapper.querySelector(':scope > h1.archives-title');
        const descEl = colWrapper.querySelector(':scope > .archives-content');
        const sortEl = colWrapper.querySelector(':scope > .sort-type');
        if (!titleEl && !descEl && !sortEl) return null;

        const title = titleEl ? titleEl.textContent.trim() : '';
        const desc = descEl ? descEl.textContent.trim() : '';
        const sortItems = [];

        if (sortEl) {
            const curParams = new URLSearchParams(window.location.search);
            const curOrderby = curParams.get('orderby') || '';
            const curDate = curParams.get('date') || '';

            sortEl.querySelectorAll('a').forEach((a) => {
                const rawHref = a.getAttribute('href') || '#';
                const rawText = a.textContent.trim();
                const localized = localizeSortLabel(rawText, rawHref);
                let active = false;
                try {
                    const u = new URL(rawHref, window.location.origin);
                    const lp = u.searchParams;
                    const o = lp.get('orderby') || '';
                    const d = lp.get('date') || '';
                    if (o === curOrderby && d === curDate && (curOrderby || rawText.toLowerCase() === 'recent')) {
                        active = true;
                    }
                } catch (_) { /* ignore */ }
                sortItems.push({
                    label: localized.label,
                    order: localized.order,
                    href: rawHref,
                    active
                });
            });
            sortItems.sort((a, b) => a.order - b.order);
            sortEl.classList.add('md3e-legacy-hidden');
        }

        if (titleEl) titleEl.classList.add('md3e-legacy-hidden');
        if (descEl) descEl.classList.add('md3e-legacy-hidden');

        return { title, desc, sortItems };
    }

    function buildArchiveEmptyState(curPath, curQuery, activeSortLabel) {
        const cleanPath = (curPath || '/').replace(/\/page\/\d+\/?$/, '/');
        const basePath = cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;
        const baseUrl = `${window.location.origin}${basePath}`;
        const searchTerm = (curQuery.get('s') || '').trim();
        const curOrderby = (curQuery.get('orderby') || '').toLowerCase();
        const curDate = (curQuery.get('date') || '').toLowerCase();

        let iconHtml = ICONS.search;
        let titleText = '当前筛选条件下暂无作品';
        let descText = '该分类或排序条件暂时没有可展示的作品，可以切换其他排序方式或返回首页。';
        let actions = [
            { label: '返回最新作品', href: 'https://japaneseasmr.com/', primary: true },
            { label: '查看本月热门', href: 'https://japaneseasmr.com/?orderby=post_views&order=desc&date=month', primary: false }
        ];

        if (searchTerm) {
            iconHtml = ICONS.search;
            titleText = '未找到相关作品';
            descText = `没有找到与「${searchTerm}」匹配的作品，请尝试更换关键词或浏览全站最新作品。`;
        } else if (curOrderby === 'post_views' && curDate) {
            const fallbackLabel = localizeSortLabel('', window.location.href).label;
            const sortName = activeSortLabel || fallbackLabel || '当前榜单';
            iconHtml = ICONS.calendar;
            titleText = `「${sortName}」暂无作品`;
            descText = '原站在该时间范围内暂时没有可展示的作品，可以切换到更长时间范围的热门榜单或查看最新作品。';
            actions = [];
            if (curDate !== 'month') {
                actions.push({ label: '查看本月热门', href: `${baseUrl}?orderby=post_views&order=desc&date=month`, primary: true });
            } else {
                actions.push({ label: '查看年度热门', href: `${baseUrl}?orderby=post_views&order=desc&date=year`, primary: true });
            }
            actions.push({ label: '查看总榜热门', href: `${baseUrl}?orderby=post_views&order=desc`, primary: false });
            actions.push({ label: '返回最新作品', href: baseUrl, primary: false });
        }

        const box = document.createElement('section');
        box.id = 'md3e-empty-state';
        box.className = 'md3e-empty-state';
        box.setAttribute('aria-live', 'polite');

        const iconWrap = document.createElement('div');
        iconWrap.className = 'md3e-empty-state-icon';
        iconWrap.setAttribute('aria-hidden', 'true');
        iconWrap.innerHTML = iconHtml;

        const titleEl = document.createElement('h2');
        titleEl.className = 'md3e-empty-state-title';
        titleEl.textContent = titleText;

        const descEl = document.createElement('p');
        descEl.className = 'md3e-empty-state-desc';
        descEl.textContent = descText;

        const actionsWrap = document.createElement('div');
        actionsWrap.className = 'md3e-empty-state-actions';
        actions.forEach((act) => {
            const a = document.createElement('a');
            a.className = `md3e-empty-btn ${act.primary ? 'md3e-empty-btn-primary' : 'md3e-empty-btn-tonal'}`;
            a.href = act.href;
            a.textContent = act.label;
            attachRipple(a);
            actionsWrap.appendChild(a);
        });

        box.appendChild(iconWrap);
        box.appendChild(titleEl);
        box.appendChild(descEl);
        box.appendChild(actionsWrap);
        return box;
    }

    function enhanceArchivePage() {
        const archiveList = document.querySelector('ul.site-archive-posts');
        const curPath = window.location.pathname || '/';
        const curQuery = new URLSearchParams(window.location.search);
        const searchTerm = (curQuery.get('s') || '').trim();
        const isSearchPage = !!searchTerm || (document.body && document.body.classList.contains('search'));
        const isHomepage = (curPath === '/' || curPath.startsWith('/page/')) && !isSearchPage;

        if (!archiveList) {
            const isNonArchivePage = isDetailPage()
                || (document.body && (document.body.classList.contains('single') || document.body.classList.contains('page')))
                || !!document.querySelector('.tag-groups-cloud');
            const isArchiveRoute = isHomepage
                || isSearchPage
                || curPath.startsWith('/category/')
                || curPath.startsWith('/tag/')
                || curPath.startsWith('/author/')
                || /^\/\d{4}(\/\d{2})?(\/page\/\d+)?\/?$/.test(curPath)
                || (document.body && (document.body.classList.contains('archive') || document.body.classList.contains('home')));
            if (isNonArchivePage || !isArchiveRoute) return;
        }

        const colWrapper = (archiveList && archiveList.closest('.site-column-wrapper'))
            || document.querySelector('.site-column-content .site-column-wrapper')
            || document.querySelector('.site-column-content');
        if (!archiveList && !colWrapper) return;

        const archiveCtx = extractArchiveContext(archiveList || colWrapper);
        const effectiveTitle = (archiveCtx && archiveCtx.title)
            || (isSearchPage ? `搜索：${searchTerm}` : (isHomepage ? '全部作品' : ''));
        const effectiveDesc = (archiveCtx && archiveCtx.desc) || (isHomepage ? '全站最新与热门榜单' : '');
        const effectiveSorts = (archiveCtx && archiveCtx.sortItems && archiveCtx.sortItems.length)
            ? archiveCtx.sortItems
            : (isHomepage ? buildHomepageSortItems(curQuery) : []);

        // Unified 3-Zone Toolbar: (Row 1) List Scopes | Directory Jumps | Density -> (Row 2) Context & Sort Sub-options
        let toolbar = document.getElementById('md3e-archive-toolbar');
        if (!toolbar) {
            toolbar = document.createElement('div');
            toolbar.id = 'md3e-archive-toolbar';
            toolbar.className = 'md3e-archive-toolbar';

            const barRow = document.createElement('div');
            barRow.className = 'md3e-archive-bar-row';

            const scopeFilters = [
                { label: '全部', href: 'https://japaneseasmr.com/', match: (p, q) => (p === '/' || p.startsWith('/page/')) && !(q && q.get('s')) },
                { label: 'NSFW / R18', href: 'https://japaneseasmr.com/category/rating/maniax/', match: p => p.startsWith('/category/rating/maniax') },
                { label: 'SFW / 全年齢', href: 'https://japaneseasmr.com/category/rating/sfw/', match: p => p.startsWith('/category/rating/sfw') },
                { label: 'R-15', href: 'https://japaneseasmr.com/category/rating/r-15/', match: p => p.startsWith('/category/rating/r-15') }
            ];

            const dirJumps = [
                { label: 'CV 声优', href: 'https://japaneseasmr.com/cv/', icon: ICONS.mic },
                { label: '社团', href: 'https://japaneseasmr.com/circles/', icon: ICONS.folder },
                { label: '标签', href: 'https://japaneseasmr.com/tags/', icon: ICONS.tag }
            ];

            const strip = document.createElement('div');
            strip.className = 'md3e-chip-strip';

            scopeFilters.forEach((f) => {
                const a = document.createElement('a');
                a.className = 'md3e-filter-chip';
                a.href = f.href;
                a.textContent = f.label;
                if (f.match(curPath, curQuery)) {
                    a.classList.add('is-selected');
                }
                attachRipple(a);
                strip.appendChild(a);
            });

            const divider = document.createElement('span');
            divider.className = 'md3e-toolbar-divider';
            divider.setAttribute('aria-hidden', 'true');
            strip.appendChild(divider);

            const jumpGroup = document.createElement('div');
            jumpGroup.className = 'md3e-dir-jump-group';
            jumpGroup.setAttribute('aria-label', '索引页跳转');
            dirJumps.forEach((j) => {
                const a = document.createElement('a');
                a.className = 'md3e-dir-jump-chip';
                a.href = j.href;
                a.title = `跳转到${j.label}索引页`;
                a.innerHTML = `${j.icon}<span></span><span class="md3e-jump-arrow">${ICONS.arrowOutward}</span>`;
                a.querySelector('span').textContent = j.label;
                attachRipple(a);
                jumpGroup.appendChild(a);
            });
            strip.appendChild(jumpGroup);

            const densityGroup = document.createElement('div');
            densityGroup.className = 'md3e-connected-group';
            densityGroup.setAttribute('aria-label', '视图密度');
            const densityOpts = [
                { id: 'comfortable', icon: ICONS.grid, title: '舒适网格' },
                { id: 'compact', icon: ICONS.compact, title: '紧凑网格' },
                { id: 'list', icon: ICONS.list, title: '列表视图' }
            ];
            densityOpts.forEach((opt) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'md3e-seg-btn';
                btn.dataset.md3eDensityBtn = opt.id;
                btn.title = opt.title;
                btn.innerHTML = opt.icon;
                if (settings.density === opt.id) btn.classList.add('is-active');
                attachRipple(btn);
                btn.addEventListener('click', () => {
                    saveSettings({ density: opt.id });
                });
                densityGroup.appendChild(btn);
            });

            barRow.appendChild(strip);
            barRow.appendChild(densityGroup);
            toolbar.appendChild(barRow);

            // Row 2: Consistent Context + Sort Sub-options for ALL scopes
            if (effectiveTitle || effectiveSorts.length) {
                const ctxRow = document.createElement('div');
                ctxRow.className = 'md3e-archive-context-row';

                const metaWrap = document.createElement('div');
                metaWrap.className = 'md3e-archive-context-meta';
                if (effectiveTitle) {
                    const h1 = document.createElement('h1');
                    h1.className = 'md3e-archive-context-title';
                    h1.textContent = effectiveTitle;
                    metaWrap.appendChild(h1);
                }
                if (effectiveDesc) {
                    const descSpan = document.createElement('span');
                    descSpan.className = 'md3e-archive-context-desc';
                    descSpan.textContent = effectiveDesc;
                    metaWrap.appendChild(descSpan);
                }
                ctxRow.appendChild(metaWrap);

                if (effectiveSorts.length) {
                    const sortGroup = document.createElement('div');
                    sortGroup.className = 'md3e-connected-group md3e-sort-group';
                    sortGroup.setAttribute('aria-label', '排序方式');
                    effectiveSorts.forEach((it) => {
                        const a = document.createElement('a');
                        a.className = 'md3e-seg-btn md3e-sort-btn' + (it.active ? ' is-active' : '');
                        a.href = it.href;
                        a.textContent = it.label;
                        attachRipple(a);
                        sortGroup.appendChild(a);
                    });
                    ctxRow.appendChild(sortGroup);
                }

                toolbar.appendChild(ctxRow);
            }

            if (archiveList && archiveList.parentNode) {
                archiveList.parentNode.insertBefore(toolbar, archiveList);
            } else if (colWrapper) {
                colWrapper.prepend(toolbar);
            }
        }

        // Transform Archive Post Cards or Render Empty State
        const cards = archiveList ? archiveList.querySelectorAll('li.site-archive-post') : [];
        if (cards.length === 0) {
            if (!document.getElementById('md3e-empty-state')) {
                const activeSort = effectiveSorts.find(it => it.active);
                const emptyCard = buildArchiveEmptyState(curPath, curQuery, activeSort ? activeSort.label : '');
                if (toolbar && toolbar.parentNode) {
                    toolbar.insertAdjacentElement('afterend', emptyCard);
                } else if (colWrapper) {
                    colWrapper.appendChild(emptyCard);
                }
            }
            return;
        }

        cards.forEach((card) => {
            if (card.dataset.md3eCard === '1') return;
            card.dataset.md3eCard = '1';

            const titleLink = card.querySelector('h2.entry-title a');
            const href = titleLink ? titleLink.getAttribute('href') : '#';
            const titleText = titleLink ? titleLink.textContent.trim() : '';

            const imgEl = card.querySelector('img');
            const imgSrc = imgEl ? (imgEl.getAttribute('data-src') || imgEl.getAttribute('src') || '') : '';

            const timeEl = card.querySelector('time');
            const dateText = timeEl ? timeEl.textContent.trim() : '';

            const catLinks = Array.from(card.querySelectorAll('.post-meta-span-category a'));
            const ratingCats = [];
            const circleCats = [];
            catLinks.forEach((a) => {
                const txt = a.textContent.trim();
                const lower = txt.toLowerCase();
                if (['nsfw', 'sfw', 'r-15', 'r-18g', 'requested'].includes(lower)) {
                    ratingCats.push({ text: txt, lower, href: a.getAttribute('href') });
                } else {
                    circleCats.push({ text: txt, href: a.getAttribute('href') });
                }
            });

            const allText = card.textContent || '';
            const rjMatch = allText.match(/\b([RBV]J\d{6,8})\b/i) || (imgSrc && imgSrc.match(/([RBV]J\d{6,8})/i));
            const rjCode = rjMatch ? rjMatch[1].toUpperCase() : '';

            let cvText = '';
            card.querySelectorAll('p').forEach((p) => {
                const t = p.textContent.trim();
                if (/^CV\s*:/i.test(t)) {
                    cvText = t.replace(/^CV\s*:\s*/i, '').trim();
                }
            });

            const media = document.createElement('div');
            media.className = 'md3e-card-media';
            if (imgSrc) {
                const newImg = document.createElement('img');
                newImg.className = 'lazy';
                newImg.alt = titleText;
                newImg.loading = 'lazy';
                newImg.setAttribute('data-src', imgSrc);
                newImg.src = 'data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%204%203%27%3E%3C/svg%3E';
                media.appendChild(newImg);
            }

            if (ratingCats.length) {
                const badges = document.createElement('div');
                badges.className = 'md3e-card-badges';
                ratingCats.forEach((rc) => {
                    const b = document.createElement('span');
                    b.className = 'md3e-rating-badge ' + (
                        rc.lower === 'nsfw' ? 'is-nsfw' :
                        rc.lower === 'sfw' ? 'is-sfw' :
                        rc.lower === 'r-15' ? 'is-r15' : 'is-req'
                    );
                    b.textContent = rc.text;
                    badges.appendChild(b);
                });
                media.appendChild(badges);
            }

            if (rjCode) {
                const rjBtn = document.createElement('button');
                rjBtn.type = 'button';
                rjBtn.className = 'md3e-rj-chip';
                rjBtn.title = `复制 ${rjCode}`;
                rjBtn.innerHTML = `${ICONS.copy}<span>${rjCode}</span>`;
                rjBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    copyText(rjCode, rjCode);
                });
                media.appendChild(rjBtn);
            }

            const body = document.createElement('div');
            body.className = 'md3e-card-body';

            const h2 = document.createElement('h2');
            h2.className = 'md3e-card-title';
            const newTitleA = document.createElement('a');
            newTitleA.href = href;
            newTitleA.textContent = titleText;
            h2.appendChild(newTitleA);
            body.appendChild(h2);

            if (circleCats.length || cvText) {
                const metaRow = document.createElement('div');
                metaRow.className = 'md3e-card-meta-chips';
                circleCats.forEach((cc) => {
                    const ca = document.createElement('a');
                    ca.className = 'md3e-tonal-pill';
                    ca.href = cc.href;
                    ca.innerHTML = `${ICONS.folder}<span></span>`;
                    ca.querySelector('span').textContent = cc.text;
                    ca.addEventListener('click', e => e.stopPropagation());
                    metaRow.appendChild(ca);
                });
                if (cvText) {
                    const cvSpan = document.createElement('span');
                    cvSpan.className = 'md3e-tonal-pill';
                    cvSpan.innerHTML = `${ICONS.mic}<span></span>`;
                    cvSpan.querySelector('span').textContent = cvText;
                    metaRow.appendChild(cvSpan);
                }
                body.appendChild(metaRow);
            }

            const footer = document.createElement('div');
            footer.className = 'md3e-card-footer';
            footer.innerHTML = `<span>${dateText}</span>`;
            body.appendChild(footer);

            card.innerHTML = '';
            card.appendChild(media);
            card.appendChild(body);

            card.addEventListener('click', (e) => {
                if (e.target.closest('a, button')) return;
                if (href && href !== '#') window.location.href = href;
            });
        });

        promoteLazyImages(archiveList);
    }

    // =========================================================================
    // 7. Directory Pages: Circles (/circles/), CV (/cv/), Tags (/tags/) & Archives
    // =========================================================================
    function getDirectoryBucket(label) {
        if (!label) return 'OTHER';
        const ch = label.trim().charAt(0).toUpperCase();
        if (ch >= 'A' && ch <= 'Z') return ch;
        if (ch >= '0' && ch <= '9') return '0-9';
        return 'OTHER';
    }

    function formatMonthArchiveLabel(text) {
        const clean = (text || '').trim();
        const months = {
            january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
            july: 7, august: 8, september: 9, october: 10, november: 11, december: 12
        };
        const m = clean.match(/^([A-Za-z]+)\s+(\d{4})$/);
        if (m && months[m[1].toLowerCase()]) {
            const num = months[m[1].toLowerCase()];
            return { zh: `${m[2]}年${num}月`, raw: clean };
        }
        return { zh: clean, raw: '' };
    }

    function localizeTagGroupTitle(rawTitle) {
        const clean = (rawTitle || '').trim();
        const lower = clean.toLowerCase();
        if (lower === 'release date') return '发售年份';
        if (lower === 'rating') return '分级';
        if (lower.startsWith('focus/appeals')) return 'こだわり / 特色';
        if (lower.startsWith('items/tools')) return '道具 / 工具';
        if (lower.startsWith('character/clothing')) return '角色 / 属性';
        if (lower.startsWith('outfits/occupations')) return '服装 / 职业';
        if (lower.startsWith('situations/tastes')) return '情境 / 风格';
        if (lower.startsWith('actions/sexual')) return '玩法 / 倾向';
        if (lower.startsWith('physical characteristics')) return '外貌 / 特征';
        if (lower.startsWith('brutality/abnormality')) return '重口 / 异常';
        if (lower.startsWith('translation')) return '翻译 / 字幕';
        if (lower === 'other') return '其他';
        return clean;
    }

    function buildDirQuickNav(activeKey) {
        const nav = document.createElement('div');
        nav.className = 'md3e-dir-nav-pills';
        const links = [
            { key: 'home', label: '全部作品', href: 'https://japaneseasmr.com/' },
            { key: 'cv', label: 'CV 声优', href: 'https://japaneseasmr.com/cv/' },
            { key: 'circles', label: '社团', href: 'https://japaneseasmr.com/circles/' },
            { key: 'tags', label: 'Tags 标签', href: 'https://japaneseasmr.com/tags/' }
        ];
        links.forEach((it) => {
            const a = document.createElement('a');
            a.className = 'md3e-filter-chip' + (it.key === activeKey ? ' is-selected' : '');
            a.href = it.href;
            a.textContent = it.label;
            attachRipple(a);
            nav.appendChild(a);
        });
        return nav;
    }

    function enhanceMonthlyArchives(entryContent) {
        if (!entryContent || entryContent.querySelector('.md3e-monthly-card')) return;
        const h3s = Array.from(entryContent.querySelectorAll('h3'));
        const heading = h3s.find(h => /Monthly\s+Archives/i.test(h.textContent || ''));
        if (!heading) return;

        const items = [];
        const legacyEls = [heading];
        const prev = heading.previousElementSibling;
        if (prev && prev.tagName === 'HR') legacyEls.push(prev);

        let cur = heading.nextElementSibling;
        while (cur) {
            if (cur.tagName === 'LI') {
                const a = cur.querySelector('a');
                if (a) {
                    const labelRaw = a.textContent.trim();
                    const fullText = cur.textContent.trim();
                    const cntMatch = fullText.match(/\((\d+)\)\s*$/);
                    const count = cntMatch ? parseInt(cntMatch[1], 10) : 0;
                    const fmt = formatMonthArchiveLabel(labelRaw);
                    items.push({
                        href: a.getAttribute('href') || '#',
                        zh: fmt.zh,
                        raw: fmt.raw,
                        count
                    });
                }
                legacyEls.push(cur);
            } else if (cur.tagName === 'H3' || cur.classList.contains('tag-groups-cloud')) {
                break;
            }
            cur = cur.nextElementSibling;
        }

        if (!items.length) return;

        const card = document.createElement('section');
        card.className = 'md3e-monthly-card';
        card.innerHTML = `
            <div class="md3e-monthly-header">
                <h2 class="md3e-monthly-title">${ICONS.calendar}<span>按月归档 · Monthly Archives</span></h2>
                <span class="md3e-dir-stats">${items.length} 个月份</span>
            </div>
            <div class="md3e-monthly-grid"></div>
        `;
        const grid = card.querySelector('.md3e-monthly-grid');
        items.forEach((it) => {
            const a = document.createElement('a');
            a.className = 'md3e-monthly-chip';
            a.href = it.href;
            a.innerHTML = `
                <span class="md3e-monthly-label">
                    <span class="md3e-monthly-main"></span>
                    ${it.raw ? '<span class="md3e-monthly-sub"></span>' : ''}
                </span>
                ${it.count > 0 ? `<span class="md3e-monthly-count">${it.count}</span>` : ''}
            `;
            a.querySelector('.md3e-monthly-main').textContent = it.zh;
            const subEl = a.querySelector('.md3e-monthly-sub');
            if (subEl) subEl.textContent = it.raw;
            attachRipple(a);
            grid.appendChild(a);
        });

        heading.parentNode.insertBefore(card, heading);
        legacyEls.forEach(el => el.classList.add('md3e-legacy-hidden'));
    }

    function enhanceTagsAccordionPage(entryContent, accordionCloud) {
        if (!entryContent || !accordionCloud || accordionCloud.dataset.md3eTagsEnhanced === '1') return;
        accordionCloud.dataset.md3eTagsEnhanced = '1';

        const colWrapper = entryContent.closest('.site-column-wrapper');
        const legacyTitle = colWrapper ? colWrapper.querySelector(':scope > h1.page-title') : null;
        if (legacyTitle) legacyTitle.classList.add('md3e-legacy-hidden');

        const seenHrefs = new Set();
        const groups = [];
        const headers = Array.from(accordionCloud.querySelectorAll(':scope > h3.ui-accordion-header'));

        headers.forEach((h3, idx) => {
            const panel = h3.nextElementSibling;
            if (!panel || !panel.classList.contains('ui-accordion-content')) return;
            const rawTitle = h3.textContent.trim();
            const shortTitle = localizeTagGroupTitle(rawTitle);
            const items = [];
            panel.querySelectorAll('.tag-groups-tag a').forEach((a) => {
                const label = (a.querySelector('.tag-groups-label') || a).textContent.trim();
                const href = a.getAttribute('href') || '#';
                const titleAttr = a.getAttribute('title') || '';
                const cntMatch = titleAttr.match(/\((\d+)\)\s*$/);
                const count = cntMatch ? parseInt(cntMatch[1], 10) : 0;
                seenHrefs.add(href);
                items.push({
                    label,
                    lower: label.toLowerCase(),
                    href,
                    count,
                    title: titleAttr,
                    groupIdx: idx,
                    groupLabel: shortTitle
                });
            });
            if (items.length) {
                groups.push({ id: `g${idx}`, rawTitle, shortTitle, items });
            }
        });

        // Merge any unique tags from additional alphabet/kana tab clouds into "Other"
        const extraItems = [];
        entryContent.querySelectorAll('.tag-groups-cloud').forEach((cloudEl) => {
            if (cloudEl !== accordionCloud) {
                cloudEl.querySelectorAll('.tag-groups-tag a').forEach((a) => {
                    const href = a.getAttribute('href') || '#';
                    if (seenHrefs.has(href)) return;
                    seenHrefs.add(href);
                    const label = (a.querySelector('.tag-groups-label') || a).textContent.trim();
                    const titleAttr = a.getAttribute('title') || '';
                    const cntMatch = titleAttr.match(/\((\d+)\)\s*$/);
                    const count = cntMatch ? parseInt(cntMatch[1], 10) : 0;
                    extraItems.push({
                        label,
                        lower: label.toLowerCase(),
                        href,
                        count,
                        title: titleAttr,
                        groupIdx: groups.length - 1,
                        groupLabel: '其他'
                    });
                });
            }
            cloudEl.classList.add('md3e-legacy-hidden');
        });
        entryContent.querySelectorAll(':scope > hr').forEach(hr => hr.classList.add('md3e-legacy-hidden'));

        if (extraItems.length && groups.length) {
            const otherGroup = groups.find(g => g.shortTitle === '其他') || groups[groups.length - 1];
            extraItems.forEach((it) => {
                it.groupLabel = otherGroup.shortTitle;
                otherGroup.items.push(it);
            });
        }

        const allItems = groups.flatMap(g => g.items);

        const controls = document.createElement('section');
        controls.className = 'md3e-dir-controls';
        controls.innerHTML = `
            <div class="md3e-dir-top">
                <div class="md3e-dir-title-wrap">
                    <h1 class="md3e-dir-title">Tags · 标签索引</h1>
                    <span class="md3e-dir-stats" id="md3e-dir-stats">共 ${allItems.length} 项</span>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                    <div class="md3e-connected-group" aria-label="排序方式">
                        <button type="button" class="md3e-seg-btn is-active" data-tags-sort="count">按作品数 ↓</button>
                        <button type="button" class="md3e-seg-btn" data-tags-sort="alpha">默认 A–Z</button>
                    </div>
                    <div class="md3e-connected-group" aria-label="展示模式">
                        <button type="button" class="md3e-seg-btn is-active" data-tags-view="grouped">按分类</button>
                        <button type="button" class="md3e-seg-btn" data-tags-view="flat">平铺</button>
                    </div>
                </div>
            </div>
            <div class="md3e-dir-search-row">
                <div class="md3e-dir-input-box">
                    ${ICONS.search}
                    <input type="text" class="md3e-dir-input" id="md3e-dir-filter" placeholder="实时筛选标签（支持英文 / 日文 / 假名 / 中文释义）..." autocomplete="off" />
                    <button type="button" class="md3e-search-clear" id="md3e-dir-clear" aria-label="清除筛选">${ICONS.close}</button>
                </div>
            </div>
            <div class="md3e-dir-index-strip" id="md3e-tags-cats"></div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
                <div class="md3e-dir-tip">多标签组合：URL 添加 <code>+</code> 匹配多项，<code>-</code> 排除某项（例：<code>Binaural -2020</code>）</div>
            </div>
        `;
        const navRow = controls.lastElementChild;
        navRow.appendChild(buildDirQuickNav('tags'));

        const stage = document.createElement('div');
        stage.className = 'md3e-tags-stage';

        entryContent.insertBefore(stage, entryContent.firstChild);
        entryContent.insertBefore(controls, stage);

        const catStrip = controls.querySelector('#md3e-tags-cats');
        const catButtons = [
            { id: 'ALL', label: `全部分类 (${groups.length})` },
            { id: 'HOT', label: '热门 (500+)' },
            ...groups.map(g => ({ id: g.id, label: `${g.shortTitle} (${g.items.length})` }))
        ];
        catButtons.forEach((c) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'md3e-dir-idx-chip' + (c.id === 'ALL' ? ' is-selected' : '');
            btn.dataset.catId = c.id;
            btn.textContent = c.label;
            catStrip.appendChild(btn);
        });

        const tagState = {
            query: '',
            sort: 'count',
            view: 'grouped',
            cat: 'ALL',
            limit: 240,
            collapsed: new Set()
        };

        const createTagChip = (it) => {
            const a = document.createElement('a');
            a.className = 'md3e-dir-chip' + (it.count >= 500 ? ' is-hot' : '');
            a.href = it.href;
            if (it.title) a.title = it.title;
            const nameSpan = document.createElement('span');
            nameSpan.textContent = it.label;
            a.appendChild(nameSpan);
            if (it.count > 0) {
                const cnt = document.createElement('span');
                cnt.className = 'md3e-dir-count';
                cnt.textContent = String(it.count);
                a.appendChild(cnt);
            }
            return a;
        };

        const sortList = (arr) => {
            if (tagState.sort === 'count') {
                return arr.slice().sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
            }
            return arr.slice().sort((a, b) => a.label.localeCompare(b.label));
        };

        const renderTags = (resetLimit) => {
            if (resetLimit) tagState.limit = 240;
            const statsEl = controls.querySelector('#md3e-dir-stats');
            const isGrouped = tagState.view === 'grouped' && !tagState.query && tagState.cat === 'ALL';

            stage.innerHTML = '';

            if (isGrouped) {
                statsEl.textContent = `共 ${allItems.length} 项 · ${groups.length} 分类`;
                const listWrap = document.createElement('div');
                listWrap.className = 'md3e-tags-groups-list';

                groups.forEach((g) => {
                    const card = document.createElement('section');
                    card.className = 'md3e-tag-group-card' + (tagState.collapsed.has(g.id) ? ' is-collapsed' : '');

                    const head = document.createElement('button');
                    head.type = 'button';
                    head.className = 'md3e-tag-group-head';
                    head.innerHTML = `
                        <span class="md3e-tag-group-head-left">
                            <span class="md3e-tag-group-title"></span>
                            ${g.shortTitle !== g.rawTitle ? '<span class="md3e-tag-group-sub"></span>' : ''}
                            <span class="md3e-tag-group-badge">${g.items.length}</span>
                        </span>
                        <svg class="md3e-tag-group-chevron" viewBox="0 0 24 24"><path d="M12 14.975q-.2 0-.375-.062T11.3 14.7l-4.6-4.6q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l3.9 3.9l3.9-3.9q.275-.275.7-.275t.7.275t.275.7t-.275.7l-4.6 4.6q-.15.15-.325.213t-.375.062"/></svg>
                    `;
                    head.querySelector('.md3e-tag-group-title').textContent = g.shortTitle;
                    const sub = head.querySelector('.md3e-tag-group-sub');
                    if (sub) sub.textContent = g.rawTitle;
                    head.addEventListener('click', () => {
                        if (tagState.collapsed.has(g.id)) tagState.collapsed.delete(g.id);
                        else tagState.collapsed.add(g.id);
                        card.classList.toggle('is-collapsed', tagState.collapsed.has(g.id));
                    });

                    const body = document.createElement('div');
                    body.className = 'md3e-tag-group-body';
                    const grid = document.createElement('div');
                    grid.className = 'md3e-dir-grid';
                    sortList(g.items).forEach(it => grid.appendChild(createTagChip(it)));
                    body.appendChild(grid);

                    card.appendChild(head);
                    card.appendChild(body);
                    listWrap.appendChild(card);
                });

                stage.appendChild(listWrap);
                return;
            }

            // Flat or filtered view
            let filtered = allItems;
            if (tagState.cat === 'HOT') {
                filtered = filtered.filter(it => it.count >= 500);
            } else if (tagState.cat !== 'ALL') {
                const grp = groups.find(g => g.id === tagState.cat);
                filtered = grp ? grp.items : [];
            }
            if (tagState.query) {
                const q = tagState.query.toLowerCase();
                filtered = filtered.filter(it => it.lower.includes(q));
            }
            filtered = sortList(filtered);

            statsEl.textContent = filtered.length === allItems.length
                ? `共 ${allItems.length} 项`
                : `显示 ${filtered.length} / 共 ${allItems.length} 项`;

            const panel = document.createElement('div');
            panel.className = 'md3e-tags-flat-panel';
            const slice = filtered.slice(0, tagState.limit);
            const grid = document.createElement('div');
            grid.className = 'md3e-dir-grid';
            slice.forEach(it => grid.appendChild(createTagChip(it)));
            panel.appendChild(grid);

            if (filtered.length > slice.length) {
                const moreBar = document.createElement('div');
                moreBar.className = 'md3e-dir-more-bar';
                const moreBtn = document.createElement('button');
                moreBtn.type = 'button';
                moreBtn.className = 'md3e-action-chip';
                moreBtn.textContent = `加载更多 (+${Math.min(240, filtered.length - slice.length)})`;
                moreBtn.addEventListener('click', () => {
                    tagState.limit += 240;
                    renderTags(false);
                });
                const allBtn = document.createElement('button');
                allBtn.type = 'button';
                allBtn.className = 'md3e-action-chip';
                allBtn.textContent = `显示全部 (${filtered.length})`;
                allBtn.addEventListener('click', () => {
                    tagState.limit = filtered.length;
                    renderTags(false);
                });
                moreBar.appendChild(moreBtn);
                moreBar.appendChild(allBtn);
                panel.appendChild(moreBar);
            } else if (!slice.length) {
                const empty = document.createElement('div');
                empty.style.cssText = 'text-align:center;padding:32px;color:var(--md-sys-color-on-surface-variant);font-weight:600;';
                empty.textContent = '没有找到匹配的标签';
                panel.appendChild(empty);
            }

            stage.appendChild(panel);
        };

        const filterInput = controls.querySelector('#md3e-dir-filter');
        const clearBtn = controls.querySelector('#md3e-dir-clear');
        let debounceTimer = null;
        filterInput.addEventListener('input', () => {
            clearBtn.classList.toggle('visible', filterInput.value.trim().length > 0);
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                tagState.query = filterInput.value.trim();
                renderTags(true);
            }, 120);
        });
        clearBtn.addEventListener('click', () => {
            filterInput.value = '';
            clearBtn.classList.remove('visible');
            tagState.query = '';
            renderTags(true);
            filterInput.focus();
        });

        controls.querySelectorAll('[data-tags-sort]').forEach((btn) => {
            attachRipple(btn);
            btn.addEventListener('click', () => {
                controls.querySelectorAll('[data-tags-sort]').forEach(b => b.classList.remove('is-active'));
                btn.classList.add('is-active');
                tagState.sort = btn.dataset.tagsSort;
                renderTags(true);
            });
        });

        controls.querySelectorAll('[data-tags-view]').forEach((btn) => {
            attachRipple(btn);
            btn.addEventListener('click', () => {
                controls.querySelectorAll('[data-tags-view]').forEach(b => b.classList.remove('is-active'));
                btn.classList.add('is-active');
                tagState.view = btn.dataset.tagsView;
                renderTags(true);
            });
        });

        catStrip.querySelectorAll('.md3e-dir-idx-chip').forEach((btn) => {
            btn.addEventListener('click', () => {
                catStrip.querySelectorAll('.md3e-dir-idx-chip').forEach(b => b.classList.remove('is-selected'));
                btn.classList.add('is-selected');
                tagState.cat = btn.dataset.catId;
                renderTags(true);
            });
        });

        renderTags(true);
    }

    function enhanceDirectoryPage() {
        const entryContent = document.querySelector('.entry-content');
        if (entryContent) {
            enhanceMonthlyArchives(entryContent);
            const accordionCloud = entryContent.querySelector('.tag-groups-cloud.ui-accordion');
            if (accordionCloud) {
                enhanceTagsAccordionPage(entryContent, accordionCloud);
                return;
            }
        }

        const cloud = document.querySelector('.tag-groups-cloud');
        if (!cloud || cloud.dataset.md3eDir === '1') return;
        cloud.dataset.md3eDir = '1';

        const panels = Array.from(cloud.querySelectorAll('.ui-tabs-panel'));
        if (!panels.length) return;

        const tabNav = cloud.querySelector('.ui-tabs-nav');
        if (tabNav && tabNav.querySelectorAll(':scope > li').length <= 1) {
            tabNav.classList.add('md3e-single-tab-nav');
        }

        // Parse each panel's tags into compact memory objects once
        const panelDataMap = new Map();
        panels.forEach((panel) => {
            const rawTags = Array.from(panel.querySelectorAll('.tag-groups-tag'));
            const items = rawTags.map((span) => {
                const a = span.querySelector('a');
                if (!a) return null;
                const label = (a.querySelector('.tag-groups-label') || a).textContent.trim();
                const titleAttr = a.getAttribute('title') || '';
                const countMatch = titleAttr.match(/\((\d+)\)\s*$/);
                const count = countMatch ? parseInt(countMatch[1], 10) : 0;
                return {
                    label,
                    lower: label.toLowerCase(),
                    href: a.getAttribute('href') || '#',
                    count,
                    bucket: getDirectoryBucket(label),
                    title: titleAttr
                };
            }).filter(Boolean);
            panelDataMap.set(panel, items);
        });

        const activeTabLink = cloud.querySelector('.ui-tabs-nav li.ui-tabs-active a') || cloud.querySelector('.ui-tabs-nav li a');
        const path = (window.location.pathname || '').toLowerCase();
        let dirHeading = activeTabLink ? activeTabLink.textContent.trim() : '索引目录';
        let activeKey = 'home';
        if (path.includes('/circles')) { dirHeading = 'Circles · 社团索引'; activeKey = 'circles'; }
        else if (path.includes('/cv')) { dirHeading = 'CV · 声优索引'; activeKey = 'cv'; }
        else if (path.includes('/tags')) { dirHeading = 'Tags · 标签索引'; activeKey = 'tags'; }

        // Build Control Card above .tag-groups-cloud
        const controls = document.createElement('section');
        controls.className = 'md3e-dir-controls';
        const indexBuckets = ['ALL', 'HOT', '0-9', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), 'OTHER'];
        const bucketLabels = { ALL: '全部', HOT: '热门 (20+)', '0-9': '0-9', OTHER: '日文 / 其他' };

        controls.innerHTML = `
            <div class="md3e-dir-top">
                <div class="md3e-dir-title-wrap">
                    <h1 class="md3e-dir-title">${dirHeading}</h1>
                    <span class="md3e-dir-stats" id="md3e-dir-stats">0 项</span>
                </div>
                <div class="md3e-connected-group" aria-label="排序方式">
                    <button type="button" class="md3e-seg-btn is-active" data-dir-sort="alpha">默认 A–Z</button>
                    <button type="button" class="md3e-seg-btn" data-dir-sort="count">按作品数 ↓</button>
                </div>
            </div>
            <div class="md3e-dir-search-row">
                <div class="md3e-dir-input-box">
                    ${ICONS.search}
                    <input type="text" class="md3e-dir-input" id="md3e-dir-filter" placeholder="实时筛选名称（支持英文 / 日文 / 假名）..." autocomplete="off" />
                    <button type="button" class="md3e-search-clear" id="md3e-dir-clear" aria-label="清除筛选">${ICONS.close}</button>
                </div>
            </div>
            <div class="md3e-dir-index-strip" id="md3e-dir-index"></div>
        `;
        controls.appendChild(buildDirQuickNav(activeKey));
        cloud.parentNode.insertBefore(controls, cloud);

        const idxStrip = controls.querySelector('#md3e-dir-index');
        indexBuckets.forEach((b) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'md3e-dir-idx-chip';
            if (b === 'ALL') btn.classList.add('is-selected');
            btn.dataset.bucket = b;
            btn.textContent = bucketLabels[b] || b;
            idxStrip.appendChild(btn);
        });

        let dirState = {
            query: '',
            sort: 'alpha',
            bucket: 'ALL',
            limit: 240
        };

        const getActivePanel = () => {
            return panels.find(p => p.getAttribute('aria-hidden') === 'false' && p.style.display !== 'none') || panels[0];
        };

        const renderPanel = (panel, resetLimit) => {
            if (!panel) return;
            if (resetLimit) dirState.limit = 240;
            const allItems = panelDataMap.get(panel) || [];

            let filtered = allItems;
            if (dirState.bucket === 'HOT') {
                filtered = filtered.filter(it => it.count >= 20);
            } else if (dirState.bucket !== 'ALL') {
                filtered = filtered.filter(it => it.bucket === dirState.bucket);
            }
            if (dirState.query) {
                const q = dirState.query.toLowerCase();
                filtered = filtered.filter(it => it.lower.includes(q));
            }
            if (dirState.sort === 'count') {
                filtered = filtered.slice().sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
            }

            const statsEl = controls.querySelector('#md3e-dir-stats');
            statsEl.textContent = filtered.length === allItems.length
                ? `共 ${allItems.length} 项`
                : `显示 ${filtered.length} / 共 ${allItems.length} 项`;

            const slice = filtered.slice(0, dirState.limit);
            const frag = document.createDocumentFragment();
            const grid = document.createElement('div');
            grid.className = 'md3e-dir-grid';

            slice.forEach((it) => {
                const a = document.createElement('a');
                a.className = 'md3e-dir-chip' + (it.count >= 30 ? ' is-hot' : '');
                a.href = it.href;
                if (it.title) a.title = it.title;
                const nameSpan = document.createElement('span');
                nameSpan.textContent = it.label;
                a.appendChild(nameSpan);
                if (it.count > 0) {
                    const cnt = document.createElement('span');
                    cnt.className = 'md3e-dir-count';
                    cnt.textContent = String(it.count);
                    a.appendChild(cnt);
                }
                grid.appendChild(a);
            });
            frag.appendChild(grid);

            if (filtered.length > slice.length) {
                const moreBar = document.createElement('div');
                moreBar.className = 'md3e-dir-more-bar';
                const moreBtn = document.createElement('button');
                moreBtn.type = 'button';
                moreBtn.className = 'md3e-action-chip';
                const remaining = filtered.length - slice.length;
                moreBtn.textContent = `加载更多 (+${Math.min(240, remaining)})`;
                moreBtn.addEventListener('click', () => {
                    dirState.limit += 240;
                    renderPanel(panel, false);
                });

                const allBtn = document.createElement('button');
                allBtn.type = 'button';
                allBtn.className = 'md3e-action-chip';
                allBtn.textContent = `显示全部 (${filtered.length})`;
                allBtn.addEventListener('click', () => {
                    dirState.limit = filtered.length;
                    renderPanel(panel, false);
                });

                moreBar.appendChild(moreBtn);
                moreBar.appendChild(allBtn);
                frag.appendChild(moreBar);
            } else if (!slice.length) {
                const empty = document.createElement('div');
                empty.style.cssText = 'text-align:center;padding:32px;color:var(--md-sys-color-on-surface-variant);font-weight:600;';
                empty.textContent = '没有找到匹配的条目';
                frag.appendChild(empty);
            }

            panel.innerHTML = '';
            panel.appendChild(frag);
        };

        // Wire Controls
        const filterInput = controls.querySelector('#md3e-dir-filter');
        const clearBtn = controls.querySelector('#md3e-dir-clear');
        let debounceTimer = null;
        filterInput.addEventListener('input', () => {
            clearBtn.classList.toggle('visible', filterInput.value.trim().length > 0);
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                dirState.query = filterInput.value.trim();
                renderPanel(getActivePanel(), true);
            }, 120);
        });
        clearBtn.addEventListener('click', () => {
            filterInput.value = '';
            clearBtn.classList.remove('visible');
            dirState.query = '';
            renderPanel(getActivePanel(), true);
            filterInput.focus();
        });

        controls.querySelectorAll('[data-dir-sort]').forEach((btn) => {
            attachRipple(btn);
            btn.addEventListener('click', () => {
                controls.querySelectorAll('[data-dir-sort]').forEach(b => b.classList.remove('is-active'));
                btn.classList.add('is-active');
                dirState.sort = btn.dataset.dirSort;
                renderPanel(getActivePanel(), true);
            });
        });

        idxStrip.querySelectorAll('.md3e-dir-idx-chip').forEach((btn) => {
            btn.addEventListener('click', () => {
                idxStrip.querySelectorAll('.md3e-dir-idx-chip').forEach(b => b.classList.remove('is-selected'));
                btn.classList.add('is-selected');
                dirState.bucket = btn.dataset.bucket;
                renderPanel(getActivePanel(), true);
            });
        });

        // Re-render when switching tabs on multi-tab pages (e.g. /tags/)
        cloud.querySelectorAll('.ui-tabs-nav a').forEach((tabA) => {
            tabA.addEventListener('click', () => {
                setTimeout(() => renderPanel(getActivePanel(), true), 50);
            });
        });

        // Initial render
        renderPanel(getActivePanel(), true);
    }

    // =========================================================================
    // 8. Single Post (Work Detail) MD3E Experience & Audio Player Hub
    // =========================================================================
    function enhanceSinglePostPage() {
        const isSingle = isDetailPage();
        if (!isSingle) return;

        const contentCol = document.querySelector('.site-column-content .site-column-wrapper');
        const entryContent = document.querySelector('.entry-content');
        if (!contentCol || !entryContent) return;

        const tagline = contentCol.querySelector(':scope > p.entry-tagline');
        const pageTitle = contentCol.querySelector(':scope > h1.page-title');
        const workTitleJp = document.getElementById('work_title_jp');
        const voiceActors = document.getElementById('voice_actors');

        const allEntryText = entryContent.textContent || '';
        const rjMatch = allEntryText.match(/\b([RBV]J\d{6,8})\b/i);
        const rjCode = rjMatch ? rjMatch[1].toUpperCase() : '';
        const postIdMatch = document.body.className.match(/postid-(\d+)/);
        const postKey = postIdMatch ? postIdMatch[1] : (rjCode || window.location.pathname);

        if (pageTitle && !document.querySelector('.md3e-hero-card')) {
            const hero = document.createElement('section');
            hero.className = 'md3e-hero-card';
            pageTitle.parentNode.insertBefore(hero, tagline || pageTitle);
            if (tagline) hero.appendChild(tagline);
            hero.appendChild(pageTitle);

            if (workTitleJp) {
                const sub = document.createElement('p');
                sub.className = 'md3e-hero-sub';
                sub.textContent = workTitleJp.textContent.trim();
                hero.appendChild(sub);
                workTitleJp.style.display = 'none';
            }

            const pills = document.createElement('div');
            pills.className = 'md3e-hero-pills';

            if (rjCode) {
                const rjBtn = document.createElement('button');
                rjBtn.type = 'button';
                rjBtn.className = 'md3e-action-chip';
                rjBtn.innerHTML = `${ICONS.copy}<span>${rjCode}</span>`;
                attachRipple(rjBtn);
                rjBtn.addEventListener('click', async () => {
                    const ok = await copyText(rjCode, rjCode);
                    if (ok) {
                        rjBtn.innerHTML = `${ICONS.check}<span>已复制 ${rjCode}</span>`;
                        setTimeout(() => {
                            rjBtn.innerHTML = `${ICONS.copy}<span>${rjCode}</span>`;
                        }, 1800);
                    }
                });
                pills.appendChild(rjBtn);

                const dlsiteA = document.createElement('a');
                dlsiteA.className = 'md3e-action-chip';
                dlsiteA.href = `https://www.dlsite.com/maniax/work/=/product_id/${rjCode}.html`;
                dlsiteA.target = '_blank';
                dlsiteA.rel = 'noopener noreferrer';
                dlsiteA.innerHTML = `${ICONS.openNew}<span>DLsite 详情</span>`;
                attachRipple(dlsiteA);
                pills.appendChild(dlsiteA);
            }

            if (voiceActors) {
                const cvChip = document.createElement('span');
                cvChip.className = 'md3e-action-chip';
                cvChip.innerHTML = `${ICONS.mic}<span></span>`;
                cvChip.querySelector('span').textContent = voiceActors.textContent.trim();
                pills.appendChild(cvChip);
                voiceActors.style.display = 'none';
            }

            entryContent.querySelectorAll(':scope > p').forEach((p) => {
                if (/^RJ Code:/i.test(p.textContent.trim())) {
                    p.style.display = 'none';
                }
            });

            hero.appendChild(pills);
        }

        setTimeout(() => {
            try { window.dispatchEvent(new Event('resize')); } catch (_) { /* ignore */ }
        }, 250);

        const selectId = document.getElementById('select-id');
        const cleanAudio = document.getElementById('cleanp_audio');
        const audioPlayer = document.getElementById('audioplayer');
        const dlLinks = document.getElementById('dl_links');

        if (selectId && (cleanAudio || audioPlayer) && !document.querySelector('.md3e-player-hub')) {
            const hub = document.createElement('section');
            hub.className = 'md3e-player-hub';
            selectId.parentNode.insertBefore(hub, selectId);
            hub.appendChild(selectId);
            if (cleanAudio) hub.appendChild(cleanAudio);
            if (audioPlayer) hub.appendChild(audioPlayer);
            if (dlLinks) {
                hub.appendChild(dlLinks);
                dlLinks.querySelectorAll('a').forEach((a) => {
                    if (!a.querySelector('svg')) {
                        a.innerHTML = `${ICONS.download}<span>${a.textContent.trim()}</span>`;
                    }
                    attachRipple(a);
                });
            }

            selectId.querySelectorAll('a.select-a').forEach(attachRipple);
            setupAudioControlsAndMiniPlayer(hub, postKey, pageTitle ? pageTitle.textContent.trim() : '');
        }

        enhanceDescriptions();

        const postTags = contentCol.querySelector('p.post-meta.post-tags');
        if (postTags) {
            const tagLinks = Array.from(postTags.querySelectorAll('a'));
            if (tagLinks.length > 14 && !postTags.querySelector('.md3e-tag-toggle')) {
                tagLinks.slice(14).forEach(a => a.classList.add('md3e-tag-hidden'));
                const toggleBtn = document.createElement('button');
                toggleBtn.type = 'button';
                toggleBtn.className = 'md3e-tag-toggle';
                let expanded = false;
                toggleBtn.textContent = `+${tagLinks.length - 14} 更多标签`;
                toggleBtn.addEventListener('click', () => {
                    expanded = !expanded;
                    tagLinks.slice(14).forEach(a => a.classList.toggle('md3e-tag-hidden', !expanded));
                    toggleBtn.textContent = expanded ? '收起标签' : `+${tagLinks.length - 14} 更多标签`;
                });
                postTags.appendChild(toggleBtn);
            }
        }

        const rightNav = contentCol.querySelector(':scope > .alignRightNav');
        const leftNav = contentCol.querySelector(':scope > .alignLeftNav');
        if ((rightNav || leftNav) && !contentCol.querySelector('.md3e-post-nav')) {
            const navWrap = document.createElement('div');
            navWrap.className = 'md3e-post-nav';
            const anchor = leftNav || rightNav;
            anchor.parentNode.insertBefore(navWrap, anchor);
            if (leftNav) {
                const la = leftNav.querySelector('a');
                if (la) la.textContent = '← 上一篇作品';
                navWrap.appendChild(leftNav);
            }
            if (rightNav) {
                const ra = rightNav.querySelector('a');
                if (ra) ra.textContent = '下一篇作品 →';
                navWrap.appendChild(rightNav);
            }
        }

        const randomLink = contentCol.querySelector('a[title="Random post"]');
        if (randomLink && !randomLink.closest('.md3e-random-card')) {
            const prevP = randomLink.previousElementSibling;
            const card = document.createElement('div');
            card.className = 'md3e-random-card';
            randomLink.parentNode.insertBefore(card, randomLink);
            card.appendChild(randomLink);
            const info = document.createElement('div');
            info.innerHTML = `<div style="font-weight:800;font-size:0.98rem;margin-bottom:4px;">随机推荐作品</div><div style="font-size:0.84rem;color:var(--md-sys-color-on-surface-variant);">点击封面探索另一部随机音声作品</div>`;
            const goBtn = document.createElement('a');
            goBtn.href = randomLink.href;
            goBtn.className = 'md3e-action-chip';
            goBtn.style.marginLeft = 'auto';
            goBtn.innerHTML = `${ICONS.sparkles}<span>手气不错</span>`;
            card.appendChild(info);
            card.appendChild(goBtn);
            if (prevP && /Random post/i.test(prevP.textContent)) prevP.style.display = 'none';
        }

        localizeCommentsArea();
        applyThemeAttributes();
    }

    function formatCommentDateLabel(text) {
        const clean = (text || '').trim();
        const months = {
            january: 1, jan: 1,
            february: 2, feb: 2,
            march: 3, mar: 3,
            april: 4, apr: 4,
            may: 5,
            june: 6, jun: 6,
            july: 7, jul: 7,
            august: 8, aug: 8,
            september: 9, sep: 9, sept: 9,
            october: 10, oct: 10,
            november: 11, nov: 11,
            december: 12, dec: 12
        };
        const m = clean.match(/^([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})(?:\s+at\s+(\d{1,2}:\d{2}(?:\s*[ap]m)?))?$/i);
        if (m && months[m[1].toLowerCase()]) {
            const monthNum = months[m[1].toLowerCase()];
            const dayNum = parseInt(m[2], 10);
            const timePart = m[4] ? ` ${m[4].trim()}` : '';
            return `${m[3]}年${monthNum}月${dayNum}日${timePart}`;
        }
        return clean;
    }

    function localizeCommentsArea() {
        const commentsRoot = document.querySelector('#ilovewp-comments, .comments-area');
        if (!commentsRoot) return;

        const cancelLink = commentsRoot.querySelector('#cancel-comment-reply-link');
        if (cancelLink && /^cancel reply$/i.test((cancelLink.textContent || '').trim())) {
            cancelLink.textContent = '取消回复';
        }

        const replyTitle = commentsRoot.querySelector('#reply-title');
        if (replyTitle) {
            replyTitle.childNodes.forEach((node) => {
                if (node.nodeType === Node.TEXT_NODE) {
                    const txt = node.textContent.trim();
                    const m = txt.match(/^Leave a Reply(?:\s+to\s+(.+))?$/i);
                    if (m) {
                        node.textContent = m[1] ? `回复 ${m[1]} ` : '发表评论 ';
                    }
                }
            });
        }

        const commentLabel = commentsRoot.querySelector('#commentform label[for="comment"]');
        if (commentLabel && /^comment$/i.test((commentLabel.textContent || '').trim())) {
            commentLabel.textContent = '评论内容';
        }

        const commentTextarea = commentsRoot.querySelector('#commentform textarea#comment');
        if (commentTextarea) {
            const ph = (commentTextarea.getAttribute('placeholder') || '').trim();
            if (/^your comment will be published after moderation\.?$/i.test(ph)) {
                commentTextarea.setAttribute('placeholder', '您的评论将在审核后发布');
            }
        }

        const authorLabel = commentsRoot.querySelector('#commentform label[for="author"]');
        if (authorLabel && /^name$/i.test((authorLabel.textContent || '').trim())) {
            authorLabel.textContent = '昵称';
        }

        const submitBtn = commentsRoot.querySelector('#commentform input[type="submit"], #commentform #submit');
        if (submitBtn && /^post comment$/i.test((submitBtn.value || '').trim())) {
            submitBtn.value = '发表评论';
        }

        const commentsTitle = commentsRoot.querySelector('.comments-title');
        if (commentsTitle) {
            const rawTitle = (commentsTitle.textContent || '').trim();
            const countMatch = rawTitle.match(/^(\d+)\s+comments?$/i);
            const thoughtMatch = rawTitle.match(/^(\d+|one)\s+thoughts?\s+on/i);
            if (countMatch) {
                commentsTitle.textContent = `${countMatch[1]} 条评论`;
            } else if (/^(no comments|0 comments)$/i.test(rawTitle)) {
                commentsTitle.textContent = '暂无评论';
            } else if (thoughtMatch) {
                const n = thoughtMatch[1].toLowerCase() === 'one' ? '1' : thoughtMatch[1];
                commentsTitle.textContent = `${n} 条评论`;
            }
        }

        commentsRoot.querySelectorAll('.comment-metadata time, .comment-meta time').forEach((timeEl) => {
            const formatted = formatCommentDateLabel(timeEl.textContent);
            if (formatted && timeEl.textContent.trim() !== formatted) {
                timeEl.textContent = formatted;
            }
        });

        commentsRoot.querySelectorAll('.comment-reply-link, .reply a').forEach((replyEl) => {
            if (/^reply$/i.test((replyEl.textContent || '').trim())) {
                replyEl.textContent = '回复';
            }
            const aria = (replyEl.getAttribute('aria-label') || '').trim();
            if (/^reply to\s+/i.test(aria)) {
                replyEl.setAttribute('aria-label', aria.replace(/^reply to\s+/i, '回复 '));
            }
        });

        commentsRoot.querySelectorAll('.comment-awaiting-moderation').forEach((modEl) => {
            if (/awaiting moderation/i.test(modEl.textContent || '')) {
                modEl.textContent = '您的评论正在等待审核。';
            }
        });

        const navScreenText = commentsRoot.querySelector('.comment-navigation .screen-reader-text');
        if (navScreenText && /^comment navigation$/i.test((navScreenText.textContent || '').trim())) {
            navScreenText.textContent = '评论分页导航';
        }
        const prevPage = commentsRoot.querySelector('.comments-navigation a.prev');
        if (prevPage && /previous/i.test(prevPage.textContent || '')) {
            prevPage.textContent = '« 上一页';
        }
        const nextPage = commentsRoot.querySelector('.comments-navigation a.next');
        if (nextPage && /next/i.test(nextPage.textContent || '')) {
            nextPage.textContent = '下一页 »';
        }
    }

    function setupAudioControlsAndMiniPlayer(hub, postKey, workTitle) {
        const cleanAudio = document.getElementById('cleanp_audio');
        const audioPlayer = document.getElementById('audioplayer');
        const cleanVideo = cleanAudio ? cleanAudio.querySelector('video') : null;
        const basicAudio = document.getElementById('audio');
        const mediaEls = [cleanVideo, basicAudio].filter(Boolean);
        if (!mediaEls.length) return;

        function getActiveMedia() {
            if (audioPlayer && audioPlayer.style.display !== 'none' && basicAudio) return basicAudio;
            return cleanVideo || basicAudio;
        }

        const bar = document.createElement('div');
        bar.className = 'md3e-audio-controls';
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
        const dlLinks = document.getElementById('dl_links');
        if (dlLinks) hub.insertBefore(bar, dlLinks);
        else hub.appendChild(bar);
        bar.querySelectorAll('button').forEach(attachRipple);

        const mini = document.createElement('div');
        mini.id = 'md3e-mini-player';
        const coverSrc = findPrimaryCoverSrc();
        mini.innerHTML = `
            ${coverSrc ? `<img class="md3e-mini-thumb" src="${coverSrc}" alt="">` : ''}
            <div class="md3e-mini-info">
                <div class="md3e-mini-title" id="md3e-mini-title"></div>
                <div class="md3e-mini-progress-track"><div class="md3e-mini-progress-fill" id="md3e-mini-fill"></div></div>
            </div>
            <button type="button" class="md3e-seek-btn" data-mini-seek="-10">-10s</button>
            <button type="button" class="md3e-play-morph-btn" id="md3e-mini-play" style="width:40px;height:40px;">${ICONS.play}</button>
            <button type="button" class="md3e-seek-btn" data-mini-seek="10">+10s</button>
            <button type="button" class="md3e-icon-btn" id="md3e-mini-back" title="回到播放器">${ICONS.arrowUp}</button>
        `;
        document.body.appendChild(mini);
        mini.querySelector('#md3e-mini-title').textContent = workTitle || '正在播放';

        const playBtn = bar.querySelector('#md3e-play-toggle');
        const miniPlayBtn = mini.querySelector('#md3e-mini-play');
        const speedBtn = bar.querySelector('#md3e-speed-btn');
        const timerBtn = bar.querySelector('#md3e-timer-btn');
        const abBtn = bar.querySelector('#md3e-ab-btn');
        const miniFill = mini.querySelector('#md3e-mini-fill');
        const miniTitle = mini.querySelector('#md3e-mini-title');

        const togglePlay = () => {
            const m = getActiveMedia();
            if (!m) return;
            if (m.paused) m.play().catch(() => {});
            else m.pause();
        };
        const seekBy = (delta) => {
            const m = getActiveMedia();
            if (!m) return;
            m.currentTime = Math.max(0, (m.currentTime || 0) + delta);
        };

        playBtn.addEventListener('click', togglePlay);
        miniPlayBtn.addEventListener('click', togglePlay);
        bar.querySelectorAll('[data-seek]').forEach((b) => {
            b.addEventListener('click', () => seekBy(Number(b.dataset.seek)));
        });
        mini.querySelectorAll('[data-mini-seek]').forEach((b) => {
            b.addEventListener('click', () => seekBy(Number(b.dataset.miniSeek)));
        });
        mini.querySelector('#md3e-mini-back').addEventListener('click', () => {
            hub.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });

        const speeds = [1.0, 1.25, 1.5, 2.0, 0.75];
        let speedIdx = 0;
        speedBtn.addEventListener('click', () => {
            speedIdx = (speedIdx + 1) % speeds.length;
            const rate = speeds[speedIdx];
            mediaEls.forEach(m => { m.playbackRate = rate; });
            speedBtn.querySelector('span').textContent = `${rate}x`;
            speedBtn.classList.toggle('is-active', rate !== 1.0);
        });

        const timerMinutes = [0, 15, 30, 45, 60];
        let timerIdx = 0;
        let sleepRemaining = 0;
        let sleepInterval = null;
        timerBtn.addEventListener('click', () => {
            timerIdx = (timerIdx + 1) % timerMinutes.length;
            const mins = timerMinutes[timerIdx];
            clearInterval(sleepInterval);
            if (mins === 0) {
                sleepRemaining = 0;
                timerBtn.classList.remove('is-active');
                timerBtn.querySelector('span').textContent = '定时: 关';
                showSnackbar('睡眠定时已关闭');
                return;
            }
            sleepRemaining = mins * 60;
            timerBtn.classList.add('is-active');
            timerBtn.querySelector('span').textContent = formatTime(sleepRemaining);
            showSnackbar(`睡眠定时已设为 ${mins} 分钟`);
            sleepInterval = setInterval(() => {
                sleepRemaining -= 1;
                if (sleepRemaining <= 0) {
                    clearInterval(sleepInterval);
                    timerIdx = 0;
                    timerBtn.classList.remove('is-active');
                    timerBtn.querySelector('span').textContent = '定时: 关';
                    mediaEls.forEach(m => { if (!m.paused) m.pause(); });
                    showSnackbar('睡眠定时结束，已自动暂停播放');
                } else {
                    timerBtn.querySelector('span').textContent = formatTime(sleepRemaining);
                }
            }, 1000);
        });

        let abA = null;
        let abB = null;
        abBtn.addEventListener('click', () => {
            const m = getActiveMedia();
            if (!m) return;
            if (abA === null) {
                abA = m.currentTime || 0;
                abBtn.classList.add('is-active');
                abBtn.querySelector('span').textContent = `A ${formatTime(abA)} → B?`;
            } else if (abB === null) {
                const now = m.currentTime || 0;
                if (now <= abA + 0.5) {
                    showSnackbar('B 点时间必须晚于 A 点');
                    return;
                }
                abB = now;
                abBtn.querySelector('span').textContent = `${formatTime(abA)}–${formatTime(abB)}`;
                showSnackbar(`A-B 循环已开启 (${formatTime(abA)} - ${formatTime(abB)})`);
            } else {
                abA = null;
                abB = null;
                abBtn.classList.remove('is-active');
                abBtn.querySelector('span').textContent = 'A-B 循环';
                showSnackbar('A-B 循环已取消');
            }
        });

        const chapterTables = ['#plyr-chapter-playlist', '#basic-chapter-playlist']
            .map(sel => document.querySelector(sel))
            .filter(Boolean);

        const parseChapters = (table) => {
            const rows = Array.from(table.querySelectorAll('tr')).slice(1);
            return rows.map((tr) => {
                const link = tr.querySelector('td.chapter_title a[data-value]') || tr.querySelector('td a[data-value]');
                return {
                    tr,
                    link,
                    time: link ? Number(link.getAttribute('data-value')) : NaN,
                    title: link ? link.textContent.trim() : ''
                };
            }).filter(c => Number.isFinite(c.time));
        };

        chapterTables.forEach((table) => {
            const chapters = parseChapters(table);
            chapters.forEach((ch) => {
                ch.tr.addEventListener('click', (e) => {
                    const m = getActiveMedia();
                    if (e.target.tagName !== 'A' && ch.link) {
                        ch.link.click();
                    }
                    if (m && settings.autoPlayOnChapter && m.paused) {
                        setTimeout(() => m.play().catch(() => {}), 80);
                    }
                });
            });
        });

        let lastSavedSec = 0;
        const syncPlayUI = () => {
            const m = getActiveMedia();
            const playing = m && !m.paused;
            playBtn.classList.toggle('is-playing', !!playing);
            playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
            miniPlayBtn.classList.toggle('is-playing', !!playing);
            miniPlayBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
        };

        const updateChaptersAndProgress = (m) => {
            const cur = m.currentTime || 0;
            const dur = m.duration || 0;
            if (dur > 0) {
                miniFill.style.width = `${Math.min(100, (cur / dur) * 100)}%`;
            }

            if (abA !== null && abB !== null && cur >= abB) {
                m.currentTime = abA;
            }

            let activeTitle = workTitle;
            chapterTables.forEach((table) => {
                const chapters = parseChapters(table);
                let activeIdx = -1;
                for (let i = 0; i < chapters.length; i++) {
                    if (cur >= chapters[i].time) activeIdx = i;
                }
                chapters.forEach((ch, idx) => {
                    const isCur = idx === activeIdx;
                    ch.tr.classList.toggle('md3e-chapter-active', isCur);
                    if (isCur) {
                        activeTitle = `${ch.title} · ${workTitle}`;
                    }
                    const eq = ch.tr.querySelector('.md3e-eq');
                    if (isCur && !m.paused && !eq && ch.link) {
                        const eqEl = document.createElement('span');
                        eqEl.className = 'md3e-eq';
                        eqEl.innerHTML = '<span></span><span></span><span></span>';
                        ch.link.appendChild(eqEl);
                    } else if ((!isCur || m.paused) && eq) {
                        eq.remove();
                    }
                });
            });
            miniTitle.textContent = activeTitle;

            if (cur > 15 && (!dur || cur < dur - 15) && Math.abs(cur - lastSavedSec) >= 5) {
                lastSavedSec = cur;
                store.set('progress_' + postKey, { time: Math.floor(cur), updated: Date.now() });
            }
        };

        mediaEls.forEach((m) => {
            m.addEventListener('play', syncPlayUI);
            m.addEventListener('pause', syncPlayUI);
            m.addEventListener('timeupdate', () => updateChaptersAndProgress(m));
        });

        const saved = store.get('progress_' + postKey, null);
        if (saved && saved.time > 15) {
            setTimeout(() => {
                showSnackbar(`上次听到 ${formatTime(saved.time)}`, '继续播放', () => {
                    const m = getActiveMedia();
                    if (m) {
                        m.currentTime = saved.time;
                        m.play().catch(() => {});
                    }
                }, 7000);
            }, 900);
        }

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    const m = getActiveMedia();
                    const hasStarted = m && (m.currentTime > 0 || !m.paused);
                    mini.classList.toggle('visible', !entry.isIntersecting && !!hasStarted);
                });
            }, { threshold: 0.05 });
            io.observe(hub);
        }

        window.__md3ePlayerCtrl = {
            togglePlay,
            seekBy,
            toggleMute: () => {
                const m = getActiveMedia();
                if (m) {
                    m.muted = !m.muted;
                    showSnackbar(m.muted ? '已静音' : '已取消静音');
                }
            },
            stepChapter: (dir) => {
                const m = getActiveMedia();
                const visibleTable = chapterTables.find(t => t.offsetParent !== null) || chapterTables[0];
                if (!m || !visibleTable) return;
                const chapters = parseChapters(visibleTable);
                if (!chapters.length) return;
                const cur = m.currentTime || 0;
                let idx = 0;
                for (let i = 0; i < chapters.length; i++) {
                    if (cur >= chapters[i].time) idx = i;
                }
                const nextIdx = Math.max(0, Math.min(chapters.length - 1, idx + dir));
                if (chapters[nextIdx].link) chapters[nextIdx].link.click();
                if (settings.autoPlayOnChapter && m.paused) m.play().catch(() => {});
            }
        };
    }

    function enhanceDescriptions() {
        ['#jp-desc', '#englishDesc'].forEach((sel) => {
            const box = document.querySelector(sel);
            if (!box) return;
            promoteLazyImages(box);

            box.querySelectorAll('a:not([href])').forEach((a) => {
                const txt = a.textContent.trim();
                if (/^https?:\/\//i.test(txt)) {
                    a.setAttribute('href', txt);
                    a.setAttribute('target', '_blank');
                    a.setAttribute('rel', 'noopener noreferrer');
                }
            });

            box.querySelectorAll('img').forEach((img) => {
                img.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const src = img.getAttribute('data-src') || img.getAttribute('src');
                    if (src) openLightbox(src);
                });
            });
        });
    }

    function openLightbox(src) {
        let lb = document.getElementById('md3e-lightbox');
        if (!lb) {
            lb = document.createElement('div');
            lb.id = 'md3e-lightbox';
            lb.innerHTML = `<button type="button" id="md3e-lightbox-close" aria-label="关闭大图">${ICONS.close}</button><img src="" alt="Preview" />`;
            lb.addEventListener('click', (e) => {
                if (e.target === lb || e.target.closest('#md3e-lightbox-close')) {
                    lb.classList.remove('open');
                    setOverlayScrollLock(false);
                }
            });
            document.body.appendChild(lb);
        }
        lb.querySelector('img').src = src;
        lb.classList.add('open');
        setOverlayScrollLock(true);
    }

    // =========================================================================
    // 9. Expandable FAB Menu, Split-Scope Settings Sheet & Shortcuts
    // =========================================================================
    let activeSettingsTab = isDetailPage() ? 'detail' : 'global';

    function buildFabAndSettings() {
        if (document.getElementById('md3e-fab-group')) return;

        const fabGroup = document.createElement('div');
        fabGroup.id = 'md3e-fab-group';
        fabGroup.innerHTML = `
            <div class="md3e-fab-items">
                <button type="button" class="md3e-fab-mini" id="md3e-fab-top">${ICONS.arrowUp}<span>回到顶部</span></button>
                <button type="button" class="md3e-fab-mini" id="md3e-fab-mode">${ICONS.moon}<span>切换深浅色</span></button>
                <button type="button" class="md3e-fab-mini" id="md3e-fab-settings">${ICONS.palette}<span>主题设置</span></button>
            </div>
            <button type="button" class="md3e-fab-main" id="md3e-fab-main" aria-label="快捷工具菜单">${ICONS.plus}</button>
        `;
        document.body.appendChild(fabGroup);

        const mainFab = fabGroup.querySelector('#md3e-fab-main');
        attachRipple(mainFab);
        mainFab.addEventListener('click', (e) => {
            e.stopPropagation();
            fabGroup.classList.toggle('open');
        });
        fabGroup.querySelector('#md3e-fab-top').addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            fabGroup.classList.remove('open');
        });
        fabGroup.querySelector('#md3e-fab-mode').addEventListener('click', () => {
            toggleCurrentScopeColorMode();
            fabGroup.classList.remove('open');
        });
        fabGroup.querySelector('#md3e-fab-settings').addEventListener('click', () => {
            fabGroup.classList.remove('open');
            openSettingsSheet();
        });

        ensureScrim();
        settingsSheetEl = document.createElement('aside');
        settingsSheetEl.id = 'md3e-settings-sheet';
        settingsSheetEl.setAttribute('aria-label', 'MD3E 主题设置');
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
                    <div class="md3e-connected-group" style="width:100%;">
                        <button type="button" class="md3e-seg-btn" style="flex:1;" data-md3e-scope-tab="global">总体页面</button>
                        <button type="button" class="md3e-seg-btn" style="flex:1;" data-md3e-scope-tab="detail">作品详情页</button>
                    </div>
                </div>

                <!-- Global Theme Panel -->
                <div class="md3e-palette-panel" id="md3e-panel-global">
                    <div>
                        <div class="md3e-setting-label">总体外观模式</div>
                        <div class="md3e-connected-group" style="width:100%;">
                            <button type="button" class="md3e-seg-btn" style="flex:1;" data-md3e-global-mode="auto">跟随系统</button>
                            <button type="button" class="md3e-seg-btn" style="flex:1;" data-md3e-global-mode="light">浅色</button>
                            <button type="button" class="md3e-seg-btn" style="flex:1;" data-md3e-global-mode="dark">深色</button>
                        </div>
                    </div>
                    <div>
                        <div class="md3e-setting-label">总体色彩主题</div>
                        <div class="md3e-palette-grid">
                            <button type="button" class="md3e-palette-card" data-md3e-global-palette="sakura">
                                <span class="md3e-swatch" style="background:#b81d3b;"></span><span>樱红 Sakura</span>
                            </button>
                            <button type="button" class="md3e-palette-card" data-md3e-global-palette="lavender">
                                <span class="md3e-swatch" style="background:#6750a4;"></span><span>暮紫 Lavender</span>
                            </button>
                            <button type="button" class="md3e-palette-card" data-md3e-global-palette="matcha">
                                <span class="md3e-swatch" style="background:#2d6a4f;"></span><span>抹茶 Matcha</span>
                            </button>
                            <button type="button" class="md3e-palette-card" data-md3e-global-palette="cobalt">
                                <span class="md3e-swatch" style="background:#1a5fc1;"></span><span>深海 Cobalt</span>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Detail Page Theme Panel -->
                <div class="md3e-palette-panel" id="md3e-panel-detail">
                    <div class="md3e-switch-row">
                        <span class="md3e-switch-text">启用详情页独立配色</span>
                        <button type="button" class="md3e-switch" id="md3e-sw-detail-sep" role="switch" aria-checked="true"></button>
                    </div>
                    <div class="md3e-subcontrols" id="md3e-detail-subcontrols" style="display:flex;flex-direction:column;gap:14px;">
                        <div>
                            <div class="md3e-setting-label">详情页外观模式</div>
                            <div class="md3e-connected-group" style="width:100%;">
                                <button type="button" class="md3e-seg-btn" style="flex:1;" data-md3e-detail-mode="auto">跟随系统</button>
                                <button type="button" class="md3e-seg-btn" style="flex:1;" data-md3e-detail-mode="light">浅色</button>
                                <button type="button" class="md3e-seg-btn" style="flex:1;" data-md3e-detail-mode="dark">深色</button>
                            </div>
                        </div>
                        <div>
                            <div class="md3e-setting-label">详情页色彩主题</div>
                            <div class="md3e-palette-grid">
                                <button type="button" class="md3e-palette-card" style="grid-column:span 2;" data-md3e-detail-palette="dynamic">
                                    <span class="md3e-swatch" style="background:conic-gradient(#ff6b81,#a29bfe,#55efc4,#74b9ff,#ff6b81);"></span><span>封面动态取色 Dynamic</span>
                                </button>
                                <button type="button" class="md3e-palette-card" data-md3e-detail-palette="sakura">
                                    <span class="md3e-swatch" style="background:#b81d3b;"></span><span>樱红 Sakura</span>
                                </button>
                                <button type="button" class="md3e-palette-card" data-md3e-detail-palette="lavender">
                                    <span class="md3e-swatch" style="background:#6750a4;"></span><span>暮紫 Lavender</span>
                                </button>
                                <button type="button" class="md3e-palette-card" data-md3e-detail-palette="matcha">
                                    <span class="md3e-swatch" style="background:#2d6a4f;"></span><span>抹茶 Matcha</span>
                                </button>
                                <button type="button" class="md3e-palette-card" data-md3e-detail-palette="cobalt">
                                    <span class="md3e-swatch" style="background:#1a5fc1;"></span><span>深海 Cobalt</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <div class="md3e-setting-label">列表视图密度</div>
                    <div class="md3e-connected-group" style="width:100%;">
                        <button type="button" class="md3e-seg-btn" style="flex:1;" data-md3e-density-opt="comfortable">舒适</button>
                        <button type="button" class="md3e-seg-btn" style="flex:1;" data-md3e-density-opt="compact">紧凑</button>
                        <button type="button" class="md3e-seg-btn" style="flex:1;" data-md3e-density-opt="list">列表</button>
                    </div>
                </div>
                <div>
                    <div class="md3e-setting-label">增强功能</div>
                    <div class="md3e-switch-row">
                        <span class="md3e-switch-text">隐藏广告占位区块</span>
                        <button type="button" class="md3e-switch" id="md3e-sw-ads" role="switch" aria-checked="true"></button>
                    </div>
                    <div class="md3e-switch-row">
                        <span class="md3e-switch-text">点击章节自动开始播放</span>
                        <button type="button" class="md3e-switch" id="md3e-sw-autoplay" role="switch" aria-checked="true"></button>
                    </div>
                </div>
                <div class="md3e-shortcuts-section">
                    <div class="md3e-setting-label">键盘快捷键</div>
                    <div class="md3e-shortcut-list">
                        <div class="md3e-shortcut-row"><span>聚焦搜索栏</span><span class="md3e-kbd">/</span></div>
                        <div class="md3e-shortcut-row"><span>播放 / 暂停 (详情页)</span><span class="md3e-kbd">Space</span></div>
                        <div class="md3e-shortcut-row"><span>快退 / 快进 10 秒</span><span class="md3e-kbd">← / →</span></div>
                        <div class="md3e-shortcut-row"><span>上一章 / 下一章</span><span class="md3e-kbd">[ / ]</span></div>
                        <div class="md3e-shortcut-row"><span>静音切换</span><span class="md3e-kbd">M</span></div>
                        <div class="md3e-shortcut-row"><span>关闭抽屉 / 弹窗</span><span class="md3e-kbd">Esc</span></div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(settingsSheetEl);

        settingsSheetEl.querySelector('#md3e-sheet-close').addEventListener('click', closeOverlays);

        // Mobile bottom-sheet swipe-down on handle/header to dismiss
        let sheetTouchStartY = 0;
        let sheetTouchStartX = 0;
        const sheetDismissTargets = [
            settingsSheetEl.querySelector('.md3e-sheet-handle'),
            settingsSheetEl.querySelector('.md3e-sheet-header')
        ].filter(Boolean);
        sheetDismissTargets.forEach((el) => {
            el.addEventListener('touchstart', (e) => {
                if (e.touches && e.touches.length === 1) {
                    sheetTouchStartY = e.touches[0].clientY;
                    sheetTouchStartX = e.touches[0].clientX;
                }
            }, { passive: true });
            el.addEventListener('touchend', (e) => {
                if (!settingsSheetEl.classList.contains('open') || !e.changedTouches || !e.changedTouches.length) return;
                if (window.innerWidth > 640) return;
                const dy = e.changedTouches[0].clientY - sheetTouchStartY;
                const dx = e.changedTouches[0].clientX - sheetTouchStartX;
                if (dy > 50 && Math.abs(dy) > Math.abs(dx) * 1.2) {
                    closeOverlays();
                }
            }, { passive: true });
        });

        settingsSheetEl.querySelectorAll('[data-md3e-scope-tab]').forEach((btn) => {
            btn.addEventListener('click', () => {
                activeSettingsTab = btn.dataset.md3eScopeTab;
                syncSettingsUI();
            });
        });

        settingsSheetEl.querySelectorAll('[data-md3e-global-mode]').forEach((btn) => {
            btn.addEventListener('click', () => saveSettings({ globalColorMode: btn.dataset.md3eGlobalMode }));
        });
        settingsSheetEl.querySelectorAll('[data-md3e-global-palette]').forEach((btn) => {
            btn.addEventListener('click', () => saveSettings({ globalPalette: btn.dataset.md3eGlobalPalette }));
        });

        settingsSheetEl.querySelector('#md3e-sw-detail-sep').addEventListener('click', () => {
            saveSettings({ detailUseSeparate: !settings.detailUseSeparate });
        });
        settingsSheetEl.querySelectorAll('[data-md3e-detail-mode]').forEach((btn) => {
            btn.addEventListener('click', () => saveSettings({ detailColorMode: btn.dataset.md3eDetailMode }));
        });
        settingsSheetEl.querySelectorAll('[data-md3e-detail-palette]').forEach((btn) => {
            btn.addEventListener('click', () => saveSettings({ detailPalette: btn.dataset.md3eDetailPalette }));
        });

        settingsSheetEl.querySelectorAll('[data-md3e-density-opt]').forEach((btn) => {
            btn.addEventListener('click', () => saveSettings({ density: btn.dataset.md3eDensityOpt }));
        });
        settingsSheetEl.querySelector('#md3e-sw-ads').addEventListener('click', () => {
            saveSettings({ hideAds: !settings.hideAds });
        });
        settingsSheetEl.querySelector('#md3e-sw-autoplay').addEventListener('click', () => {
            saveSettings({ autoPlayOnChapter: !settings.autoPlayOnChapter });
        });

        syncSettingsUI();
        updateQuickThemeIcons();
    }

    function openSettingsSheet() {
        closeOverlays();
        activeSettingsTab = isDetailPage() ? 'detail' : 'global';
        syncSettingsUI();
        ensureScrim().classList.add('open');
        if (settingsSheetEl) settingsSheetEl.classList.add('open');
        setOverlayScrollLock(true);
    }

    function syncSettingsUI() {
        document.querySelectorAll('[data-md3e-density-btn]').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.md3eDensityBtn === settings.density);
        });
        if (!settingsSheetEl) return;

        const scopeBadge = settingsSheetEl.querySelector('#md3e-current-scope-badge');
        if (scopeBadge) {
            scopeBadge.textContent = isDetailPage() ? '当前：作品详情页' : '当前：总体页面';
        }

        settingsSheetEl.querySelectorAll('[data-md3e-scope-tab]').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.md3eScopeTab === activeSettingsTab);
        });
        const pGlobal = settingsSheetEl.querySelector('#md3e-panel-global');
        const pDetail = settingsSheetEl.querySelector('#md3e-panel-detail');
        if (pGlobal) pGlobal.classList.toggle('is-hidden', activeSettingsTab !== 'global');
        if (pDetail) pDetail.classList.toggle('is-hidden', activeSettingsTab !== 'detail');

        settingsSheetEl.querySelectorAll('[data-md3e-global-mode]').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.md3eGlobalMode === settings.globalColorMode);
        });
        settingsSheetEl.querySelectorAll('[data-md3e-global-palette]').forEach((btn) => {
            btn.classList.toggle('is-selected', btn.dataset.md3eGlobalPalette === settings.globalPalette);
        });

        const swSep = settingsSheetEl.querySelector('#md3e-sw-detail-sep');
        if (swSep) {
            swSep.classList.toggle('is-on', !!settings.detailUseSeparate);
            swSep.setAttribute('aria-checked', settings.detailUseSeparate ? 'true' : 'false');
        }
        const subCtrl = settingsSheetEl.querySelector('#md3e-detail-subcontrols');
        if (subCtrl) subCtrl.classList.toggle('is-disabled', !settings.detailUseSeparate);

        settingsSheetEl.querySelectorAll('[data-md3e-detail-mode]').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.md3eDetailMode === settings.detailColorMode);
        });
        settingsSheetEl.querySelectorAll('[data-md3e-detail-palette]').forEach((btn) => {
            btn.classList.toggle('is-selected', btn.dataset.md3eDetailPalette === settings.detailPalette);
        });

        settingsSheetEl.querySelectorAll('[data-md3e-density-opt]').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.md3eDensityOpt === settings.density);
        });
        const swAds = settingsSheetEl.querySelector('#md3e-sw-ads');
        if (swAds) {
            swAds.classList.toggle('is-on', !!settings.hideAds);
            swAds.setAttribute('aria-checked', settings.hideAds ? 'true' : 'false');
        }
        const swAuto = settingsSheetEl.querySelector('#md3e-sw-autoplay');
        if (swAuto) {
            swAuto.classList.toggle('is-on', !!settings.autoPlayOnChapter);
            swAuto.setAttribute('aria-checked', settings.autoPlayOnChapter ? 'true' : 'false');
        }
    }

    function setupGlobalShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeOverlays();
                return;
            }
            const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
            const isTyping = tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable);
            if (isTyping) return;

            if (e.key === '/') {
                e.preventDefault();
                const search = document.getElementById('md3e-search-input');
                if (search) search.focus();
                return;
            }

            const ctrl = window.__md3ePlayerCtrl;
            if (!ctrl) return;

            if (e.code === 'Space') {
                e.preventDefault();
                ctrl.togglePlay();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                ctrl.seekBy(-10);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                ctrl.seekBy(10);
            } else if (e.key === '[') {
                e.preventDefault();
                ctrl.stepChapter(-1);
            } else if (e.key === ']') {
                e.preventDefault();
                ctrl.stepChapter(1);
            } else if (e.key === 'm' || e.key === 'M') {
                e.preventDefault();
                ctrl.toggleMute();
            }
        });
    }

    function registerTampermonkeyMenu() {
        try {
            if (typeof GM_registerMenuCommand === 'function') {
                GM_registerMenuCommand('🎨 打开 MD3E 主题设置', openSettingsSheet);
                GM_registerMenuCommand('🌓 切换当前页面深浅色', toggleCurrentScopeColorMode);
            }
        } catch (_) { /* ignore */ }
    }

    // =========================================================================
    // 10. Bootstrap Lifecycle
    // =========================================================================
    function init() {
        try {
            ensureMobileViewportMeta();
            injectFonts();
            ensureStyleLast();
            applyThemeAttributes();
            cleanupEmptyWidgets();
            localizeSidebarWidgets();
            buildAppBarAndDrawer();
            enhanceArchivePage();
            enhanceDirectoryPage();
            enhanceSinglePostPage();
            buildFabAndSettings();
            promoteLazyImages(document);
            setupGlobalShortcuts();
            registerTampermonkeyMenu();
        } finally {
            markReady();
        }
        window.addEventListener('load', () => {
            ensureStyleLast();
            cleanupEmptyWidgets();
            localizeSidebarWidgets();
            localizeCommentsArea();
            markReady();
            setTimeout(() => {
                if (styleOrderObserver) {
                    styleOrderObserver.disconnect();
                    styleOrderObserver = null;
                }
            }, 2000);
        }, { once: true });
        window.addEventListener('pageshow', () => {
            ensureStyleLast();
            applyThemeAttributes();
            markReady();
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
