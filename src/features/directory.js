import { ICONS } from '../core/icons.js';
import { formatMonthArchiveLabel, localizeTagGroupTitle } from '../core/i18n.js';
import { markRipple } from '../core/dom.js';

const BATCH_SIZE = 240;

const QUICK_NAV_LINKS = [
    { key: 'home', label: '全部作品', href: '/' },
    { key: 'cv', label: 'CV 声优', href: '/cv/' },
    { key: 'circles', label: '社团', href: '/circles/' },
    { key: 'tags', label: 'Tags 标签', href: '/tags/' }
];

export function getDirectoryBucket(label) {
    if (!label) return 'OTHER';
    const ch = label.trim().charAt(0).toUpperCase();
    if (ch >= 'A' && ch <= 'Z') return ch;
    if (ch >= '0' && ch <= '9') return '0-9';
    return 'OTHER';
}

function parseTagAnchor(a) {
    const label = (a.querySelector('.tag-groups-label') || a).textContent.trim();
    const href = a.getAttribute('href') || '#';
    const titleAttr = a.getAttribute('title') || '';
    const cntMatch = titleAttr.match(/\((\d+)\)\s*$/);
    const count = cntMatch ? parseInt(cntMatch[1], 10) : 0;
    return {
        label,
        lower: label.toLowerCase(),
        href,
        count,
        bucket: getDirectoryBucket(label),
        title: titleAttr
    };
}

function buildDirQuickNav(activeKey) {
    const nav = document.createElement('div');
    nav.className = 'md3e-dir-nav-pills';
    QUICK_NAV_LINKS.forEach((it) => {
        const a = document.createElement('a');
        a.className = 'md3e-filter-chip' + (it.key === activeKey ? ' is-selected' : '');
        a.href = it.href;
        a.textContent = it.label;
        markRipple(a);
        nav.appendChild(a);
    });
    return nav;
}

function createDirChip(it, hotThreshold) {
    const a = document.createElement('a');
    a.className = 'md3e-dir-chip' + (it.count >= hotThreshold ? ' is-hot' : '');
    a.href = it.href;
    if (it.title) a.title = it.title;
    const nameSpan = document.createElement('span');
    nameSpan.textContent = it.label;
    a.appendChild(nameSpan);
    if (it.count > 0) {
        const cnt = document.createElement('span');
        cnt.className = 'md3e-dir-count';
        cnt.textContent = String(it.count);
        a.appendChild(cnt);
    }
    return a;
}

function buildMonthlyCard(titleText, items) {
    const card = document.createElement('section');
    card.className = 'md3e-monthly-card';
    card.innerHTML = `
        <div class="md3e-monthly-header">
            <h2 class="md3e-monthly-title">${ICONS.calendar}<span></span></h2>
            <span class="md3e-dir-stats">${items.length} 个月份</span>
        </div>
        <div class="md3e-monthly-grid"></div>
    `;
    card.querySelector('.md3e-monthly-title span').textContent = titleText;
    const grid = card.querySelector('.md3e-monthly-grid');
    items.forEach((it) => {
        const a = document.createElement('a');
        a.className = 'md3e-monthly-chip';
        a.href = it.href;
        a.innerHTML = `
            <span class="md3e-monthly-label">
                <span class="md3e-monthly-main"></span>
                ${it.raw ? '<span class="md3e-monthly-sub"></span>' : ''}
            </span>
            ${it.count > 0 ? `<span class="md3e-monthly-count">${it.count}</span>` : ''}
        `;
        a.querySelector('.md3e-monthly-main').textContent = it.zh;
        const subEl = a.querySelector('.md3e-monthly-sub');
        if (subEl) subEl.textContent = it.raw;
        markRipple(a);
        grid.appendChild(a);
    });
    return card;
}

export function enhanceMonthlyArchives(entryContent) {
    if (!entryContent || entryContent.querySelector('.md3e-monthly-card')) return;
    const heading = Array.from(entryContent.querySelectorAll('h3')).find(h => /Monthly\s+Archives/i.test(h.textContent || ''));
    if (!heading) return;

    const items = [];
    const legacyEls = [heading];
    if (heading.previousElementSibling?.tagName === 'HR') legacyEls.push(heading.previousElementSibling);

    let cur = heading.nextElementSibling;
    while (cur) {
        if (cur.tagName === 'LI') {
            const a = cur.querySelector('a');
            if (a) {
                const fmt = formatMonthArchiveLabel(a.textContent.trim());
                const cntMatch = cur.textContent.trim().match(/\((\d+)\)\s*$/);
                items.push({
                    href: a.getAttribute('href') || '#',
                    zh: fmt.zh,
                    raw: fmt.raw,
                    count: cntMatch ? parseInt(cntMatch[1], 10) : 0
                });
            }
            legacyEls.push(cur);
        } else if (cur.tagName === 'H3' || cur.classList.contains('tag-groups-cloud')) {
            break;
        }
        cur = cur.nextElementSibling;
    }

    if (!items.length) return;
    heading.parentNode.insertBefore(buildMonthlyCard('按月归档 · Monthly Archives', items), heading);
    legacyEls.forEach(el => el.classList.add('md3e-legacy-hidden'));
}

