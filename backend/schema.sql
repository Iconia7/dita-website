-- Run by the server every time it starts, so every statement must be safe to repeat.
-- An older version kept each voter's email next to their choice in a table called "votes".
-- It is no longer used, and is left as it is.

CREATE TABLE IF NOT EXISTS candidates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    position VARCHAR(255) NOT NULL,
    image_url TEXT,
    manifesto TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS course VARCHAR(255);

-- Who has signed in to vote
CREATE TABLE IF NOT EXISTS voters (
    email VARCHAR(255) PRIMARY KEY,
    admission_number VARCHAR(50) NOT NULL UNIQUE,
    finished BOOLEAN NOT NULL DEFAULT FALSE
);

-- The choices, with no voter and no time, and ids in no order
CREATE TABLE IF NOT EXISTS ballots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id INTEGER NOT NULL REFERENCES candidates(id)
);
CREATE INDEX IF NOT EXISTS idx_ballots_candidate ON ballots(candidate_id);
CREATE INDEX IF NOT EXISTS idx_candidates_position ON candidates(position);
