import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ROLES } from "@/lib/roles";
import { updateProfileAction } from "../actions";
import Avatar from "@/components/Avatar";
import PortfolioForm from "@/components/PortfolioForm";
import PortfolioList, { type PortfolioItem } from "@/components/PortfolioList";
import AchievementList from "@/components/AchievementList";
import AchievementForm from "@/components/AchievementForm";
import { listAchievements } from "@/lib/prestasi";

export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const me = await requireMember();
  const db = await sql();
  const items = await db<PortfolioItem[]>`
    SELECT id, title, description, link_url, image_url, date FROM portfolio_items
    WHERE member_id = ${me.id} AND kind = 'karya' ORDER BY date DESC NULLS LAST, id DESC`;
  const awards = await listAchievements({ memberId: me.id });

  return (
    <>
      <div className="page-head">
        <span className="label">{ROLES[me.role]}{me.mapel ? ` · ${me.mapel}` : ""}</span>
        <h1 className="title">Profil <em>saya.</em></h1>
        <p className="lead">
          Isi bio dan karya kamu. Semuanya tampil di{" "}
          <Link href={`/portofolio/${me.id}`}>halaman portofolio publik</Link>.
        </p>
      </div>

      <div className="card">
        <div className="card-label">Bio & foto</div>
        <form action={updateProfileAction} className="stack">
          <div style={{ display: "flex", gap: "1.25rem", alignItems: "center", flexWrap: "wrap" }}>
            <Avatar name={me.name} url={me.photo_url} large />
            <label style={{ flex: 1, minWidth: 220 }}>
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

      <h2 className="section-title">Prestasi <em>saya</em></h2>
      <AchievementForm />
      <AchievementList items={awards} showOwner={false} canDelete={() => true} empty="Belum ada prestasi. Menang lomba, dapat piagam, atau jadi peserta terbaik? Catat di sini." />

      <h2 className="section-title">Karya <em>saya</em></h2>
      <PortfolioForm scope="pribadi" />
      <PortfolioList items={items} canDelete empty="Belum ada karya. Yuk tambah yang pertama!" />
    </>
  );
}
