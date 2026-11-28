-- Reconstructed from production's live schema — this table was created ad hoc
-- via the Supabase SQL editor and was never committed to a migration file
-- until now. Column shape inferred from existing rows (email_otps.otp, .attempts,
-- .verified, .expires_at).
CREATE TABLE IF NOT EXISTS email_otps (
  id         uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  email      text NOT NULL,
  otp        text NOT NULL,
  expires_at timestamptz NOT NULL,
  attempts   integer NOT NULL DEFAULT 0,
  verified   boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_email_otps_email ON email_otps(email);

ALTER TABLE email_otps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages email otps"
  ON email_otps FOR ALL USING (auth.role() = 'service_role');
