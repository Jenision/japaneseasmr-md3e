export const MONTH_MAP = Object.freeze({
    january: 1, jan: 1,
    february: 2, feb: 2,
    march: 3, mar: 3,
    april: 4, apr: 4,
    may: 5,
    june: 6, jun: 6,
    july: 7, jul: 7,
    august: 8, aug: 8,
    september: 9, sep: 9, sept: 9,
    october: 10, oct: 10,
    november: 11, nov: 11,
    december: 12, dec: 12
});

export function formatMonthArchiveLabel(text) {
    const clean = (text || '').trim();
    const m = clean.match(/^([A-Za-z]+)\s+(\d{4})$/);
    if (m && MONTH_MAP[m[1].toLowerCase()]) {
        return { zh: `${m[2]}年${MONTH_MAP[m[1].toLowerCase()]}月`, raw: clean };
    }
    return { zh: clean, raw: '' };
}

export function formatCommentDateLabel(text) {
    const clean = (text || '').trim();
    const m = clean.match(/^([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})(?:\s+at\s+(\d{1,2}:\d{2}(?:\s*[ap]m)?))?$/i);
    if (m && MONTH_MAP[m[1].toLowerCase()]) {
        const monthNum = MONTH_MAP[m[1].toLowerCase()];
        const dayNum = parseInt(m[2], 10);
        const timePart = m[4] ? ` ${m[4].trim()}` : '';
        return `${m[3]}年${monthNum}月${dayNum}日${timePart}`;
    }
    return clean;
}

export function localizeSortLabel(rawText, href, origin = 'https://japaneseasmr.com') {
    const clean = (rawText || '').trim().toLowerCase();
    let orderby = '';
    let date = '';
    let order = '';
    try {
        const u = new URL(href, origin);
        orderby = (u.searchParams.get('orderby') || '').toLowerCase();
        date = (u.searchParams.get('date') || '').toLowerCase();
        order = (u.searchParams.get('order') || '').toLowerCase();
    } catch (_) { /* ignore */ }

    if (orderby === 'comment_count') {
        const suffix = {
            week: '本周热评',
            '2_weeks': '两周热评',
            month: '本月热评',
            '6_months': '半年热评',
            year: '年度热评'
        }[date] || '热评总榜';
        return { label: suffix, order: 7 };
    }
    if (orderby === 'title') {
        return { label: order === 'desc' ? '标题 Z–A' : '标题 A–Z', order: 8 };
    }
    if (orderby === 'date' && order === 'asc') {
        return { label: '最早发布', order: 9 };
    }
    if (orderby === 'post_views' && date === 'recent') {
        return { label: '近期热门', order: 1 };
    }
    if (clean === 'recent' || (!orderby && order === 'desc')) {
        return { label: '最新', order: 0 };
    }
    if (date === 'day' || clean === 'day' || clean === 'today') {
        return { label: '今日热门', order: 1.5 };
    }
    if (date === 'week' || clean === 'week') {
        return { label: '本周热门', order: 2 };
    }
    if (date === 'month' || clean === 'month') {
        return { label: '本月热门', order: 3 };
    }
    if (date === '6_months' || clean === '6 months') {
        return { label: '半年热门', order: 3.5 };
    }
    if (date === 'year' || clean === 'year') {
        return { label: '年度热门', order: 4 };
    }
    if ((orderby === 'post_views' && !date) || clean === 'all time') {
        return { label: '总榜热门', order: 5 };
    }
    if (orderby === 'rand' || clean === 'random') {
        return { label: '随机', order: 6 };
    }
    return { label: (rawText || '').trim() || '排序', order: 10 };
}

const TAG_GROUP_PREFIX_MAP = [
    ['release date', '发售年份'],
    ['rating', '分级'],
    ['focus/appeals', 'こだわり / 特色'],
    ['items/tools', '道具 / 工具'],
    ['character/clothing', '角色 / 属性'],
    ['outfits/occupations', '服装 / 职业'],
    ['situations/tastes', '情境 / 风格'],
    ['actions/sexual', '玩法 / 倾向'],
    ['physical characteristics', '外貌 / 特征'],
    ['brutality/abnormality', '重口 / 异常'],
    ['translation', '翻译 / 字幕'],
    ['other', '其他']
];

export function localizeTagGroupTitle(rawTitle) {
    const clean = (rawTitle || '').trim();
    const lower = clean.toLowerCase();
    for (const [prefix, zh] of TAG_GROUP_PREFIX_MAP) {
        if (lower === prefix || (prefix !== 'other' && prefix !== 'rating' && prefix !== 'release date' && lower.startsWith(prefix))) {
            return zh;
        }
    }
    return clean;
}

const SIDEBAR_TITLE_MAP = Object.freeze({
    'more like this': '相关推荐',
    'featured posts': '精选推荐'
});

export function localizeSidebarWidgets(root = document) {
    if (!root) return;
    root.querySelectorAll('.site-column-aside .widget .widget-title').forEach((el) => {
        const mapped = SIDEBAR_TITLE_MAP[(el.textContent || '').trim().toLowerCase()];
        if (mapped && el.textContent !== mapped) {
            el.textContent = mapped;
        }
    });
}
