import { ICONS } from '../../core/icons.js';
import { copyText, extractRjCode, markRipple, promoteLazyImages } from '../../core/dom.js';
import { openLightbox, showSnackbar } from '../overlay-host.js';

export function getDlsiteWorkUrl(rjCode) {
    const code = (rjCode || '').trim().toUpperCase();
    if (!code) return '';
    const section = code.startsWith('BJ') ? 'books' : (code.startsWith('VJ') ? 'pro' : 'maniax');
    return `https://www.dlsite.com/${section}/work/=/product_id/${code}.html`;
}

function findLegacyMetadataParagraphs(entryContent) {
    let titleStrongP = null;
    let cvP = null;
    let rjP = null;

    entryContent.querySelectorAll(':scope > p').forEach((p) => {
        const text = (p.textContent || '').trim();
        if (!text) return;
        if (!rjP && /^RJ\s*Code\s*:/i.test(text)) {
            rjP = p;
            return;
        }
        if (!cvP && /^CV\s*:/i.test(text)) {
            cvP = p;
            return;
        }
        if (!titleStrongP && p.children.length === 1 && p.children[0].tagName === 'STRONG' && text.length > 4 && !/^select\s*source/i.test(text)) {
            titleStrongP = p;
        }
    });

    return { titleStrongP, cvP, rjP };
}

function enhanceDescriptions() {
    ['#jp-desc', '#jp-desc-active', '#englishDesc'].forEach((sel) => {
        const box = document.querySelector(sel);
        if (!box) return;
        promoteLazyImages(box);

        box.querySelectorAll('a:not([href])').forEach((a) => {
            const txt = a.textContent.trim();
            if (/^https?:\/\//i.test(txt)) {
                a.setAttribute('href', txt);
                a.setAttribute('target', '_blank');
                a.setAttribute('rel', 'noopener noreferrer');
            }
        });

        box.querySelectorAll('img').forEach((img) => {
            if (img.dataset.md3eLightbox === '1') return;
            img.dataset.md3eLightbox = '1';
            img.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const src = img.getAttribute('data-src') || img.getAttribute('src');
                if (src) openLightbox(src);
            });
        });
    });
}