/**
 * Enhances /extended-search/ ("Most popular of the Year" + "Most popular of the Month").
 */
export function enhanceExtendedSearchPage() {
    const entryContent = document.querySelector('.entry-content');
    if (!entryContent || entryContent.dataset.md3eExtSearch === '1') return;
    entryContent.dataset.md3eExtSearch = '1';

    const yearLinks = [];
    const monthItems = [];

    entryContent.querySelectorAll('a[href*="/date/"]').forEach((a) => {
        const href = a.getAttribute('href') || '#';
        const txt = a.textContent.trim();
        if (/^\d{4}$/.test(txt)) {
            yearLinks.push({ label: `${txt} 年度热门`, href });
        } else {
            const fmt = formatMonthArchiveLabel(txt);
            monthItems.push({ href, zh: fmt.zh, raw: fmt.raw, count: 0 });
        }
    });

    if (!yearLinks.length && !monthItems.length) return;

    const controls = document.createElement('section');
    controls.className = 'md3e-dir-controls';
    controls.innerHTML = `
        <div class="md3e-dir-top">
            <div class="md3e-dir-title-wrap">
                <h1 class="md3e-dir-title">年 / 月热门排行</h1>
                <span class="md3e-dir-stats">${yearLinks.length} 个年份 · ${monthItems.length} 个月份</span>
            </div>
        </div>
    `;
    controls.appendChild(buildDirQuickNav(''));

    const frag = document.createDocumentFragment();
    frag.appendChild(controls);

    if (yearLinks.length) {
        const yearCard = document.createElement('section');
        yearCard.className = 'md3e-monthly-card';
        yearCard.innerHTML = `
            <div class="md3e-monthly-header">
                <h2 class="md3e-monthly-title">${ICONS.sparkles}<span>年度热门榜 · Most Popular of the Year</span></h2>
                <span class="md3e-dir-stats">${yearLinks.length} 年</span>
            </div>
            <div class="md3e-year-strip"></div>
        `;
        const strip = yearCard.querySelector('.md3e-year-strip');
        yearLinks.forEach((y) => {
            const a = document.createElement('a');
            a.className = 'md3e-action-chip';
            a.href = y.href;
            a.textContent = y.label;
            markRipple(a);
            strip.appendChild(a);
        });
        frag.appendChild(yearCard);
    }

    if (monthItems.length) {
        frag.appendChild(buildMonthlyCard('月度热门榜 · Most Popular of the Month', monthItems));
    }

    Array.from(entryContent.children).forEach(ch => ch.classList.add('md3e-legacy-hidden'));
    entryContent.prepend(frag);
}

/**
 * Unified Directory Browser supporting both grouped Tags (/tags/) and flat CV/Circles (/cv/, /circles/).
 * Hides all legacy jQuery UI .tag-groups-cloud containers and renders cleanly into .md3e-dir-stage.
 */
