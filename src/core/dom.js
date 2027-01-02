const injectedStyleEls = new Map();

export function onDocumentElementReady(cb) {
    if (typeof document === 'undefined') return;
    if (document.documentElement) {
        cb(document.documentElement);
        return;
    }
    if (typeof MutationObserver === 'function') {
        const obs = new MutationObserver(() => {
            if (document.documentElement) {
                obs.disconnect();
                cb(document.documentElement);
            }
        });
        obs.observe(document, { childList: true });
    } else {
        document.addEventListener('DOMContentLoaded', () => {
            if (document.documentElement) cb(document.documentElement);
        }, { once: true });
    }
}

export function injectStyle(id, cssText) {
    if (typeof document === 'undefined') return null;
    let styleEl = injectedStyleEls.get(id) || document.getElementById(id);
    if (!styleEl) {
        styleEl = document.createElement('style');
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

export function ensureStylesLast() {
    if (!document.head) return;
    injectedStyleEls.forEach((styleEl) => {
        if (styleEl && styleEl.parentNode !== document.head) {
            document.head.appendChild(styleEl);
        }
    });
    // Keep non-early styles after theme <link> elements without an ongoing MutationObserver
    injectedStyleEls.forEach((styleEl, id) => {
        if (id !== 'md3e-tokens-css' && styleEl && document.head.lastElementChild !== styleEl) {
            document.head.appendChild(styleEl);
        }
    });
}

export function injectFonts() {
    if (!document.head || document.getElementById('md3e-google-fonts')) return;
    const link = document.createElement('link');
    link.id = 'md3e-google-fonts';
    link.rel = 'stylesheet';
    link.media = 'print';
    link.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;800&family=Noto+Sans+JP:wght@400;500;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap';
    link.addEventListener('load', () => {
        link.media = 'all';
    }, { once: true });
    document.head.appendChild(link);
}

export function ensureMobileViewportMeta() {
    if (!document.head) return;
    let meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'viewport';
        meta.content = 'width=device-width, initial-scale=1, viewport-fit=cover';
        document.head.prepend(meta);
        return;
    }
    const content = meta.getAttribute('content') || '';
    const parts = [];
    if (!/width\s*=/i.test(content)) parts.push('width=device-width');
    if (!/initial-scale\s*=/i.test(content)) parts.push('initial-scale=1');
    if (!/viewport-fit\s*=/i.test(content)) parts.push('viewport-fit=cover');
    if (parts.length) {
        meta.setAttribute('content', content ? `${content}, ${parts.join(', ')}` : parts.join(', '));
    }
}

const rippleRoots = new WeakSet();

/**
 * Single delegated pointerdown handler per DOM root (Document or ShadowRoot).
 * Any element with [data-md3e-ripple] automatically gets MD3 ripple feedback.
 */
export function installRippleDelegation(root) {
    if (!root || rippleRoots.has(root)) return;
    rippleRoots.add(root);
    root.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        const rawTarget = e.target;
        const host = rawTarget && rawTarget.closest ? rawTarget.closest('[data-md3e-ripple]') : null;
        if (!host) return;
        const rect = host.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        if (!size) return;
        const ink = document.createElement('span');
        ink.className = 'md3e-ripple-ink';
        ink.style.width = ink.style.height = `${size}px`;
        ink.style.left = `${e.clientX - rect.left - size / 2}px`;
        ink.style.top = `${e.clientY - rect.top - size / 2}px`;
        host.appendChild(ink);
        setTimeout(() => ink.remove(), 550);
    }, { passive: true });
}

export function markRipple(el) {
    if (!el) return el;
    el.setAttribute('data-md3e-ripple', '1');
    el.classList.add('md3e-ripple-host');
    return el;
}

export async function copyText(text, label, notify) {
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
        } else {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed;top:-9999px;opacity:0;';
            document.body.appendChild(ta);
            ta.select();
            ta.setSelectionRange(0, text.length);
            document.execCommand('copy');
            ta.remove();
        }
        if (notify) notify(`已复制 ${label || text}`);
        return true;
    } catch (_) {
        if (notify) notify('复制失败，请手动选择复制');
        return false;
    }
}

function isLegacyCustomStylesheet(link) {
    if (!link || link.tagName !== 'LINK') return false;
    const rel = (link.getAttribute('rel') || '').toLowerCase();
    if (rel && !rel.split(/\s+/).includes('stylesheet')) return false;
    return link.id === 'custom-style-css' || /\/themes\/podcast\/css\/custom\.css\b/i.test(link.getAttribute('href') || '');
}

function disableStylesheetLink(link) {
    link.disabled = true;
    link.media = 'not all';
    if (link.sheet) link.sheet.disabled = true;
    if (link.dataset.md3eCssBlocked !== '1') {
        link.dataset.md3eCssBlocked = '1';
        link.addEventListener('load', () => {
            link.disabled = true;
            if (link.sheet) link.sheet.disabled = true;
        }, { once: true });
    }
}

export function disableLegacyCustomStylesheet(root = typeof document !== 'undefined' ? document : null) {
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

export function installCustomCssBlocker() {
    if (typeof document === 'undefined' || typeof MutationObserver !== 'function') return () => {};
    disableLegacyCustomStylesheet(document);
    const observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
            for (const node of m.addedNodes) {
                if (!node || node.nodeType !== 1) continue;
                if (node.tagName === 'LINK') {
                    if (isLegacyCustomStylesheet(node)) disableStylesheetLink(node);
                } else if (node.tagName === 'HEAD' && node.querySelectorAll) {
                    disableLegacyCustomStylesheet(node);
                }
            }
        }
    });
    observer.observe(document, { childList: true, subtree: true });
    return () => observer.disconnect();
}

export function promoteLazyImages(root = document) {
    if (!root) return;
    const imgs = Array.from(root.querySelectorAll('img[data-src]')).filter((img) => {
        const curSrc = img.getAttribute('src') || '';
        return !(img.complete && img.naturalWidth > 0 && curSrc && !curSrc.startsWith('data:'));
    });
    if (!imgs.length) return;

    const reveal = (img) => {
        const ds = img.getAttribute('data-src');
        if (ds && img.getAttribute('src') !== ds) {
            img.setAttribute('src', ds);
        }
        const dss = img.getAttribute('data-srcset');
        if (dss) {
            img.setAttribute('srcset', dss);
        } else if ((img.getAttribute('srcset') || '').startsWith('data:')) {
            img.removeAttribute('srcset');
        }
        const source = img.parentElement && img.parentElement.querySelector('source[data-srcset]');
        if (source) {
            const srcset = source.getAttribute('data-srcset');
            if (srcset) source.setAttribute('srcset', srcset);
        }
        img.classList.remove('lazy');
    };

    if ('IntersectionObserver' in window) {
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
        }, { rootMargin: '240px 0px' });
        imgs.forEach(img => io.observe(img));
    } else {
        imgs.forEach(reveal);
    }
}

export function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const s = Math.floor(sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const pad = n => String(n).padStart(2, '0');
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
}

export function extractRjCode(text, fallbackUrl = '') {
    const m = (text || '').match(/\b([RBV]J\d{6,8})\b/i)
        || (fallbackUrl || '').match(/([RBV]J\d{6,8})/i);
    return m ? m[1].toUpperCase() : '';
}
