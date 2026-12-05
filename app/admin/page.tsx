import { requirePermission } from "@/lib/auth";
import { sql } from "@/lib/db";
import { can, ROLES, type Role } from "@/lib/roles";
import { deleteMemberAction, updateMemberAction } from "../actions";
import AddMemberForm from "./AddMemberForm";
import ResetTokenButton from "./ResetTokenButton";
import ConfirmButton from "@/components/ConfirmButton";

export const dynamic = "force-dynamic";

type Row = { id: number; name: string; role: Role; mapel: string | null };

export default async function AdminPage() {
  const me = await requirePermission(can.manageMembers);
  const db = await sql();
  const members = await db<Row[]>`
    SELECT id, name, role, mapel FROM members
    ORDER BY CASE role WHEN 'admin' THEN 0 WHEN 'bendahara' THEN 1 WHEN 'sekretaris' THEN 2
                       WHEN 'koordinator' THEN 3 ELSE 4 END, name`;

  return (
    <>
      <div className="page-head">
        <h1>Admin: anggota & token</h1>
        <p className="muted">
          {members.length} anggota terdaftar. Token dibuat otomatis dan cuma tampil sekali.
        </p>
      </div>

      <div className="card">
        <h2>Tambah anggota</h2>
        <AddMemberForm />
      </div>

      <div className="card">
        <h2>Daftar anggota</h2>
        <ul className="list">
          {members.map((m) => (
            <li key={m.id}>
              <form action={updateMemberAction} className="row">
                <input type="hidden" name="id" value={m.id} />
                <label>
                  Nama
                  <input name="name" defaultValue={m.name} required maxLength={80} />
                </label>
                <label>
                  Peran
                  <select name="role" defaultValue={m.role} disabled={m.id === me.id}>
                    {Object.entries(ROLES).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                  {m.id === me.id && <input type="hidden" name="role" value="admin" />}
                </label>
                <label>
                  Mapel
                  <input name="mapel" defaultValue={m.mapel ?? ""} maxLength={60} />
                </label>
                <div style={{ flex: "0 0 auto" }}>
                  <button className="ghost">Simpan</button>
                </div>
              </form>
              <div className="row" style={{ marginTop: ".5rem", alignItems: "start" }}>
                <div style={{ flex: "1 1 auto" }}>
                  <ResetTokenButton id={m.id} />
                </div>
                {m.id !== me.id && (
                  <form action={deleteMemberAction} style={{ flex: "0 0 auto" }}>
                    <input type="hidden" name="id" value={m.id} />
                    <ConfirmButton message={`Hapus ${m.name}? Portofolionya ikut terhapus.`}>Hapus anggota</ConfirmButton>
                  </form>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
