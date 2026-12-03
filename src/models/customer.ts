export type Customer = {
  id: string;
  name: string;
  email: string;
  onboarded: boolean;
  signedUpAt: Date;
};

export type NewCustomer = Pick<Customer, 'name' | 'email'>;
