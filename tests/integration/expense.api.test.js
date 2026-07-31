import { describe, it, expect, beforeEach } from '@jest/globals';
import request from 'supertest';
import app from '../../src/app.js';
import { writeJsonFile } from '../../src/utils/file.util.js';
import { TEST_STORAGE_PATH } from '../../src/config/constants.js';

/**
 * Integration tests for the Expense API.
 * Uses Supertest to send real HTTP requests against the Express app.
 * Each test starts with a clean, empty storage file.
 */

/** Helper to seed the test storage with sample data */
const seedExpenses = async (expenses = []) => {
  await writeJsonFile(TEST_STORAGE_PATH, expenses);
};

/** Sample expense data for creation */
const validExpense = {
  title: 'Lunch at Cafe',
  amount: 15.5,
  category: 'Food',
  date: '2026-07-31',
};

/** Pre-built expenses for seeding */
const sampleExpenses = [
  { id: 'aaa-111', title: 'Lunch', amount: 15.5, category: 'Food', date: '2026-07-31' },
  { id: 'bbb-222', title: 'Coffee', amount: 4.99, category: 'Food', date: '2026-07-30' },
  { id: 'ccc-333', title: 'Uber Ride', amount: 22.0, category: 'Transport', date: '2026-07-29' },
];

beforeEach(async () => {
  await seedExpenses([]);
});

// ==========================================
// POST /api/v1/expenses
// ==========================================
describe('POST /api/v1/expenses', () => {
  it('should create a new expense with valid data', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send(validExpense)
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Expense created successfully');
    expect(res.body.data).toMatchObject({
      title: validExpense.title,
      amount: validExpense.amount,
      category: validExpense.category,
      date: validExpense.date,
    });
    expect(res.body.data.id).toBeDefined();
  });

  it('should trim title and category whitespace', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, title: '  Trimmed Title  ', category: '  Food  ' })
      .expect(201);

    expect(res.body.data.title).toBe('Trimmed Title');
    expect(res.body.data.category).toBe('Food');
  });

  it('should round amount to 2 decimal places', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, amount: 10.999 })
      .expect(201);

    expect(res.body.data.amount).toBe(11);
  });

  it('should reject when all fields are missing', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({})
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Validation failed');
    expect(res.body.errors).toContain('title is required');
    expect(res.body.errors).toContain('amount is required');
    expect(res.body.errors).toContain('category is required');
    expect(res.body.errors).toContain('date is required');
  });

  it('should reject empty title', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, title: '   ' })
      .expect(400);

    expect(res.body.errors).toContain('title cannot be empty');
  });

  it('should reject title exceeding max length', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, title: 'A'.repeat(101) })
      .expect(400);

    expect(res.body.errors).toContain('title must be at most 100 characters');
  });

  it('should reject non-string title', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, title: 12345 })
      .expect(400);

    expect(res.body.errors).toContain('title must be a string');
  });

  it('should reject negative amount', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, amount: -10 })
      .expect(400);

    expect(res.body.errors).toContain('amount must be a positive number');
  });

  it('should reject zero amount', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, amount: 0 })
      .expect(400);

    expect(res.body.errors).toContain('amount must be a positive number');
  });

  it('should reject non-numeric amount', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, amount: 'abc' })
      .expect(400);

    expect(res.body.errors).toContain('amount must be a valid number');
  });

  it('should reject empty category', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, category: '' })
      .expect(400);

    expect(res.body.errors).toContain('category cannot be empty');
  });

  it('should reject invalid date format', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, date: 'not-a-date' })
      .expect(400);

    expect(res.body.errors).toContain('date must be in YYYY-MM-DD format');
  });

  it('should reject invalid calendar date', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, date: '2026-02-31' })
      .expect(400);

    expect(res.body.errors).toContain('date must be a valid calendar date');
  });

  it('should ignore extra unknown fields', async () => {
    const res = await request(app)
      .post('/api/v1/expenses')
      .send({ ...validExpense, extraField: 'ignored', hack: true })
      .expect(201);

    expect(res.body.data.extraField).toBeUndefined();
    expect(res.body.data.hack).toBeUndefined();
  });
});

// ==========================================
// GET /api/v1/expenses
// ==========================================
describe('GET /api/v1/expenses', () => {
  it('should return empty array when no expenses exist', async () => {
    const res = await request(app)
      .get('/api/v1/expenses')
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual([]);
  });

  it('should return all expenses', async () => {
    await seedExpenses(sampleExpenses);

    const res = await request(app)
      .get('/api/v1/expenses')
      .expect(200);

    expect(res.body.data).toHaveLength(3);
  });

  it('should filter expenses by category (case-insensitive)', async () => {
    await seedExpenses(sampleExpenses);

    const res = await request(app)
      .get('/api/v1/expenses?category=food')
      .expect(200);

    expect(res.body.data).toHaveLength(2);
    expect(res.body.data.every((e) => e.category === 'Food')).toBe(true);
  });

  it('should return empty array for non-matching category', async () => {
    await seedExpenses(sampleExpenses);

    const res = await request(app)
      .get('/api/v1/expenses?category=Entertainment')
      .expect(200);

    expect(res.body.data).toEqual([]);
  });
});

// ==========================================
// GET /api/v1/expenses/summary
// ==========================================
describe('GET /api/v1/expenses/summary', () => {
  it('should return zero summary when no expenses exist', async () => {
    const res = await request(app)
      .get('/api/v1/expenses/summary')
      .expect(200);

    expect(res.body.data).toEqual({ total: 0, count: 0, average: 0 });
  });

  it('should return correct summary with expenses', async () => {
    await seedExpenses(sampleExpenses);

    const res = await request(app)
      .get('/api/v1/expenses/summary')
      .expect(200);

    expect(res.body.data.total).toBe(42.49);
    expect(res.body.data.count).toBe(3);
    expect(res.body.data.average).toBe(14.16);
  });
});

// ==========================================
// GET /api/v1/expenses/summary/category
// ==========================================
describe('GET /api/v1/expenses/summary/category', () => {
  it('should return empty object when no expenses exist', async () => {
    const res = await request(app)
      .get('/api/v1/expenses/summary/category')
      .expect(200);

    expect(res.body.data).toEqual({});
  });

  it('should return totals grouped by category', async () => {
    await seedExpenses(sampleExpenses);

    const res = await request(app)
      .get('/api/v1/expenses/summary/category')
      .expect(200);

    expect(res.body.data).toEqual({
      Food: { total: 20.49, count: 2 },
      Transport: { total: 22, count: 1 },
    });
  });
});

// ==========================================
// DELETE /api/v1/expenses/:id
// ==========================================
describe('DELETE /api/v1/expenses/:id', () => {
  it('should delete an existing expense', async () => {
    await seedExpenses(sampleExpenses);

    const res = await request(app)
      .delete('/api/v1/expenses/aaa-111')
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Expense deleted successfully');

    // Verify it's actually gone
    const getRes = await request(app).get('/api/v1/expenses');
    expect(getRes.body.data).toHaveLength(2);
    expect(getRes.body.data.find((e) => e.id === 'aaa-111')).toBeUndefined();
  });

  it('should return 404 for non-existent expense', async () => {
    const res = await request(app)
      .delete('/api/v1/expenses/non-existent-id')
      .expect(404);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('not found');
  });
});

// ==========================================
// 404 — Unknown Routes
// ==========================================
describe('Unknown routes', () => {
  it('should return 404 for undefined routes', async () => {
    const res = await request(app)
      .get('/api/v1/nonexistent')
      .expect(404);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Route not found');
  });
});
