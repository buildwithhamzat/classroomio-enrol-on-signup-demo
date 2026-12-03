import type { Customer } from '@models';
import { escape, layout } from './layout';

export function homePage({ error }: { error?: string } = {}): string {
  return layout(
    'Sign up',
    `<h1>Watch every panel you own, from one screen.</h1>
    <p class="lead">Acme Solar tracks how much power your panels make and tells you when one needs cleaning or repair.</p>
    <form method="post" action="/signup" class="card">
      <h2>Create your account</h2>
      ${error ? `<p class="error">${escape(error)}</p>` : ''}
      <label>Name <input name="name" required autocomplete="name" /></label>
      <label>Work email <input name="email" type="email" required autocomplete="email" /></label>
      <button type="submit">Sign up</button>
    </form>`
  );
}

export function accountPage(customer: Customer): string {
  return layout(
    'Your account',
    `<h1>Welcome, ${escape(customer.name)}.</h1>
    <p class="lead">Your Acme Solar account is ready.</p>
    <section class="card">
      <h2>Getting started</h2>
      <p>Every new customer takes our short onboarding course: how to connect your panels, read the dashboard and set up alerts.</p>
      ${
        customer.onboarded
          ? '<p class="status done">Onboarding: done ✓</p>'
          : '<p class="status">Onboarding: not done yet. Someone from our team will add you to the course soon.</p>'
      }
    </section>`
  );
}

export function adminPage(customers: Customer[]): string {
  const rows = customers
    .map(
      (customer) => `<tr>
        <td>${escape(customer.name)}</td>
        <td>${escape(customer.email)}</td>
        <td>${customer.signedUpAt.toLocaleString()}</td>
        <td>${
          customer.onboarded
            ? '<span class="status done">Done</span>'
            : `<form method="post" action="/admin/customers/${customer.id}/onboarded">
                <span class="status">Not yet</span> <button type="submit">Mark onboarded</button>
              </form>`
        }</td>
      </tr>`
    )
    .join('');

  return layout(
    'Team view',
    `<h1>Customers</h1>
    <p class="note">How onboarding works today: for every new customer, someone on the team adds them to the onboarding course by hand, then comes back here and clicks <strong>Mark onboarded</strong> once they finish.</p>
    <table>
      <thead><tr><th>Name</th><th>Email</th><th>Signed up</th><th>Onboarding</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="4">No customers yet. <a href="/">Sign one up.</a></td></tr>'}</tbody>
    </table>`
  );
}

export function notFoundPage(): string {
  return layout('Not found', '<h1>Not found</h1><p><a href="/">Back to the start</a></p>');
}

export function errorPage(): string {
  return layout('Something went wrong', '<h1>Something went wrong</h1><p>Please try again in a moment.</p>');
}
