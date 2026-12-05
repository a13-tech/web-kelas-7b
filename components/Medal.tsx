import { medalTone } from "@/lib/prestasi";

/** Medali bulat dengan pita: emas/perak/perunggu untuk juara 1-3, biru untuk lainnya. */
export default function Medal({ rank, size = 52 }: { rank: string | null; size?: number }) {
  const tone = medalTone(rank);
  const num = rank?.match(/\d/)?.[0];
  return (
    <span className={`medal ${tone}`} style={{ width: size, height: size }} aria-label={rank ?? "Prestasi"}>
      <span className="medal-ribbon" aria-hidden />
      <span className="medal-face">
        {num ? (
          <span className="medal-num">{num}</span>
        ) : (
          <svg viewBox="0 0 24 24" width="45%" height="45%" aria-hidden>
            <path fill="currentColor" d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" />
          </svg>
        )}
      </span>
    </span>
  );
}
