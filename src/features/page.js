export function enhanceStaticPage() {
    const contentCol = document.querySelector('.site-column-content .site-column-wrapper');
    const entryContent = contentCol?.querySelector(':scope > .entry-content') || document.querySelector('.entry-content');
    if (!contentCol || !entryContent || entryContent.closest('.md3e-static-page-card')) return;

    const pageTitle = contentCol.querySelector(':scope > h1.page-title');
    const card = document.createElement('article');
    card.className = 'md3e-static-page-card';

    const anchor = pageTitle || entryContent;
    anchor.parentNode.insertBefore(card, anchor);
    if (pageTitle) card.appendChild(pageTitle);
    card.appendChild(entryContent);
}
