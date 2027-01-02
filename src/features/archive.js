import { ICONS } from '../core/icons.js';
import { getSettings, saveSettings } from '../core/store.js';
import { localizeSortLabel } from '../core/i18n.js';
import { copyText, extractRjCode, markRipple, promoteLazyImages } from '../core/dom.js';
import { showSnackbar } from './overlay-host.js';

const SCOPE_FILTERS = [
    { label: '全部', href: '/', match: (p, q) => (p === '/' || p.startsWith('/page/')) && !(q && q.get('s')) },
    { label: 'NSFW / R18', href: '/category/rating/maniax/', match: p => p.startsWith('/category/rating/maniax') },
    { label: 'SFW / 全年齢', href: '/category/rating/sfw/', match: p => p.startsWith('/category/rating/sfw') },
    { label: 'R-15', href: '/category/rating/r-15/', match: p => p.startsWith('/category/rating/r-15') }
];

const DIR_JUMPS = [
    { label: 'CV 声优', href: '/cv/', icon: ICONS.mic },
    { label: '社团', href: '/circles/', icon: ICONS.folder },
    { label: '标签', href: '/tags/', icon: ICONS.tag }
];

const DENSITY_OPTS = [
    { id: 'comfortable', icon: ICONS.grid, title: '舒适网格' },
    { id: 'compact', icon: ICONS.compact, title: '紧凑网格' },
    { id: 'list', icon: ICONS.list, title: '列表视图' }
];

/**
 * Classifies a post category link into either a rating/status badge or a circle link.
 * Checks both URL path (/category/rating/...) and text so live "NSFW (R-15)" badges are never misclassified as circles.
 */
export function classifyCategoryLink(text, href) {
    const clean = (text || '').trim();
    const lower = clean.toLowerCase();
    const path = (href || '').toLowerCase();

    if (path.includes('/category/rating/r-15') || lower === 'r-15' || lower.includes('(r-15)')) {
        return { kind: 'rating', variant: 'is-r15', text: clean };
    }
    if (path.includes('/category/rating/sfw') || lower === 'sfw') {
        return { kind: 'rating', variant: 'is-sfw', text: clean };
    }
    if (path.includes('/category/rating/extreme') || lower === 'r-18g' || lower.includes('r-18g')) {
        return { kind: 'rating', variant: 'is-nsfw', text: clean };
    }
    if (path.includes('/category/rating/maniax') || path.includes('/category/rating/') || lower === 'nsfw') {
        return { kind: 'rating', variant: 'is-nsfw', text: clean };
    }
    if (path.includes('/category/requested') || lower === 'requested') {
        return { kind: 'rating', variant: 'is-req', text: clean };
    }
    return { kind: 'circle', text: clean };
}

function buildHomepageSortItems(curQuery) {
    const curOrderby = (curQuery.get('orderby') || '').toLowerCase();
    const curDate = (curQuery.get('date') || '').toLowerCase();
    return [
        { label: '最新', href: '/', active: !curOrderby },
        { label: '近期热门', href: '/?orderby=post_views&order=desc&date=recent', active: curOrderby === 'post_views' && curDate === 'recent' },
        { label: '本周热门', href: '/?orderby=post_views&order=desc&date=week', active: curOrderby === 'post_views' && curDate === 'week' },
        { label: '本月热门', href: '/?orderby=post_views&order=desc&date=month', active: curOrderby === 'post_views' && curDate === 'month' },
        { label: '半年热门', href: '/?orderby=post_views&order=desc&date=6_months', active: curOrderby === 'post_views' && curDate === '6_months' },
        { label: '年度热门', href: '/?orderby=post_views&order=desc&date=year', active: curOrderby === 'post_views' && curDate === 'year' },
        { label: '总榜热门', href: '/?orderby=post_views&order=desc', active: curOrderby === 'post_views' && !curDate },
        { label: '随机', href: '/?orderby=rand', active: curOrderby === 'rand' }
    ];
}