function mountDirectoryBrowser({
    entryContent,
    title,
    activeKey,
    placeholder,
    tipHtml,
    allItems,
    groups,
    defaultSort,
    hotThreshold,
    indexChips
}) {
    const hasGroups = Array.isArray(groups) && groups.length > 0;
    const state = {
        query: '',
        sort: defaultSort,
        view: hasGroups ? 'grouped' : 'flat',
        filterId: 'ALL',
        limit: BATCH_SIZE,
        collapsed: new Set()
    };

    const controls = document.createElement('section');
    controls.className = 'md3e-dir-controls';
    controls.innerHTML = `
        <div class="md3e-dir-top">
            <div class="md3e-dir-title-wrap">
                <h1 class="md3e-dir-title"></h1>
                <span class="md3e-dir-stats" id="md3e-dir-stats">共 ${allItems.length} 项</span>
            </div>
            <div class="md3e-dir-actions-row">
                <div class="md3e-connected-group" aria-label="排序方式">
                    <button type="button" class="md3e-seg-btn${defaultSort === 'count' ? ' is-active' : ''}" data-dir-sort="count">按作品数 ↓</button>
                    <button type="button" class="md3e-seg-btn${defaultSort === 'alpha' ? ' is-active' : ''}" data-dir-sort="alpha">默认 A–Z</button>
                </div>
                ${hasGroups ? `
                <div class="md3e-connected-group" aria-label="展示模式">
                    <button type="button" class="md3e-seg-btn is-active" data-dir-view="grouped">按分类</button>
                    <button type="button" class="md3e-seg-btn" data-dir-view="flat">平铺</button>
                </div>` : ''}
            </div>
        </div>
        <div class="md3e-dir-search-row">
            <div class="md3e-dir-input-box">
                ${ICONS.search}
                <input type="text" class="md3e-dir-input" id="md3e-dir-filter" placeholder="${placeholder}" autocomplete="off" />
                <button type="button" class="md3e-dir-clear" id="md3e-dir-clear" aria-label="清除筛选">${ICONS.close}</button>
            </div>
        </div>
        <div class="md3e-dir-index-strip" id="md3e-dir-index"></div>
        <div class="md3e-dir-footer-row">
            ${tipHtml ? `<div class="md3e-dir-tip">${tipHtml}</div>` : ''}
        </div>
    `;
    controls.querySelector('.md3e-dir-title').textContent = title;
    controls.querySelector('.md3e-dir-footer-row').appendChild(buildDirQuickNav(activeKey));

    const idxStrip = controls.querySelector('#md3e-dir-index');
    indexChips.forEach((chip) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'md3e-dir-idx-chip' + (chip.id === 'ALL' ? ' is-selected' : '');
        btn.dataset.filterId = chip.id;
        btn.textContent = chip.label;
        idxStrip.appendChild(btn);
    });

    const stage = document.createElement('div');
    stage.className = 'md3e-dir-stage';

    entryContent.insertBefore(stage, entryContent.firstChild);
    entryContent.insertBefore(controls, stage);

    const statsEl = controls.querySelector('#md3e-dir-stats');

    const sortList = (arr) => {
        if (state.sort === 'count') {
            return arr.slice().sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
        }
        return arr.slice().sort((a, b) => a.label.localeCompare(b.label));
    };

    const render = (resetLimit) => {
        if (resetLimit) state.limit = BATCH_SIZE;
        const showGrouped = hasGroups && state.view === 'grouped' && !state.query && state.filterId === 'ALL';

        if (showGrouped) {
            statsEl.textContent = `共 ${allItems.length} 项 · ${groups.length} 分类`;
            const listWrap = document.createElement('div');
            listWrap.className = 'md3e-tags-groups-list';

            groups.forEach((g) => {
                const card = document.createElement('section');
                card.className = 'md3e-tag-group-card' + (state.collapsed.has(g.id) ? ' is-collapsed' : '');

                const head = document.createElement('button');
                head.type = 'button';
                head.className = 'md3e-tag-group-head';
                head.innerHTML = `
                    <span class="md3e-tag-group-head-left">
                        <span class="md3e-tag-group-title"></span>
                        ${g.shortTitle !== g.rawTitle ? '<span class="md3e-tag-group-sub"></span>' : ''}
                        <span class="md3e-tag-group-badge">${g.items.length}</span>
                    </span>
                    <span class="md3e-tag-group-chevron">${ICONS.expandMore}</span>
                `;
                head.querySelector('.md3e-tag-group-title').textContent = g.shortTitle;
                const sub = head.querySelector('.md3e-tag-group-sub');
                if (sub) sub.textContent = g.rawTitle;
                head.addEventListener('click', () => {
                    if (state.collapsed.has(g.id)) state.collapsed.delete(g.id);
                    else state.collapsed.add(g.id);
                    card.classList.toggle('is-collapsed', state.collapsed.has(g.id));
                });

                const body = document.createElement('div');
                body.className = 'md3e-tag-group-body';
                const grid = document.createElement('div');
                grid.className = 'md3e-dir-grid';
                sortList(g.items).forEach(it => grid.appendChild(createDirChip(it, hotThreshold)));
                body.appendChild(grid);

                card.appendChild(head);
                card.appendChild(body);
                listWrap.appendChild(card);
            });

            stage.replaceChildren(listWrap);
            return;
        }

        let filtered = allItems;
        if (state.filterId === 'HOT') {
            filtered = filtered.filter(it => it.count >= hotThreshold);
        } else if (state.filterId !== 'ALL') {
            if (hasGroups) {
                const grp = groups.find(g => g.id === state.filterId);
                filtered = grp ? grp.items : [];
            } else {
                filtered = filtered.filter(it => it.bucket === state.filterId);
            }
        }
        if (state.query) {
            const q = state.query.toLowerCase();
            filtered = filtered.filter(it => it.lower.includes(q));
        }
        filtered = sortList(filtered);

        statsEl.textContent = filtered.length === allItems.length
            ? `共 ${allItems.length} 项`
            : `显示 ${filtered.length} / 共 ${allItems.length} 项`;

        const panel = document.createElement('div');
        panel.className = 'md3e-dir-panel';
        const slice = filtered.slice(0, state.limit);

        if (slice.length) {
            const grid = document.createElement('div');
            grid.className = 'md3e-dir-grid';
            slice.forEach(it => grid.appendChild(createDirChip(it, hotThreshold)));
            panel.appendChild(grid);

            if (filtered.length > slice.length) {
                const moreBar = document.createElement('div');
                moreBar.className = 'md3e-dir-more-bar';

                const moreBtn = markRipple(document.createElement('button'));
                moreBtn.type = 'button';
                moreBtn.className = 'md3e-action-chip';
                moreBtn.textContent = `加载更多 (+${Math.min(BATCH_SIZE, filtered.length - slice.length)})`;
                moreBtn.addEventListener('click', () => {
                    state.limit += BATCH_SIZE;
                    render(false);
                });

                const allBtn = markRipple(document.createElement('button'));
                allBtn.type = 'button';
                allBtn.className = 'md3e-action-chip';
                allBtn.textContent = `显示全部 (${filtered.length})`;
                allBtn.addEventListener('click', () => {
                    state.limit = filtered.length;
                    render(false);
                });

                moreBar.appendChild(moreBtn);
                moreBar.appendChild(allBtn);
                panel.appendChild(moreBar);
            }
        } else {
            const empty = document.createElement('div');
            empty.className = 'md3e-dir-empty';
            empty.textContent = hasGroups ? '没有找到匹配的标签' : '没有找到匹配的条目';
            panel.appendChild(empty);
        }

        stage.replaceChildren(panel);
    };

    // Wire search & delegated controls
    const filterInput = controls.querySelector('#md3e-dir-filter');
    const clearBtn = controls.querySelector('#md3e-dir-clear');
    let debounceTimer = null;

    filterInput.addEventListener('input', () => {
        clearBtn.classList.toggle('visible', filterInput.value.trim().length > 0);
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            state.query = filterInput.value.trim();
            render(true);
        }, 120);
    });
    clearBtn.addEventListener('click', () => {
        filterInput.value = '';
        clearBtn.classList.remove('visible');
        state.query = '';
        render(true);
        filterInput.focus();
    });

    controls.addEventListener('click', (e) => {
        const sortBtn = e.target.closest('[data-dir-sort]');
        if (sortBtn) {
            controls.querySelectorAll('[data-dir-sort]').forEach(b => b.classList.remove('is-active'));
            sortBtn.classList.add('is-active');
            state.sort = sortBtn.dataset.dirSort;
            render(true);
            return;
        }
        const viewBtn = e.target.closest('[data-dir-view]');
        if (viewBtn) {
            controls.querySelectorAll('[data-dir-view]').forEach(b => b.classList.remove('is-active'));
            viewBtn.classList.add('is-active');
            state.view = viewBtn.dataset.dirView;
            render(true);
            return;
        }
        const idxBtn = e.target.closest('[data-filter-id]');
        if (idxBtn) {
            idxStrip.querySelectorAll('.md3e-dir-idx-chip').forEach(b => b.classList.remove('is-selected'));
            idxBtn.classList.add('is-selected');
            state.filterId = idxBtn.dataset.filterId;
            render(true);
        }
    });

    controls.querySelectorAll('.md3e-seg-btn').forEach(markRipple);
    render(true);
}

