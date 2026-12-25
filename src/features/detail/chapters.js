import { getSettings } from '../../core/store.js';
import { isElVisible } from './media-adapter.js';

const CHAPTER_EPSILON = 0.25;

export function parseChapterTime(raw, fallbackText = '') {
    const tryParse = (val) => {
        if (val === null || val === undefined) return NaN;
        const s = String(val).trim();
        if (!s) return NaN;
        if (/^\d+(?:\.\d+)?$/.test(s)) return Number(s);
        const parts = s.split(':').map(p => p.trim());
        if ((parts.length === 2 || parts.length === 3) && parts.every(p => /^\d+(?:\.\d+)?$/.test(p))) {
            return parts.reduce((acc, p) => acc * 60 + Number(p), 0);
        }
        return NaN;
    };
    const primary = tryParse(raw);
    return Number.isFinite(primary) ? primary : tryParse(fallbackText);
}

export function findActiveChapterIdx(chapters, cur) {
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
    Array.from(table.querySelectorAll('tr')).forEach((tr, domIdx) => {
        const titleLink = tr.querySelector('td.chapter_title a');
        const timeLink = tr.querySelector('td.start_time a');
        const anyLink = titleLink || timeLink || tr.querySelector('td a[data-value]');
        if (!anyLink) return;

        let rawVal = titleLink ? titleLink.getAttribute('data-value') : null;
        if (rawVal === null && timeLink) rawVal = timeLink.getAttribute('data-value');
        if (rawVal === null) rawVal = anyLink.getAttribute('data-value');

        const time = parseChapterTime(rawVal, timeLink ? timeLink.textContent : '');
        if (!Number.isFinite(time)) return;

        const title = (titleLink && (titleLink.getAttribute('data-track-title') || titleLink.textContent.trim()))
            || anyLink.getAttribute('data-track-title')
            || anyLink.textContent.trim()
            || '';

        chapters.push({ tr, link: titleLink || anyLink, time, title, domIdx });
    });
    chapters.sort((a, b) => (a.time - b.time) || (a.domIdx - b.domIdx));
    return chapters;
}

function createEqNode() {
    const eq = document.createElement('span');
    eq.className = 'md3e-eq';
    eq.innerHTML = '<span></span><span></span><span></span>';
    return eq;
}

/**
 * WeakMap-cached chapter manager: parses chapter tables once (instead of 4x/sec on timeupdate)
 * and only mutates DOM rows when the active chapter index or playback state changes.
 */
export function createChapterManager(adapter, onChapterSeek) {
    const { cleanAudio, audioPlayer } = adapter;
    const chapterCache = new WeakMap();
    const tableUiState = new WeakMap();
    let lastChpActiveEl = null;
    let lastChpPlaying = null;

    const getChapterTables = () => ['#plyr-chapter-playlist', '#basic-chapter-playlist']
        .map(sel => document.querySelector(sel))
        .filter(Boolean);

    const getChapters = (table) => {
        if (!table) return [];
        const cached = chapterCache.get(table);
        const rowCount = table.rows ? table.rows.length : table.querySelectorAll('tr').length;
        if (cached && cached.rowCount === rowCount) return cached.chapters;
        const chapters = parseChaptersFromTable(table);
        chapterCache.set(table, { rowCount, chapters });
        return chapters;
    };

    const getTableForMedia = (m) => {
        if (m && cleanAudio && cleanAudio.contains(m)) {
            return document.getElementById('plyr-chapter-playlist');
        }
        if (m && audioPlayer && audioPlayer.contains(m)) {
            return document.getElementById('basic-chapter-playlist');
        }
        const tables = getChapterTables();
        return tables.find(isElVisible) || tables[0] || null;
    };

    const getMediaForTable = (table) => {
        if (table && table.id === 'basic-chapter-playlist') return adapter.getBasicMedia() || adapter.getActiveMedia();
        if (table && table.id === 'plyr-chapter-playlist') return adapter.getCleanMedia() || adapter.getActiveMedia();
        return adapter.getActiveMedia();
    };

    // Delegated row click seeking
    getChapterTables().forEach((table) => {
        table.addEventListener('click', (e) => {
            const tr = e.target.closest('tr');
            if (!tr || !table.contains(tr)) return;
            const ch = getChapters(table).find(c => c.tr === tr);
            if (!ch) return;
            if (e.target.closest('a')) e.preventDefault();
            const m = getMediaForTable(table);
            if (!m) return;
            m.currentTime = ch.time;
            if (onChapterSeek) onChapterSeek(m);
            if (getSettings().autoPlayOnChapter && m.paused) {
                m.play().catch(() => {});
            }
        });
    });

    const syncTable = (table, m) => {
        const chapters = getChapters(table);
        if (!chapters.length) return '';
        const cur = Number.isFinite(m.currentTime) ? m.currentTime : 0;
        const isPlaying = !m.paused && !m.ended;
        const activeIdx = findActiveChapterIdx(chapters, cur);
        const activeTitle = chapters[activeIdx]?.title || '';

        const prev = tableUiState.get(table);
        if (prev && prev.activeIdx === activeIdx && prev.isPlaying === isPlaying) {
            return activeTitle;
        }
        tableUiState.set(table, { activeIdx, isPlaying });

        chapters.forEach((ch, idx) => {
            const isCur = idx === activeIdx;
            ch.tr.classList.toggle('md3e-chapter-active', isCur);
            const eq = ch.tr.querySelector('.md3e-eq');
            if (isCur && isPlaying && !eq && ch.link) {
                ch.link.appendChild(createEqNode());
            } else if ((!isCur || !isPlaying) && eq) {
                eq.remove();
            }
        });
        return activeTitle;
    };

    const syncChpPlaylist = (m) => {
        if (!cleanAudio || !m || !cleanAudio.contains(m)) return '';
        const playlistEl = cleanAudio.querySelector('.chp__playlist');
        if (!playlistEl) return '';
        const isPlaying = !m.paused && !m.ended;
        const activeItem = playlistEl.querySelector('.chp__item--active');
        const titleBox = activeItem?.querySelector('.chp__item__title');
        const firstSpan = titleBox?.querySelector('span:not(.md3e-eq)');
        const activeTrackTitle = titleBox ? (firstSpan ? firstSpan.textContent : titleBox.textContent).trim() : '';

        if (activeItem === lastChpActiveEl && isPlaying === lastChpPlaying) {
            return activeTrackTitle;
        }
        lastChpActiveEl = activeItem;
        lastChpPlaying = isPlaying;

        playlistEl.querySelectorAll('.chp__item').forEach((item) => {
            const isCur = item === activeItem;
            const eq = item.querySelector('.md3e-eq');
            const box = item.querySelector('.chp__item__title');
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
            if (!m || !m.isConnected) return '';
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
                if (getSettings().autoPlayOnChapter && m.paused) m.play().catch(() => {});
                return;
            }
            const chpItems = cleanAudio ? Array.from(cleanAudio.querySelectorAll('.chp__playlist .chp__item')) : [];
            if (chpItems.length) {
                const curIdx = Math.max(0, chpItems.findIndex(el => el.classList.contains('chp__item--active')));
                const nextIdx = Math.max(0, Math.min(chpItems.length - 1, curIdx + dir));
                if (chpItems[nextIdx]) chpItems[nextIdx].click();
            }
        }
    };
}
