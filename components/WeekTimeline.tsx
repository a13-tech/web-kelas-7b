/** Timeline 7 hari ke depan: baris = mapel, kotak biru = ada deadline hari itu. */
export default function WeekTimeline({ tasks }: { tasks: { mapel: string; deadline: Date }[] }) {
  const now = new Date(Date.now() + 7 * 3600 * 1000); // WIB
  const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const days = Array.from({ length: 7 }, (_, i) => new Date(start + i * 86400000));
  const names = ["MIN", "SEN", "SEL", "RAB", "KAM", "JUM", "SAB"];
  const mapels = [...new Set(tasks.map((t) => t.mapel))].slice(0, 6);
  const count = (m: string, d: Date) =>
    tasks.filter((t) => t.mapel === m && new Date(t.deadline).getTime() === d.getTime()).length;
  const cols = "74px repeat(7, 1fr)";

  if (mapels.length === 0) return <p className="empty">Minggu ini kosong. Santai dulu.</p>;
  return (
    <div className="timeline">
      <div className="tl-head" style={{ gridTemplateColumns: cols }}>
        <span />
        {days.map((d, i) => (
          <span key={i} className={i === 0 ? "today" : undefined}>
            {names[d.getUTCDay()]}
          </span>
        ))}
      </div>
      {mapels.map((m) => (
        <div className="tl-row" key={m} style={{ gridTemplateColumns: cols }}>
          <span className="mono small muted" style={{ fontSize: ".68rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", alignSelf: "center" }}>
            {m}
          </span>
          {days.map((d, i) => {
            const n = count(m, d);
            return <div key={i} className={`tl-cell${n ? " on" : ""}${n > 1 ? " many" : ""}`} title={n ? `${n} tugas ${m}` : undefined} />;
          })}
        </div>
      ))}
    </div>
  );
}
