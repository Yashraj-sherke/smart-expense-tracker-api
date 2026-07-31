# AI Notes

This document describes how AI tools were used in building this project, as required by the assignment.

## 1. What AI Helped Generate

I used AI (Claude) as a pair-programming assistant throughout development. Here's what it contributed:

- **Boilerplate and scaffolding**: Initial project structure, `package.json` configuration, `.gitignore`, and folder creation. Standard setup that would otherwise be manual typing.
- **OpenAPI/Swagger JSDoc annotations**: The verbose JSDoc comment blocks in `expense.routes.js` that define the OpenAPI schema. These are tedious to write by hand and well-suited for AI generation.
- **Test scaffolding**: The initial structure of integration and unit test files — `describe` blocks, test names, and the `beforeEach` reset pattern. The specific assertions and edge cases were my decisions.
- **Winston logger configuration**: The logger setup in `config/logger.js` including format configuration and environment-aware silent mode.
- **Response utility helpers**: `successResponse()` and `errorResponse()` in `response.util.js` — simple functions, but AI generated them faster.

## 2. What I Validated, Tested, and Changed

- **Date validation bug**: AI's initial date validator used `new Date(date)` + `isNaN()` to check validity. This fails for dates like `2026-02-31` because JavaScript's `Date` constructor silently normalizes invalid dates (Feb 31 becomes Mar 3). I caught this when the integration test failed and rewrote the validator to parse year/month/day components and verify the reconstructed `Date` matches the input. This is the kind of subtle bug that only shows up with proper testing.

- **Dependency wiring location**: AI initially suggested creating a separate `composition-root.js` file for dependency injection setup. I moved the wiring into `expense.routes.js` because for a project with one resource (expenses), a dedicated composition root is unnecessary complexity. The tradeoff is explicit: if more resources were added, I'd extract it.

- **Error handling approach**: AI suggested using `try-catch` in every controller method. I replaced this with an `asyncHandler` wrapper that catches promise rejections and passes them to Express's error middleware. This eliminates ~30 lines of duplicated error-handling code.

- **Amount rounding**: I verified that `Math.round(amount * 100) / 100` works correctly for edge cases like `10.999` → `11.00` and `0.1 + 0.2` → `0.3`. This is a well-known JavaScript floating-point concern.

- **Test isolation**: I verified that integration tests properly reset the storage file between tests and use a separate test file path to avoid corrupting development data.

- **All 39 tests**: Every test was run and verified to pass. I didn't just trust that the code "looked correct."

## 3. AI Suggestions I Rejected

- **Joi/Zod validation library**: AI suggested using Joi for input validation. I rejected this because we only validate 4 fields. Adding a dependency for this introduces its own error format (which needs transformation to match our response envelope), adds to `node_modules` size, and obscures what the validation actually checks. For 4 fields, hand-written validation is more readable and demonstrates understanding of the validation logic.

- **Morgan HTTP logger**: AI suggested adding Morgan for request logging. I rejected it because we already use Winston. Having two logging libraries creates inconsistency. Instead, I added a simple 3-line middleware that logs requests through Winston.

- **TypeScript**: AI suggested TypeScript for type safety. While I'd normally agree, the assignment specifies JavaScript and the added build step + configuration would distract from the core engineering being evaluated.

- **Abstract base repository class**: AI suggested creating a base `Repository` class with abstract methods for the interface contract. In JavaScript (without TypeScript interfaces), this is ceremony without value — there's only one implementation today. The implicit contract via JSDoc + consistent method signatures is sufficient. I documented the expected interface in comments.

- **ESLint/Prettier**: AI suggested adding linting tools. For a 4-hour assignment, the setup time and configuration files are noise. The code is consistently formatted by convention.

- **Nodemon for development**: AI suggested adding nodemon as a dev dependency. The reviewer won't run `npm run dev`, and Node.js 18+ has `--watch` built in. One less dependency.
