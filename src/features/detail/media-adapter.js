export function isElVisible(el) {
    if (!el || !el.isConnected) return false;
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden';
}

/**
 * Unified adapter abstracting Plyr (#cleanp_audio), CleanPlayer multi-track,
 * native Player 2 (#audioplayer / #audio), and both #select-id & legacy #selectSource switchers.
 */
export function createMediaAdapter({ cleanAudio, audioPlayer, selectId, selectSource, onPlayState, onTimeUpdate, onRateChange, onSourceChange }) {
    let currentPlaybackRate = 1.0;
    const boundMedia = new WeakSet();

    const getCleanMedia = () => (cleanAudio ? cleanAudio.querySelector('video, audio') : null);

    const getBasicMediaEls = () => {
        const list = [];
        if (audioPlayer) {
            audioPlayer.querySelectorAll('audio, video').forEach((el) => {
                if (el.isConnected) list.push(el);
            });
        }
        const byId = document.getElementById('audio');
        if (byId && byId.isConnected && !list.includes(byId)) list.push(byId);
        return list;
    };

    const getBasicMedia = () => {
        const list = getBasicMediaEls();
        if (!list.length) return null;
        return list.find(m => !m.paused && !m.ended) || list[0];
    };

    const getLiveMediaEls = () => {
        const list = [];
        const cm = getCleanMedia();
        if (cm && cm.isConnected) list.push(cm);
        getBasicMediaEls().forEach((bm) => {
            if (!list.includes(bm)) list.push(bm);
        });
        return list;
    };

    const getActiveMedia = () => {
        const cleanM = getCleanMedia();
        const basicM = getBasicMedia();
        // Prefer actively playing media even when viewing Download tab
        if (cleanM && cleanM.isConnected && !cleanM.paused && !cleanM.ended) return cleanM;
        if (basicM && basicM.isConnected && !basicM.paused && !basicM.ended) return basicM;
        // Otherwise prefer currently visible player container
        if (isElVisible(audioPlayer) && basicM && basicM.isConnected) return basicM;
        if (isElVisible(cleanAudio) && cleanM && cleanM.isConnected) return cleanM;
        return (cleanM && cleanM.isConnected ? cleanM : null) || (basicM && basicM.isConnected ? basicM : null);
    };

    const bindMediaElement = (m) => {
        if (!m || boundMedia.has(m)) return false;
        boundMedia.add(m);
        if (currentPlaybackRate !== 1.0) {
            m.playbackRate = currentPlaybackRate;
        }
        const emitPlayState = () => {
            if (onPlayState) onPlayState(m);
            if (onTimeUpdate) onTimeUpdate(m);
        };
        const emitTime = () => {
            if (onTimeUpdate) onTimeUpdate(m);
        };
        m.addEventListener('play', emitPlayState);
        m.addEventListener('pause', emitPlayState);
        m.addEventListener('ended', emitPlayState);
        m.addEventListener('timeupdate', emitTime);
        m.addEventListener('seeking', emitTime);
        m.addEventListener('seeked', emitTime);
        m.addEventListener('loadedmetadata', emitTime);
        m.addEventListener('durationchange', emitTime);
        m.addEventListener('ratechange', () => {
            if (m === getActiveMedia()) {
                currentPlaybackRate = m.playbackRate || 1.0;
                if (onRateChange) onRateChange(currentPlaybackRate);
            }
        });
        return true;
    };

    const bindAvailableMedia = (forceSync = false) => {
        let newlyBound = false;
        getLiveMediaEls().forEach((m) => {
            if (bindMediaElement(m)) newlyBound = true;
        });
        if (!newlyBound && !forceSync) return;
        const active = getActiveMedia();
        if (onPlayState) onPlayState(active);
        if (active) {
            if (onRateChange) onRateChange(active.playbackRate || currentPlaybackRate);
            if (onTimeUpdate) onTimeUpdate(active);
        }
    };

    // Observe ONLY #cleanp_audio and #audioplayer (never outer hub) to avoid self-triggering loops
    if ('MutationObserver' in window) {
        const observer = new MutationObserver(() => bindAvailableMedia(false));
        if (cleanAudio) observer.observe(cleanAudio, { childList: true, subtree: true });
        if (audioPlayer) observer.observe(audioPlayer, { childList: true, subtree: true });
    }
    setTimeout(() => bindAvailableMedia(false), 300);
    setTimeout(() => bindAvailableMedia(false), 800);
    window.addEventListener('load', () => bindAvailableMedia(true), { once: true });

    const scheduleSourceSync = (delay = 0) => {
        setTimeout(() => {
            bindAvailableMedia(true);
            if (onSourceChange) onSourceChange();
        }, delay);
    };

    if (selectId) selectId.addEventListener('click', () => scheduleSourceSync(0));
    if (selectSource) selectSource.addEventListener('change', () => scheduleSourceSync(0));
    if (cleanAudio) {
        cleanAudio.addEventListener('click', (e) => {
            if (e.target?.closest?.('.chp__item, .chp__control__prev, .chp__control__next')) {
                scheduleSourceSync(50);
            }
        });
    }

    bindAvailableMedia(true);

    return {
        cleanAudio,
        audioPlayer,
        getCleanMedia,
        getBasicMedia,
        getLiveMediaEls,
        getActiveMedia,
        getPlaybackRate: () => currentPlaybackRate,
        setPlaybackRate(rate) {
            currentPlaybackRate = rate;
            getLiveMediaEls().forEach((m) => { m.playbackRate = rate; });
            if (onRateChange) onRateChange(rate);
        },
        togglePlay() {
            const m = getActiveMedia();
            if (!m) return;
            if (m.paused) m.play().catch(() => {});
            else m.pause();
            if (onPlayState) onPlayState(m);
        },
        seekBy(delta) {
            const m = getActiveMedia();
            if (!m) return;
            const cur = Number.isFinite(m.currentTime) ? m.currentTime : 0;
            let next = Math.max(0, cur + delta);
            if (Number.isFinite(m.duration) && m.duration > 0) next = Math.min(m.duration, next);
            m.currentTime = next;
            if (onTimeUpdate) onTimeUpdate(m);
        },
        pauseAll() {
            getLiveMediaEls().forEach((m) => { if (!m.paused) m.pause(); });
        },
        bindAvailableMedia
    };
}
