export default function Avatar({
  name,
  url,
  large,
}: {
  name: string;
  url?: string | null;
  large?: boolean;
}) {
  const cls = large ? "avatar lg" : "avatar";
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
