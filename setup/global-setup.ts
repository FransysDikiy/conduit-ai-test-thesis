// Runs once before every test run (both cases):
// 1. empties the Conduit database (drops and recreates all tables)
// 2. creates the two test users and their articles through the API
import { createRequire } from 'node:module';
import path from 'node:path';
import { request } from '@playwright/test';

const CONDUIT_DIR = process.env.CONDUIT_DIR ?? 'C:/thesis/conduit';
const BACKEND_DIR = path.join(CONDUIT_DIR, 'backend');
const API_URL = 'http://localhost:3001/api/';

const USERS = {
  fransys: { username: 'TestFransys', email: 'test123@gmail.com', password: 'Test12345' },
  john: { username: 'JohnQA', email: 'johnqa@gmail.com', password: 'Test12345' },
};

async function resetDatabase() {
  // Use Conduit's own models, so the tables are exactly the ones the app creates
  const requireFromBackend = createRequire(path.join(BACKEND_DIR, 'index.js'));
  requireFromBackend('dotenv').config({ path: path.join(BACKEND_DIR, '.env'), quiet: true });

  const savedNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'development'; // same database as `npm run dev -w backend`
  const { sequelize } = requireFromBackend('./models');
  process.env.NODE_ENV = savedNodeEnv;

  sequelize.options.logging = false;
  await sequelize.sync({ force: true });
  await sequelize.close();
}

async function seedData() {
  const api = await request.newContext({ baseURL: API_URL });

  async function signUp(user: typeof USERS.fransys): Promise<string> {
    const res = await api.post('users', { data: { user } });
    if (!res.ok()) throw new Error(`Sign-up of ${user.username} failed: ${res.status()} ${await res.text()}`);
    return (await res.json()).user.token;
  }

  async function publish(token: string, article: object) {
    const res = await api.post('articles', {
      headers: { Authorization: `Token ${token}` },
      data: { article },
    });
    if (!res.ok()) throw new Error(`Publishing failed: ${res.status()} ${await res.text()}`);
  }

  const fransysToken = await signUp(USERS.fransys);
  const johnToken = await signUp(USERS.john);

  // TC-9, TC-10, TC-11, TC-12, TC-13
  await publish(johnToken, {
    title: 'JohnQA article',
    description: 'Article by JohnQA',
    body: 'Article body text',
    tagList: ['testing'],
  });
  // TC-12: an article without the tag "testing"
  await publish(fransysToken, {
    title: 'TestFransys article',
    description: 'Article without tags',
    body: 'Article body text',
    tagList: [],
  });

  await api.dispose();
}

export default async function globalSetup() {
  if (process.env.SKIP_RESET === '1') return;
  await resetDatabase();
  await seedData();
  console.log('Database reset and test data created');
}
