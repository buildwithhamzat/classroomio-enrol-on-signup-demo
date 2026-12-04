CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  onboarded boolean NOT NULL DEFAULT false,
  signed_up_at timestamptz NOT NULL DEFAULT now()
);

-- Added with the ClassroomIO integration: not_enrolled, invited or enrolled
ALTER TABLE customers ADD COLUMN IF NOT EXISTS enrolment_status text NOT NULL DEFAULT 'not_enrolled';
