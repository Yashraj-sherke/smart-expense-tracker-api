import { v4 as uuidv4 } from 'uuid';

/**
 * Create a new expense object with a generated UUID.
 *
 * This factory function ensures every expense has a consistent shape.
 * Business logic (e.g., amount rounding) is handled by the service layer,
 * not here — this is purely structural.
 *
 * @param {object} data - Validated expense data.
 * @param {string} data.title - Expense title.
 * @param {number} data.amount - Expense amount (already validated as positive).
 * @param {string} data.category - Expense category.
 * @param {string} data.date - Expense date in YYYY-MM-DD format.
 * @returns {object} A complete expense object with generated id.
 */
export const createExpense = ({ title, amount, category, date }) => ({
  id: uuidv4(),
  title,
  amount,
  category,
  date,
});
