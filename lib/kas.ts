import { sql } from "./db";

export async function kasSummary() {
  const db = await sql();
  const [r] = await db<{ masuk: string; keluar: string }[]>`
    SELECT COALESCE(SUM(amount) FILTER (WHERE kind = 'masuk'), 0)::text AS masuk,
           COALESCE(SUM(amount) FILTER (WHERE kind = 'keluar'), 0)::text AS keluar
    FROM kas`;
  const masuk = Number(r.masuk);
  const keluar = Number(r.keluar);
  return { masuk, keluar, saldo: masuk - keluar };
}
