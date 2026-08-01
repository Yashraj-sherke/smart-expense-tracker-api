import { createExpense } from '../models/expense.model.js';
import { AppError } from '../utils/errors.js';
import logger from '../config/logger.js';

/**
 * Service layer for expense business logic.
 *
 * Contains all calculations, transformations, and orchestration.
 * Receives a repository via constructor injection — making it
 * easy to test with mocks and easy to swap storage implementations.
 */
class ExpenseService {
  /**
   * @param {import('../repositories/expense.repository.js').default} repository
   */
  constructor(repository) {
    this.repository = repository;
  }

  /**
   * Create a new expense.
   * Trims strings and rounds amount to 2 decimal places.
   *
   * @param {object} data - Validated request body.
   * @returns {Promise<object>} The created expense.
   */
  async createExpense(data) {
    const expense = createExpense({
      title: data.title.trim(),
      amount: Math.round(data.amount * 100) / 100,
      category: data.category.trim(),
      date: data.date,
    });

    const created = await this.repository.create(expense);
    logger.info(`Expense created: ${created.id} — "${created.title}" ($${created.amount})`);
    return created;
  }

  /**
   * Get all expenses, optionally filtered by category.
   *
   * @param {string} [category] - Optional category filter (case-insensitive).
   * @returns {Promise<Array<object>>}
   */
  async getExpenses(category) {
    const expenses = await this.repository.findAll();

    if (category) {
      const lowerCategory = category.toLowerCase();
      return expenses.filter(
        (expense) => expense.category.toLowerCase() === lowerCategory
      );
    }

    return expenses;
  }

  /**
   * Search expenses by title keyword.
   *
   * @param {string} query - Keyword to search in title (case-insensitive).
   * @returns {Promise<Array<object>>}
   */
  async searchExpenses(query) {
    const expenses = await this.repository.findAll();

    if (!query) {
      return expenses;
    }

    const lowerQuery = query.toLowerCase();
    return expenses.filter(
      (expense) => expense.title.toLowerCase().includes(lowerQuery)
    );
  }


  /**
   * Calculate overall expense summary.
   *
   * @returns {Promise<object>} { total, count, average }
   */
  async getSummary() {
    const expenses = await this.repository.findAll();
    const count = expenses.length;

    if (count === 0) {
      return { total: 0, count: 0, average: 0 };
    }

    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const average = Math.round((total / count) * 100) / 100;

    return {
      total: Math.round(total * 100) / 100,
      count,
      average,
    };
  }

  /**
   * Calculate expense totals grouped by category.
   *
   * @returns {Promise<object>} { [category]: { total, count } }
   */
  async getCategorySummary() {
    const expenses = await this.repository.findAll();

    return expenses.reduce((acc, expense) => {
      const { category, amount } = expense;

      if (!acc[category]) {
        acc[category] = { total: 0, count: 0 };
      }

      acc[category].total = Math.round((acc[category].total + amount) * 100) / 100;
      acc[category].count += 1;

      return acc;
    }, {});
  }

  /**
   * Delete an expense by ID.
   *
   * @param {string} id - Expense UUID.
   * @returns {Promise<void>}
   * @throws {AppError} 404 if expense not found.
   */
  async deleteExpense(id) {
    const removed = await this.repository.remove(id);

    if (!removed) {
      throw new AppError(`Expense with id '${id}' not found`, 404);
    }

    logger.info(`Expense deleted: ${id}`);
  }
}

export default ExpenseService;
