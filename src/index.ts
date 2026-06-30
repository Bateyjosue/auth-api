import express from 'express';
import authRouter from './routes/auth';
import { errorHandler } from './middleware/errorHandler';

const app = express();
app.use(express.json());

app.use(authRouter);
app.use(errorHandler);

const PORT = parseInt(process.env.PORT || '3000', 10);
app.listen(PORT, () => {
  console.log(`Auth API running on http://localhost:${PORT}`);
});
