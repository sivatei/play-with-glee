-- Milestone 4: Basic Match Results & Statistics

CREATE TABLE IF NOT EXISTS match_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_slug TEXT NOT NULL,
  mode TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('win', 'loss', 'draw', 'completed')),
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  moves_count INTEGER NOT NULL DEFAULT 0,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_match_results_user_created
  ON match_results(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_match_results_user_game
  ON match_results(user_id, game_slug);
