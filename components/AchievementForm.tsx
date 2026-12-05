import { addPortfolioAction } from "@/app/actions";
import { LEVELS, RANKS } from "@/lib/prestasi";

/**
 * Form prestasi.
 * - members diisi  → admin/sekretaris bisa memilih murid (atau kosong = prestasi kelas)
 * - members kosong → murid mencatat prestasinya sendiri
 */
export default function AchievementForm({ members }: { members?: { id: number; name: string }[] }) {
  return (
    <details className="card">
      <summary>Catat prestasi baru</summary>
      <form action={addPortfolioAction} className="stack">
        <input type="hidden" name="kind" value="prestasi" />
        <input type="hidden" name="scope" value={members ? "murid" : "pribadi"} />
        {members && (
          <label>
            Milik siapa
            <select name="member_id" defaultValue="">
              <option value="">Kelas 7B (prestasi bersama)</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </label>
        )}
        <label>
          Nama lomba / penghargaan
          <input name="title" required maxLength={150} placeholder="Contoh: Lomba Cerdas Cermat IPA" />
        </label>
        <div className="row">
          <label>
            Peringkat
            <select name="rank" defaultValue="Juara 1">
              {RANKS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <label>
            Tingkat
            <select name="level" defaultValue="Sekolah">
              {LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </label>
          <label>
            Tanggal
            <input name="date" type="date" />
          </label>
        </div>
        <label>
          Cerita singkat (opsional)
          <textarea name="description" maxLength={3000} placeholder="Siapa yang ikut, lombanya seperti apa, kesan-kesannya..." />
        </label>
        <label>
          Link bukti / foto (opsional)
          <input name="link_url" type="url" placeholder="https://..." />
        </label>
        <div><button>Simpan prestasi</button></div>
      </form>
    </details>
  );
}
