import Link from "next/link";
import { getCurrentMember } from "@/lib/auth";
import { sql } from "@/lib/db";
import { can, ROLES, type Role } from "@/lib/roles";
import Avatar from "@/components/Avatar";
import PortfolioList, { type PortfolioItem } from "@/components/PortfolioList";
import PortfolioForm from "@/components/PortfolioForm";

export const dynamic = "force-dynamic";

export default async function PortofolioPage() {
  const me = await getCurrentMember();
  const db = await sql();
  const classItems = await db<PortfolioItem[]>`
    SELECT id, title, description, link_url, image_url, date FROM portfolio_items
    WHERE member_id IS NULL ORDER BY date DESC NULLS LAST, id DESC`;
  const members = await db<
    { id: number; name: string; role: Role; photo_url: string | null; bio: string | null; works: number }[]
  >`
    SELECT m.id, m.name, m.role, m.photo_url, m.bio, count(p.id)::int AS works
    FROM members m LEFT JOIN portfolio_items p ON p.member_id = m.id
    GROUP BY m.id ORDER BY m.name`;
  const canWrite = !!me && can.writeClassPortfolio(me.role);

  return (
    <>
      <div className="page-head">
        <h1>Portofolio Kelas 7B</h1>
        <p className="muted">Karya dan prestasi kelas kita, plus portofolio tiap murid.</p>
      </div>

      <h2>Karya & prestasi kelas</h2>
      {canWrite && <PortfolioForm scope="kelas" />}
      <PortfolioList items={classItems} canDelete={canWrite} empty="Belum ada karya kelas." />

      <h2 style={{ marginTop: "2rem" }}>Murid</h2>
      <div className="grid grid-3">
        {members.map((m) => (
          <Link key={m.id} href={`/portofolio/${m.id}`} className="card person" style={{ marginBottom: 0 }}>
            <Avatar name={m.name} url={m.photo_url} />
            <div>
              <h3>{m.name}</h3>
              <div className="small muted">
                {m.role !== "anggota" ? `${ROLES[m.role]} · ` : ""}
                {m.works} karya
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
