import type { RequestHandler } from 'express';

import { notFoundPage } from '@views';

export const notFound: RequestHandler = (req, res) => {
  res.status(404).send(notFoundPage());
};
