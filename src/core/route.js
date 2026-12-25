export function isDetailUrl(pathname) {
    return /^\/\d+\/?$/.test(pathname || '');
}

export function isDirectoryUrl(pathname) {
    return /^\/(tags|cv|circles)\/?$/i.test(pathname || '');
}

export function isExtendedSearchUrl(pathname) {
    return /^\/extended-search\/?$/i.test(pathname || '');
}

export function isDateArchiveUrl(pathname) {
    return /^\/(?:date\/)?\d{4}(?:\/\d{2})?(?:\/page\/\d+)?\/?$/.test(pathname || '');
}

export function isDetailPage(doc = typeof document !== 'undefined' ? document : null, pathname = (typeof window !== 'undefined' ? window.location.pathname : '')) {
    if (doc && doc.body) {
        const cls = doc.body.classList;
        if (
            cls.contains('single-post') ||
            cls.contains('single') ||
            doc.getElementById('select-id') ||
            doc.getElementById('selectSource') ||
            doc.getElementById('cleanp_audio')
        ) {
            return true;
        }
        if (cls.contains('home') || cls.contains('archive') || cls.contains('page')) {
            return false;
        }
    }
    return isDetailUrl(pathname);
}

/**
 * Early route classification safe to call at document-start (URL-only)
 * and again after DOMContentLoaded (body classes + DOM nodes).
 */
export function detectRoute(
    doc = typeof document !== 'undefined' ? document : null,
    loc = typeof window !== 'undefined' ? window.location : { pathname: '/', search: '' }
) {
    const pathname = (loc && loc.pathname) || '/';
    const searchParams = new URLSearchParams((loc && loc.search) || '');
    const searchTerm = (searchParams.get('s') || '').trim();
    const bodyCls = doc && doc.body ? doc.body.classList : null;

    const hasTagCloud = Boolean(doc && doc.querySelector && doc.querySelector('.tag-groups-cloud'));
    const hasArchiveList = Boolean(doc && doc.querySelector && doc.querySelector('ul.site-archive-posts'));
    const hasComments = Boolean(doc && doc.querySelector && doc.querySelector('#ilovewp-comments, .comments-area'));

    const isDetail = isDetailPage(doc, pathname);
    const isSearch = Boolean(searchTerm || (bodyCls && bodyCls.contains('search')));
    const isHome = (pathname === '/' || pathname.startsWith('/page/')) && !isSearch;
    const isDateArchive = isDateArchiveUrl(pathname) || Boolean(bodyCls && bodyCls.contains('date'));
    const isExtendedSearch = isExtendedSearchUrl(pathname);
    const isDirectory = !isDetail && (hasTagCloud || isDirectoryUrl(pathname));

    const isArchiveRoute = isHome
        || isSearch
        || isDateArchive
        || pathname.startsWith('/category/')
        || pathname.startsWith('/tag/')
        || pathname.startsWith('/author/')
        || Boolean(bodyCls && (bodyCls.contains('archive') || bodyCls.contains('home')));

    let type = 'page';
    if (isDetail) {
        type = 'detail';
    } else if (isDirectory) {
        type = 'directory';
    } else if (isExtendedSearch) {
        type = 'extended-search';
    } else if (hasArchiveList || (isArchiveRoute && !(bodyCls && bodyCls.contains('page')))) {
        type = 'archive';
    }

    return {
        type,
        isDetail,
        isHome,
        isSearch,
        isDateArchive,
        isExtendedSearch,
        isDirectory,
        hasTagCloud,
        hasArchiveList,
        hasComments,
        pathname,
        searchParams,
        searchTerm
    };
}
