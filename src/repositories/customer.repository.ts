import { db } from '@db';
import type { Customer, NewCustomer } from '@models';

const COLUMNS = 'id, name, email, onboarded, signed_up_at AS "signedUpAt"';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const customerRepository = {
  async findAll(): Promise<Customer[]> {
    const { rows } = await db.query<Customer>(`SELECT ${COLUMNS} FROM customers ORDER BY signed_up_at DESC`);
    return rows;
  },

  async findById(id: string): Promise<Customer | undefined> {
    if (!UUID.test(id)) return undefined;

    const { rows } = await db.query<Customer>(`SELECT ${COLUMNS} FROM customers WHERE id = $1`, [id]);
    return rows[0];
  },

  async findByEmail(email: string): Promise<Customer | undefined> {
    const { rows } = await db.query<Customer>(`SELECT ${COLUMNS} FROM customers WHERE email = $1`, [email]);
    return rows[0];
  },

  async create(customer: NewCustomer): Promise<Customer> {
    const { rows } = await db.query<Customer>(
      `INSERT INTO customers (name, email) VALUES ($1, $2) RETURNING ${COLUMNS}`,
      [customer.name, customer.email]
    );
    return rows[0];
  },

  async markOnboarded(id: string): Promise<void> {
    if (!UUID.test(id)) return;

    await db.query('UPDATE customers SET onboarded = true WHERE id = $1', [id]);
  }
};
