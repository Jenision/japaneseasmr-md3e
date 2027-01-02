import { ICONS } from '../core/icons.js';
import { getSettings, saveSettings } from '../core/store.js';
import { isDetailPage } from '../core/route.js';
import { getEffectiveTheme, resolveThemeMode, toggleCurrentScopeColorMode } from '../core/theme.js';
import { markRipple } from '../core/dom.js';
import {
    getOverlayShadow,
    openScrim,
    closeOverlays,
    registerOverlayCloser,
    showSnackbar,
    bindSwipeDismiss
} from './overlay-host.js';
import { focusSearch } from './shell.js';

const COLOR_MODES = [
    { value: 'auto', label: '跟随系统' },
    { value: 'light', label: '浅色' },
    { value: 'dark', label: '深色' }
];

const PALETTES = [
    { value: 'sakura', label: '樱红 Sakura', swatch: '#b81d3b' },
    { value: 'lavender', label: '暮紫 Lavender', swatch: '#6750a4' },
    { value: 'matcha', label: '抹茶 Matcha', swatch: '#2d6a4f' },
    { value: 'cobalt', label: '深海 Cobalt', swatch: '#1a5fc1' }
];

const DETAIL_PALETTES = [
    { value: 'dynamic', label: '封面动态取色 Dynamic', swatch: 'conic-gradient(#ff6b81,#a29bfe,#55efc4,#74b9ff,#ff6b81)', fullSpan: true },
    ...PALETTES
];

const DENSITIES = [
    { value: 'comfortable', label: '舒适' },
    { value: 'compact', label: '紧凑' },
    { value: 'list', label: '列表' }
];

const SHORTCUTS = [
    ['聚焦搜索栏', '/'],
    ['播放 / 暂停 (详情页)', 'Space'],
    ['快退 / 快进 10 秒', '← / →'],
    ['上一章 / 下一章', '[ / ]'],
    ['静音切换', 'M'],
    ['关闭抽屉 / 弹窗', 'Esc']
];

let fabGroupEl = null;
let fabModeBtnEl = null;
let settingsSheetEl = null;
let activeSettingsTab = 'global';

function renderSegButtons(settingKey, options) {
    return options.map(opt =>
        `<button type="button" class="md3e-seg-btn" data-setting-key="${settingKey}" data-setting-value="${opt.value}">${opt.label}</button>`
    ).join('');
}

function renderPaletteCards(settingKey, palettes) {
    return palettes.map(p =>
        `<button type="button" class="md3e-palette-card${p.fullSpan ? ' is-full-span' : ''}" data-setting-key="${settingKey}" data-setting-value="${p.value}">
            <span class="md3e-swatch" style="background:${p.swatch};"></span><span>${p.label}</span>
        </button>`
    ).join('');
}

export function updateFabThemeIcon() {
    if (!fabModeBtnEl) return;
    const eff = getEffectiveTheme();
    const isDark = resolveThemeMode(eff.colorMode) === 'dark';
    fabModeBtnEl.innerHTML = `${isDark ? ICONS.sun : ICONS.moon}<span>${eff.scope === 'detail' ? '详情页深浅色' : '切换深浅色'}</span>`;
}

export function syncSettingsUI() {
    const settings = getSettings();

    // Sync Light DOM archive density buttons if present
    document.querySelectorAll('[data-md3e-density-btn]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.md3eDensityBtn === settings.density);
    });

    if (!settingsSheetEl) return;

    const scopeBadge = settingsSheetEl.querySelector('#md3e-current-scope-badge');
    if (scopeBadge) {
        scopeBadge.textContent = isDetailPage() ? '当前：作品详情页' : '当前：总体页面';
    }

    settingsSheetEl.querySelectorAll('[data-scope-tab]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.scopeTab === activeSettingsTab);
    });
    settingsSheetEl.querySelector('#md3e-panel-global')?.classList.toggle('is-hidden', activeSettingsTab !== 'global');
    settingsSheetEl.querySelector('#md3e-panel-detail')?.classList.toggle('is-hidden', activeSettingsTab !== 'detail');

    // Declarative sync for all option buttons and boolean switches
    settingsSheetEl.querySelectorAll('[data-setting-key]').forEach((btn) => {
        const key = btn.dataset.settingKey;
        if (btn.dataset.settingType === 'toggle') {
            const on = Boolean(settings[key]);
            btn.classList.toggle('is-on', on);
            btn.setAttribute('aria-checked', on ? 'true' : 'false');
        } else {
            const active = settings[key] === btn.dataset.settingValue;
            btn.classList.toggle(btn.classList.contains('md3e-palette-card') ? 'is-selected' : 'is-active', active);
        }
    });

    settingsSheetEl.querySelector('#md3e-detail-subcontrols')?.classList.toggle('is-disabled', !settings.detailUseSeparate);
}

