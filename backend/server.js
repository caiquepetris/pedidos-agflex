import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { routes } from './routes.js';

const { PORT = 3000 } = process.env;

const app = express();
app.set('trust proxy', 1);
app.use(helmet(), express.json({ limit: '20kb' }), cookieParser());
app.use(routes);

app.listen(PORT, () => console.log('API na porta', PORT));