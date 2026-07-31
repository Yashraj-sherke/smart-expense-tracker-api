import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Application-wide constants.
 * Every value has a sensible default — no .env file required.
 */
export const PORT = parseInt(process.env.PORT, 10) || 3000;

export const NODE_ENV = process.env.NODE_ENV || 'development';

export const API_PREFIX = '/api/v1';

export const STORAGE_PATH = process.env.STORAGE_PATH
  || path.resolve(__dirname, '..', 'storage', 'expenses.json');

export const TEST_STORAGE_PATH = path.resolve(__dirname, '..', 'storage', 'expenses.test.json');

/** Validation limits */
export const TITLE_MIN_LENGTH = 1;
export const TITLE_MAX_LENGTH = 100;
export const CATEGORY_MAX_LENGTH = 50;
