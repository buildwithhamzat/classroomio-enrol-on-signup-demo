import { Router } from 'express';

import { customerService } from '@services';
import { adminPage } from '@views';

export const adminRoutes = Router();

adminRoutes.get('/', async (req, res) => {
  res.send(adminPage(await customerService.listCustomers()));
});

adminRoutes.post('/customers/:id/onboarded', async (req, res) => {
  await customerService.markOnboarded(req.params.id);

  res.redirect('/admin');
});
