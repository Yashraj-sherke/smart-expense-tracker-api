import { Router } from 'express';
import ExpenseController from '../controllers/expense.controller.js';
import ExpenseService from '../services/expense.service.js';
import ExpenseRepository from '../repositories/expense.repository.js';
import { validateCreateExpense } from '../validators/expense.validator.js';
import { asyncHandler } from '../utils/errors.js';
import { STORAGE_PATH, TEST_STORAGE_PATH, NODE_ENV } from '../config/constants.js';

// --------------- Dependency Wiring ---------------

const storagePath = NODE_ENV === 'test' ? TEST_STORAGE_PATH : STORAGE_PATH;
const repository = new ExpenseRepository(storagePath);
const service = new ExpenseService(repository);
const controller = new ExpenseController(service);

// --------------- OpenAPI Component Schemas ---------------

/**
 * @swagger
 * components:
 *   schemas:
 *     Expense:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           example: "d290f1ee-6c54-4b01-90e6-d701748f0851"
 *         title:
 *           type: string
 *           example: "Lunch at Cafe"
 *         amount:
 *           type: number
 *           example: 15.50
 *         category:
 *           type: string
 *           example: "Food"
 *         date:
 *           type: string
 *           format: date
 *           example: "2026-07-31"
 *     CreateExpenseRequest:
 *       type: object
 *       required:
 *         - title
 *         - amount
 *         - category
 *         - date
 *       properties:
 *         title:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *           example: "Lunch at Cafe"
 *         amount:
 *           type: number
 *           minimum: 0.01
 *           example: 15.50
 *         category:
 *           type: string
 *           minLength: 1
 *           example: "Food"
 *         date:
 *           type: string
 *           format: date
 *           example: "2026-07-31"
 *     SuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           type: object
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *         errors:
 *           type: array
 *           items:
 *             type: string
 */

// --------------- Route Definitions ---------------

const router = Router();

/**
 * @swagger
 * /expenses:
 *   post:
 *     summary: Add a new expense
 *     tags: [Expenses]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateExpenseRequest'
 *     responses:
 *       201:
 *         description: Expense created successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Expense'
 *       400:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/expenses', validateCreateExpense, asyncHandler(controller.createExpense));

/**
 * @swagger
 * /expenses:
 *   get:
 *     summary: View all expenses or filter by category
 *     tags: [Expenses]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter expenses by category (case-insensitive)
 *         example: Food
 *     responses:
 *       200:
 *         description: List of expenses
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Expense'
 */
router.get('/expenses', asyncHandler(controller.getExpenses));

/**
 * @swagger
 * /expenses/search:
 *   get:
 *     summary: Search expenses by title
 *     tags: [Expenses]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Keyword to search in expense title (case-insensitive)
 *         example: lunch
 *     responses:
 *       200:
 *         description: List of matching expenses
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Expense'
 */
router.get('/expenses/search', asyncHandler(controller.searchExpenses));

/**
 * @swagger
 * /expenses/summary:
 *   get:
 *     summary: Get overall expense summary
 *     tags: [Expenses]
 *     responses:
 *       200:
 *         description: Expense summary with total, count, and average
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: number
 *                           example: 42.49
 *                         count:
 *                           type: integer
 *                           example: 3
 *                         average:
 *                           type: number
 *                           example: 14.16
 */
router.get('/expenses/summary', asyncHandler(controller.getSummary));

/**
 * @swagger
 * /expenses/summary/category:
 *   get:
 *     summary: Get expense totals grouped by category
 *     tags: [Expenses]
 *     responses:
 *       200:
 *         description: Totals grouped by category
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       additionalProperties:
 *                         type: object
 *                         properties:
 *                           total:
 *                             type: number
 *                           count:
 *                             type: integer
 *                       example:
 *                         Food: { total: 20.49, count: 2 }
 *                         Transport: { total: 22.00, count: 1 }
 */
router.get('/expenses/summary/category', asyncHandler(controller.getCategorySummary));

/**
 * @swagger
 * /expenses/{id}:
 *   delete:
 *     summary: Delete an expense by ID
 *     tags: [Expenses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Expense UUID
 *     responses:
 *       200:
 *         description: Expense deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Expense not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete('/expenses/:id', asyncHandler(controller.deleteExpense));

export default router;