export function isSortLinkActive(rawHref, rawText, curSearch, origin = 'https://japaneseasmr.com') {
    try {
        const curParams = new URLSearchParams(curSearch || '');
        const curOrderby = (curParams.get('orderby') || '').toLowerCase();
        const curDate = (curParams.get('date') || '').toLowerCase();
        const curOrder = (curParams.get('order') || '').toLowerCase();

        const u = new URL(rawHref, origin);
        const o = (u.searchParams.get('orderby') || '').toLowerCase();
        const d = (u.searchParams.get('date') || '').toLowerCase();
        const ord = (u.searchParams.get('order') || '').toLowerCase();

        if (o !== curOrderby || d !== curDate) return false;
        if (!curOrderby) return (rawText || '').trim().toLowerCase() === 'recent';
        if (ord && curOrder && ord !== curOrder) return false;
        if ((o === 'title' || o === 'date') && ord !== curOrder) return false;
        return true;
    } catch (_) {
        return false;
    }
}

function extractArchiveContext(container) {
    if (!container) return null;
    const colWrapper = container.classList?.contains('site-column-wrapper')
        ? container
        : container.closest('.site-column-wrapper');
    if (!colWrapper) return null;

    const titleEl = colWrapper.querySelector(':scope > h1.archives-title');
    const descEl = colWrapper.querySelector(':scope > .archives-content');
    const sortEl = colWrapper.querySelector(':scope > .sort-type');
    if (!titleEl && !descEl && !sortEl) return null;

    const title = titleEl ? titleEl.textContent.trim() : '';
    const desc = descEl ? descEl.textContent.trim() : '';
    const sortItems = [];

    if (sortEl) {
        sortEl.querySelectorAll('a').forEach((a) => {
            const rawHref = a.getAttribute('href') || '#';
            const rawText = a.textContent.trim();
            const localized = localizeSortLabel(rawText, rawHref, window.location.origin);
            const active = isSortLinkActive(rawHref, rawText, window.location.search, window.location.origin);
            sortItems.push({ label: localized.label, order: localized.order, href: rawHref, active });
        });
        sortItems.sort((a, b) => a.order - b.order);
        sortEl.classList.add('md3e-legacy-hidden');
    }

    if (titleEl) titleEl.classList.add('md3e-legacy-hidden');
    if (descEl) descEl.classList.add('md3e-legacy-hidden');

    return { title, desc, sortItems };
}

function buildArchiveEmptyState(curPath, curQuery, activeSortLabel) {
    const cleanPath = (curPath || '/').replace(/\/page\/\d+\/?$/, '/');
    const basePath = cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;
    const searchTerm = (curQuery.get('s') || '').trim();
    const curOrderby = (curQuery.get('orderby') || '').toLowerCase();
    const curDate = (curQuery.get('date') || '').toLowerCase();

    let iconHtml = ICONS.search;
    let titleText = '当前筛选条件下暂无作品';
    let descText = '该分类或排序条件暂时没有可展示的作品，可以切换其他排序方式或返回首页。';
    let actions = [
        { label: '返回最新作品', href: '/', primary: true },
        { label: '查看本月热门', href: '/?orderby=post_views&order=desc&date=month', primary: false }
    ];

    if (searchTerm) {
        titleText = '未找到相关作品';
        descText = `没有找到与「${searchTerm}」匹配的作品，请尝试更换关键词或浏览全站最新作品。`;
    } else if (curOrderby === 'post_views' && curDate) {
        const sortName = activeSortLabel || localizeSortLabel('', window.location.href, window.location.origin).label || '当前榜单';
        iconHtml = ICONS.calendar;
        titleText = `「${sortName}」暂无作品`;
        descText = '原站在该时间范围内暂时没有可展示的作品，可以切换到更长时间范围的热门榜单或查看最新作品。';
        actions = [
            curDate !== 'month'
                ? { label: '查看本月热门', href: `${basePath}?orderby=post_views&order=desc&date=month`, primary: true }
                : { label: '查看年度热门', href: `${basePath}?orderby=post_views&order=desc&date=year`, primary: true },
            { label: '查看总榜热门', href: `${basePath}?orderby=post_views&order=desc`, primary: false },
            { label: '返回最新作品', href: basePath, primary: false }
        ];
    }

    const box = document.createElement('section');
    box.id = 'md3e-empty-state';
    box.className = 'md3e-empty-state';
    box.setAttribute('aria-live', 'polite');

    box.innerHTML = `
        <div class="md3e-empty-state-icon" aria-hidden="true">${iconHtml}</div>
        <h2 class="md3e-empty-state-title"></h2>
        <p class="md3e-empty-state-desc"></p>
        <div class="md3e-empty-state-actions"></div>
    `;
    box.querySelector('.md3e-empty-state-title').textContent = titleText;
    box.querySelector('.md3e-empty-state-desc').textContent = descText;

    const actionsWrap = box.querySelector('.md3e-empty-state-actions');
    actions.forEach((act) => {
        const a = document.createElement('a');
        a.className = `md3e-empty-btn ${act.primary ? 'md3e-empty-btn-primary' : 'md3e-empty-btn-tonal'}`;
        a.href = act.href;
        a.textContent = act.label;
        markRipple(a);
        actionsWrap.appendChild(a);
    });
    return box;
}

