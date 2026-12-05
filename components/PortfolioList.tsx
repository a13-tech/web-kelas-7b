import { deletePortfolioAction } from "@/app/actions";
import { tanggal } from "@/lib/format";

export type PortfolioItem = {
  id: number;
  title: string;
  description: string | null;
  link_url: string | null;
  image_url: string | null;
  date: Date | null;
};

export default function PortfolioList({
  items,
  canDelete,
  empty,
}: {
  items: PortfolioItem[];
  canDelete: boolean;
  empty: string;
}) {
  if (items.length === 0) return <p className="muted">{empty}</p>;
  return (
    <div className="grid grid-2">
      {items.map((it) => (
        <div className="card work" key={it.id} style={{ marginBottom: 0 }}>
          {it.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={it.image_url} alt={it.title} />
          )}
          <h3>{it.title}</h3>
          {it.date && <p className="muted small">{tanggal(it.date)}</p>}
          {it.description && <p style={{ whiteSpace: "pre-wrap" }}>{it.description}</p>}
          <div className="row" style={{ alignItems: "center" }}>
            {it.link_url && (
              <a href={it.link_url} target="_blank" rel="noopener noreferrer">
                Lihat karya ↗
              </a>
            )}
            {canDelete && (
              <form action={deletePortfolioAction} style={{ flex: "0 0 auto" }}>
                <input type="hidden" name="id" value={it.id} />
                <button className="danger">Hapus</button>
              </form>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
