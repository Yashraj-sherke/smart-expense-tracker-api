# Smart Expense Tracker API

A RESTful API to manage personal expenses, built with **Node.js**, **Express.js**, and **JSON file storage**. Demonstrates clean architecture, separation of concerns, and production-grade engineering practices.

## Features

- **Add** new expenses with validation
- **View** all expenses
- **Filter** expenses by category (case-insensitive)
- **Summary** — total, count, and average across all expenses
- **Category summary** — totals grouped by category
- **Delete** expenses by ID
- **Swagger/OpenAPI** interactive documentation (bonus)

## Architecture

The project follows a **layered architecture** with clear separation of concerns:

```
Request → Router → Validator → Controller → Service → Repository → JSON File
```

| Layer | Responsibility |
|-------|---------------|
| **Routes** | Endpoint definitions only |
| **Validators** | Input validation middleware |
| **Controllers** | Parse request, call service, return response |
| **Services** | All business logic (calculations, transformations) |
| **Repositories** | Data access (read/write JSON file) |
| **Utilities** | Reusable helpers (file I/O, response formatting, error classes) |

### Database Swap Strategy

The architecture is designed so that **replacing JSON storage with a database** (e.g., PostgreSQL) requires changing only the repository layer:

1. Create a new `expense.pg-repository.js` implementing the same method signatures
2. Update the dependency wiring in `expense.routes.js`
3. Zero changes to controllers, services, routes, validators, or business logic

## Folder Structure

```
├── README.md
├── AI_NOTES.md
├── package.json
├── .env.example
├── .gitignore
├── src/
│   ├── app.js                         # Express app setup
│   ├── server.js                      # HTTP server entry point
│   ├── config/
│   │   ├── constants.js               # Centralized configuration
│   │   └── logger.js                  # Winston logger
│   ├── controllers/
│   │   └── expense.controller.js
│   ├── services/
│   │   └── expense.service.js
│   ├── repositories/
│   │   └── expense.repository.js
│   ├── routes/
│   │   └── expense.routes.js
│   ├── models/
│   │   └── expense.model.js
│   ├── validators/
│   │   └── expense.validator.js
│   ├── middlewares/
│   │   ├── error.middleware.js
│   │   └── notFound.middleware.js
│   ├── utils/
│   │   ├── errors.js
│   │   ├── file.util.js
│   │   └── response.util.js
│   └── storage/
│       └── expenses.json
└── tests/
    ├── unit/
    │   └── expense.service.test.js
    └── integration/
        └── expense.api.test.js
```

## Installation

```bash
git clone <repository-url>
cd <repository-name>
npm install
```

## Environment Variables

All configuration has sensible defaults. No `.env` file is required.

Optionally, copy `.env.example` to `.env` to customize:

```bash
cp .env.example .env
```

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `NODE_ENV` | `development` | Environment mode |
| `STORAGE_PATH` | `src/storage/expenses.json` | Path to data file |

## Running the Server

```bash
npm start
```

The server starts at `http://localhost:3000`.

## Running Tests

```bash
npm test
```

Other test commands:

```bash
npm run test:unit         # Unit tests only
npm run test:integration  # Integration tests only
npm run test:coverage     # Tests with coverage report
```

## API Endpoints

Base URL: `/api/v1`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/expenses` | Add a new expense |
| `GET` | `/api/v1/expenses` | View all expenses |
| `GET` | `/api/v1/expenses?category=Food` | Filter by category |
| `GET` | `/api/v1/expenses/summary` | Get total, count, average |
| `GET` | `/api/v1/expenses/summary/category` | Get totals by category |
| `DELETE` | `/api/v1/expenses/:id` | Delete an expense |

### Example: Create Expense

```bash
curl -X POST http://localhost:3000/api/v1/expenses \
  -H "Content-Type: application/json" \
  -d '{"title": "Lunch", "amount": 15.50, "category": "Food", "date": "2026-07-31"}'
```

### Response Format

**Success:**
```json
{
  "success": true,
  "message": "Expense created successfully",
  "data": {
    "id": "d290f1ee-6c54-4b01-90e6-d701748f0851",
    "title": "Lunch",
    "amount": 15.5,
    "category": "Food",
    "date": "2026-07-31"
  }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "title is required",
    "amount must be a positive number"
  ]
}
```

## Swagger Documentation

Interactive API documentation is available at:

```
http://localhost:3000/api-docs
```

## Design Decisions

| Decision | Rationale |
|----------|-----------|
| **Separate `app.js` / `server.js`** | `app.js` exports the Express app for Supertest. `server.js` starts the HTTP server. Standard pattern for testable Express apps. |
| **UUID v4 for IDs** | Universally unique, no coordination needed. Works with any storage backend. |
| **Hand-written validation** | 4 fields don't justify a validation library. Explicit checks are more readable and have zero dependencies. |
| **Case-insensitive category filtering** | Better UX. `?category=food` matches `"Food"`. Trivial cost. |
| **Amount rounding to 2 decimals** | Prevents floating-point noise like `15.5000000001`. Applied in the service layer (business rule). |
| **Constructor injection (no DI container)** | Simple and effective for this scope. Services accept repositories as constructor params. Easy to mock in tests. |
| **`asyncHandler` wrapper** | Eliminates try-catch in every controller. Standard Express error-handling pattern. |
| **Silent logger in test mode** | Prevents noisy test output. Winston is configured to `silent: true` when `NODE_ENV=test`. |

## Limitations

- **Concurrent writes**: JSON file storage is not safe for concurrent writes. Acceptable for a single-server demo.
- **No authentication**: Out of scope for this assignment.
- **No pagination**: All expenses are returned. Would be needed at scale.

## Future Improvements

- PostgreSQL integration (only requires a new repository implementation)
- Authentication and authorization
- Pagination for large datasets
- Request rate limiting
- Input sanitization
- Expense update (PUT/PATCH) endpoint
- Date range filtering
