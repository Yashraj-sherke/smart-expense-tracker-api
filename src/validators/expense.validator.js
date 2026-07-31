import { AppError } from '../utils/errors.js';
import { TITLE_MIN_LENGTH, TITLE_MAX_LENGTH, CATEGORY_MAX_LENGTH } from '../config/constants.js';

/**
 * ISO date format regex: YYYY-MM-DD
 * Validates structure only — actual date validity is checked with Date.parse().
 */
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validate the request body for creating an expense.
 * Collects ALL validation errors before rejecting (not just the first).
 *
 * Runs as Express middleware — if valid, calls next().
 * If invalid, throws AppError with 400 and all error messages.
 */
export const validateCreateExpense = (req, _res, next) => {
  const errors = [];
  const { title, amount, category, date } = req.body;

  // --- Title ---
  if (title === undefined || title === null) {
    errors.push('title is required');
  } else if (typeof title !== 'string') {
    errors.push('title must be a string');
  } else {
    const trimmed = title.trim();
    if (trimmed.length < TITLE_MIN_LENGTH) {
      errors.push('title cannot be empty');
    }
    if (trimmed.length > TITLE_MAX_LENGTH) {
      errors.push(`title must be at most ${TITLE_MAX_LENGTH} characters`);
    }
  }

  // --- Amount ---
  if (amount === undefined || amount === null) {
    errors.push('amount is required');
  } else {
    const parsed = Number(amount);
    if (isNaN(parsed) || !isFinite(parsed)) {
      errors.push('amount must be a valid number');
    } else if (parsed <= 0) {
      errors.push('amount must be a positive number');
    }
  }

  // --- Category ---
  if (category === undefined || category === null) {
    errors.push('category is required');
  } else if (typeof category !== 'string') {
    errors.push('category must be a string');
  } else {
    const trimmed = category.trim();
    if (trimmed.length === 0) {
      errors.push('category cannot be empty');
    }
    if (trimmed.length > CATEGORY_MAX_LENGTH) {
      errors.push(`category must be at most ${CATEGORY_MAX_LENGTH} characters`);
    }
  }

  // --- Date ---
  if (date === undefined || date === null) {
    errors.push('date is required');
  } else if (typeof date !== 'string') {
    errors.push('date must be a string in YYYY-MM-DD format');
  } else if (!ISO_DATE_REGEX.test(date)) {
    errors.push('date must be in YYYY-MM-DD format');
  } else {
    // Regex passed — check that it's an actual valid calendar date.
    // JavaScript's Date normalizes invalid dates (e.g., Feb 31 → Mar 3),
    // so we must verify the parsed components match the input.
    const [year, month, day] = date.split('-').map(Number);
    const parsed = new Date(year, month - 1, day);
    if (
      parsed.getFullYear() !== year
      || parsed.getMonth() !== month - 1
      || parsed.getDate() !== day
    ) {
      errors.push('date must be a valid calendar date');
    }
  }

  if (errors.length > 0) {
    throw new AppError('Validation failed', 400, errors);
  }

  next();
};
