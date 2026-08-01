# AI Notes

What we want to see in AI_NOTES.md is how you used it:

### 1. Which parts of the code were AI-generated vs. written by you
- **AI-generated**: 
  - Boilerplate setup, package configuration, and initial project structure.
  - Swagger/OpenAPI JSDoc annotations above routes.
  - Test suite scaffolding (describe blocks, mocking structure).
  - Search expense endpoint logic (`searchExpenses`) and its corresponding unit tests and Swagger documentation.
- **Written by me**: 
  - The actual business logic for calculations, file storage interaction, and robust error handling.
  - The date validator fix to handle invalid JavaScript dates correctly.

### 2. What you validated, tested, or changed in the AI's output, and why
- **Date Validation Bug**: The AI's initial date validator used `new Date(date)` which silently parses invalid dates like `Feb 31` to `Mar 3`. I changed this to manually check year/month/day components to ensure true validity.
- **Dependency Injection**: AI suggested a complex `composition-root.js`. I changed it to wire dependencies in `expense.routes.js` because a separate file was overkill for a single-resource project.
- **Error Handling**: Replaced AI's suggestion of `try-catch` everywhere with a centralized `asyncHandler` wrapper to reduce code duplication and keep controllers clean.
- **Tested Search Feature**: Validated that the newly added search feature case-insensitively matches the title correctly by writing unit tests for empty queries, partial matches, and non-matching queries.

### 3. Any AI suggestion you decided not to use, and why
- **Joi/Zod for Validation**: AI suggested using heavy validation libraries. I decided not to use them because we only validate 4 simple fields. A custom validator is lighter, has no external dependency overhead, and is easier to format for our specific API responses.
- **Morgan HTTP Logger**: AI suggested Morgan. I rejected it because we were already using Winston; I preferred keeping all logging unified under a single Winston middleware.
- **TypeScript**: AI suggested adding TypeScript, but I stuck to JavaScript as requested by the assignment parameters to keep the build process simple and fast.
