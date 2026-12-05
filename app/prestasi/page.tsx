import { getCurrentMember } from "@/lib/auth";
import { sql } from "@/lib/db";
import { can } from "@/lib/roles";
import { listAchievements } from "@/lib/prestasi";
import AchievementList from "@/components/AchievementList";
import AchievementForm from "@/components/AchievementForm";
import Sparkles from "@/components/Sparkles";

export const dynamic = "force-dynamic";

export default async function PrestasiPage() {
  const me = await getCurrentMember();
  const items = await listAchievements();
  const isEditor = !!me && can.writeClassPortfolio(me.role);
  const db = await sql();
  const members = isEditor ? await db<{ id: number; name: string }[]>`SELECT id, name FROM members ORDER BY name` : [];

  const juara1 = items.filter((a) => a.rank === "Juara 1").length;
  const podium = items.filter((a) => /^Juara [123]$/.test(a.rank ?? "")).length;
  const murid = new Set(items.filter((a) => a.member_id).map((a) => a.member_id)).size;

  return (
    <>
      <section className="hero">
        <div className="hero-side left">
          <div className="hero-stat"><div className="stat gold-text">{juara1}</div><div className="label">Juara 1</div></div>
          <div className="hero-stat"><div className="stat">{podium}</div><div className="label">Naik podium</div></div>
        </div>
        <div className="hero-center">
          <span className="label">Dinding prestasi</span>
          <h1 className="display sparkle-wrap">
            <Sparkles />
            Bangga sama <em>kita</em>
            <br />
            <em>semua.</em>
          </h1>
          <p className="lead">Setiap piala, piagam, dan tepuk tangan anak 7B dicatat di sini, biar semua ingat.</p>
        </div>
        <div className="hero-side right">
          <div className="hero-stat"><div className="stat">{items.length}</div><div className="label">Total prestasi</div></div>
          <div className="hero-stat"><div className="stat">{murid}</div><div className="label">Murid berprestasi</div></div>
        </div>
      </section>

      {me && (isEditor ? <AchievementForm members={members} /> : <AchievementForm />)}
      {me && !isEditor && (
        <p className="mono muted" style={{ fontSize: ".72rem", margin: "-.4rem 0 1rem" }}>
          Prestasi yang kamu catat otomatis masuk ke portofolio kamu.
        </p>
      )}

      <AchievementList
        items={items}
        canDelete={(a) => !!me && (isEditor || a.member_id === me.id)}
        empty="Belum ada prestasi tercatat. Yang pertama siapa nih?"
      />
    </>
  );
}
