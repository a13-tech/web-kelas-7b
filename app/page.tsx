import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ROLES } from "@/lib/roles";
import { rupiah, sisaHari } from "@/lib/format";
import { kasSummary, saldoHistory } from "@/lib/kas";
import SaldoChart from "@/components/SaldoChart";
import WeekTimeline from "@/components/WeekTimeline";
import Sparkles from "@/components/Sparkles";
import Medal from "@/components/Medal";
import { listAchievements } from "@/lib/prestasi";

export const dynamic = "force-dynamic";


function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="hero-stat">
      <div className="stat">{value}</div>
      <div className="label">{label}</div>
    </div>
  );
}

function greeting() {
  const h = (new Date().getUTCHours() + 7) % 24; // WIB
  if (h < 11) return "Selamat pagi";
  if (h < 15) return "Selamat siang";
  if (h < 18) return "Selamat sore";
  return "Selamat malam";
}

function initials(s: string) {
  const w = s.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
  return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] ?? "?").slice(0, 2)).toUpperCase();
}

function shortRupiah(n: number) {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })}jt`;
  if (Math.abs(n) >= 1_000) return `${Math.round(n / 1000).toLocaleString("id-ID")}rb`;
  return n.toLocaleString("id-ID");
}

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const db = await sql();
  const me = await getCurrentMember();
  const { error } = await searchParams;

  const [c] = await db<{ members: number; works: number; awards: number; active: number; mapel: number }[]>`
    SELECT (SELECT count(*) FROM members)::int AS members,
           (SELECT count(*) FROM portfolio_items WHERE kind = 'karya')::int AS works,
           (SELECT count(*) FROM portfolio_items WHERE kind = 'prestasi')::int AS awards,
           (SELECT count(*) FROM tasks WHERE deadline >= (now() AT TIME ZONE 'Asia/Jakarta')::date)::int AS active,
           (SELECT count(DISTINCT mapel) FROM tasks)::int AS mapel`;

  if (!me) {
    if (c.members === 0) redirect("/setup");
    return (
      <section className="hero">
        <div className="hero-side left">
          <Stat value={c.members} label="Anggota kelas" />
          <Stat value={<span className="gold-text">{c.awards}</span>} label="Prestasi" />
        </div>
        <div className="hero-center">
          <span className="greet-chip"><span className="dot" />{greeting()}, tamu!</span>
          <h1 className="display sparkle-wrap">
            <Sparkles />
            Satu kelas, <em>satu</em>
            <br />
            <em>catatan</em> bersama.
          </h1>
          <p className="lead">
            Tugas dari koordinator, buku kas yang bisa dicek semua orang, dan dinding prestasi anak 7B.
          </p>
          <div className="actions">
            <Link className="pill" href="/login">Masuk pakai token</Link>
            <Link className="pill ghost" href="/prestasi">Lihat prestasi</Link>
          </div>
        </div>
        <div className="hero-side right">
          <Stat value={c.active} label="Tugas aktif" />
          <Stat value={c.works} label="Karya tercatat" />
        </div>
      </section>
    );
  }

  const tasks = await db<{ id: number; title: string; mapel: string; deadline: Date }[]>`
    SELECT id, title, mapel, deadline FROM tasks
    WHERE deadline >= (now() AT TIME ZONE 'Asia/Jakarta')::date ORDER BY deadline ASC LIMIT 5`;
  const week = await db<{ mapel: string; deadline: Date }[]>`
    SELECT mapel, deadline FROM tasks
    WHERE deadline >= (now() AT TIME ZONE 'Asia/Jakarta')::date AND deadline < (now() AT TIME ZONE 'Asia/Jakarta')::date + 7`;
  const { saldo, masuk, keluar } = await kasSummary();
  const history = await saldoHistory();
  const first = me.name.split(" ")[0];
  const awards = await listAchievements({ limit: 6 });

  return (
    <>
      {error === "akses" && <div className="alert err">Kamu tidak punya izin untuk halaman itu.</div>}
      <section className="hero">
        <div className="hero-side left">
          <Stat value={c.active} label="Tugas aktif" />
          <Stat value={week.length} label="Deadline 7 hari" />
        </div>
        <div className="hero-center">
          <span className="greet-chip"><span className="dot" />{greeting()}</span>
          <h1 className="display sparkle-wrap">
            <Sparkles />
            Halo, <em>{first}</em>.
          </h1>
          <p className="lead">
            Kamu masuk sebagai {ROLES[me.role]}
            {me.mapel ? ` ${me.mapel}` : ""}. Ini ringkasan kelas hari ini.
          </p>
          <div className="actions">
            <Link className="pill" href="/tugas">Lihat tugas</Link>
            <Link className="pill ghost" href="/kas">Buka buku kas</Link>
          </div>
        </div>
        <div className="hero-side right">
          <Stat value={shortRupiah(saldo)} label="Saldo kas" />
          <Stat value={c.members} label="Anggota" />
        </div>
      </section>

      <div className="grid grid-3">
        <div className="card">
          <div className="card-label">Deadline terdekat</div>
          {tasks.length === 0 ? (
            <p className="empty">Tidak ada tugas yang menunggu.</p>
          ) : (
            <ul className="list">
              {tasks.map((t) => {
                const n = sisaHari(t.deadline);
                return (
                  <li key={t.id} className="row-item">
                    <div className="avatar" style={{ width: 32, height: 32, fontSize: ".62rem" }}>
                      {initials(t.mapel)}
                    </div>
                    <div className="grow">
                      <div className="t" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</div>
                      <div className="s">{t.mapel}</div>
                    </div>
                    <span className={`tag ${n <= 1 ? "coral" : n <= 3 ? "solid" : "blue"}`}>
                      {n === 0 ? "Hari ini" : n === 1 ? "Besok" : `${n} hari`}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="card glow">
          <div className="card-label">Saldo kas</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: ".6rem", flexWrap: "wrap" }}>
            <span className="stat" style={{ fontSize: "clamp(2.4rem, 5vw, 3.4rem)" }}>{rupiah(saldo)}</span>
          </div>
          <div className="stat-sub" style={{ marginTop: ".4rem" }}>
            <span className="accent" style={{ fontStyle: "normal" }}>+{shortRupiah(masuk)}</span> masuk ·{" "}
            <span style={{ color: "var(--coral)" }}>−{shortRupiah(keluar)}</span> keluar
          </div>
          <SaldoChart points={history} />
        </div>

        <div className="card">
          <div className="card-label">7 hari ke depan</div>
          <WeekTimeline tasks={week} />
          <p className="tl-legend">Kolom biru pertama = hari ini. Kotak biru = ada deadline.</p>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
        <h2 className="section-title">Prestasi <em>terbaru</em></h2>
        <Link className="mono small" href="/prestasi">Lihat dinding prestasi →</Link>
      </div>
      {awards.length === 0 ? (
        <div className="card"><p className="empty">Belum ada prestasi. Ada yang baru menang lomba? Catat di halaman Prestasi.</p></div>
      ) : (
        <div className="ribbon-row">
          {awards.map((a, i) => (
            <Link key={a.id} href="/prestasi" className="card mini-achv rise" style={{ color: "var(--text)", animationDelay: `${i * 70}ms` }}>
              <Medal rank={a.rank} size={46} />
              <div style={{ minWidth: 0 }}>
                <div className="t">{a.title}</div>
                <div className="s">{a.member_name ?? "Kelas 7B"}{a.rank ? ` · ${a.rank}` : ""}{a.level ? ` · ${a.level}` : ""}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
