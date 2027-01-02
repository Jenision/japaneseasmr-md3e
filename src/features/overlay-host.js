import shadowBaseCss from '../styles/shadow-base.css';
import overlayCss from '../styles/overlay-shadow.css';
import { ICONS } from '../core/icons.js';
import { installRippleDelegation } from '../core/dom.js';

let overlayShadow = null;
let scrimEl = null;
let snackbarEl = null;
let snackbarTimer = null;
let lightboxEl = null;
const overlayClosers = new Set();

export function createShadowHost(id, cssText, hostStyleText = '') {
    let host = document.getElementById(id);
    if (host && host.shadowRoot) {
        return { host, shadow: host.shadowRoot };
    }
    host = document.createElement('div');
    host.id = id;
    if (hostStyleText) host.style.cssText = hostStyleText;
    const shadow = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = cssText;
    shadow.appendChild(style);
    installRippleDelegation(shadow);
    return { host, shadow };
}

export function getOverlayShadow() {
    if (overlayShadow) return overlayShadow;
    const { host, shadow } = createShadowHost('md3e-overlay-host', shadowBaseCss + overlayCss);
    document.body.appendChild(host);
    overlayShadow = shadow;

    scrimEl = document.createElement('div');
    scrimEl.className = 'md3e-scrim';
    scrimEl.addEventListener('click', closeOverlays);
    overlayShadow.appendChild(scrimEl);

    return overlayShadow;
}

export function registerOverlayCloser(fn) {
    overlayClosers.add(fn);
    return () => overlayClosers.delete(fn);
}

export function setOverlayScrollLock(locked) {
    if (document.documentElement) {
        document.documentElement.classList.toggle('md3e-overlay-open', !!locked);
    }
    if (document.body) {
        document.body.classList.toggle('md3e-overlay-open', !!locked);
    }
}

export function openScrim() {
    getOverlayShadow();
    if (scrimEl) scrimEl.classList.add('open');
    setOverlayScrollLock(true);
}

export function closeOverlays() {
    if (scrimEl) scrimEl.classList.remove('open');
    if (lightboxEl) lightboxEl.classList.remove('open');
    overlayClosers.forEach((fn) => {
        try { fn(); } catch (_) { /* ignore */ }
    });
    setOverlayScrollLock(false);
}

export function showSnackbar(message, actionLabel, actionCb, duration = 3400) {
    if (!document.body) return;
    const shadow = getOverlayShadow();
    if (!snackbarEl) {
        snackbarEl = document.createElement('div');
        snackbarEl.id = 'md3e-snackbar';
        snackbarEl.setAttribute('role', 'status');
        snackbarEl.setAttribute('aria-live', 'polite');
        shadow.appendChild(snackbarEl);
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

export function hideSnackbar() {
    if (snackbarEl) snackbarEl.classList.remove('open');
}

export function openLightbox(src) {
    if (!src || !document.body) return;
    const shadow = getOverlayShadow();
    if (!lightboxEl) {
        lightboxEl = document.createElement('div');
        lightboxEl.id = 'md3e-lightbox';
        lightboxEl.innerHTML = `<button type="button" id="md3e-lightbox-close" aria-label="关闭大图">${ICONS.close}</button><img src="" alt="Preview" />`;
        lightboxEl.addEventListener('click', (e) => {
            if (e.target === lightboxEl || (e.target && e.target.closest && e.target.closest('#md3e-lightbox-close'))) {
                lightboxEl.classList.remove('open');
                setOverlayScrollLock(false);
            }
        });
        shadow.appendChild(lightboxEl);
    }
    lightboxEl.querySelector('img').src = src;
    lightboxEl.classList.add('open');
    setOverlayScrollLock(true);
}

export function bindSwipeDismiss(targets, direction, onDismiss, guardFn) {
    let startX = 0;
    let startY = 0;
    let tracking = false;
    const list = Array.isArray(targets) ? targets.filter(Boolean) : [targets].filter(Boolean);
    list.forEach((el) => {
        el.addEventListener('touchstart', (e) => {
            if (e.touches && e.touches.length === 1) {
                tracking = true;
                startX = e.touches[0].clientX;
                startY = e.touches[0].clientY;
            } else {
                tracking = false;
            }
        }, { passive: true });
        el.addEventListener('touchcancel', () => {
            tracking = false;
        }, { passive: true });
        el.addEventListener('touchend', (e) => {
            if (!tracking) return;
            tracking = false;
            if (!e.changedTouches || !e.changedTouches.length) return;
            if (guardFn && !guardFn()) return;
            const dx = e.changedTouches[0].clientX - startX;
            const dy = e.changedTouches[0].clientY - startY;
            if (direction === 'left' && dx < -60 && Math.abs(dx) > Math.abs(dy) * 1.3) {
                onDismiss();
            } else if (direction === 'down' && dy > 50 && Math.abs(dy) > Math.abs(dx) * 1.2) {
                onDismiss();
            }
        }, { passive: true });
    });
}
