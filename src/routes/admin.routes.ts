import { Router } from 'express';

import { customerService, onboardingService } from '@services';
import { adminPage } from '@views';

export const adminRoutes = Router();

adminRoutes.get('/', async (req, res) => {
  res.send(adminPage(await customerService.listCustomers()));
});

adminRoutes.post('/customers/:id/enrol', async (req, res) => {
  await onboardingService.retryEnrolment(req.params.id);

  res.redirect('/admin');
});
