import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ROLES } from "@/lib/roles";
import { rupiah, sisaHari, tanggal } from "@/lib/format";
import { kasSummary } from "@/lib/kas";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const db = await sql();
  const me = await getCurrentMember();
  const { error } = await searchParams;

  if (!me) {
    const [{ count }] = await db<{ count: number }[]>`SELECT count(*)::int AS count FROM members`;
    if (count === 0) redirect("/setup");
    return (
      <div className="hero">
        <h1>Selamat datang di Kelas 7B 👋</h1>
        <p className="muted">Tempat catat tugas, kas kelas, dan pamer karya bareng-bareng.</p>
        <div className="row" style={{ justifyContent: "center", marginTop: "1.25rem" }}>
          <Link className="btn" href="/login" style={{ flex: "0 0 auto" }}>Masuk pakai token</Link>
          <Link className="btn ghost" href="/portofolio" style={{ flex: "0 0 auto" }}>Lihat portofolio</Link>
        </div>
      </div>
    );
  }

  const tasks = await db<{ id: number; title: string; mapel: string; deadline: Date }[]>`
    SELECT id, title, mapel, deadline FROM tasks
    WHERE deadline >= (now() AT TIME ZONE 'Asia/Jakarta')::date
    ORDER BY deadline ASC LIMIT 5`;
  const { saldo } = await kasSummary();

  return (
    <>
      {error === "akses" && <div className="alert err">Kamu tidak punya izin untuk halaman itu.</div>}
      <div className="page-head">
        <h1>Halo, {me.name.split(" ")[0]}!</h1>
        <p className="muted">
          Kamu masuk sebagai <b>{ROLES[me.role]}</b>
          {me.mapel ? ` (${me.mapel})` : ""}.
        </p>
      </div>
      <div className="grid grid-2">
        <div className="card">
          <h2>Deadline terdekat</h2>
          {tasks.length === 0 ? (
            <p className="muted">Tidak ada tugas yang menunggu.</p>
          ) : (
            <ul className="list">
              {tasks.map((t) => {
                const n = sisaHari(t.deadline);
                return (
                  <li key={t.id}>
                    <span className="badge">{t.mapel}</span>{" "}
                    <span className={`badge ${n <= 2 ? "red" : "green"}`}>
                      {n === 0 ? "Hari ini" : `${n} hari lagi`}
                    </span>
                    <div style={{ fontWeight: 600, marginTop: ".2rem" }}>{t.title}</div>
                    <div className="small muted">{tanggal(t.deadline)}</div>
                  </li>
                );
              })}
            </ul>
          )}
          <Link href="/tugas">Lihat semua tugas →</Link>
        </div>
        <div className="card">
          <h2>Kas kelas</h2>
          <p className="muted small">Saldo sekarang</p>
          <div className="stat" style={{ marginBottom: ".75rem" }}>{rupiah(saldo)}</div>
          <Link href="/kas">Lihat buku kas →</Link>
        </div>
      </div>
    </>
  );
}
