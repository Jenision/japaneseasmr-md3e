import shadowBaseCss from '../styles/shadow-base.css';
import appbarCss from '../styles/appbar-shadow.css';
import { ICONS } from '../core/icons.js';
import { searchHistoryStore } from '../core/store.js';
import { getEffectiveTheme, resolveThemeMode, toggleCurrentScopeColorMode } from '../core/theme.js';
import { markRipple } from '../core/dom.js';
import {
    createShadowHost,
    getOverlayShadow,
    openScrim,
    closeOverlays,
    registerOverlayCloser,
    showSnackbar,
    bindSwipeDismiss
} from './overlay-host.js';

let appbarShadow = null;
let drawerEl = null;
let searchInputEl = null;
let quickThemeBtnEl = null;

function parseLegacyMenu() {
    const menuRoot = document.querySelector('#site-primary-menu') || document.querySelector('#menu-slide-in');
    const sections = [];
    if (!menuRoot) return sections;

    const topItems = Array.from(menuRoot.children).filter(
        li => li.tagName === 'LI' && !li.classList.contains('search_menu')
    );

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
                    subSubUl.querySelectorAll('li > a').forEach((deepA) => {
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

function closeAppbarPopups() {
    if (!appbarShadow) return;
    appbarShadow.querySelectorAll('.md3e-dropdown.open').forEach(d => d.classList.remove('open'));
    appbarShadow.querySelectorAll('.md3e-nav-pill[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
    const hist = appbarShadow.querySelector('#md3e-search-history');
    if (hist) hist.classList.remove('open');
}

export function updateAppbarThemeIcon() {
    if (!quickThemeBtnEl) return;
    const eff = getEffectiveTheme();
    const isDark = resolveThemeMode(eff.colorMode) === 'dark';
    quickThemeBtnEl.innerHTML = isDark ? ICONS.sun : ICONS.moon;
    quickThemeBtnEl.title = eff.scope === 'detail' ? '切换详情页浅/深色模式' : '切换总体浅/深色模式';
}

export function focusSearch() {
    if (searchInputEl) searchInputEl.focus();
}

function setupSearchBar(appbar) {
    const form = appbar.querySelector('#md3e-search-form');
    const input = appbar.querySelector('#md3e-search-input');
    const clearBtn = appbar.querySelector('#md3e-search-clear');
    const historyBox = appbar.querySelector('#md3e-search-history');
    searchInputEl = input;

    try {
        const q = new URLSearchParams(window.location.search).get('s');
        if (q) input.value = q;
    } catch (_) { /* ignore */ }

    const syncClear = () => {
        clearBtn.classList.toggle('visible', input.value.trim().length > 0);
    };
    syncClear();

    const renderHistory = () => {
        const list = searchHistoryStore.get();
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
            searchHistoryStore.clear();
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
                searchHistoryStore.remove(term);
                renderHistory();
            });
            row.appendChild(span);
            row.appendChild(del);
            row.addEventListener('click', () => {
                input.value = term;
                searchHistoryStore.add(term);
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
        searchHistoryStore.add(input.value);
    });
}

export function buildAppBarAndDrawer({ onOpenSettings }) {
    if (document.getElementById('md3e-appbar-host')) return;
    const menuSections = parseLegacyMenu();
    const currentHref = window.location.href;
    const currentPath = window.location.pathname;

    // 1. Navigation Drawer inside shared Shadow DOM overlay host
    const overlayShadow = getOverlayShadow();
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
                <a class="md3e-drawer-link" href="/">首页 / 最新作品</a>
                <a class="md3e-drawer-link" href="/extended-search/">年/月热门排行</a>
            </div>
        </div>
    `;
    const drawerBody = drawerEl.querySelector('.md3e-drawer-body');
    const isSameLink = (href) => {
        if (!href || href === '#') return false;
        try {
            const u = new URL(href, window.location.origin);
            return u.href === currentHref || (u.origin === window.location.origin && u.pathname === currentPath && !u.search && !window.location.search);
        } catch (_) {
            return false;
        }
    };

    drawerBody.querySelectorAll('.md3e-drawer-link').forEach((a) => {
        if (isSameLink(a.getAttribute('href'))) a.classList.add('is-active');
    });

    menuSections.forEach((sec) => {
        const secEl = document.createElement('div');
        secEl.className = 'md3e-drawer-section';
        const titleEl = document.createElement('div');
        titleEl.className = 'md3e-drawer-section-title';
        titleEl.textContent = sec.title;
        secEl.appendChild(titleEl);

        if (sec.href && sec.href !== '#') {
            const mainLink = document.createElement('a');
            mainLink.className = 'md3e-drawer-link' + (isSameLink(sec.href) ? ' is-active' : '');
            mainLink.href = sec.href;
            mainLink.textContent = sec.items.length ? `全部 ${sec.title}` : sec.title;
            secEl.appendChild(mainLink);
        }
        sec.items.forEach((it) => {
            const a = document.createElement('a');
            a.className = 'md3e-drawer-link' + (isSameLink(it.href) ? ' is-active' : '');
            a.href = it.href;
            a.textContent = it.label;
            secEl.appendChild(a);
        });
        drawerBody.appendChild(secEl);
    });

    overlayShadow.appendChild(drawerEl);
    drawerEl.querySelector('#md3e-drawer-close').addEventListener('click', closeOverlays);
    bindSwipeDismiss(drawerEl, 'left', closeOverlays, () => drawerEl.classList.contains('open'));

    // 2. Sticky Top App Bar inside its own Shadow DOM host
    const { host: appbarHost, shadow } = createShadowHost(
        'md3e-appbar-host',
        shadowBaseCss + appbarCss,
        'position:sticky;top:0;z-index:900;display:block;width:100%;'
    );
    appbarShadow = shadow;

    const appbar = document.createElement('header');
    appbar.id = 'md3e-appbar';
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

    // Populate desktop dropdown pills
    const navContainer = appbar.querySelector('#md3e-nav-dropdowns');
    const pillLabels = { Rating: '分级', 'Sort posts by': '排序', Tags: '标签 / CV' };
    menuSections.forEach((sec) => {
        if (!sec.items.length || !pillLabels[sec.title]) return;
        const anchor = document.createElement('div');
        anchor.className = 'md3e-menu-anchor';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'md3e-nav-pill';
        btn.setAttribute('aria-expanded', 'false');
        btn.innerHTML = `<span>${pillLabels[sec.title]}</span>${ICONS.expandMore}`;
        markRipple(btn);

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
            closeAppbarPopups();
            if (!isOpen) {
                dd.classList.add('open');
                btn.setAttribute('aria-expanded', 'true');
            }
        });

        anchor.appendChild(btn);
        anchor.appendChild(dd);
        navContainer.appendChild(anchor);
    });

    // Outside click dismissal using composedPath() to work cleanly across Shadow DOM
    document.addEventListener('click', (e) => {
        const path = e.composedPath ? e.composedPath() : [];
        const inMenu = path.some(n => n && n.classList && n.classList.contains('md3e-menu-anchor'));
        const inSearch = path.some(n => n && n.classList && n.classList.contains('md3e-search-wrap'));
        if (!inMenu && appbarShadow) {
            appbarShadow.querySelectorAll('.md3e-dropdown.open').forEach(d => d.classList.remove('open'));
            appbarShadow.querySelectorAll('.md3e-nav-pill[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
        }
        if (!inSearch && appbarShadow) {
            const hist = appbarShadow.querySelector('#md3e-search-history');
            if (hist) hist.classList.remove('open');
        }
    });

    const menuBtn = markRipple(appbar.querySelector('#md3e-menu-trigger'));
    menuBtn.addEventListener('click', () => {
        closeOverlays();
        openScrim();
        drawerEl.classList.add('open');
    });

    quickThemeBtnEl = markRipple(appbar.querySelector('#md3e-theme-quick-btn'));
    quickThemeBtnEl.addEventListener('click', () => toggleCurrentScopeColorMode(showSnackbar));
    updateAppbarThemeIcon();

    const settingsBtn = markRipple(appbar.querySelector('#md3e-settings-trigger'));
    settingsBtn.addEventListener('click', () => {
        if (onOpenSettings) onOpenSettings();
    });

    setupSearchBar(appbar);

    const onScroll = () => appbar.classList.toggle('is-scrolled', window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    registerOverlayCloser(() => {
        if (drawerEl) drawerEl.classList.remove('open');
        closeAppbarPopups();
    });
}
