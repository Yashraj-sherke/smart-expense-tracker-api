import { readJsonFile, writeJsonFile } from '../utils/file.util.js';

/**
 * Repository for expense data access.
 *
 * This class encapsulates all read/write operations against the JSON file.
 * It is the ONLY layer that knows data lives in a file.
 *
 * To swap to PostgreSQL later:
 * 1. Create a new class with the same method signatures.
 * 2. Inject it into ExpenseService instead of this one.
 * 3. Zero changes to services, controllers, routes, or validators.
 */
class ExpenseRepository {
  /**
   * @param {string} storagePath - Absolute path to the JSON storage file.
   */
  constructor(storagePath) {
    this.storagePath = storagePath;
  }

  /**
   * Retrieve all expenses.
   * @returns {Promise<Array<object>>}
   */
  async findAll() {
    return readJsonFile(this.storagePath);
  }

  /**
   * Find a single expense by ID.
   * @param {string} id - Expense UUID.
   * @returns {Promise<object|null>} The expense, or null if not found.
   */
  async findById(id) {
    const expenses = await this.findAll();
    return expenses.find((expense) => expense.id === id) || null;
  }

  /**
   * Persist a new expense.
   * @param {object} expense - Complete expense object (with id already set).
   * @returns {Promise<object>} The created expense.
   */
  async create(expense) {
    const expenses = await this.findAll();
    expenses.push(expense);
    await writeJsonFile(this.storagePath, expenses);
    return expense;
  }

  /**
   * Remove an expense by ID.
   * @param {string} id - Expense UUID.
   * @returns {Promise<boolean>} True if the expense was found and removed, false otherwise.
   */
  async remove(id) {
    const expenses = await this.findAll();
    const index = expenses.findIndex((expense) => expense.id === id);

    if (index === -1) {
      return false;
    }

    expenses.splice(index, 1);
    await writeJsonFile(this.storagePath, expenses);
    return true;
  }
}

export default ExpenseRepository;
