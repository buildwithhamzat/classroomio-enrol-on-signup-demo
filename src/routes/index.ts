import { Router } from 'express';

import { adminRoutes } from './admin.routes';
import { customerRoutes } from './customer.routes';

export const routes = Router();

routes.use('/', customerRoutes);
routes.use('/admin', adminRoutes);
