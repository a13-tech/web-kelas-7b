import { requireMember } from "@/lib/auth";
import { sql } from "@/lib/db";
import { can } from "@/lib/roles";
import { sisaHari, tanggal } from "@/lib/format";
import { addTaskAction, deleteTaskAction } from "../actions";
import ConfirmButton from "@/components/ConfirmButton";

export const dynamic = "force-dynamic";

type Task = {
  id: number;
  title: string;
  mapel: string;
  description: string | null;
  deadline: Date | null;
  created_by: number | null;
  author: string | null;
};

function DeadlineBadge({ d }: { d: Date | null }) {
  if (!d) return <span className="tag">Tanpa deadline</span>;
  const n = sisaHari(d);
  if (n < 0) return <span className="tag">Lewat · {tanggal(d)}</span>;
  if (n === 0) return <span className="tag coral">Hari ini</span>;
  if (n === 1) return <span className="tag coral">Besok · {tanggal(d)}</span>;
  if (n <= 3) return <span className="tag solid">{n} hari lagi · {tanggal(d)}</span>;
  return <span className="tag blue">{n} hari lagi · {tanggal(d)}</span>;
}

export default async function TugasPage({
  searchParams,
}: {
  searchParams: Promise<{ mapel?: string; lama?: string }>;
}) {
  const me = await requireMember();
  const { mapel, lama } = await searchParams;
  const showOld = lama === "1";
  const db = await sql();
  const tasks = await db<Task[]>`
    SELECT t.*, m.name AS author FROM tasks t
    LEFT JOIN members m ON m.id = t.created_by
    WHERE (${mapel ?? null}::text IS NULL OR t.mapel = ${mapel ?? null})
      AND (${showOld} OR t.deadline IS NULL OR t.deadline >= (now() AT TIME ZONE 'Asia/Jakarta')::date)
    ORDER BY t.deadline ASC NULLS LAST, t.created_at DESC`;
  const mapelList = await db<{ mapel: string }[]>`SELECT DISTINCT mapel FROM tasks ORDER BY mapel`;
  const writable = can.writeTasks(me.role);

  return (
    <>
      <div className="page-head">
        <span className="label">Tugas · {tasks.length} {showOld ? "total" : "aktif"}</span>
        <h1 className="title">
          Semua tugas, <em>satu tempat.</em>
        </h1>
        <p className="lead">Dicatat koordinator tiap mapel. Urut dari deadline paling dekat.</p>
      </div>

      {writable && (
        <details className="card">
          <summary>Catat tugas baru</summary>
          <form action={addTaskAction} className="stack">
            <label>
              Judul tugas
              <input name="title" required maxLength={150} placeholder="Contoh: Rangkuman Bab 3" />
            </label>
            <div className="row">
              <label>
                Mapel
                <input name="mapel" maxLength={60} defaultValue={me.mapel ?? ""} placeholder="Matematika" required />
              </label>
              <label>
                Deadline
                <input name="deadline" type="date" />
              </label>
            </div>
            <label>
              Keterangan
              <textarea name="description" maxLength={3000} placeholder="Halaman berapa, dikumpul di mana, dll." />
            </label>
            <div><button>Simpan tugas</button></div>
          </form>
        </details>
      )}

      <div className="row" style={{ margin: "1.5rem 0 1rem", alignItems: "center" }}>
        <div className="chips" style={{ flex: "1 1 auto" }}>
          <a href={`/tugas${showOld ? "?lama=1" : ""}`} className={`tag ${!mapel ? "solid" : ""}`}>Semua</a>
          {mapelList.map((m) => (
            <a
              key={m.mapel}
              href={`/tugas?mapel=${encodeURIComponent(m.mapel)}${showOld ? "&lama=1" : ""}`}
              className={`tag ${mapel === m.mapel ? "solid" : ""}`}
            >
              {m.mapel}
            </a>
          ))}
        </div>
        <a className="mono small" style={{ flex: "0 0 auto", fontSize: ".75rem" }}
           href={`/tugas?${new URLSearchParams({ ...(mapel ? { mapel } : {}), ...(showOld ? {} : { lama: "1" }) })}`}>
          {showOld ? "Sembunyikan yang sudah lewat" : "Tampilkan yang sudah lewat"}
        </a>
      </div>

      {tasks.length === 0 ? (
        <div className="card"><p className="empty">Belum ada tugas. Asik.</p></div>
      ) : (
        <ul className="list" style={{ gap: ".7rem" }}>
          {tasks.map((t) => (
            <li key={t.id} className="task">
              <div className="task-top">
                <div className="chips">
                  <span className="tag blue">{t.mapel}</span>
                  <DeadlineBadge d={t.deadline} />
                </div>
                {(me.role === "admin" || me.role === "sekretaris" || (writable && t.created_by === me.id)) && (
                  <form action={deleteTaskAction}>
                    <input type="hidden" name="id" value={t.id} />
                    <ConfirmButton message="Hapus tugas ini?">Hapus</ConfirmButton>
                  </form>
                )}
              </div>
              <h3>{t.title}</h3>
              {t.description && <p className="desc">{t.description}</p>}
              <p className="mono muted" style={{ fontSize: ".72rem", margin: 0 }}>dicatat oleh {t.author ?? "anggota terhapus"}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
