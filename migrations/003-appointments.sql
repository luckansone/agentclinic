CREATE TABLE therapists (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
) STRICT;

CREATE TABLE appointments (
  id INTEGER PRIMARY KEY,
  agent_id INTEGER NOT NULL REFERENCES agents (id),
  therapist_id INTEGER NOT NULL REFERENCES therapists (id),
  therapy_id INTEGER NOT NULL REFERENCES therapies (id),
  -- UTC, such as 2026-12-31T09:00:00.000Z, so that text order is time order.
  starts_at TEXT NOT NULL,
  status TEXT NOT NULL
    CHECK (status IN ('requested', 'confirmed', 'completed', 'cancelled'))
) STRICT;

-- No double bookings. A cancelled appointment gives its time back.
CREATE UNIQUE INDEX one_appointment_per_therapist_and_time
  ON appointments (therapist_id, starts_at) WHERE status <> 'cancelled';
CREATE UNIQUE INDEX one_appointment_per_agent_and_time
  ON appointments (agent_id, starts_at) WHERE status <> 'cancelled';
