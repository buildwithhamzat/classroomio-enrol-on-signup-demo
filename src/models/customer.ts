export type EnrolmentStatus = 'not_enrolled' | 'invited' | 'enrolled';

export type Customer = {
  id: string;
  name: string;
  email: string;
  enrolmentStatus: EnrolmentStatus;
  onboarded: boolean;
  signedUpAt: Date;
};

export type NewCustomer = Pick<Customer, 'name' | 'email'>;
