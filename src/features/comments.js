import { formatCommentDateLabel } from '../core/i18n.js';

export function localizeCommentsArea() {
    const commentsRoot = document.querySelector('#ilovewp-comments, .comments-area');
    if (!commentsRoot) return;

    const cancelLink = commentsRoot.querySelector('#cancel-comment-reply-link');
    if (cancelLink && /^cancel reply$/i.test((cancelLink.textContent || '').trim())) {
        cancelLink.textContent = '取消回复';
    }

    const replyTitle = commentsRoot.querySelector('#reply-title');
    if (replyTitle) {
        replyTitle.childNodes.forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                const m = node.textContent.trim().match(/^Leave a Reply(?:\s+to\s+(.+))?$/i);
                if (m) node.textContent = m[1] ? `回复 ${m[1]} ` : '发表评论 ';
            }
        });
    }

    const commentLabel = commentsRoot.querySelector('#commentform label[for="comment"]');
    if (commentLabel && /^comment$/i.test((commentLabel.textContent || '').trim())) {
        commentLabel.textContent = '评论内容';
    }

    const commentTextarea = commentsRoot.querySelector('#commentform textarea#comment');
    if (commentTextarea) {
        const ph = (commentTextarea.getAttribute('placeholder') || '').trim();
        if (/^your comment will be published after moderation\.?$/i.test(ph)) {
            commentTextarea.setAttribute('placeholder', '您的评论将在审核后发布');
        }
    }

    const authorLabel = commentsRoot.querySelector('#commentform label[for="author"]');
    if (authorLabel && /^name$/i.test((authorLabel.textContent || '').trim())) {
        authorLabel.textContent = '昵称';
    }

    const submitBtn = commentsRoot.querySelector('#commentform input[type="submit"], #commentform #submit');
    if (submitBtn && /^post comment$/i.test((submitBtn.value || '').trim())) {
        submitBtn.value = '发表评论';
    }

    const commentsTitle = commentsRoot.querySelector('.comments-title');
    if (commentsTitle) {
        const rawTitle = (commentsTitle.textContent || '').trim();
        const countMatch = rawTitle.match(/^([\d,]+)\s+comments?$/i);
        const thoughtMatch = rawTitle.match(/^([\d,]+|one)\s+thoughts?\s+on/i);
        if (countMatch) {
            commentsTitle.textContent = `${countMatch[1]} 条评论`;
        } else if (/^(no comments|0 comments)$/i.test(rawTitle)) {
            commentsTitle.textContent = '暂无评论';
        } else if (thoughtMatch) {
            const n = thoughtMatch[1].toLowerCase() === 'one' ? '1' : thoughtMatch[1];
            commentsTitle.textContent = `${n} 条评论`;
        }
    }

    commentsRoot.querySelectorAll('.comment-metadata time, .comment-meta time').forEach((timeEl) => {
        const formatted = formatCommentDateLabel(timeEl.textContent);
        if (formatted && timeEl.textContent.trim() !== formatted) {
            timeEl.textContent = formatted;
        }
    });

    commentsRoot.querySelectorAll('.comment-reply-link, .reply a').forEach((replyEl) => {
        if (/^reply$/i.test((replyEl.textContent || '').trim())) {
            replyEl.textContent = '回复';
        }
        const aria = (replyEl.getAttribute('aria-label') || '').trim();
        if (/^reply to\s+/i.test(aria)) {
            replyEl.setAttribute('aria-label', aria.replace(/^reply to\s+/i, '回复 '));
        }
    });

    commentsRoot.querySelectorAll('.comment-awaiting-moderation').forEach((modEl) => {
        if (/awaiting moderation/i.test(modEl.textContent || '')) {
            modEl.textContent = '您的评论正在等待审核。';
        }
    });

    const navScreenText = commentsRoot.querySelector('.comment-navigation .screen-reader-text');
    if (navScreenText && /^comment navigation$/i.test((navScreenText.textContent || '').trim())) {
        navScreenText.textContent = '评论分页导航';
    }
    const prevPage = commentsRoot.querySelector('.comments-navigation a.prev');
    if (prevPage && /previous/i.test(prevPage.textContent || '')) {
        prevPage.textContent = '« 上一页';
    }
    const nextPage = commentsRoot.querySelector('.comments-navigation a.next');
    if (nextPage && /next/i.test(nextPage.textContent || '')) {
        nextPage.textContent = '下一页 »';
    }
}
