import 'dotenv/config';
import app from './app.js';
import { PORT, NODE_ENV } from './config/constants.js';
import logger from './config/logger.js';

const server = app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT} [${NODE_ENV}]`);
  logger.info(`API base: http://localhost:${PORT}/api/v1`);
  logger.info(`Swagger docs: http://localhost:${PORT}/api-docs`);
  logger.info(`Health check: http://localhost:${PORT}/health`);
});

export default server;
