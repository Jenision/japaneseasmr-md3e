import tokensCss from './styles/tokens.css';
import coreCss from './styles/core.css';
import archiveCss from './styles/archive.css';
import directoryCss from './styles/directory.css';
import detailCss from './styles/detail.css';
import commentsCss from './styles/comments.css';
import pageCss from './styles/page.css';

import { onSettingsChange } from './core/store.js';
import { detectRoute } from './core/route.js';
import { applyThemeAttributes, applyDynamicCoverTokens, onThemeApplied, watchSystemColorScheme } from './core/theme.js';
import { localizeSidebarWidgets } from './core/i18n.js';
import {
    injectStyle,
    ensureStylesLast,
    injectFonts,
    ensureMobileViewportMeta,
    installRippleDelegation,
    promoteLazyImages,
    disableLegacyCustomStylesheet,
    installCustomCssBlocker,
    onDocumentElementReady
} from './core/dom.js';

import { buildAppBarAndDrawer, updateAppbarThemeIcon } from './features/shell.js';
import {
    buildFabAndSettings,
    openSettingsSheet,
    syncSettingsUI,
    updateFabThemeIcon,
    setupGlobalShortcuts,
    registerTampermonkeyMenu
} from './features/settings.js';
import { enhanceArchivePage } from './features/archive.js';
import { enhanceDirectoryPage, enhanceExtendedSearchPage } from './features/directory.js';
import { enhanceSinglePostPage } from './features/detail/index.js';
import { localizeCommentsArea } from './features/comments.js';
import { enhanceStaticPage } from './features/page.js';

// 1. Immediate document-start anti-FOUC bootstrap + suppress legacy custom.css dark-theme hacks
watchSystemColorScheme();
const stopCustomCssBlocker = installCustomCssBlocker();

let readyFallbackTimer = null;
function markReady() {
    if (readyFallbackTimer) {
        clearTimeout(readyFallbackTimer);
        readyFallbackTimer = null;
    }
    if (document.documentElement) {
        document.documentElement.setAttribute('data-md3e-ready', '1');
    }
}

onDocumentElementReady(() => {
    applyThemeAttributes();
    injectStyle('md3e-tokens-css', tokensCss);
    injectRouteStyles(detectRoute(null, window.location));
    if (document.readyState === 'loading') {
        readyFallbackTimer = setTimeout(markReady, 4000);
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

let activePlayerCtrl = null;

function injectRouteStyles(route) {
    injectStyle('md3e-core-css', coreCss);
    if (route.type === 'archive') {
        injectStyle('md3e-archive-css', archiveCss);
    } else if (route.type === 'directory' || route.type === 'extended-search') {
        injectStyle('md3e-directory-css', directoryCss);
    } else if (route.type === 'detail') {
        injectStyle('md3e-detail-css', detailCss);
    } else if (route.type === 'page') {
        injectStyle('md3e-page-css', pageCss);
    }
    if (route.hasComments) {
        injectStyle('md3e-comments-css', commentsCss);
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

        if (route.type === 'detail') {
            activePlayerCtrl = enhanceSinglePostPage();
            applyThemeAttributes();
        } else if (route.type === 'directory') {
            enhanceDirectoryPage();
        } else if (route.type === 'extended-search') {
            enhanceExtendedSearchPage();
        } else if (route.type === 'archive') {
            enhanceArchivePage(route);
        } else if (route.type === 'page') {
            enhanceStaticPage();
        }

        if (route.hasComments) {
            localizeCommentsArea();
        }

        promoteLazyImages(document);
        setupGlobalShortcuts(() => activePlayerCtrl);
        registerTampermonkeyMenu();

        window.addEventListener('load', () => {
            disableLegacyCustomStylesheet();
            stopCustomCssBlocker();
            ensureStylesLast();
            localizeSidebarWidgets();
            if (route.hasComments) localizeCommentsArea();
            if (route.type === 'detail') applyDynamicCoverTokens();
        }, { once: true });

        window.addEventListener('pageshow', () => {
            disableLegacyCustomStylesheet();
            ensureStylesLast();
            applyThemeAttributes();
            markReady();
        });
    } finally {
        markReady();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
    init();
}
