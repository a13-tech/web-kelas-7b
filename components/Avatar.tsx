export default function Avatar({
  name,
  url,
  large,
}: {
  name: string;
  url?: string | null;
  large?: boolean;
}) {
  // Warna avatar dipilih dari nama, jadi tiap murid punya warna tetap.
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const cls = `${large ? "avatar lg" : "avatar"} hue-${h % 6}`;
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={cls} src={url} alt={name} />;
  }
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
  return <div className={cls}>{initials}</div>;
}
