import test from 'node:test';
import assert from 'node:assert/strict';

import { migrateSettings, createLruStore, DEFAULT_SETTINGS } from '../src/core/store.js';
import { detectRoute, isDateArchiveUrl, isDetailUrl } from '../src/core/route.js';
import { formatMonthArchiveLabel, formatCommentDateLabel, localizeSortLabel, localizeTagGroupTitle } from '../src/core/i18n.js';
import { formatTime, extractRjCode, disableLegacyCustomStylesheet } from '../src/core/dom.js';
import { classifyCategoryLink } from '../src/features/archive.js';
import { getDirectoryBucket } from '../src/features/directory.js';
import { parseChapterTime, findActiveChapterIdx } from '../src/features/detail/chapters.js';
import { filterSourceOptions } from '../src/features/detail/index.js';

test('migrateSettings preserves v1.0.0 single-scope preferences safely', () => {
    assert.equal(DEFAULT_SETTINGS.globalColorMode, 'auto');
    assert.equal(DEFAULT_SETTINGS.detailColorMode, 'auto');
    const res = migrateSettings({ colorMode: 'light', palette: 'dynamic', density: 'compact' });
    assert.equal(res.globalColorMode, 'light');
    assert.equal(res.globalPalette, 'sakura');
    assert.equal(res.density, 'compact');
    assert.equal(res.detailPalette, DEFAULT_SETTINGS.detailPalette);
});

test('createLruStore enforces bounded maxEntries by most recent updated timestamp', () => {
    const backing = new Map();
    const fakeStore = {
        get: (k, fb) => (backing.has(k) ? backing.get(k) : fb),
        set: (k, v) => backing.set(k, v)
    };
    const lru = createLruStore('test_lru', 2, fakeStore);
    lru.set('a', { time: 10 });
    // Force distinct timestamps
    backing.get('test_lru').a.updated = 100;
    lru.set('b', { time: 20 });
    backing.get('test_lru').b.updated = 200;
    lru.set('c', { time: 30 });
    assert.equal(lru.get('a'), null);
    assert.equal(lru.get('b')?.time, 20);
    assert.equal(lru.get('c')?.time, 30);
});

test('route detection handles homepage, date archives, directories, extended-search, detail, and pages', () => {
    assert.equal(isDetailUrl('/153431/'), true);
    assert.equal(isDetailUrl('/12007'), true);
    assert.equal(isDateArchiveUrl('/date/2018/11/'), true);
    assert.equal(isDateArchiveUrl('/date/2026/'), true);
    assert.equal(isDateArchiveUrl('/2026/11/page/2/'), true);

    assert.equal(detectRoute(null, { pathname: '/', search: '' }).type, 'archive');
    assert.equal(detectRoute(null, { pathname: '/date/2018/11/', search: '' }).type, 'archive');
    assert.equal(detectRoute(null, { pathname: '/tag/binaural/', search: '' }).type, 'archive');
    assert.equal(detectRoute(null, { pathname: '/category/rating/sfw/', search: '' }).type, 'archive');
    assert.equal(detectRoute(null, { pathname: '/', search: '?s=whisper' }).type, 'archive');
    assert.equal(detectRoute(null, { pathname: '/tags/', search: '' }).type, 'directory');
    assert.equal(detectRoute(null, { pathname: '/cv/', search: '' }).type, 'directory');
    assert.equal(detectRoute(null, { pathname: '/circles/', search: '' }).type, 'directory');
    assert.equal(detectRoute(null, { pathname: '/extended-search/', search: '' }).type, 'extended-search');
    assert.equal(detectRoute(null, { pathname: '/153431/', search: '' }).type, 'detail');
    assert.equal(detectRoute(null, { pathname: '/info/', search: '' }).type, 'page');
    assert.equal(detectRoute(null, { pathname: '/request/', search: '' }).type, 'page');
});

test('classifyCategoryLink correctly identifies NSFW (R-15), SFW, NSFW, R-18G, Requested, and Circles', () => {
    assert.deepEqual(classifyCategoryLink('NSFW (R-15)', 'https://japaneseasmr.com/category/rating/r-15/'), {
        kind: 'rating', variant: 'is-r15', text: 'NSFW (R-15)'
    });
    assert.deepEqual(classifyCategoryLink('SFW', '/category/rating/sfw/'), {
        kind: 'rating', variant: 'is-sfw', text: 'SFW'
    });
    assert.deepEqual(classifyCategoryLink('NSFW', '/category/rating/maniax/'), {
        kind: 'rating', variant: 'is-nsfw', text: 'NSFW'
    });
    assert.deepEqual(classifyCategoryLink('Requested', '/category/requested/'), {
        kind: 'rating', variant: 'is-req', text: 'Requested'
    });
    assert.deepEqual(classifyCategoryLink('Atelier Voice', '/category/atelier-voice/'), {
        kind: 'circle', text: 'Atelier Voice'
    });
});

