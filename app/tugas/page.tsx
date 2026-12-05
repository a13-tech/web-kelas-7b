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
  if (!d) return <span className="badge gray">Tanpa deadline</span>;
  const n = sisaHari(d);
  if (n < 0) return <span className="badge gray">Lewat {tanggal(d)}</span>;
  if (n === 0) return <span className="badge red">Hari ini!</span>;
  if (n <= 2) return <span className="badge red">{n} hari lagi</span>;
  return <span className="badge green">{tanggal(d)} · {n} hari lagi</span>;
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
        <h1>Tugas</h1>
        <p className="muted">Dicatat oleh koordinator tiap mapel. Urut dari deadline terdekat.</p>
      </div>

      {writable && (
        <details className="card" open={false}>
          <summary>+ Catat tugas baru</summary>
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

      <div className="row" style={{ marginBottom: "1rem", alignItems: "center" }}>
        <div style={{ display: "flex", gap: ".4rem", flexWrap: "wrap", flex: "1 1 auto" }}>
          <a href={`/tugas${showOld ? "?lama=1" : ""}`} className={`badge ${!mapel ? "" : "gray"}`}>Semua</a>
          {mapelList.map((m) => (
            <a
              key={m.mapel}
              href={`/tugas?mapel=${encodeURIComponent(m.mapel)}${showOld ? "&lama=1" : ""}`}
              className={`badge ${mapel === m.mapel ? "" : "gray"}`}
            >
              {m.mapel}
            </a>
          ))}
        </div>
        <a className="small" style={{ flex: "0 0 auto" }}
           href={`/tugas?${new URLSearchParams({ ...(mapel ? { mapel } : {}), ...(showOld ? {} : { lama: "1" }) })}`}>
          {showOld ? "Sembunyikan yang sudah lewat" : "Tampilkan yang sudah lewat"}
        </a>
      </div>

      <div className="card">
        {tasks.length === 0 ? (
          <p className="muted">Belum ada tugas. Asik! 🎉</p>
        ) : (
          <ul className="list">
            {tasks.map((t) => (
              <li key={t.id}>
                <div className="item-head">
                  <div>
                    <span className="badge">{t.mapel}</span>{" "}
                    <DeadlineBadge d={t.deadline} />
                    <h3 style={{ marginTop: ".35rem" }}>{t.title}</h3>
                    {t.description && <p style={{ whiteSpace: "pre-wrap" }}>{t.description}</p>}
                    <p className="small muted">Dicatat oleh {t.author ?? "anggota terhapus"}</p>
                  </div>
                  {(me.role === "admin" || me.role === "sekretaris" || (writable && t.created_by === me.id)) && (
                    <form action={deleteTaskAction}>
                      <input type="hidden" name="id" value={t.id} />
                      <ConfirmButton message="Hapus tugas ini?">Hapus</ConfirmButton>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
