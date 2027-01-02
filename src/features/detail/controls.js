import { ICONS } from '../../core/icons.js';
import { progressStore } from '../../core/store.js';
import { findPrimaryCoverSrc } from '../../core/theme.js';
import { formatTime, markRipple } from '../../core/dom.js';
import { getOverlayShadow, showSnackbar } from '../overlay-host.js';

const SPEEDS = [1.0, 1.25, 1.5, 2.0, 0.75];
const TIMER_MINUTES = [0, 15, 30, 45, 60];

export function mountAudioControls({ hub, postKey, workTitle, adapter, chapters }) {
    // 1. Light DOM Expressive Audio Controls Bar inside .md3e-player-hub
    const bar = document.createElement('div');
    bar.className = 'md3e-audio-controls';
    bar.innerHTML = `
        <div class="md3e-audio-transport">
            <button type="button" class="md3e-seek-btn" data-seek="-30" title="快退 30 秒">-30s</button>
            <button type="button" class="md3e-seek-btn" data-seek="-10" title="快退 10 秒">${ICONS.replay10}<span>10s</span></button>
            <button type="button" class="md3e-play-morph-btn" id="md3e-play-toggle" title="播放 / 暂停 (Space)">${ICONS.play}</button>
            <button type="button" class="md3e-seek-btn" data-seek="10" title="快进 10 秒"><span>10s</span>${ICONS.forward10}</button>
            <button type="button" class="md3e-seek-btn" data-seek="30" title="快进 30 秒">+30s</button>
        </div>
        <div class="md3e-audio-tools">
            <button type="button" class="md3e-tool-pill" id="md3e-speed-btn" title="切换播放倍速">${ICONS.speed}<span>1.0x</span></button>
            <button type="button" class="md3e-tool-pill" id="md3e-timer-btn" title="睡眠定时">${ICONS.timer}<span>定时: 关</span></button>
            <button type="button" class="md3e-tool-pill" id="md3e-ab-btn" title="A-B 片段循环">${ICONS.repeat}<span>A-B 循环</span></button>
        </div>
    `;
    const dlLinks = document.getElementById('dl_links');
    if (dlLinks && dlLinks.parentNode === hub) hub.insertBefore(bar, dlLinks);
    else hub.appendChild(bar);
    bar.querySelectorAll('button').forEach(markRipple);

    // 2. Shadow DOM Floating Mini-Player (completely isolated from WordPress CSS)
    const shadow = getOverlayShadow();
    const mini = document.createElement('div');
    mini.id = 'md3e-mini-player';
    const coverSrc = findPrimaryCoverSrc();
    mini.innerHTML = `
        <div class="md3e-mini-info">
            <div class="md3e-mini-title" id="md3e-mini-title"></div>
            <div class="md3e-mini-progress-track"><div class="md3e-mini-progress-fill" id="md3e-mini-fill"></div></div>
        </div>
        <button type="button" class="md3e-mini-seek-btn" data-mini-seek="-10">-10s</button>
        <button type="button" class="md3e-mini-play-btn" id="md3e-mini-play" aria-label="播放 / 暂停">${ICONS.play}</button>
        <button type="button" class="md3e-mini-seek-btn" data-mini-seek="10">+10s</button>
        <button type="button" class="md3e-icon-btn" id="md3e-mini-back" title="回到播放器" aria-label="回到播放器">${ICONS.arrowUp}</button>
    `;
    const attachMiniThumb = (src) => {
        if (!src || mini.querySelector('.md3e-mini-thumb')) return;
        const img = document.createElement('img');
        img.className = 'md3e-mini-thumb';
        img.src = src;
        img.alt = '';
        mini.prepend(img);
    };
    attachMiniThumb(coverSrc);
    shadow.appendChild(mini);

    const playBtn = bar.querySelector('#md3e-play-toggle');
    const miniPlayBtn = mini.querySelector('#md3e-mini-play');
    const speedBtn = bar.querySelector('#md3e-speed-btn');
    const timerBtn = bar.querySelector('#md3e-timer-btn');
    const abBtn = bar.querySelector('#md3e-ab-btn');
    const miniFill = mini.querySelector('#md3e-mini-fill');
    const miniTitle = mini.querySelector('#md3e-mini-title');
    miniTitle.textContent = workTitle || '正在播放';

    let hubInView = true;
    let lastPlayingState = null;
    let lastMiniTitle = miniTitle.textContent;
    let speedIdx = 0;
    let timerIdx = 0;
    let sleepRemaining = 0;
    let sleepInterval = null;
    let abA = null;
    let abB = null;
    let lastSavedSec = 0;

    const resetAbLoop = (silent = false) => {
        if (abA === null && abB === null) return;
        abA = null;
        abB = null;
        abBtn.classList.remove('is-active');
        abBtn.querySelector('span').textContent = 'A-B 循环';
        if (!silent) showSnackbar('A-B 循环已取消');
    };

    const updateMiniVisibility = () => {
        const m = adapter.getActiveMedia();
        const hasStarted = Boolean(m && ((m.currentTime || 0) > 0 || !m.paused));
        mini.classList.toggle('visible', !hubInView && hasStarted);
    };

    const syncPlayUI = () => {
        const m = adapter.getActiveMedia();
        const playing = Boolean(m && !m.paused && !m.ended);
        if (playing === lastPlayingState) return;
        lastPlayingState = playing;
        playBtn.classList.toggle('is-playing', playing);
        playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
        miniPlayBtn.classList.toggle('is-playing', playing);
        miniPlayBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
    };

    const syncSpeedUI = (rate) => {
        const r = Number.isFinite(rate) && rate > 0 ? rate : 1.0;
        const matchedIdx = SPEEDS.findIndex(s => Math.abs(s - r) < 0.01);
        if (matchedIdx !== -1) speedIdx = matchedIdx;
        const formatted = Number.isInteger(r) ? `${r.toFixed(1)}x` : `${Number(r.toFixed(2))}x`;
        const labelEl = speedBtn.querySelector('span');
        if (labelEl && labelEl.textContent !== formatted) labelEl.textContent = formatted;
        speedBtn.classList.toggle('is-active', Math.abs(r - 1.0) > 0.01);
    };

    const syncProgress = (m) => {
        if (!m || !m.isConnected) return;
        const cur = Number.isFinite(m.currentTime) ? m.currentTime : 0;
        const dur = Number.isFinite(m.duration) ? m.duration : 0;

        const chapterTitle = chapters.syncForMedia(m);
        if (m !== adapter.getActiveMedia()) return;

        if (dur > 0) {
            miniFill.style.width = `${Math.min(100, Math.max(0, (cur / dur) * 100))}%`;
        } else {
            miniFill.style.width = '0%';
        }

        if (abA !== null && abB !== null && cur >= abB) {
            m.currentTime = abA;
        }

        const nextTitle = chapterTitle ? `${chapterTitle} · ${workTitle}` : (workTitle || '正在播放');
        if (nextTitle !== lastMiniTitle) {
            lastMiniTitle = nextTitle;
            miniTitle.textContent = nextTitle;
        }

        if (m.ended || (dur > 30 && cur >= dur - 15)) {
            if (lastSavedSec > 0) {
                lastSavedSec = 0;
                progressStore.clear(postKey);
            }
        } else if (cur > 15 && Math.abs(cur - lastSavedSec) >= 5) {
            lastSavedSec = cur;
            progressStore.set(postKey, cur);
        }
    };

    const onSourceChange = () => {
        resetAbLoop(true);
        miniFill.style.width = '0%';
        updateMiniVisibility();
    };

    // Transport & Tool Controls
    playBtn.addEventListener('click', () => adapter.togglePlay());
    miniPlayBtn.addEventListener('click', () => adapter.togglePlay());
    bar.querySelectorAll('[data-seek]').forEach((b) => {
        b.addEventListener('click', () => adapter.seekBy(Number(b.dataset.seek)));
    });
    mini.querySelectorAll('[data-mini-seek]').forEach((b) => {
        b.addEventListener('click', () => adapter.seekBy(Number(b.dataset.miniSeek)));
    });
    mini.querySelector('#md3e-mini-back').addEventListener('click', () => {
        hub.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    speedBtn.addEventListener('click', () => {
        speedIdx = (speedIdx + 1) % SPEEDS.length;
        adapter.setPlaybackRate(SPEEDS[speedIdx]);
    });

    timerBtn.addEventListener('click', () => {
        timerIdx = (timerIdx + 1) % TIMER_MINUTES.length;
        const mins = TIMER_MINUTES[timerIdx];
        clearInterval(sleepInterval);
        if (mins === 0) {
            sleepRemaining = 0;
            timerBtn.classList.remove('is-active');
            timerBtn.querySelector('span').textContent = '定时: 关';
            showSnackbar('睡眠定时已关闭');
            return;
        }
        sleepRemaining = mins * 60;
        timerBtn.classList.add('is-active');
        timerBtn.querySelector('span').textContent = formatTime(sleepRemaining);
        showSnackbar(`睡眠定时已设为 ${mins} 分钟`);
        sleepInterval = setInterval(() => {
            sleepRemaining -= 1;
            if (sleepRemaining <= 0) {
                clearInterval(sleepInterval);
                timerIdx = 0;
                timerBtn.classList.remove('is-active');
                timerBtn.querySelector('span').textContent = '定时: 关';
                adapter.pauseAll();
                showSnackbar('睡眠定时结束，已自动暂停播放');
            } else {
                timerBtn.querySelector('span').textContent = formatTime(sleepRemaining);
            }
        }, 1000);
    });

    abBtn.addEventListener('click', () => {
        const m = adapter.getActiveMedia();
        if (!m) return;
        if (abA === null) {
            abA = m.currentTime || 0;
            abBtn.classList.add('is-active');
            abBtn.querySelector('span').textContent = `A ${formatTime(abA)} → B?`;
        } else if (abB === null) {
            const now = m.currentTime || 0;
            if (now <= abA + 0.5) {
                showSnackbar('B 点时间必须晚于 A 点');
                return;
            }
            abB = now;
            abBtn.querySelector('span').textContent = `${formatTime(abA)}–${formatTime(abB)}`;
            showSnackbar(`A-B 循环已开启 (${formatTime(abA)} - ${formatTime(abB)})`);
        } else {
            resetAbLoop(false);
        }
    });

    // Resume saved progress prompt
    const saved = progressStore.get(postKey);
    if (saved && saved.time > 15) {
        lastSavedSec = saved.time;
        setTimeout(() => {
            showSnackbar(`上次听到 ${formatTime(saved.time)}`, '继续播放', () => {
                const m = adapter.getActiveMedia();
                if (!m) return;
                const seekAndSync = () => {
                    const target = Number.isFinite(m.duration) && m.duration > 0
                        ? Math.min(saved.time, Math.max(0, m.duration - 1))
                        : saved.time;
                    m.currentTime = target;
                    syncProgress(m);
                };
                if (m.readyState >= 1) {
                    seekAndSync();
                    m.play().catch(() => {});
                } else {
                    m.addEventListener('loadedmetadata', seekAndSync, { once: true });
                    m.play().catch(() => {});
                }
            }, 7000);
        }, 900);
    }

    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                hubInView = entry.isIntersecting;
                updateMiniVisibility();
            });
        }, { threshold: 0.05 });
        io.observe(hub);
    }

    // Backfill thumbnail if cover appeared late (e.g. Fotorama loaded after DOMContentLoaded)
    if (!coverSrc) {
        window.addEventListener('load', () => {
            attachMiniThumb(findPrimaryCoverSrc());
        }, { once: true });
    }

    return {
        syncPlayUI,
        syncSpeedUI,
        syncProgress,
        updateMiniVisibility,
        onSourceChange,
        controller: {
            togglePlay: () => adapter.togglePlay(),
            seekBy: (delta) => adapter.seekBy(delta),
            toggleMute: () => {
                const m = adapter.getActiveMedia();
                if (m) {
                    m.muted = !m.muted;
                    showSnackbar(m.muted ? '已静音' : '已取消静音');
                }
            },
            stepChapter: (dir) => chapters.stepChapter(dir)
        }
    };
}
