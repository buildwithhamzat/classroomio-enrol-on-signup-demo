CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  onboarded boolean NOT NULL DEFAULT false,
  signed_up_at timestamptz NOT NULL DEFAULT now()
);
