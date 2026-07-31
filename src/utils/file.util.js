import { readFile, writeFile, mkdir } from 'fs/promises';
import { dirname } from 'path';
import logger from '../config/logger.js';

/**
 * Read and parse a JSON file.
 * Returns an empty array if the file doesn't exist or contains invalid JSON.
 *
 * @param {string} filePath - Absolute path to the JSON file.
 * @returns {Promise<Array>} Parsed array from the file.
 */
export const readJsonFile = async (filePath) => {
  try {
    const data = await readFile(filePath, 'utf-8');

    // Handle empty file (0 bytes)
    if (!data.trim()) {
      return [];
    }

    return JSON.parse(data);
  } catch (error) {
    // File doesn't exist — return empty array, it will be created on first write
    if (error.code === 'ENOENT') {
      logger.info(`Storage file not found at ${filePath}. Will create on first write.`);
      return [];
    }

    // Invalid JSON — log and return empty to avoid crash
    if (error instanceof SyntaxError) {
      logger.error(`Invalid JSON in ${filePath}. Resetting to empty array.`);
      return [];
    }

    // Unexpected error — re-throw for centralized handler
    throw error;
  }
};

/**
 * Write data to a JSON file.
 * Creates the parent directory if it doesn't exist.
 *
 * @param {string} filePath - Absolute path to the JSON file.
 * @param {Array} data - Data to serialize and write.
 */
export const writeJsonFile = async (filePath, data) => {
  // Ensure the directory exists (handles clean checkout scenario)
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
};
