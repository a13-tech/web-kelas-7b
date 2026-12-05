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
    WHERE member_id IS NULL AND kind = 'karya' ORDER BY date DESC NULLS LAST, id DESC`;
  const members = await db<
    { id: number; name: string; role: Role; photo_url: string | null; bio: string | null; works: number; awards: number }[]
  >`
    SELECT m.id, m.name, m.role, m.photo_url, m.bio,
           count(p.id) FILTER (WHERE p.kind = 'karya')::int AS works,
           count(p.id) FILTER (WHERE p.kind = 'prestasi')::int AS awards
    FROM members m LEFT JOIN portfolio_items p ON p.member_id = m.id
    GROUP BY m.id ORDER BY m.name`;
  const canWrite = !!me && can.writeClassPortfolio(me.role);

  return (
    <>
      <div className="page-head center">
        <span className="label">Portofolio · {members.length} murid · {classItems.length} karya kelas</span>
        <h1 className="display">
          Karya <em>anak 7B</em>,
          <br />
          dipajang <em>rapi.</em>
        </h1>
        <p className="lead">Karya kelas kita, plus halaman pribadi tiap murid. Piala dan piagam ada di <Link href="/prestasi">dinding prestasi</Link>.</p>
      </div>

      <h2 className="section-title">Karya <em>kelas</em></h2>
      {canWrite && <PortfolioForm scope="kelas" />}
      <PortfolioList items={classItems} canDelete={canWrite} empty="Belum ada karya kelas." />

      <h2 className="section-title">Para <em>murid</em></h2>
      <div className="grid grid-3">
        {members.map((m) => (
          <Link key={m.id} href={`/portofolio/${m.id}`} className="card person">
            <Avatar name={m.name} url={m.photo_url} />
            <div>
              <div className="name">{m.name}</div>
              <div className="mono muted" style={{ fontSize: ".7rem" }}>
                {m.role !== "anggota" ? `${ROLES[m.role]} · ` : ""}
                {m.works} karya{m.awards ? <> · <span className="gold-text">{m.awards} prestasi</span></> : null}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
