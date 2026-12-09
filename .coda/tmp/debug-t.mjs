// Simular el flujo del test TC-BE-COM-01 con mocks
const calls = [];
const commentModel = {
  create: async (data) => {
    console.log('create called with:', JSON.stringify(data));
    return { _id: 'com-1', article: data.article, author: data.author, content: data.content };
  },
};
const articleModel = {
  findOne: () => ({ exec: async () => ({ _id: 'art-1', status: 'Published', isActive: true }) }),
};
const { sanitizeArticleContent } = await import('./src/articles/sanitization.ts').catch(e => { console.log('IMPORT ERR:', e.message); return {}; });
console.log('sanitize type:', typeof sanitizeArticleContent);
