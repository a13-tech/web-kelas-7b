import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ROLES } from "@/lib/roles";
import { updateProfileAction } from "../actions";
import Avatar from "@/components/Avatar";
import PortfolioForm from "@/components/PortfolioForm";
import PortfolioList, { type PortfolioItem } from "@/components/PortfolioList";

export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const me = await requireMember();
  const db = await sql();
  const items = await db<PortfolioItem[]>`
    SELECT id, title, description, link_url, image_url, date FROM portfolio_items
    WHERE member_id = ${me.id} ORDER BY date DESC NULLS LAST, id DESC`;

  return (
    <>
      <div className="page-head">
        <h1>Profil saya</h1>
        <p className="muted">
          {ROLES[me.role]}{me.mapel ? ` · ${me.mapel}` : ""} ·{" "}
          <Link href={`/portofolio/${me.id}`}>Lihat halaman portofolio publik →</Link>
        </p>
      </div>

      <div className="card">
        <h2>Bio & foto</h2>
        <form action={updateProfileAction} className="stack">
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            <Avatar name={me.name} url={me.photo_url} large />
            <label style={{ flex: 1 }}>
              Link foto profil (opsional)
              <input name="photo_url" type="url" defaultValue={me.photo_url ?? ""} placeholder="https://.../foto.jpg" />
            </label>
          </div>
          <label>
            Bio singkat
            <textarea name="bio" maxLength={1000} defaultValue={me.bio ?? ""}
              placeholder="Hobi, cita-cita, ekskul yang diikuti..." />
          </label>
          <div><button>Simpan profil</button></div>
        </form>
      </div>

      <h2>Karya saya</h2>
      <PortfolioForm scope="pribadi" />
      <PortfolioList items={items} canDelete empty="Belum ada karya. Yuk tambah yang pertama!" />
    </>
  );
}
