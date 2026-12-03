import { fileURLToPath } from 'node:url';

import express from 'express';

import { errorHandler, notFound } from '@middlewares';
import { routes } from '@routes';

export const app = express();

app.use(express.urlencoded({ extended: false }));
app.use(express.static(fileURLToPath(new URL('../public', import.meta.url))));

app.use(routes);

app.use(notFound);
app.use(errorHandler);
