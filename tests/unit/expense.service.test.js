import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import ExpenseService from '../../src/services/expense.service.js';

/**
 * Unit tests for ExpenseService.
 * The repository is mocked — these tests verify business logic in isolation.
 */

/** Create a mock repository with jest functions */
const createMockRepository = () => ({
  findAll: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  remove: jest.fn(),
});

let mockRepo;
let service;

beforeEach(() => {
  mockRepo = createMockRepository();
  service = new ExpenseService(mockRepo);
});

// ==========================================
// createExpense
// ==========================================
describe('ExpenseService.createExpense', () => {
  it('should trim title and category', async () => {
    mockRepo.create.mockImplementation((expense) => expense);

    const result = await service.createExpense({
      title: '  Lunch  ',
      amount: 10,
      category: '  Food  ',
      date: '2026-07-31',
    });

    expect(result.title).toBe('Lunch');
    expect(result.category).toBe('Food');
  });

  it('should round amount to 2 decimal places', async () => {
    mockRepo.create.mockImplementation((expense) => expense);

    const result = await service.createExpense({
      title: 'Test',
      amount: 10.999,
      category: 'Food',
      date: '2026-07-31',
    });

    expect(result.amount).toBe(11);
  });

  it('should generate a UUID for the expense', async () => {
    mockRepo.create.mockImplementation((expense) => expense);

    const result = await service.createExpense({
      title: 'Test',
      amount: 10,
      category: 'Food',
      date: '2026-07-31',
    });

    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('string');
    expect(result.id.length).toBeGreaterThan(0);
  });

  it('should call repository.create with the expense', async () => {
    mockRepo.create.mockImplementation((expense) => expense);

    await service.createExpense({
      title: 'Test',
      amount: 10,
      category: 'Food',
      date: '2026-07-31',
    });

    expect(mockRepo.create).toHaveBeenCalledTimes(1);
  });
});

// ==========================================
// getExpenses
// ==========================================
describe('ExpenseService.getExpenses', () => {
  const sampleExpenses = [
    { id: '1', title: 'Lunch', amount: 15, category: 'Food', date: '2026-07-31' },
    { id: '2', title: 'Uber', amount: 22, category: 'Transport', date: '2026-07-30' },
    { id: '3', title: 'Coffee', amount: 5, category: 'Food', date: '2026-07-29' },
  ];

  it('should return all expenses when no category filter', async () => {
    mockRepo.findAll.mockResolvedValue(sampleExpenses);

    const result = await service.getExpenses();
    expect(result).toHaveLength(3);
  });

  it('should filter by category case-insensitively', async () => {
    mockRepo.findAll.mockResolvedValue(sampleExpenses);

    const result = await service.getExpenses('food');
    expect(result).toHaveLength(2);
    expect(result.every((e) => e.category === 'Food')).toBe(true);
  });

  it('should return empty array for non-matching category', async () => {
    mockRepo.findAll.mockResolvedValue(sampleExpenses);

    const result = await service.getExpenses('Entertainment');
    expect(result).toEqual([]);
  });
});

// ==========================================
// searchExpenses
// ==========================================
describe('ExpenseService.searchExpenses', () => {
  const sampleExpenses = [
    { id: '1', title: 'Lunch at Cafe', amount: 15, category: 'Food', date: '2026-07-31' },
    { id: '2', title: 'Uber to work', amount: 22, category: 'Transport', date: '2026-07-30' },
    { id: '3', title: 'Coffee and cake', amount: 5, category: 'Food', date: '2026-07-29' },
  ];

  it('should return all expenses when query is empty', async () => {
    mockRepo.findAll.mockResolvedValue(sampleExpenses);

    const result = await service.searchExpenses('');
    expect(result).toHaveLength(3);
  });

  it('should filter by title case-insensitively', async () => {
    mockRepo.findAll.mockResolvedValue(sampleExpenses);

    const result = await service.searchExpenses('lunch');
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Lunch at Cafe');
  });

  it('should return empty array for non-matching query', async () => {
    mockRepo.findAll.mockResolvedValue(sampleExpenses);

    const result = await service.searchExpenses('flight');
    expect(result).toEqual([]);
  });
});

// ==========================================
// getSummary
// ==========================================
describe('ExpenseService.getSummary', () => {
  it('should return zero summary for empty expenses', async () => {
    mockRepo.findAll.mockResolvedValue([]);

    const result = await service.getSummary();
    expect(result).toEqual({ total: 0, count: 0, average: 0 });
  });

  it('should calculate correct total, count, and average', async () => {
    mockRepo.findAll.mockResolvedValue([
      { amount: 10 },
      { amount: 20 },
      { amount: 30 },
    ]);

    const result = await service.getSummary();
    expect(result.total).toBe(60);
    expect(result.count).toBe(3);
    expect(result.average).toBe(20);
  });

  it('should round average to 2 decimal places', async () => {
    mockRepo.findAll.mockResolvedValue([
      { amount: 10 },
      { amount: 10 },
      { amount: 10.01 },
    ]);

    const result = await service.getSummary();
    expect(result.average).toBe(10);
  });
});

// ==========================================
// getCategorySummary
// ==========================================
describe('ExpenseService.getCategorySummary', () => {
  it('should return empty object for no expenses', async () => {
    mockRepo.findAll.mockResolvedValue([]);

    const result = await service.getCategorySummary();
    expect(result).toEqual({});
  });

  it('should group totals by category', async () => {
    mockRepo.findAll.mockResolvedValue([
      { category: 'Food', amount: 15 },
      { category: 'Food', amount: 5 },
      { category: 'Transport', amount: 22 },
    ]);

    const result = await service.getCategorySummary();
    expect(result).toEqual({
      Food: { total: 20, count: 2 },
      Transport: { total: 22, count: 1 },
    });
  });
});

// ==========================================
// deleteExpense
// ==========================================
describe('ExpenseService.deleteExpense', () => {
  it('should call repository.remove with the id', async () => {
    mockRepo.remove.mockResolvedValue(true);

    await service.deleteExpense('test-id');
    expect(mockRepo.remove).toHaveBeenCalledWith('test-id');
  });

  it('should throw AppError 404 when expense not found', async () => {
    mockRepo.remove.mockResolvedValue(false);

    await expect(service.deleteExpense('non-existent'))
      .rejects
      .toThrow(expect.objectContaining({ statusCode: 404 }));
  });
});