export function openSettingsSheet() {
    closeOverlays();
    activeSettingsTab = isDetailPage() ? 'detail' : 'global';
    syncSettingsUI();
    openScrim();
    if (settingsSheetEl) settingsSheetEl.classList.add('open');
}

export function buildFabAndSettings() {
    const shadow = getOverlayShadow();
    if (shadow.querySelector('#md3e-fab-group')) return;
    activeSettingsTab = isDetailPage() ? 'detail' : 'global';

    fabGroupEl = document.createElement('div');
    fabGroupEl.id = 'md3e-fab-group';
    fabGroupEl.innerHTML = `
        <div class="md3e-fab-items">
            <button type="button" class="md3e-fab-mini" id="md3e-fab-top">${ICONS.arrowUp}<span>回到顶部</span></button>
            <button type="button" class="md3e-fab-mini" id="md3e-fab-mode">${ICONS.moon}<span>切换深浅色</span></button>
            <button type="button" class="md3e-fab-mini" id="md3e-fab-settings">${ICONS.palette}<span>主题设置</span></button>
        </div>
        <button type="button" class="md3e-fab-main" id="md3e-fab-main" aria-label="快捷工具菜单">${ICONS.plus}</button>
    `;
    shadow.appendChild(fabGroupEl);

    fabModeBtnEl = fabGroupEl.querySelector('#md3e-fab-mode');
    const mainFab = markRipple(fabGroupEl.querySelector('#md3e-fab-main'));
    mainFab.addEventListener('click', (e) => {
        e.stopPropagation();
        fabGroupEl.classList.toggle('open');
    });
    fabGroupEl.querySelector('#md3e-fab-top').addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        fabGroupEl.classList.remove('open');
    });
    fabModeBtnEl.addEventListener('click', () => {
        toggleCurrentScopeColorMode(showSnackbar);
        fabGroupEl.classList.remove('open');
    });
    fabGroupEl.querySelector('#md3e-fab-settings').addEventListener('click', () => {
        fabGroupEl.classList.remove('open');
        openSettingsSheet();
    });

    // Dismiss expanded FAB menu when clicking anywhere outside it
    document.addEventListener('click', (e) => {
        if (!fabGroupEl || !fabGroupEl.classList.contains('open')) return;
        const path = e.composedPath ? e.composedPath() : [];
        if (!path.includes(fabGroupEl)) {
            fabGroupEl.classList.remove('open');
        }
    });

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
                <div class="md3e-connected-group">
                    <button type="button" class="md3e-seg-btn" data-scope-tab="global">总体页面</button>
                    <button type="button" class="md3e-seg-btn" data-scope-tab="detail">作品详情页</button>
                </div>
            </div>

            <div class="md3e-palette-panel" id="md3e-panel-global">
                <div>
                    <div class="md3e-setting-label">总体外观模式</div>
                    <div class="md3e-connected-group">${renderSegButtons('globalColorMode', COLOR_MODES)}</div>
                </div>
                <div>
                    <div class="md3e-setting-label">总体色彩主题</div>
                    <div class="md3e-palette-grid">${renderPaletteCards('globalPalette', PALETTES)}</div>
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
                        <div class="md3e-connected-group">${renderSegButtons('detailColorMode', COLOR_MODES)}</div>
                    </div>
                    <div>
                        <div class="md3e-setting-label">详情页色彩主题</div>
                        <div class="md3e-palette-grid">${renderPaletteCards('detailPalette', DETAIL_PALETTES)}</div>
                    </div>
                </div>
            </div>

            <div>
                <div class="md3e-setting-label">列表视图密度</div>
                <div class="md3e-connected-group">${renderSegButtons('density', DENSITIES)}</div>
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
                    ${SHORTCUTS.map(([desc, kbd]) => `<div class="md3e-shortcut-row"><span>${desc}</span><span class="md3e-kbd">${kbd}</span></div>`).join('')}
                </div>
            </div>
        </div>
    `;
    shadow.appendChild(settingsSheetEl);

    settingsSheetEl.querySelector('#md3e-sheet-close').addEventListener('click', closeOverlays);

    // Single delegated click listener for all declarative settings controls
    settingsSheetEl.addEventListener('click', (e) => {
        const target = e.target && e.target.closest ? e.target.closest('[data-scope-tab], [data-setting-key]') : null;
        if (!target) return;
        if (target.dataset.scopeTab) {
            activeSettingsTab = target.dataset.scopeTab;
            syncSettingsUI();
            return;
        }
        const key = target.dataset.settingKey;
        if (target.dataset.settingType === 'toggle') {
            saveSettings({ [key]: !getSettings()[key] });
        } else {
            saveSettings({ [key]: target.dataset.settingValue });
        }
    });

    bindSwipeDismiss(
        [settingsSheetEl.querySelector('.md3e-sheet-handle'), settingsSheetEl.querySelector('.md3e-sheet-header')],
        'down',
        closeOverlays,
        () => settingsSheetEl.classList.contains('open') && window.innerWidth <= 640
    );

    registerOverlayCloser(() => {
        if (settingsSheetEl) settingsSheetEl.classList.remove('open');
        if (fabGroupEl) fabGroupEl.classList.remove('open');
    });

    syncSettingsUI();
    updateFabThemeIcon();
}

export function setupGlobalShortcuts(getPlayerCtrl) {
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeOverlays();
            return;
        }
        // Never hijack browser / OS shortcuts (Alt+Left/Right, Cmd+M, Ctrl+/, etc.)
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        // Use composedPath()[0] so typing inside Shadow DOM inputs is properly detected
        const activeTarget = (e.composedPath && e.composedPath()[0]) || e.target;
        const tag = (activeTarget && activeTarget.tagName) ? activeTarget.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || (activeTarget && activeTarget.isContentEditable)) return;

        if (e.key === '/') {
            e.preventDefault();
            focusSearch();
            return;
        }

        const ctrl = typeof getPlayerCtrl === 'function' ? getPlayerCtrl() : null;
        if (!ctrl) return;

        const inPlyr = Boolean(activeTarget && activeTarget.closest && activeTarget.closest('.plyr'));
        if (e.key === '[') {
            e.preventDefault();
            ctrl.stepChapter(-1);
            return;
        }
        if (e.key === ']') {
            e.preventDefault();
            ctrl.stepChapter(1);
            return;
        }
        if (inPlyr) return;

        if (e.code === 'Space') {
            // Allow focused buttons/links/controls to be activated natively with Space
            if (tag === 'button' || tag === 'a' || tag === 'summary' || (activeTarget && activeTarget.getAttribute?.('role') === 'button')) {
                return;
            }
            e.preventDefault();
            ctrl.togglePlay();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            ctrl.seekBy(-10);
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            ctrl.seekBy(10);
        } else if (e.key === 'm' || e.key === 'M') {
            e.preventDefault();
            ctrl.toggleMute();
        }
    });
}

export function registerTampermonkeyMenu() {
    try {
        if (typeof GM_registerMenuCommand === 'function') {
            GM_registerMenuCommand('🎨 打开 MD3E 主题设置', openSettingsSheet);
            GM_registerMenuCommand('🌓 切换当前页面深浅色', () => toggleCurrentScopeColorMode(showSnackbar));
        }
    } catch (_) { /* ignore */ }
}
