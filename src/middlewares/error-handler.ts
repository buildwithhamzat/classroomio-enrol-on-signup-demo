import type { ErrorRequestHandler } from 'express';

import { errorPage } from '@views';

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  console.error(error);
  res.status(500).send(errorPage());
};
