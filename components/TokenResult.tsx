export default function TokenResult({ name, token }: { name: string; token: string }) {
  return (
    <div className="alert ok">
      Token untuk <b>{name}</b>:
      <br />
      <span className="token-box">{token}</span>
      <br />
      <span className="mono" style={{ fontSize: ".75rem", color: "var(--muted)" }}>
        Catat dan kirim ke {name} sekarang. Token ini <b>hanya tampil sekali</b>. Kalau hilang,
        tinggal reset.
      </span>
    </div>
  );
}
