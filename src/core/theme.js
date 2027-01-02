import { getSettings, saveSettings, hueCache } from './store.js';
import { isDetailPage } from './route.js';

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
    '--md-sys-color-surface-container-highest',
    '--md-sys-color-inverse-surface',
    '--md-sys-color-inverse-on-surface',
    '--md-sys-color-inverse-primary'
];

const ALLOWED_DYNAMIC_DOMAINS = ['weeabo0.xyz', 'japaneseasmr.com', 'dlsite.com', 'dlsite.jp'];

let lastDynamicHue = null;
let dynamicSamplingInFlight = false;
let dynamicSamplingAttemptedSrc = '';
const themeAppliedListeners = new Set();

export function onThemeApplied(cb) {
    themeAppliedListeners.add(cb);
    return () => themeAppliedListeners.delete(cb);
}

export function resolveThemeMode(mode) {
    if (mode === 'light' || mode === 'dark') return mode;
    try {
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (_) {
        return 'dark';
    }
}

export function getEffectiveTheme(settings = getSettings(), onDetail = isDetailPage()) {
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

export function isAllowedDynamicHost(urlStr, origin = window.location.origin) {
    if (!urlStr) return false;
    try {
        const host = new URL(urlStr, origin).hostname.toLowerCase();
        return ALLOWED_DYNAMIC_DOMAINS.some(domain => host === domain || host.endsWith('.' + domain));
    } catch (_) {
        return false;
    }
}

export function getFallbackDynamicHue(pathname = (typeof window !== 'undefined' && window.location.pathname) || '/') {
    let hash = 0;
    for (let i = 0; i < pathname.length; i++) {
        hash = ((hash * 31) + pathname.charCodeAt(i)) >>> 0;
    }
    return (hash % 300) + 20;
}

export function findPrimaryCoverSrc(doc = document) {
    if (!doc) return '';
    const candidates = [
        () => doc.querySelector('.fotorama a#img_cover')?.getAttribute('href'),
        () => doc.querySelector('.fotorama img.fotorama__img')?.getAttribute('src'),
        () => {
            const img = doc.querySelector('#img_cover img, #img_cover_thumbnail img');
            return img?.getAttribute('data-src') || img?.getAttribute('src');
        },
        () => {
            const vid = doc.querySelector('.cleanPlayer video[data-poster], .cleanPlayer video[poster]');
            return vid?.getAttribute('data-poster') || vid?.getAttribute('poster');
        },
        () => {
            const img = doc.querySelector('.site-archive-post img');
            return img?.getAttribute('data-src') || img?.getAttribute('src');
        }
    ];
    for (const get of candidates) {
        const src = (get() || '').trim();
        if (src && !src.startsWith('data:')) return src;
    }
    return '';
}

function clearDynamicTokens() {
    const html = document.documentElement;
    if (!html) return;
    DYNAMIC_PROP_KEYS.forEach(k => html.style.removeProperty(k));
}

export function applyDynamicTokensFromHue(hue) {
    if (typeof hue !== 'number' || Number.isNaN(hue)) return;
    lastDynamicHue = hue;
    const html = document.documentElement;
    const effective = getEffectiveTheme();
    if (!html || effective.palette !== 'dynamic') return;
    const isDark = resolveThemeMode(effective.colorMode) === 'dark';
    const h = Math.round(((hue % 360) + 360) % 360);
    const hSec = (h + 24) % 360;
    // Perceptually bright hues (yellow / green / cyan) need lower HSL lightness in light mode to keep >= 4.5:1 contrast with white
    const lightPrimaryL = (h >= 50 && h <= 175) ? 28 : 40;

    const tokens = isDark ? {
        '--md-sys-color-primary': `hsl(${h} 90% 80%)`,
        '--md-sys-color-on-primary': `hsl(${h} 85% 20%)`,
        '--md-sys-color-primary-container': `hsl(${h} 65% 30%)`,
        '--md-sys-color-on-primary-container': `hsl(${h} 95% 90%)`,
        '--md-sys-color-secondary': `hsl(${hSec} 45% 78%)`,
        '--md-sys-color-secondary-container': `hsl(${hSec} 35% 28%)`,
        '--md-sys-color-on-secondary-container': `hsl(${hSec} 80% 88%)`,
        '--md-sys-color-surface': `hsl(${h} 18% 8%)`,
        '--md-sys-color-surface-container-low': `hsl(${h} 16% 11%)`,
        '--md-sys-color-surface-container': `hsl(${h} 16% 14%)`,
        '--md-sys-color-surface-container-high': `hsl(${h} 16% 18%)`,
        '--md-sys-color-surface-container-highest': `hsl(${h} 16% 22%)`,
        '--md-sys-color-inverse-surface': `hsl(${h} 20% 90%)`,
        '--md-sys-color-inverse-on-surface': `hsl(${h} 16% 18%)`,
        '--md-sys-color-inverse-primary': `hsl(${h} 72% ${lightPrimaryL}%)`
    } : {
        '--md-sys-color-primary': `hsl(${h} 72% ${lightPrimaryL}%)`,
        '--md-sys-color-on-primary': '#ffffff',
        '--md-sys-color-primary-container': `hsl(${h} 92% 90%)`,
        '--md-sys-color-on-primary-container': `hsl(${h} 85% 18%)`,
        '--md-sys-color-secondary': `hsl(${hSec} 35% 42%)`,
        '--md-sys-color-secondary-container': `hsl(${hSec} 55% 89%)`,
        '--md-sys-color-on-secondary-container': `hsl(${hSec} 60% 18%)`,
        '--md-sys-color-surface': `hsl(${h} 45% 98%)`,
        '--md-sys-color-surface-container-low': `hsl(${h} 38% 96%)`,
        '--md-sys-color-surface-container': `hsl(${h} 32% 93%)`,
        '--md-sys-color-surface-container-high': `hsl(${h} 28% 90%)`,
        '--md-sys-color-surface-container-highest': `hsl(${h} 24% 86%)`,
        '--md-sys-color-inverse-surface': `hsl(${h} 16% 20%)`,
        '--md-sys-color-inverse-on-surface': `hsl(${h} 35% 95%)`,
        '--md-sys-color-inverse-primary': `hsl(${h} 90% 80%)`
    };

    Object.entries(tokens).forEach(([k, v]) => html.style.setProperty(k, v));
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

export function applyDynamicCoverTokens() {
    const effective = getEffectiveTheme();
    if (effective.palette !== 'dynamic') return;
    if (lastDynamicHue !== null) {
        applyDynamicTokensFromHue(lastDynamicHue);
        return;
    }
    if (dynamicSamplingInFlight || typeof document === 'undefined' || !document.body) return;

    const coverSrc = findPrimaryCoverSrc();
    if (!coverSrc || coverSrc === dynamicSamplingAttemptedSrc) return;

    // Check persistent LRU hue cache first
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
        if (!shouldRevoke) img.crossOrigin = 'anonymous';
        const cleanup = () => {
            if (shouldRevoke) {
                try { URL.revokeObjectURL(url); } catch (_) { /* ignore */ }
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
        if (typeof GM_xmlhttpRequest === 'function' && isAllowedDynamicHost(coverSrc)) {
            GM_xmlhttpRequest({
                method: 'GET',
                url: coverSrc,
                anonymous: true,
                responseType: 'blob',
                timeout: 6000,
                onload(res) {
                    if (res && res.status >= 200 && res.status < 300 && res.response instanceof Blob && res.response.size > 0) {
                        try {
                            const objUrl = URL.createObjectURL(res.response);
                            sampleFromUrl(objUrl, true, finishWithFallback);
                            return;
                        } catch (_) { /* fall through */ }
                    }
                    sampleFromUrl(coverSrc, false, finishWithFallback);
                },
                onerror: () => sampleFromUrl(coverSrc, false, finishWithFallback),
                ontimeout: finishWithFallback,
                onabort: finishWithFallback
            });
            return;
        }
    } catch (_) { /* fall through */ }

    sampleFromUrl(coverSrc, false, finishWithFallback);
}

export function applyThemeAttributes() {
    const html = document.documentElement;
    if (!html) return;
    const settings = getSettings();
    const effective = getEffectiveTheme(settings);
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

    themeAppliedListeners.forEach((fn) => {
        try { fn(effective, resolvedMode); } catch (_) { /* ignore */ }
    });
}

export function toggleCurrentScopeColorMode(notify) {
    const effective = getEffectiveTheme();
    const next = resolveThemeMode(effective.colorMode) === 'dark' ? 'light' : 'dark';
    if (effective.scope === 'detail') {
        saveSettings({ detailColorMode: next });
        if (notify) notify(`详情页已切换至${next === 'dark' ? '深色' : '浅色'}模式`);
    } else {
        saveSettings({ globalColorMode: next });
        if (notify) notify(`总体页面已切换至${next === 'dark' ? '深色' : '浅色'}模式`);
    }
}

export function watchSystemColorScheme() {
    try {
        const mql = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
        if (mql && mql.addEventListener) {
            mql.addEventListener('change', () => {
                if (getEffectiveTheme().colorMode === 'auto') applyThemeAttributes();
            });
        }
    } catch (_) { /* ignore */ }
}
