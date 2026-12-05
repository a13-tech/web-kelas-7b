import { requireMember } from "@/lib/auth";
import { sql } from "@/lib/db";
import { can } from "@/lib/roles";
import { rupiah, tanggal } from "@/lib/format";
import { kasSummary, saldoHistory } from "@/lib/kas";
import SaldoChart from "@/components/SaldoChart";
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
  const history = await saldoHistory();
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
        <span className="label">Buku kas · {entries.length} transaksi</span>
        <h1 className="title">
          Uang kelas, <em>terang-terangan.</em>
        </h1>
        <p className="lead">Semua anggota bisa lihat. Yang bisa nulis cuma bendahara, jadi tiap rupiah ada jejaknya.</p>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", marginBottom: "1rem" }}>
        <div className="card glow">
          <div className="card-label">Saldo sekarang</div>
          <div className="stat" style={{ fontSize: "clamp(2.6rem, 6vw, 3.8rem)" }}>{rupiah(saldo)}</div>
          <SaldoChart points={history} />
        </div>
        <div className="grid" style={{ gridTemplateColumns: "1fr", gap: "1rem" }}>
          <div className="card">
            <div className="label">Total masuk</div>
            <div className="stat blue" style={{ marginTop: ".5rem" }}>{rupiah(masuk)}</div>
          </div>
          <div className="card">
            <div className="label">Total keluar</div>
            <div className="stat coral" style={{ marginTop: ".5rem" }}>{rupiah(keluar)}</div>
          </div>
        </div>
      </div>

      {writable && (
        <details className="card">
          <summary>Catat transaksi</summary>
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
        <div className="card-label">Riwayat transaksi</div>
        {entries.length === 0 ? (
          <p className="empty">Belum ada transaksi.</p>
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
                    <td className="date">{tanggal(e.date)}</td>
                    <td>
                      {e.description}
                      {e.member_name && <span className="muted"> · {e.member_name}</span>}
                      <div className="mono muted" style={{ fontSize: ".7rem" }}>dicatat {e.author ?? "-"}</div>
                      {writable && (
                        <form action={deleteKasAction} style={{ marginTop: ".3rem" }}>
                          <input type="hidden" name="id" value={e.id} />
                          <ConfirmButton message="Hapus transaksi ini?">Hapus</ConfirmButton>
                        </form>
                      )}
                    </td>
                    <td className="num amount" style={{ color: e.kind === "masuk" ? "var(--blue-hi)" : "var(--coral)" }}>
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
