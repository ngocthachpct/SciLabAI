-- SciLab AI database schema (NeonDB Postgres)

CREATE TABLE IF NOT EXISTS reaction_cache (
  pair_key   TEXT PRIMARY KEY,
  payload    JSONB NOT NULL,
  source     TEXT NOT NULL DEFAULT 'ai',
  verified   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS discovered_reactions (
  id            SERIAL PRIMARY KEY,
  student_name  VARCHAR(40) NOT NULL,
  pair_key      TEXT NOT NULL,
  equation      TEXT NOT NULL,
  discovered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_name, pair_key)
);
CREATE INDEX IF NOT EXISTS idx_discovered_student ON discovered_reactions (student_name);

CREATE TABLE IF NOT EXISTS rate_limit (
  ip           TEXT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  count        INT NOT NULL DEFAULT 1,
  PRIMARY KEY (ip, window_start)
);

CREATE TABLE IF NOT EXISTS lesson_content (
  id             SERIAL PRIMARY KEY,
  lesson_id      TEXT,
  owner_user_id  TEXT,
  grade          TEXT,
  subject        TEXT DEFAULT 'chemistry',
  source         TEXT NOT NULL DEFAULT 'ai',
  kind           TEXT NOT NULL DEFAULT 'lab',
  bundle_id      TEXT,
  file_name      TEXT,
  payload        JSONB NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE lesson_content ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'lab';
ALTER TABLE lesson_content ADD COLUMN IF NOT EXISTS owner_user_id TEXT;
ALTER TABLE lesson_content ADD COLUMN IF NOT EXISTS grade TEXT;
ALTER TABLE lesson_content ADD COLUMN IF NOT EXISTS subject TEXT DEFAULT 'chemistry';
ALTER TABLE lesson_content ADD COLUMN IF NOT EXISTS bundle_id TEXT;
ALTER TABLE lesson_content ADD COLUMN IF NOT EXISTS seed_key TEXT;
ALTER TABLE lesson_content ALTER COLUMN lesson_id DROP NOT NULL;

CREATE INDEX IF NOT EXISTS idx_lesson_content_lesson ON lesson_content (lesson_id);
CREATE INDEX IF NOT EXISTS idx_lesson_content_kind ON lesson_content (lesson_id, kind);
CREATE INDEX IF NOT EXISTS idx_lesson_content_owner ON lesson_content (owner_user_id, grade, subject, kind);
CREATE INDEX IF NOT EXISTS idx_lesson_content_bundle ON lesson_content (owner_user_id, bundle_id, kind);
CREATE UNIQUE INDEX IF NOT EXISTS idx_lesson_content_seed_key ON lesson_content (seed_key) WHERE seed_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_lesson_content_demo ON lesson_content (source, grade, subject, kind);

-- Mock/free Pro plan state (no real payment integration in the demo).
CREATE TABLE IF NOT EXISTS user_plans (
  user_id    TEXT PRIMARY KEY,
  plan       TEXT NOT NULL DEFAULT 'free',
  pro_since  TIMESTAMPTZ,
  note       TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- One row per successful Gemini generation (free users get a small lifetime quota).
CREATE TABLE IF NOT EXISTS ai_usage (
  id         BIGSERIAL PRIMARY KEY,
  user_key   TEXT NOT NULL,
  feature    TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ai_usage_key_time ON ai_usage (user_key, created_at);
-- Existing records remain readable and count toward the current day.
ALTER TABLE ai_usage ADD COLUMN IF NOT EXISTS guest_day DATE;
CREATE UNIQUE INDEX IF NOT EXISTS idx_guest_daily_usage ON ai_usage(user_key, guest_day);

CREATE TABLE IF NOT EXISTS study_progress (
  user_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('theory','review','lab')),
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, lesson_id, mode)
);
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  score INT NOT NULL,
  total INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS study_assignments (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  title TEXT NOT NULL,
  prompt TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS assignment_submissions (
  id BIGSERIAL PRIMARY KEY,
  assignment_id TEXT NOT NULL REFERENCES study_assignments(id) ON DELETE CASCADE,
  student_user_id TEXT NOT NULL,
  answer TEXT NOT NULL,
  score INT,
  feedback TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (assignment_id, student_user_id)
);
CREATE TABLE IF NOT EXISTS flashcard_reviews (
  user_id TEXT NOT NULL,
  card_id TEXT NOT NULL,
  due_at TIMESTAMPTZ NOT NULL,
  remembered BOOLEAN NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, card_id)
);
CREATE TABLE IF NOT EXISTS learning_state (
  user_id TEXT PRIMARY KEY,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS classrooms (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  invite_code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS classroom_members (
  classroom_id TEXT NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,
  student_user_id TEXT NOT NULL,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (classroom_id, student_user_id)
);
CREATE INDEX IF NOT EXISTS idx_classroom_owner ON classrooms(owner_user_id);
CREATE TABLE IF NOT EXISTS learning_resources (
 id TEXT PRIMARY KEY,
 kind TEXT NOT NULL CHECK(kind IN ('question','quiz','group','library','journal')),
 owner_user_id TEXT NOT NULL,
 classroom_id TEXT REFERENCES classrooms(id) ON DELETE CASCADE,
 lesson_id TEXT,
 payload JSONB NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_resources_class ON learning_resources(classroom_id,kind);
CREATE TABLE IF NOT EXISTS timed_attempts (
 id BIGSERIAL PRIMARY KEY,
 quiz_id TEXT NOT NULL REFERENCES learning_resources(id) ON DELETE CASCADE,
 student_user_id TEXT NOT NULL,
 answers JSONB NOT NULL,
 score INT NOT NULL,
 total INT NOT NULL,
 submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS group_messages (
 id BIGSERIAL PRIMARY KEY,
 resource_id TEXT NOT NULL REFERENCES learning_resources(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL,
 body TEXT NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE timed_attempts ADD COLUMN IF NOT EXISTS started_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE timed_attempts ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;
CREATE UNIQUE INDEX IF NOT EXISTS idx_timed_one_attempt ON timed_attempts(quiz_id,student_user_id);
