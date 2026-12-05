import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentMember } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ROLES, type Role } from "@/lib/roles";
import Avatar from "@/components/Avatar";
import PortfolioList, { type PortfolioItem } from "@/components/PortfolioList";
import AchievementList from "@/components/AchievementList";
import { listAchievements } from "@/lib/prestasi";
import { can } from "@/lib/roles";

export const dynamic = "force-dynamic";

export default async function MemberPortfolio({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const db = await sql();
  const [m] = await db<
    { id: number; name: string; role: Role; mapel: string | null; bio: string | null; photo_url: string | null }[]
  >`SELECT id, name, role, mapel, bio, photo_url FROM members WHERE id = ${id}`;
  if (!m) notFound();
  const items = await db<PortfolioItem[]>`
    SELECT id, title, description, link_url, image_url, date FROM portfolio_items
    WHERE member_id = ${id} AND kind = 'karya' ORDER BY date DESC NULLS LAST, id DESC`;
  const me = await getCurrentMember();
  const canDelete = !!me && (me.id === id || can.writeClassPortfolio(me.role));
  const awards = await listAchievements({ memberId: id });

  return (
    <>
      <p style={{ marginBottom: "1rem" }}><Link className="mono small" href="/portofolio">← Semua portofolio</Link></p>
      <div className="card glow" style={{ display: "flex", gap: "1.5rem", alignItems: "center", flexWrap: "wrap", padding: "1.75rem" }}>
        <Avatar name={m.name} url={m.photo_url} large />
        <div style={{ flex: 1, minWidth: 200 }}>
          <p className="label">
            Kelas 7B{m.role !== "anggota" ? ` · ${ROLES[m.role]}${m.mapel ? ` ${m.mapel}` : ""}` : ""}
          </p>
          <h1 className="title" style={{ margin: ".3rem 0 .6rem" }}>{m.name}</h1>
          {m.bio ? <p style={{ whiteSpace: "pre-wrap", color: "#c9ccd3" }}>{m.bio}</p> : <p className="empty">Belum ada bio.</p>}
          {me?.id === id && <Link className="pill ghost sm" style={{ marginTop: ".6rem" }} href="/profil">Edit profil & tambah karya</Link>}
        </div>
      </div>
      {awards.length > 0 && (
        <>
          <h2 className="section-title">Prestasi <em>{m.name.split(" ")[0]}</em></h2>
          <AchievementList items={awards} showOwner={false} canDelete={() => canDelete} empty="" />
        </>
      )}
      <h2 className="section-title">Karya <em>{m.name.split(" ")[0]}</em></h2>
      <PortfolioList items={items} canDelete={canDelete} empty="Belum ada karya." />
    </>
  );
}