function buildArchiveToolbar(route, effectiveTitle, effectiveDesc, effectiveSorts) {
    const settings = getSettings();
    const toolbar = document.createElement('div');
    toolbar.id = 'md3e-archive-toolbar';
    toolbar.className = 'md3e-archive-toolbar';

    const barRow = document.createElement('div');
    barRow.className = 'md3e-archive-bar-row';

    const strip = document.createElement('div');
    strip.className = 'md3e-chip-strip';

    SCOPE_FILTERS.forEach((f) => {
        const a = document.createElement('a');
        a.className = 'md3e-filter-chip' + (f.match(route.pathname, route.searchParams) ? ' is-selected' : '');
        a.href = f.href;
        a.textContent = f.label;
        markRipple(a);
        strip.appendChild(a);
    });

    const divider = document.createElement('span');
    divider.className = 'md3e-toolbar-divider';
    divider.setAttribute('aria-hidden', 'true');
    strip.appendChild(divider);

    const jumpGroup = document.createElement('div');
    jumpGroup.className = 'md3e-dir-jump-group';
    jumpGroup.setAttribute('aria-label', '索引页跳转');
    DIR_JUMPS.forEach((j) => {
        const a = document.createElement('a');
        a.className = 'md3e-dir-jump-chip';
        a.href = j.href;
        a.title = `跳转到${j.label}索引页`;
        a.innerHTML = `${j.icon}<span></span><span class="md3e-jump-arrow">${ICONS.arrowOutward}</span>`;
        a.querySelector('span').textContent = j.label;
        markRipple(a);
        jumpGroup.appendChild(a);
    });
    strip.appendChild(jumpGroup);

    const densityGroup = document.createElement('div');
    densityGroup.className = 'md3e-connected-group';
    densityGroup.setAttribute('aria-label', '视图密度');
    DENSITY_OPTS.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'md3e-seg-btn' + (settings.density === opt.id ? ' is-active' : '');
        btn.dataset.md3eDensityBtn = opt.id;
        btn.title = opt.title;
        btn.innerHTML = opt.icon;
        markRipple(btn);
        btn.addEventListener('click', () => saveSettings({ density: opt.id }));
        densityGroup.appendChild(btn);
    });

    barRow.appendChild(strip);
    barRow.appendChild(densityGroup);
    toolbar.appendChild(barRow);

    if (effectiveTitle || effectiveSorts.length) {
        const ctxRow = document.createElement('div');
        ctxRow.className = 'md3e-archive-context-row';

        const metaWrap = document.createElement('div');
        metaWrap.className = 'md3e-archive-context-meta';
        if (effectiveTitle) {
            const h1 = document.createElement('h1');
            h1.className = 'md3e-archive-context-title';
            h1.textContent = effectiveTitle;
            metaWrap.appendChild(h1);
        }
        if (effectiveDesc) {
            const descSpan = document.createElement('span');
            descSpan.className = 'md3e-archive-context-desc';
            descSpan.textContent = effectiveDesc;
            metaWrap.appendChild(descSpan);
        }
        ctxRow.appendChild(metaWrap);

        if (effectiveSorts.length) {
            const sortGroup = document.createElement('div');
            sortGroup.className = 'md3e-connected-group md3e-sort-group';
            sortGroup.setAttribute('aria-label', '排序方式');
            effectiveSorts.forEach((it) => {
                const a = document.createElement('a');
                a.className = 'md3e-seg-btn md3e-sort-btn' + (it.active ? ' is-active' : '');
                a.href = it.href;
                a.textContent = it.label;
                markRipple(a);
                sortGroup.appendChild(a);
            });
            ctxRow.appendChild(sortGroup);
        }

        toolbar.appendChild(ctxRow);
    }

    return toolbar;
}

