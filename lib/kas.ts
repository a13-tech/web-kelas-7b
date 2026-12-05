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

/** Saldo berjalan setelah tiap transaksi (maks. 40 titik terakhir) untuk grafik. */
export async function saldoHistory() {
  const db = await sql();
  const rows = await db<{ date: Date; saldo: string }[]>`
    SELECT date, SUM(CASE WHEN kind = 'masuk' THEN amount ELSE -amount END)
                 OVER (ORDER BY date, id)::text AS saldo
    FROM kas ORDER BY date, id`;
  return rows.slice(-40).map((r) => ({ date: r.date, saldo: Number(r.saldo) }));
}
