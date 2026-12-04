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
      ${onboardingMessage(customer)}
    </section>`
  );
}

function onboardingMessage(customer: Customer): string {
  if (customer.onboarded) {
    return '<p class="status done">Onboarding: done ✓</p>';
  }

  if (customer.enrolmentStatus === 'enrolled') {
    return '<p class="status">You\'re in the course. Open the Acme Solar Academy from the email we sent you.</p>';
  }

  if (customer.enrolmentStatus === 'invited') {
    return '<p class="status">We\'ve emailed you an invite to the Acme Solar Academy. Accept it to start the course.</p>';
  }

  return '<p class="status">We\'re setting up your course. Check back in a few minutes.</p>';
}

export function adminPage(customers: Customer[]): string {
  const rows = customers
    .map(
      (customer) => `<tr>
        <td>${escape(customer.name)}</td>
        <td>${escape(customer.email)}</td>
        <td>${customer.signedUpAt.toLocaleString()}</td>
        <td>${onboardingCell(customer)}</td>
      </tr>`
    )
    .join('');

  return layout(
    'Team view',
    `<h1>Customers</h1>
    <p class="note">Onboarding runs on its own: every new customer is enrolled in the onboarding course on ClassroomIO when they sign up, and marked <strong>Done</strong> when they finish it.</p>
    <table>
      <thead><tr><th>Name</th><th>Email</th><th>Signed up</th><th>Onboarding</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="4">No customers yet. <a href="/">Sign one up.</a></td></tr>'}</tbody>
    </table>`
  );
}

function onboardingCell(customer: Customer): string {
  if (customer.onboarded) {
    return '<span class="status done">Done</span>';
  }

  if (customer.enrolmentStatus === 'enrolled') {
    return '<span class="status">In the course</span>';
  }

  if (customer.enrolmentStatus === 'invited') {
    return '<span class="status">Invited</span>';
  }

  return `<form method="post" action="/admin/customers/${customer.id}/enrol">
    <span class="status">Not enrolled</span> <button type="submit">Retry</button>
  </form>`;
}

export function notFoundPage(): string {
  return layout('Not found', '<h1>Not found</h1><p><a href="/">Back to the start</a></p>');
}

export function errorPage(): string {
  return layout('Something went wrong', '<h1>Something went wrong</h1><p>Please try again in a moment.</p>');
}
