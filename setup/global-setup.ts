// Runs before every test run (both cases):
// 1. empties the Conduit database (drops and recreates all tables)
// 2. creates the test users and their articles through the API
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

async function checkBackend() {
  try {
    await fetch(API_URL + 'tags'); // any answer means the backend is running
    return;
  } catch {}
  throw new Error(
    'The Conduit backend is not answering on http://localhost:3001. ' +
    'Start it in C:/thesis/conduit with: npm run start -w backend',
  );
}

async function resetDatabase() {
  // Use Conduit's own models, so the tables are exactly the ones the app creates
  const requireFromBackend = createRequire(path.join(BACKEND_DIR, 'index.js'));
  requireFromBackend('dotenv').config({ path: path.join(BACKEND_DIR, '.env'), quiet: true });

  // Load the models fresh every time. A long-running process (such as the
  // Playwright Test Agents' server) can run this setup several times, and a
  // cached copy would still hold the connection closed at the end of the last run.
  for (const file of Object.keys(requireFromBackend.cache)) {
    if (file.startsWith(path.join(BACKEND_DIR, 'models')) || file.startsWith(path.join(BACKEND_DIR, 'config'))) {
      delete requireFromBackend.cache[file];
    }
  }

  const savedNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'development'; // same database as the running backend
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

  await publish(johnToken, {
    title: 'JohnQA article',
    description: 'Article by JohnQA',
    body: 'Article body text',
    tagList: ['testing'],
  });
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
  await checkBackend();
  await resetDatabase();
  await seedData();
  console.log('Database reset and test data created');
}