function enhanceArchiveCard(card) {
    if (card.dataset.md3eCard === '1') return;
    card.dataset.md3eCard = '1';

    const titleLink = card.querySelector('h2.entry-title a');
    const href = titleLink ? titleLink.getAttribute('href') : '#';
    const titleText = titleLink ? titleLink.textContent.trim() : '';

    const origImg = card.querySelector('img');
    const origSrc = origImg ? (origImg.getAttribute('src') || '') : '';
    const imgSrc = origImg ? (origImg.getAttribute('data-src') || origSrc) : '';

    const timeEl = card.querySelector('time');
    const dateText = timeEl ? timeEl.textContent.trim() : '';

    const ratingCats = [];
    const circleCats = [];
    card.querySelectorAll('.post-meta-span-category a').forEach((a) => {
        const catHref = a.getAttribute('href') || '#';
        const info = classifyCategoryLink(a.textContent, catHref);
        if (info.kind === 'rating') {
            ratingCats.push(info);
        } else {
            circleCats.push({ text: info.text, href: catHref });
        }
    });

    const rjCode = extractRjCode(card.textContent, imgSrc);

    let cvText = '';
    card.querySelectorAll('p').forEach((p) => {
        const t = p.textContent.trim();
        if (/^CV\s*:/i.test(t)) {
            cvText = t.replace(/^CV\s*:\s*/i, '').trim();
        }
    });

    const media = document.createElement('div');
    media.className = 'md3e-card-media';
    if (origImg && imgSrc && !imgSrc.startsWith('data:')) {
        // Reuse original <img> cleanly so already-loaded covers never flash back to SVG placeholder
        const alreadyLoaded = origSrc && !origSrc.startsWith('data:');
        const imgNode = origImg;
        imgNode.removeAttribute('width');
        imgNode.removeAttribute('height');
        imgNode.removeAttribute('style');
        imgNode.alt = titleText;
        imgNode.loading = 'lazy';
        if (alreadyLoaded) {
            imgNode.className = '';
            if ((imgNode.getAttribute('srcset') || '').startsWith('data:')) imgNode.removeAttribute('srcset');
        } else {
            imgNode.className = 'lazy';
            imgNode.setAttribute('data-src', imgSrc);
            imgNode.removeAttribute('srcset');
            imgNode.src = 'data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%204%203%27%3E%3C/svg%3E';
        }
        if (href && href !== '#') {
            const coverLink = document.createElement('a');
            coverLink.className = 'md3e-card-cover-link';
            coverLink.href = href;
            coverLink.tabIndex = -1;
            coverLink.setAttribute('aria-hidden', 'true');
            coverLink.appendChild(imgNode);
            media.appendChild(coverLink);
        } else {
            media.appendChild(imgNode);
        }
    }

    if (ratingCats.length) {
        const badges = document.createElement('div');
        badges.className = 'md3e-card-badges';
        ratingCats.forEach((rc) => {
            const b = document.createElement('span');
            b.className = `md3e-rating-badge ${rc.variant}`;
            b.textContent = rc.text;
            badges.appendChild(b);
        });
        media.appendChild(badges);
    }

    if (rjCode) {
        const rjBtn = document.createElement('button');
        rjBtn.type = 'button';
        rjBtn.className = 'md3e-rj-chip';
        rjBtn.title = `复制 ${rjCode}`;
        rjBtn.innerHTML = `${ICONS.copy}<span>${rjCode}</span>`;
        rjBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            copyText(rjCode, rjCode, showSnackbar);
        });
        media.appendChild(rjBtn);
    }

    const body = document.createElement('div');
    body.className = 'md3e-card-body';

    const h2 = document.createElement('h2');
    h2.className = 'md3e-card-title';
    const newTitleA = document.createElement('a');
    newTitleA.href = href;
    newTitleA.textContent = titleText;
    h2.appendChild(newTitleA);
    body.appendChild(h2);

    if (circleCats.length || cvText) {
        const metaRow = document.createElement('div');
        metaRow.className = 'md3e-card-meta-chips';
        circleCats.forEach((cc) => {
            const ca = document.createElement('a');
            ca.className = 'md3e-tonal-pill';
            ca.href = cc.href;
            ca.innerHTML = `${ICONS.folder}<span></span>`;
            ca.querySelector('span').textContent = cc.text;
            ca.addEventListener('click', e => e.stopPropagation());
            metaRow.appendChild(ca);
        });
        if (cvText) {
            const cvSpan = document.createElement('span');
            cvSpan.className = 'md3e-tonal-pill';
            cvSpan.innerHTML = `${ICONS.mic}<span></span>`;
            cvSpan.querySelector('span').textContent = cvText;
            metaRow.appendChild(cvSpan);
        }
        body.appendChild(metaRow);
    }

    const footer = document.createElement('div');
    footer.className = 'md3e-card-footer';
    const dateSpan = document.createElement('span');
    dateSpan.textContent = dateText;
    footer.appendChild(dateSpan);
    body.appendChild(footer);

    card.replaceChildren(media, body);

    card.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        const sel = window.getSelection ? window.getSelection().toString() : '';
        if (sel) return;
        if (!href || href === '#') return;
        if (e.metaKey || e.ctrlKey || e.shiftKey) {
            window.open(href, '_blank', 'noopener');
        } else {
            window.location.href = href;
        }
    });
}

