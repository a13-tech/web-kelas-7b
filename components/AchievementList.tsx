import Link from "next/link";
import { deletePortfolioAction } from "@/app/actions";
import { tanggal } from "@/lib/format";
import { medalTone, type Achievement } from "@/lib/prestasi";
import Medal from "./Medal";
import ConfirmButton from "./ConfirmButton";

export default function AchievementList({
  items,
  canDelete,
  showOwner = true,
  empty,
}: {
  items: Achievement[];
  canDelete: (a: Achievement) => boolean;
  showOwner?: boolean;
  empty: string;
}) {
  if (items.length === 0) return <p className="empty">{empty}</p>;
  return (
    <div className="grid grid-2">
      {items.map((a, i) => (
        <article key={a.id} className={`card achv tone-${medalTone(a.rank)} rise`} style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
          <div className="achv-top">
            <Medal rank={a.rank} />
            <div className="chips" style={{ justifyContent: "flex-end" }}>
              {a.rank && <span className={`tag ${medalTone(a.rank)}`}>{a.rank}</span>}
              {a.level && <span className="tag">Tingkat {a.level}</span>}
            </div>
          </div>
          <h3>{a.title}</h3>
          {a.description && <p className="desc">{a.description}</p>}
          <div className="achv-foot">
            {showOwner &&
              (a.member_id ? (
                <Link href={`/portofolio/${a.member_id}`} className="mono small">{a.member_name}</Link>
              ) : (
                <span className="mono small accent" style={{ fontStyle: "normal" }}>Kelas 7B</span>
              ))}
            {a.date && <span className="label">{tanggal(a.date)}</span>}
            <span style={{ flex: 1 }} />
            {a.link_url && (
              <a className="pill ghost sm" href={a.link_url} target="_blank" rel="noopener noreferrer">Bukti ↗</a>
            )}
            {canDelete(a) && (
              <form action={deletePortfolioAction}>
                <input type="hidden" name="id" value={a.id} />
                <ConfirmButton message="Hapus prestasi ini?">Hapus</ConfirmButton>
              </form>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
