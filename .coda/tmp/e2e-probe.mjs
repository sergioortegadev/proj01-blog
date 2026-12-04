process.env.JWT_SECRET = 'e2e-secret-key-with-at-least-32-chars!!';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/blog-e2e-debug';
const { NestFactory } = await import(
  '/Users/sergio.ortega/udemy-proy/sw-proj/proj01-blog/backend/dist/main.js'
);

const { execSync } = await import('node:child_process');
execSync(
  `docker exec blog-e2e-mongo mongosh --quiet --eval 'db.getSiblingDB("blog-e2e-debug").accounts.updateOne({email:"debug@correo.com"},{$set:{email:"debug@correo.com",passwordHash:"placeholder",role:"Admin",status:"Active",isActive:true}},{upsert:true})'`,
  { stdio: 'inherit' },
);

const login = await fetch('http://localhost:3000/api/v1/auth/login', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email: 'debug@correo.com', password: 'wrong' }),
});
console.log('login-wrong status:', login.status, await login.text());

const session = await fetch('http://localhost:3000/api/v1/auth/session');
console.log('session-no-cookie status:', session.status);
process.exit(0);
