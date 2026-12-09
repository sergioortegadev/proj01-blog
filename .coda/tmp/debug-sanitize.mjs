const { sanitizeArticleContent } = await import('./dist/articles/sanitization.js').catch(() => ({}));
console.log('dist import:', typeof sanitizeArticleContent);
