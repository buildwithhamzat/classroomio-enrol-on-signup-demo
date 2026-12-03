import { Router } from 'express';

import { customerService } from '@services';
import { accountPage, homePage, notFoundPage } from '@views';

export const customerRoutes = Router();

customerRoutes.get('/', (req, res) => {
  res.send(homePage());
});

customerRoutes.post('/signup', async (req, res) => {
  const name = String(req.body.name ?? '').trim();
  const email = String(req.body.email ?? '').trim().toLowerCase();

  if (!name || !email) {
    res.status(400).send(homePage({ error: 'Please enter your name and work email.' }));
    return;
  }

  const customer = await customerService.signUp({ name, email });

  res.redirect(`/account/${customer.id}`);
});

customerRoutes.get('/account/:id', async (req, res) => {
  const customer = await customerService.getAccount(req.params.id);

  if (!customer) {
    res.status(404).send(notFoundPage());
    return;
  }

  res.send(accountPage(customer));
});
