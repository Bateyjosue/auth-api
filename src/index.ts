import express from 'express';
import authRouter from './routes/auth';
import docsRouter from './routes/docs';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { logger } from './logger';

const app = express();

app.use(express.json());
app.use(requestLogger);

app.use(authRouter);
app.use(docsRouter);
app.use(errorHandler);

const PORT = parseInt(process.env.PORT || '3000', 10);
app.listen(PORT, () => {
  logger.info('Server started', { port: PORT, docs: `http://localhost:${PORT}/docs` });
});