test('i18n helpers localize months, comments, sort queries, and tag groups', () => {
    assert.deepEqual(formatMonthArchiveLabel('November 2026'), { zh: '2026年11月', raw: 'November 2026' });
    assert.equal(formatCommentDateLabel('November 29, 2026 at 01:35'), '2026年11月29日 01:35');
    assert.equal(localizeSortLabel('Month', '/?orderby=post_views&order=desc&date=month').label, '本月热门');
    assert.equal(localizeSortLabel('Two weeks', '/?orderby=comment_count&order=desc&date=2_weeks').label, '两周热评');
    assert.equal(localizeSortLabel('Ascending order', '/?orderby=title&order=asc').label, '标题 A–Z');
    assert.equal(localizeTagGroupTitle('Focus/Appeals 【こだわり/アピール】'), 'こだわり / 特色');
});

test('time, RJ code, bucket, and chapter helpers handle edge cases', () => {
    assert.equal(formatTime(65), '01:05');
    assert.equal(formatTime(3661), '01:01:01');
    assert.equal(extractRjCode('[261201][Circle] Title [RJ01234567]'), 'RJ01234567');
    assert.equal(extractRjCode('no code', 'https://pic.weeabo0.xyz/BJ192156_img_main.jpg'), 'BJ192156');
    assert.equal(getDirectoryBucket('alpha'), 'A');
    assert.equal(getDirectoryBucket('3D Sound'), '0-9');
    assert.equal(getDirectoryBucket('御子柴泉'), 'OTHER');

    assert.equal(parseChapterTime('125.5'), 125.5);
    assert.equal(parseChapterTime('', '01:02:03'), 3723);
    const chs = [{ time: 0 }, { time: 60 }, { time: 180 }];
    assert.equal(findActiveChapterIdx(chs, 0), 0);
    assert.equal(findActiveChapterIdx(chs, 59.8), 1); // within 0.25s epsilon
    assert.equal(findActiveChapterIdx(chs, 185), 2);
});

test('disableLegacyCustomStylesheet disables custom.css links while preserving style.css', () => {
    const makeLink = (id, href) => {
        const listeners = {};
        return {
            tagName: 'LINK',
            id,
            disabled: false,
            media: 'all',
            sheet: { disabled: false },
            dataset: {},
            getAttribute: (name) => (name === 'href' ? href : name === 'rel' ? 'stylesheet' : null),
            addEventListener: (ev, fn) => { listeners[ev] = fn; },
            _listeners: listeners
        };
    };
    const customById = makeLink('custom-style-css', '/foo.css');
    const customByHref = makeLink('other-id', 'https://japaneseasmr.com/wp-content/themes/podcast/css/custom.css?ver=107');
    const baseStyle = makeLink('podcast-style-css', 'https://japaneseasmr.com/wp-content/themes/podcast/style.css?ver=25');
    const fakeRoot = { querySelectorAll: () => [customById, customByHref, baseStyle] };

    assert.equal(disableLegacyCustomStylesheet(fakeRoot), true);
    assert.equal(customById.disabled, true);
    assert.equal(customById.media, 'not all');
    assert.equal(customById.sheet.disabled, true);
    assert.equal(customByHref.disabled, true);
    assert.equal(customByHref.media, 'not all');
    assert.equal(baseStyle.disabled, false);
    assert.equal(baseStyle.media, 'all');
});

test('filterSourceOptions strips placeholder and divider options while preserving source indexes', () => {
    const opts = [
        { index: 0, textContent: 'Select', disabled: false },
        { index: 1, textContent: 'Audio', disabled: false },
        { index: 2, textContent: '--------------------', disabled: false },
        { index: 3, textContent: 'Audio | Alt Player', disabled: false },
        { index: 4, textContent: '--------------------', disabled: true },
        { index: 5, textContent: 'Download', disabled: false }
    ];
    assert.deepEqual(filterSourceOptions(opts), [
        { index: 1, label: 'Audio', disabled: false },
        { index: 3, label: 'Audio | Alt Player', disabled: false },
        { index: 5, label: 'Download', disabled: false }
    ]);
});

