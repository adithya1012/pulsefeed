CREATE TABLE IF NOT EXISTS videos (
  video_id UUID PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('uploading', 'ready', 'failed')),
  original_filename TEXT,
  size_bytes BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ready_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS videos_ready_sort_idx
  ON videos (status, COALESCE(ready_at, created_at) DESC, created_at DESC);