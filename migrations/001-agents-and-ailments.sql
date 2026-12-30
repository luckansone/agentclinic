CREATE TABLE agents (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  model TEXT NOT NULL,
  status TEXT NOT NULL
) STRICT;

CREATE TABLE ailments (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL
) STRICT;

-- The ailments an agent has: its presenting complaints.
CREATE TABLE agent_ailments (
  agent_id INTEGER NOT NULL REFERENCES agents (id),
  ailment_id INTEGER NOT NULL REFERENCES ailments (id),
  PRIMARY KEY (agent_id, ailment_id)
) STRICT;
