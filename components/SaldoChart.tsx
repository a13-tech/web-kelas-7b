import { tanggal } from "@/lib/format";

/** Grafik area saldo kas dari waktu ke waktu (SVG murni, tanpa library). */
export default function SaldoChart({ points }: { points: { date: Date; saldo: number }[] }) {
  if (points.length < 2) {
    return <p className="empty" style={{ marginTop: "1rem" }}>Grafik muncul setelah ada 2 transaksi.</p>;
  }
  const W = 300, H = 120, P = 6;
  const vals = points.map((p) => p.saldo);
  const min = Math.min(0, ...vals);
  const max = Math.max(...vals, 1);
  const x = (i: number) => P + (i * (W - 2 * P)) / (points.length - 1);
  const y = (v: number) => H - P - ((v - min) * (H - 2 * P)) / (max - min || 1);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.saldo).toFixed(1)}`).join(" ");
  const area = `${line} L${x(points.length - 1).toFixed(1)},${H} L${x(0).toFixed(1)},${H} Z`;
  return (
    <>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-label="Grafik saldo kas">
        <defs>
          <linearGradient id="saldoFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#2f6bff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#2f6bff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="rgba(255,255,255,0.06)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={area} fill="url(#saldoFill)" />
        <path d={line} fill="none" stroke="#7ea6ff" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </svg>
      <div className="chart-axis">
        <span>{tanggal(points[0].date)}</span>
        <span>{tanggal(points[points.length - 1].date)}</span>
      </div>
    </>
  );
}
