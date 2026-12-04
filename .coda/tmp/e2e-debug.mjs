process.env.JWT_SECRET = 'e2e-secret-key-with-at-least-32-chars!!';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/blog-e2e-debug';
const { NestFactory } = await import(
  '/Users/sergio.ortega/udemy-proy/sw-proj/proj01-blog/backend/dist/main.js'
);
