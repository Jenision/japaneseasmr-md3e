import { ICONS } from '../../core/icons.js';
import { markRipple } from '../../core/dom.js';
import { enhanceHeroAndSections } from './hero.js';
import { createMediaAdapter } from './media-adapter.js';
import { createChapterManager } from './chapters.js';
import { mountAudioControls } from './controls.js';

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
    } else if (selectSourceWrap) {
        const prevEl = hub.previousElementSibling;
        if (prevEl && prevEl.tagName === 'P' && /select\s*source/i.test(prevEl.textContent || '')) {
            prevEl.classList.add('md3e-select-source-label');
            hub.appendChild(prevEl);
        }
        hub.appendChild(selectSourceWrap);
    }

    if (cleanAudio) hub.appendChild(cleanAudio);
    if (audioPlayer) hub.appendChild(audioPlayer);
    if (dlLinks) {
        hub.appendChild(dlLinks);
        dlLinks.querySelectorAll('a').forEach((a) => {
            if (!a.querySelector('svg')) {
                a.innerHTML = `${ICONS.download}<span>${a.textContent.trim()}</span>`;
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
            if (ui) ui.updateMiniVisibility();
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
