import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentMember } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ROLES, type Role } from "@/lib/roles";
import Avatar from "@/components/Avatar";
import PortfolioList, { type PortfolioItem } from "@/components/PortfolioList";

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
    WHERE member_id = ${id} ORDER BY date DESC NULLS LAST, id DESC`;
  const me = await getCurrentMember();
  const canDelete = !!me && (me.id === id || me.role === "admin");

  return (
    <>
      <p><Link href="/portofolio">← Semua portofolio</Link></p>
      <div className="card" style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
        <Avatar name={m.name} url={m.photo_url} large />
        <div style={{ flex: 1, minWidth: 200 }}>
          <h1>{m.name}</h1>
          <p className="muted small">
            Kelas 7B{m.role !== "anggota" ? ` · ${ROLES[m.role]}${m.mapel ? ` ${m.mapel}` : ""}` : ""}
          </p>
          {m.bio ? <p style={{ whiteSpace: "pre-wrap" }}>{m.bio}</p> : <p className="muted">Belum ada bio.</p>}
          {me?.id === id && <Link href="/profil">Edit profil & tambah karya →</Link>}
        </div>
      </div>
      <h2>Karya</h2>
      <PortfolioList items={items} canDelete={canDelete} empty="Belum ada karya." />
    </>
  );
}
