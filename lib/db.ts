import postgres from "postgres";

// Satu koneksi dipakai bersama (disimpan di globalThis supaya tidak
// membuat koneksi baru setiap kali file di-reload saat development).
const globalForDb = globalThis as unknown as {
  sql?: ReturnType<typeof postgres>;
  schemaReady?: Promise<void>;
};

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL belum diisi. Lihat README bagian 'Cara deploy'."
    );
  }
  const isLocal = /localhost|127\.0\.0\.1/.test(url);
  // Neon menambahkan ?channel_binding=require di connection string-nya. Driver
  // `postgres` akan meneruskannya ke server sebagai setting tak dikenal (error),
  // jadi parameter itu dibuang dulu.
  const clean = new URL(url);
  clean.searchParams.delete("channel_binding");
  return postgres(clean.toString(), {
    ssl: isLocal ? false : "require",
    max: 5,
    idle_timeout: 20,
    prepare: false, // aman untuk pooler (Neon/Supabase)
  });
}

export function db() {
  if (!globalForDb.sql) globalForDb.sql = createClient();
  return globalForDb.sql;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS members (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'anggota',
  mapel       TEXT,
  token_hash  TEXT NOT NULL UNIQUE,
  bio         TEXT,
  photo_url   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  id          TEXT PRIMARY KEY,
  member_id   INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tasks (
  id          SERIAL PRIMARY KEY,
  title       TEXT NOT NULL,
  mapel       TEXT NOT NULL,
  description TEXT,
  deadline    DATE,
  created_by  INTEGER REFERENCES members(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS kas (
  id          SERIAL PRIMARY KEY,
  kind        TEXT NOT NULL CHECK (kind IN ('masuk', 'keluar')),
  amount      BIGINT NOT NULL CHECK (amount > 0),
  description TEXT NOT NULL,
  date        DATE NOT NULL DEFAULT CURRENT_DATE,
  member_id   INTEGER REFERENCES members(id) ON DELETE SET NULL,
  created_by  INTEGER REFERENCES members(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS portfolio_items (
  id          SERIAL PRIMARY KEY,
  member_id   INTEGER REFERENCES members(id) ON DELETE CASCADE, -- NULL = portofolio kelas
  title       TEXT NOT NULL,
  description TEXT,
  link_url    TEXT,
  image_url   TEXT,
  date        DATE,
  created_by  INTEGER REFERENCES members(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Prestasi memakai tabel yang sama dengan karya, dibedakan lewat kolom kind.
ALTER TABLE portfolio_items ADD COLUMN IF NOT EXISTS kind  TEXT NOT NULL DEFAULT 'karya';
ALTER TABLE portfolio_items ADD COLUMN IF NOT EXISTS rank  TEXT;
ALTER TABLE portfolio_items ADD COLUMN IF NOT EXISTS level TEXT;
`;

/**
 * Membuat tabel kalau belum ada. Dipanggil otomatis sebelum query pertama,
 * jadi tidak perlu menjalankan migrasi manual setelah deploy.
 */
export function ensureSchema() {
  if (!globalForDb.schemaReady) {
    globalForDb.schemaReady = db()
      .unsafe(SCHEMA)
      .then(() => undefined)
      .catch((err) => {
        globalForDb.schemaReady = undefined;
        throw err;
      });
  }
  return globalForDb.schemaReady;
}

export async function sql() {
  await ensureSchema();
  return db();
}
