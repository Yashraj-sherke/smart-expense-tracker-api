import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { API_PREFIX, PORT } from './config/constants.js';
import logger from './config/logger.js';
import { notFoundHandler } from './middlewares/notFound.middleware.js';
import { errorHandler } from './middlewares/error.middleware.js';
import expenseRoutes from './routes/expense.routes.js';

// --------------- Swagger Configuration ---------------

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Smart Expense Tracker API',
      version: '1.0.0',
      description: 'A RESTful API to manage personal expenses. Built with Express.js and JSON file storage.',
    },
    servers: [
      {
        url: `http://localhost:${PORT}${API_PREFIX}`,
        description: 'Development server',
      },
    ],
  },
  apis: ['./src/routes/*.js'],
});

const app = express();

// --------------- Global Middleware ---------------

app.use(helmet());
app.use(cors());
app.use(express.json());

/** Log incoming requests */
app.use((req, _res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

// --------------- Health Check ---------------

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

// --------------- Swagger Docs ---------------

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// --------------- API Routes ---------------

app.use(API_PREFIX, expenseRoutes);

// --------------- Error Handling ---------------

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