export function enhanceDirectoryPage() {
    const entryContent = document.querySelector('.entry-content');
    if (!entryContent || entryContent.dataset.md3eDir === '1') return;

    enhanceMonthlyArchives(entryContent);

    const clouds = Array.from(entryContent.querySelectorAll('.tag-groups-cloud'));
    if (!clouds.length) return;
    entryContent.dataset.md3eDir = '1';

    const colWrapper = entryContent.closest('.site-column-wrapper');
    const legacyTitle = colWrapper?.querySelector(':scope > h1.page-title');
    if (legacyTitle) legacyTitle.classList.add('md3e-legacy-hidden');

    const accordionCloud = clouds.find(c =>
        c.classList.contains('ui-accordion')
        || c.classList.contains('tag-groups-accordion')
        || Boolean(c.querySelector(':scope > h3'))
    );
    if (accordionCloud) {
        // /tags/ page: 12 accordion groups + merge any extra tags from alphabet/kana tab clouds
        const seenHrefs = new Set();
        const groups = [];
        const headers = accordionCloud.querySelectorAll(':scope > h3.ui-accordion-header, :scope > h3');
        headers.forEach((h3, idx) => {
            const panel = h3.nextElementSibling;
            if (!panel || (!panel.classList.contains('ui-accordion-content') && panel.tagName !== 'DIV')) return;
            const rawTitle = h3.textContent.trim();
            const shortTitle = localizeTagGroupTitle(rawTitle);
            const items = [];
            panel.querySelectorAll('.tag-groups-tag a').forEach((a) => {
                const parsed = parseTagAnchor(a);
                seenHrefs.add(parsed.href);
                items.push(parsed);
            });
            if (items.length) groups.push({ id: `g${idx}`, rawTitle, shortTitle, items });
        });

        const extraItems = [];
        clouds.forEach((cloudEl) => {
            if (cloudEl !== accordionCloud) {
                cloudEl.querySelectorAll('.tag-groups-tag a').forEach((a) => {
                    const href = a.getAttribute('href') || '#';
                    if (seenHrefs.has(href)) return;
                    seenHrefs.add(href);
                    extraItems.push(parseTagAnchor(a));
                });
            }
            cloudEl.classList.add('md3e-legacy-hidden');
        });
        entryContent.querySelectorAll(':scope > hr').forEach(hr => hr.classList.add('md3e-legacy-hidden'));

        if (extraItems.length && groups.length) {
            const otherGroup = groups.find(g => g.shortTitle === '其他') || groups[groups.length - 1];
            otherGroup.items.push(...extraItems);
        }

        const allItems = groups.flatMap(g => g.items);
        mountDirectoryBrowser({
            entryContent,
            title: 'Tags · 标签索引',
            activeKey: 'tags',
            placeholder: '实时筛选标签（支持英文 / 日文 / 假名 / 中文释义）...',
            tipHtml: '多标签组合：URL 添加 <code>+</code> 匹配多项，<code>-</code> 排除某项（例：<code>Binaural -2020</code>）',
            allItems,
            groups,
            defaultSort: 'count',
            hotThreshold: 500,
            indexChips: [
                { id: 'ALL', label: `全部分类 (${groups.length})` },
                { id: 'HOT', label: '热门 (500+)' },
                ...groups.map(g => ({ id: g.id, label: `${g.shortTitle} (${g.items.length})` }))
            ]
        });
        return;
    }

    // /cv/ & /circles/ single-tab directory pages
    const seen = new Set();
    const allItems = [];
    clouds.forEach((cloudEl) => {
        cloudEl.querySelectorAll('.tag-groups-tag a').forEach((a) => {
            const parsed = parseTagAnchor(a);
            if (seen.has(parsed.href)) return;
            seen.add(parsed.href);
            allItems.push(parsed);
        });
        cloudEl.classList.add('md3e-legacy-hidden');
    });
    entryContent.querySelectorAll(':scope > hr').forEach(hr => hr.classList.add('md3e-legacy-hidden'));

    const path = (window.location.pathname || '').toLowerCase();
    let title = '索引目录';
    let activeKey = 'home';
    if (path.includes('/circles')) { title = 'Circles · 社团索引'; activeKey = 'circles'; }
    else if (path.includes('/cv')) { title = 'CV · 声优索引'; activeKey = 'cv'; }
    else if (path.includes('/tags')) { title = 'Tags · 标签索引'; activeKey = 'tags'; }

    const bucketLabels = { ALL: '全部', HOT: '热门 (20+)', '0-9': '0-9', OTHER: '日文 / 其他' };
    const buckets = ['ALL', 'HOT', '0-9', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), 'OTHER'];

    mountDirectoryBrowser({
        entryContent,
        title,
        activeKey,
        placeholder: '实时筛选名称（支持英文 / 日文 / 假名）...',
        tipHtml: '',
        allItems,
        groups: null,
        defaultSort: 'alpha',
        hotThreshold: 20,
        indexChips: buckets.map(b => ({ id: b, label: bucketLabels[b] || b }))
    });
}