export function enhanceHeroAndSections(contentCol, entryContent) {
    const tagline = contentCol.querySelector(':scope > p.entry-tagline');
    const pageTitle = contentCol.querySelector(':scope > h1.page-title');
    const workTitleJp = document.getElementById('work_title_jp');
    const voiceActors = document.getElementById('voice_actors');
    const legacyMeta = findLegacyMetadataParagraphs(entryContent);

    const rjCode = extractRjCode(entryContent.textContent || '');
    const postIdMatch = document.body.className.match(/postid-(\d+)/);
    const postKey = postIdMatch ? postIdMatch[1] : (rjCode || window.location.pathname);
    const workTitle = pageTitle ? pageTitle.textContent.trim() : '';

    if (pageTitle && !document.querySelector('.md3e-hero-card')) {
        const hero = document.createElement('section');
        hero.className = 'md3e-hero-card';
        pageTitle.parentNode.insertBefore(hero, tagline || pageTitle);
        if (tagline) hero.appendChild(tagline);
        hero.appendChild(pageTitle);

        const subSourceEl = workTitleJp || legacyMeta.titleStrongP;
        if (subSourceEl) {
            const subText = subSourceEl.textContent.trim();
            if (subText && subText !== workTitle) {
                const sub = document.createElement('p');
                sub.className = 'md3e-hero-sub';
                sub.textContent = subText;
                hero.appendChild(sub);
                subSourceEl.classList.add('md3e-legacy-hidden');
            }
        }

        const pills = document.createElement('div');
        pills.className = 'md3e-hero-pills';

        if (rjCode) {
            const rjBtn = markRipple(document.createElement('button'));
            rjBtn.type = 'button';
            rjBtn.className = 'md3e-action-chip';
            rjBtn.innerHTML = `${ICONS.copy}<span>${rjCode}</span>`;
            rjBtn.addEventListener('click', async () => {
                const ok = await copyText(rjCode, rjCode, showSnackbar);
                if (ok) {
                    rjBtn.innerHTML = `${ICONS.check}<span>已复制 ${rjCode}</span>`;
                    setTimeout(() => {
                        rjBtn.innerHTML = `${ICONS.copy}<span>${rjCode}</span>`;
                    }, 1800);
                }
            });
            pills.appendChild(rjBtn);

            const dlsiteA = markRipple(document.createElement('a'));
            dlsiteA.className = 'md3e-action-chip';
            dlsiteA.href = getDlsiteWorkUrl(rjCode);
            dlsiteA.target = '_blank';
            dlsiteA.rel = 'noopener noreferrer';
            dlsiteA.innerHTML = `${ICONS.openNew}<span>DLsite 详情</span>`;
            pills.appendChild(dlsiteA);
        }

        const cvSourceEl = voiceActors || legacyMeta.cvP;
        if (cvSourceEl) {
            const cvChip = document.createElement('span');
            cvChip.className = 'md3e-action-chip';
            cvChip.innerHTML = `${ICONS.mic}<span></span>`;
            cvChip.querySelector('span').textContent = cvSourceEl.textContent.trim();
            pills.appendChild(cvChip);
            cvSourceEl.classList.add('md3e-legacy-hidden');
        }

        if (legacyMeta.rjP) {
            legacyMeta.rjP.classList.add('md3e-legacy-hidden');
        }

        hero.appendChild(pills);
    }

    // Trigger Fotorama layout recalculation after Hero styling settles
    setTimeout(() => {
        try { window.dispatchEvent(new Event('resize')); } catch (_) { /* ignore */ }
    }, 250);

    enhanceDescriptions();

    // Collapse long tag lists (> 14 tags)
    const postTags = contentCol.querySelector('p.post-meta.post-tags');
    if (postTags) {
        const tagLinks = Array.from(postTags.querySelectorAll('a'));
        if (tagLinks.length > 14 && !postTags.querySelector('.md3e-tag-toggle')) {
            tagLinks.slice(14).forEach(a => a.classList.add('md3e-tag-hidden'));
            const toggleBtn = document.createElement('button');
            toggleBtn.type = 'button';
            toggleBtn.className = 'md3e-tag-toggle';
            let expanded = false;
            toggleBtn.textContent = `+${tagLinks.length - 14} 更多标签`;
            toggleBtn.addEventListener('click', () => {
                expanded = !expanded;
                tagLinks.slice(14).forEach(a => a.classList.toggle('md3e-tag-hidden', !expanded));
                toggleBtn.textContent = expanded ? '收起标签' : `+${tagLinks.length - 14} 更多标签`;
            });
            postTags.appendChild(toggleBtn);
        }
    }

    // Prev / Next Bar
    const rightNav = contentCol.querySelector(':scope > .alignRightNav');
    const leftNav = contentCol.querySelector(':scope > .alignLeftNav');
    if ((rightNav || leftNav) && !contentCol.querySelector('.md3e-post-nav')) {
        const navWrap = document.createElement('div');
        navWrap.className = 'md3e-post-nav';
        const anchor = leftNav || rightNav;
        anchor.parentNode.insertBefore(navWrap, anchor);
        if (leftNav) {
            const la = leftNav.querySelector('a');
            if (la) la.textContent = '← 上一篇作品';
            navWrap.appendChild(leftNav);
        }
        if (rightNav) {
            const ra = rightNav.querySelector('a');
            if (ra) ra.textContent = '下一篇作品 →';
            navWrap.appendChild(rightNav);
        }
    }

    // Random Post Card
    const randomLink = contentCol.querySelector('a[title="Random post"]');
    if (randomLink && !randomLink.closest('.md3e-random-card')) {
        const prevP = randomLink.previousElementSibling;
        const card = document.createElement('div');
        card.className = 'md3e-random-card';
        randomLink.parentNode.insertBefore(card, randomLink);
        card.appendChild(randomLink);

        const info = document.createElement('div');
        info.innerHTML = '<div class="md3e-random-card-title">随机推荐作品</div><div class="md3e-random-card-sub">点击封面探索另一部随机音声作品</div>';

        const goBtn = markRipple(document.createElement('a'));
        goBtn.href = randomLink.href;
        goBtn.className = 'md3e-action-chip md3e-random-card-go';
        goBtn.innerHTML = `${ICONS.sparkles}<span>手气不错</span>`;

        card.appendChild(info);
        card.appendChild(goBtn);
        if (prevP && /Random post/i.test(prevP.textContent)) {
            prevP.classList.add('md3e-legacy-hidden');
        }
    }

    return { postKey, workTitle, rjCode };
}
