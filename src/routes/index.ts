import { Router } from 'express';

import { requireAdmin } from '@middlewares';
import { adminRoutes } from './admin.routes';
import { customerRoutes } from './customer.routes';
import { webhookRoutes } from './webhook.routes';

export const routes = Router();

routes.use('/', customerRoutes);
routes.use('/admin', requireAdmin, adminRoutes);
routes.use('/webhooks', webhookRoutes);
