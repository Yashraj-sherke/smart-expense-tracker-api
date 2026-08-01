import { successResponse } from '../utils/response.util.js';

/**
 * Controller for expense endpoints.
 *
 * Thin layer: receives HTTP request, calls service, returns response.
 * No business logic lives here.
 */
class ExpenseController {
  /**
   * @param {import('../services/expense.service.js').default} service
   */
  constructor(service) {
    this.service = service;
  }

  /**
   * POST /expenses
   */
  createExpense = async (req, res) => {
    const expense = await this.service.createExpense(req.body);
    return successResponse(res, 201, 'Expense created successfully', expense);
  };

  /**
   * GET /expenses
   * GET /expenses?category=Food
   */
  getExpenses = async (req, res) => {
    const { category } = req.query;
    const expenses = await this.service.getExpenses(category);

    const message = category
      ? `Expenses filtered by category: ${category}`
      : 'All expenses retrieved successfully';

    return successResponse(res, 200, message, expenses);
  };

  /**
   * GET /expenses/search?q=keyword
   */
  searchExpenses = async (req, res) => {
    const { q } = req.query;
    const expenses = await this.service.searchExpenses(q);
    return successResponse(res, 200, `Expenses matching query: '${q}'`, expenses);
  };

  /**
   * GET /expenses/summary
   */
  getSummary = async (_req, res) => {
    const summary = await this.service.getSummary();
    return successResponse(res, 200, 'Expense summary retrieved successfully', summary);
  };

  /**
   * GET /expenses/summary/category
   */
  getCategorySummary = async (_req, res) => {
    const summary = await this.service.getCategorySummary();
    return successResponse(res, 200, 'Category summary retrieved successfully', summary);
  };

  /**
   * DELETE /expenses/:id
   */
  deleteExpense = async (req, res) => {
    await this.service.deleteExpense(req.params.id);
    return successResponse(res, 200, 'Expense deleted successfully', null);
  };
}

export default ExpenseController;
