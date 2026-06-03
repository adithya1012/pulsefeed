import { Pool } from "pg";

export type VideoRecord = {
  videoid: string;
  status: "uploading" | "ready" | "failed";
  originalFilename: string | null;
  sizeBytes: number | null;
  createdAt: string;
  readyAt: string | null;
};

function mapVideoRow(row: {
  videoid: string;
  status: "uploading" | "ready" | "failed";
  originalFilename: string | null;
  sizeBytes: string | number | null;
  createdAt: Date | string;
  readyAt: Date | string | null;
}): VideoRecord {
  return {
    videoid: row.videoid,
    status: row.status,
    originalFilename: row.originalFilename,
    sizeBytes: row.sizeBytes === null ? null : Number(row.sizeBytes),
    createdAt: new Date(row.createdAt).toISOString(),
    readyAt: row.readyAt ? new Date(row.readyAt).toISOString() : null
  };
}

export class Database {
  private readonly pool: Pool;

  constructor(connectionString: string) {
    this.pool = new Pool({ connectionString });
  }

  async waitUntilReady(attempts = 20, delayMs = 1500): Promise<void> {
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      try {
        await this.pool.query("SELECT 1");
        return;
      } catch (error) {
        if (attempt === attempts) {
          throw error;
        }

        await new Promise((resolvePromise) => {
          setTimeout(resolvePromise, delayMs);
        });
      }
    }
  }

  async reserveVideo(videoid: string): Promise<void> {
    await this.pool.query(
      `
        INSERT INTO videos (video_id, status)
        VALUES ($1::uuid, 'uploading')
      `,
      [videoid]
    );
  }

  async markVideoReady(input: {
    videoid: string;
    originalFilename: string | null;
    sizeBytes: number;
  }): Promise<void> {
    await this.pool.query(
      `
        INSERT INTO videos (video_id, status, original_filename, size_bytes, ready_at, updated_at)
        VALUES ($1::uuid, 'ready', $2, $3, NOW(), NOW())
        ON CONFLICT (video_id)
        DO UPDATE SET
          status = 'ready',
          original_filename = COALESCE(EXCLUDED.original_filename, videos.original_filename),
          size_bytes = EXCLUDED.size_bytes,
          ready_at = NOW(),
          updated_at = NOW()
      `,
      [input.videoid, input.originalFilename, input.sizeBytes]
    );
  }

  async listReadyVideos(): Promise<VideoRecord[]> {
    const result = await this.pool.query<{
      videoid: string;
      status: "uploading" | "ready" | "failed";
      originalFilename: string | null;
      sizeBytes: string | number | null;
      createdAt: Date | string;
      readyAt: Date | string | null;
    }>(
      `
        SELECT
          video_id AS "videoid",
          status,
          original_filename AS "originalFilename",
          size_bytes AS "sizeBytes",
          created_at AS "createdAt",
          ready_at AS "readyAt"
        FROM videos
        WHERE status = 'ready'
        ORDER BY COALESCE(ready_at, created_at) DESC, created_at DESC
      `
    );

    return result.rows.map(mapVideoRow);
  }

  async getReadyVideo(videoid: string): Promise<VideoRecord | null> {
    const result = await this.pool.query<{
      videoid: string;
      status: "uploading" | "ready" | "failed";
      originalFilename: string | null;
      sizeBytes: string | number | null;
      createdAt: Date | string;
      readyAt: Date | string | null;
    }>(
      `
        SELECT
          video_id AS "videoid",
          status,
          original_filename AS "originalFilename",
          size_bytes AS "sizeBytes",
          created_at AS "createdAt",
          ready_at AS "readyAt"
        FROM videos
        WHERE video_id = $1::uuid
          AND status = 'ready'
      `,
      [videoid]
    );

    return result.rows[0] ? mapVideoRow(result.rows[0]) : null;
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}