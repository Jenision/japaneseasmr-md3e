const STORE_PREFIX = 'md3e_jasmr_';

export const DEFAULT_SETTINGS = Object.freeze({
    globalColorMode: 'auto',   // 'auto' | 'light' | 'dark'
    globalPalette: 'sakura',   // 'sakura' | 'lavender' | 'matcha' | 'cobalt'
    detailUseSeparate: true,   // true = independent detail page scheme; false = follow global
    detailColorMode: 'auto',   // 'auto' | 'light' | 'dark'
    detailPalette: 'dynamic',  // 'dynamic' | 'sakura' | 'lavender' | 'matcha' | 'cobalt'
    density: 'comfortable',    // 'comfortable' | 'compact' | 'list'
    hideAds: true,
    autoPlayOnChapter: true
});

export const store = {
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
        let savedViaGM = false;
        try {
            if (typeof GM_setValue === 'function') {
                GM_setValue(key, value);
                savedViaGM = true;
            }
        } catch (_) { /* ignore */ }
        if (!savedViaGM) {
            try {
                localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value));
            } catch (_) { /* ignore */ }
        }
    }
};

const VALID_COLOR_MODES = new Set(['auto', 'light', 'dark']);
const VALID_GLOBAL_PALETTES = new Set(['sakura', 'lavender', 'matcha', 'cobalt']);
const VALID_DETAIL_PALETTES = new Set(['dynamic', 'sakura', 'lavender', 'matcha', 'cobalt']);
const VALID_DENSITIES = new Set(['comfortable', 'compact', 'list']);

export function migrateSettings(raw) {
    const base = (raw && typeof raw === 'object') ? raw : {};
    const rawGlobalMode = base.globalColorMode ?? base.colorMode;
    const rawGlobalPalette = base.globalPalette ?? (base.palette === 'dynamic' ? 'sakura' : base.palette);

    return {
        globalColorMode: VALID_COLOR_MODES.has(rawGlobalMode) ? rawGlobalMode : DEFAULT_SETTINGS.globalColorMode,
        globalPalette: VALID_GLOBAL_PALETTES.has(rawGlobalPalette) ? rawGlobalPalette : DEFAULT_SETTINGS.globalPalette,
        detailUseSeparate: typeof base.detailUseSeparate === 'boolean' ? base.detailUseSeparate : DEFAULT_SETTINGS.detailUseSeparate,
        detailColorMode: VALID_COLOR_MODES.has(base.detailColorMode) ? base.detailColorMode : DEFAULT_SETTINGS.detailColorMode,
        detailPalette: VALID_DETAIL_PALETTES.has(base.detailPalette) ? base.detailPalette : DEFAULT_SETTINGS.detailPalette,
        density: VALID_DENSITIES.has(base.density) ? base.density : DEFAULT_SETTINGS.density,
        hideAds: typeof base.hideAds === 'boolean' ? base.hideAds : DEFAULT_SETTINGS.hideAds,
        autoPlayOnChapter: typeof base.autoPlayOnChapter === 'boolean' ? base.autoPlayOnChapter : DEFAULT_SETTINGS.autoPlayOnChapter
    };
}

let currentSettings = migrateSettings(store.get('settings', {}));
const settingsListeners = new Set();

export function getSettings() {
    return currentSettings;
}

export function onSettingsChange(listener) {
    settingsListeners.add(listener);
    return () => settingsListeners.delete(listener);
}

export function saveSettings(patch) {
    currentSettings = migrateSettings({ ...currentSettings, ...patch });
    store.set('settings', currentSettings);
    settingsListeners.forEach((fn) => {
        try { fn(currentSettings, patch); } catch (_) { /* ignore */ }
    });
    return currentSettings;
}

/**
 * Bounded LRU map persisted under a single storage key to prevent unbounded key growth.
 */
export function createLruStore(storageKey, maxEntries = 100, backingStore = store) {
    const readMap = () => {
        const raw = backingStore.get(storageKey, null);
        return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? { ...raw } : {};
    };

    const writeMap = (map) => {
        const entries = Object.entries(map);
        if (entries.length > maxEntries) {
            entries.sort((a, b) => ((b[1] && b[1].updated) || 0) - ((a[1] && a[1].updated) || 0));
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

const progressLru = createLruStore('playback_progress', 100);
const hueLru = createLruStore('dynamic_hue_cache', 150);

export const progressStore = {
    get(postKey) {
        const entry = progressLru.get(postKey);
        if (entry && typeof entry.time === 'number') return entry;
        // Transparent fallback to pre-v2 per-post key
        const legacy = store.get('progress_' + postKey, null);
        return (legacy && typeof legacy.time === 'number') ? legacy : null;
    },
    set(postKey, timeSec) {
        progressLru.set(postKey, { time: Math.floor(timeSec) });
    },
    clear(postKey) {
        if (!postKey) return;
        progressLru.remove(postKey);
        if (store.get('progress_' + postKey, null) !== null) {
            store.set('progress_' + postKey, null);
        }
    }
};

export const hueCache = {
    get(coverSrc) {
        const entry = hueLru.get(coverSrc);
        return (entry && typeof entry.hue === 'number') ? entry.hue : null;
    },
    set(coverSrc, hue) {
        if (typeof hue === 'number' && Number.isFinite(hue)) {
            hueLru.set(coverSrc, { hue: Math.round(hue) });
        }
    }
};

export const searchHistoryStore = {
    get() {
        const list = store.get('search_history', []);
        return Array.isArray(list) ? list : [];
    },
    set(list) {
        store.set('search_history', list.slice(0, 8));
    },
    add(term) {
        const clean = (term || '').trim();
        if (!clean) return;
        this.set([clean, ...this.get().filter(t => t !== clean)]);
    },
    remove(term) {
        this.set(this.get().filter(t => t !== term));
    },
    clear() {
        this.set([]);
    }
};
