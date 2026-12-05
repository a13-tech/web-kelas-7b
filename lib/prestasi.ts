import { sql } from "./db";

export const RANKS = ["Juara 1", "Juara 2", "Juara 3", "Harapan", "Finalis", "Penghargaan"] as const;
export const LEVELS = ["Kelas", "Sekolah", "Kecamatan", "Kota/Kabupaten", "Provinsi", "Nasional", "Internasional"] as const;

export type Achievement = {
  id: number;
  member_id: number | null;
  member_name: string | null;
  photo_url: string | null;
  title: string;
  description: string | null;
  rank: string | null;
  level: string | null;
  link_url: string | null;
  image_url: string | null;
  date: Date | null;
};

/** Medali: emas, perak, perunggu, atau biru untuk penghargaan lain. */
export function medalTone(rank: string | null): "gold" | "silver" | "bronze" | "blue" {
  if (rank === "Juara 1") return "gold";
  if (rank === "Juara 2") return "silver";
  if (rank === "Juara 3") return "bronze";
  return "blue";
}

export async function listAchievements(opts: { memberId?: number; limit?: number } = {}) {
  const db = await sql();
  const memberId = opts.memberId ?? null;
  const limit = opts.limit ?? 500;
  return db<Achievement[]>`
    SELECT p.id, p.member_id, m.name AS member_name, m.photo_url, p.title, p.description,
           p.rank, p.level, p.link_url, p.image_url, p.date
    FROM portfolio_items p LEFT JOIN members m ON m.id = p.member_id
    WHERE p.kind = 'prestasi' AND (${memberId}::int IS NULL OR p.member_id = ${memberId})
    ORDER BY p.date DESC NULLS LAST, p.id DESC
    LIMIT ${limit}`;
}
