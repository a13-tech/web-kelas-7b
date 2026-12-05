/** Bintang-bintang kecil yang berkelip di sekitar judul. Murni dekorasi. */
export default function Sparkles() {
  const stars = [
    { top: "-6%", left: "4%", size: 18, delay: "0s" },
    { top: "12%", right: "-2%", size: 26, delay: ".8s" },
    { bottom: "4%", left: "-3%", size: 14, delay: "1.6s" },
    { bottom: "-8%", right: "12%", size: 12, delay: "2.2s" },
  ];
  return (
    <span className="sparkles" aria-hidden>
      {stars.map((s, i) => {
        const { size, delay, ...pos } = s;
        return (
          <svg key={i} className="spark" viewBox="0 0 24 24" width={size} height={size} style={{ ...pos, animationDelay: delay }}>
            <path fill="currentColor" d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0z" />
          </svg>
        );
      })}
    </span>
  );
}
