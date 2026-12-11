import { config } from 'dotenv';
import { resolve } from 'path';

config({ path: resolve(__dirname, '../.env.test'), override: true });

const url = process.env.DATABASE_URL ?? '';
const allowedHost = process.env.TEST_DB_HOST ?? '';

if (!allowedHost || !url.includes(`@${allowedHost}`)) {
  throw new Error(
    'Refusing to run: DATABASE_URL must use the host set as TEST_DB_HOST in api/.env.test',
  );
}