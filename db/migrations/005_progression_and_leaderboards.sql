-- Milestone 7: Points, Levels, Achievements, Independent Game Ratings, Leaderboards & Cosmetics

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS platform_points INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS weekly_points INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS weekly_points_reset_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS win_streak INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS equipped_frame TEXT NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS equipped_title TEXT NOT NULL DEFAULT 'Newcomer',
  ADD COLUMN IF NOT EXISTS equipped_bg TEXT NOT NULL DEFAULT 'default';

CREATE TABLE IF NOT EXISTS game_ratings (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_slug TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 1000,
  matches_played INTEGER NOT NULL DEFAULT 0,
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  draws INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, game_slug)
);

CREATE INDEX IF NOT EXISTS idx_game_ratings_leaderboard
  ON game_ratings (game_slug, rating DESC);

CREATE TABLE IF NOT EXISTS user_achievements (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_key TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, achievement_key)
);

CREATE TABLE IF NOT EXISTS user_cosmetics (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cosmetic_key TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, cosmetic_key)
);

ALTER TABLE notifications
  DROP CONSTRAINT IF EXISTS notifications_type_check;

ALTER TABLE notifications
  ADD CONSTRAINT notifications_type_check
  CHECK (type IN ('friend_request', 'friend_accepted', 'room_invite', 'achievement'));
