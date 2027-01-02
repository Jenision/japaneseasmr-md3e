import { ICONS } from '../../core/icons.js';
import { markRipple } from '../../core/dom.js';
import { enhanceHeroAndSections } from './hero.js';
import { createMediaAdapter } from './media-adapter.js';
import { createChapterManager } from './chapters.js';
import { mountAudioControls } from './controls.js';

export function filterSourceOptions(options) {
    return Array.from(options || [])
        .map((opt, idx) => ({
            index: typeof opt.index === 'number' ? opt.index : idx,
            label: (opt.textContent || opt.label || '').trim(),
            disabled: Boolean(opt.disabled)
        }))
        .filter((opt) => {
            if (opt.disabled || !opt.label || /^[-–—_=\s]+$/.test(opt.label)) return false;
            if (opt.index === 0 && /^select(?:\s+source)?$/i.test(opt.label)) return false;
            return true;
        });
}

function mountLegacySourceSwitcher(hub, selectSource, selectSourceWrap) {
    const prevEl = hub.previousElementSibling;
    if (prevEl && prevEl.tagName === 'P' && /select\s*source/i.test(prevEl.textContent || '')) {
        prevEl.classList.add('md3e-select-source-label');
        prevEl.textContent = '选择音源';
        hub.appendChild(prevEl);
    }
    hub.appendChild(selectSourceWrap);

    const validOptions = filterSourceOptions(selectSource.options);
    if (!validOptions.length) return;

    selectSource.classList.add('md3e-legacy-hidden');

    const switcher = document.createElement('div');
    switcher.className = 'md3e-source-switcher';
    const group = document.createElement('div');
    group.className = 'md3e-connected-group';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', '选择音源');

    const btns = validOptions.map((opt) => {
        const btn = markRipple(document.createElement('button'));
        btn.type = 'button';
        btn.className = 'md3e-seg-btn';
        btn.dataset.sourceIndex = String(opt.index);
        btn.textContent = opt.label;
        btn.addEventListener('click', () => {
            if (selectSource.selectedIndex !== opt.index) {
                selectSource.selectedIndex = opt.index;
                selectSource.dispatchEvent(new Event('change', { bubbles: true }));
            }
            syncActive();
        });
        group.appendChild(btn);
        return btn;
    });

    const syncActive = () => {
        btns.forEach((b) => {
            b.classList.toggle('is-active', Number(b.dataset.sourceIndex) === selectSource.selectedIndex);
        });
    };
    selectSource.addEventListener('change', syncActive);
    syncActive();

    switcher.appendChild(group);
    hub.appendChild(switcher);
}

export function enhanceSinglePostPage() {
    const contentCol = document.querySelector('.site-column-content .site-column-wrapper');
    const entryContent = document.querySelector('.entry-content');
    if (!contentCol || !entryContent) return null;

    const { postKey, workTitle } = enhanceHeroAndSections(contentCol, entryContent);

    const selectId = document.getElementById('select-id');
    const selectSource = document.getElementById('selectSource');
    const selectSourceWrap = selectSource ? (selectSource.closest('div') || selectSource) : null;
    const cleanAudio = document.getElementById('cleanp_audio') || entryContent.querySelector('.cleanPlayer');
    const audioPlayer = document.getElementById('audioplayer');
    const dlLinks = document.getElementById('dl_links');
    const hubAnchor = selectId || selectSourceWrap || cleanAudio || audioPlayer;

    if (!hubAnchor || (!cleanAudio && !audioPlayer && !document.getElementById('audio'))) {
        return null;
    }

    let hub = document.querySelector('.md3e-player-hub');
    if (hub) return null;

    hub = document.createElement('section');
    hub.className = 'md3e-player-hub';
    hubAnchor.parentNode.insertBefore(hub, hubAnchor);

    if (selectId) {
        hub.appendChild(selectId);
        selectId.querySelectorAll('a.select-a').forEach(markRipple);
    } else if (selectSource && selectSourceWrap) {
        mountLegacySourceSwitcher(hub, selectSource, selectSourceWrap);
    }

    if (cleanAudio) hub.appendChild(cleanAudio);
    if (audioPlayer) hub.appendChild(audioPlayer);
    if (dlLinks) {
        hub.appendChild(dlLinks);
        dlLinks.querySelectorAll('a').forEach((a) => {
            if (!a.querySelector('svg')) {
                const label = a.textContent.trim();
                a.innerHTML = `${ICONS.download}<span></span>`;
                a.querySelector('span').textContent = label;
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

    // Initial UI sync once controls are mounted
    ui.syncPlayUI();
    const active = adapter.getActiveMedia();
    if (active) {
        ui.syncSpeedUI(active.playbackRate || adapter.getPlaybackRate());
        ui.syncProgress(active);
    }

    return ui.controller;
}