export function enhanceArchivePage(route) {
    const archiveList = document.querySelector('ul.site-archive-posts');
    const colWrapper = (archiveList && archiveList.closest('.site-column-wrapper'))
        || document.querySelector('.site-column-content .site-column-wrapper')
        || document.querySelector('.site-column-content');
    if (!archiveList && !colWrapper) return;

    const archiveCtx = extractArchiveContext(archiveList || colWrapper);
    const effectiveTitle = (archiveCtx && archiveCtx.title)
        || (route.isSearch ? `搜索：${route.searchTerm}` : (route.isHome ? '全部作品' : ''));
    const effectiveDesc = (archiveCtx && archiveCtx.desc) || (route.isHome ? '全站最新与热门榜单' : '');
    const effectiveSorts = (archiveCtx && archiveCtx.sortItems.length)
        ? archiveCtx.sortItems
        : (route.isHome ? buildHomepageSortItems(route.searchParams) : []);

    let toolbar = document.getElementById('md3e-archive-toolbar');
    if (!toolbar) {
        toolbar = buildArchiveToolbar(route, effectiveTitle, effectiveDesc, effectiveSorts);
        if (archiveList && archiveList.parentNode) {
            archiveList.parentNode.insertBefore(toolbar, archiveList);
        } else {
            colWrapper.prepend(toolbar);
        }
    }

    const cards = archiveList ? archiveList.querySelectorAll('li.site-archive-post') : [];
    if (!cards.length) {
        if (!document.getElementById('md3e-empty-state')) {
            const activeSort = effectiveSorts.find(it => it.active);
            const emptyCard = buildArchiveEmptyState(route.pathname, route.searchParams, activeSort ? activeSort.label : '');
            if (toolbar && toolbar.parentNode) {
                toolbar.insertAdjacentElement('afterend', emptyCard);
            } else {
                colWrapper.appendChild(emptyCard);
            }
        }
        return;
    }

    cards.forEach(enhanceArchiveCard);
    promoteLazyImages(archiveList);
}
