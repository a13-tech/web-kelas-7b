import { requireMember } from "@/lib/auth";
import { sql } from "@/lib/db";
import { can } from "@/lib/roles";
import { rupiah, tanggal } from "@/lib/format";
import { kasSummary } from "@/lib/kas";
import { addKasAction, deleteKasAction } from "../actions";
import ConfirmButton from "@/components/ConfirmButton";

export const dynamic = "force-dynamic";

type Entry = {
  id: number;
  kind: "masuk" | "keluar";
  amount: string;
  description: string;
  date: Date;
  member_name: string | null;
  author: string | null;
};

export default async function KasPage() {
  const me = await requireMember();
  const db = await sql();
  const { masuk, keluar, saldo } = await kasSummary();
  const entries = await db<Entry[]>`
    SELECT k.id, k.kind, k.amount::text, k.description, k.date,
           mm.name AS member_name, a.name AS author
    FROM kas k
    LEFT JOIN members mm ON mm.id = k.member_id
    LEFT JOIN members a ON a.id = k.created_by
    ORDER BY k.date DESC, k.id DESC`;
  const writable = can.writeKas(me.role);
  const members = writable
    ? await db<{ id: number; name: string }[]>`SELECT id, name FROM members ORDER BY name`
    : [];

  return (
    <>
      <div className="page-head">
        <h1>Buku Kas</h1>
        <p className="muted">
          Semua anggota bisa lihat. Yang bisa nulis cuma bendahara, jadi semua tercatat rapi dan transparan.
        </p>
      </div>

      <div className="grid grid-3" style={{ marginBottom: "1rem" }}>
        <div className="card" style={{ marginBottom: 0 }}>
          <p className="muted small">Saldo sekarang</p>
          <div className="stat">{rupiah(saldo)}</div>
        </div>
        <div className="card" style={{ marginBottom: 0 }}>
          <p className="muted small">Total masuk</p>
          <div className="stat green">{rupiah(masuk)}</div>
        </div>
        <div className="card" style={{ marginBottom: 0 }}>
          <p className="muted small">Total keluar</p>
          <div className="stat red">{rupiah(keluar)}</div>
        </div>
      </div>

      {writable && (
        <details className="card">
          <summary>+ Catat transaksi</summary>
          <form action={addKasAction} className="stack">
            <div className="row">
              <label>
                Jenis
                <select name="kind" defaultValue="masuk">
                  <option value="masuk">Uang masuk</option>
                  <option value="keluar">Uang keluar</option>
                </select>
              </label>
              <label>
                Jumlah (Rp)
                <input name="amount" inputMode="numeric" required placeholder="5000" />
              </label>
              <label>
                Tanggal
                <input name="date" type="date" />
              </label>
            </div>
            <div className="row">
              <label>
                Keterangan
                <input name="description" required maxLength={300} placeholder="Iuran minggu ke-1 / Beli spidol" />
              </label>
              <label>
                Dari/untuk anggota (opsional)
                <select name="member_id" defaultValue="">
                  <option value="">-</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </label>
            </div>
            <div><button>Simpan</button></div>
          </form>
        </details>
      )}

      <div className="card">
        <h2>Riwayat transaksi</h2>
        {entries.length === 0 ? (
          <p className="muted">Belum ada transaksi.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Keterangan</th>
                  <th className="num">Jumlah</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id}>
                    <td style={{ whiteSpace: "nowrap" }}>{tanggal(e.date)}</td>
                    <td>
                      {e.description}
                      {e.member_name && <span className="muted"> · {e.member_name}</span>}
                      <div className="small muted">dicatat {e.author ?? "-"}</div>
                      {writable && (
                        <form action={deleteKasAction} style={{ marginTop: ".3rem" }}>
                          <input type="hidden" name="id" value={e.id} />
                          <ConfirmButton message="Hapus transaksi ini?">Hapus</ConfirmButton>
                        </form>
                      )}
                    </td>
                    <td className="num" style={{ color: e.kind === "masuk" ? "var(--green)" : "var(--red)", fontWeight: 700 }}>
                      {e.kind === "masuk" ? "+" : "−"}{rupiah(e.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
