import type { Customer, NewCustomer } from '@models';
import { customerRepository } from '@repositories';

import { onboardingService } from './onboarding.service';

export const customerService = {
  async signUp(input: NewCustomer): Promise<Customer> {
    const existing = await customerRepository.findByEmail(input.email);
    if (existing) return existing;

    const customer = await customerRepository.create(input);
    console.log(`New customer signed up: ${customer.email}`);

    await onboardingService.enrol(customer);

    return customer;
  },

  getAccount(id: string): Promise<Customer | undefined> {
    return customerRepository.findById(id);
  },

  listCustomers(): Promise<Customer[]> {
    return customerRepository.findAll();
  }
};
