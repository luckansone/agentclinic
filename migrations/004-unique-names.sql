-- "Patch" and "patch" in one list would confuse whoever is booking.
-- Older databases may hold such names: later ones get their number added.
UPDATE agents SET name = name || ' (' || id || ')'
  WHERE EXISTS (SELECT 1 FROM agents AS earlier
    WHERE earlier.id < agents.id AND earlier.name = agents.name COLLATE NOCASE);
UPDATE ailments SET name = name || ' (' || id || ')'
  WHERE EXISTS (SELECT 1 FROM ailments AS earlier
    WHERE earlier.id < ailments.id AND earlier.name = ailments.name COLLATE NOCASE);
UPDATE therapies SET name = name || ' (' || id || ')'
  WHERE EXISTS (SELECT 1 FROM therapies AS earlier
    WHERE earlier.id < therapies.id AND earlier.name = therapies.name COLLATE NOCASE);

-- NOCASE knows only the letters A to Z. src/db/records.ts compares the rest.
CREATE UNIQUE INDEX agent_names_ignoring_case
  ON agents (name COLLATE NOCASE);
CREATE UNIQUE INDEX ailment_names_ignoring_case
  ON ailments (name COLLATE NOCASE);
CREATE UNIQUE INDEX therapy_names_ignoring_case
  ON therapies (name COLLATE NOCASE);
