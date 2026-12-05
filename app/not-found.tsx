import Link from "next/link";
export default function NotFound() {
  return (
    <div className="page-head center" style={{ paddingTop: "4rem" }}>
      <span className="label">404</span>
      <h1 className="display">Halaman <em>hilang.</em></h1>
      <Link className="pill" href="/">Kembali ke beranda</Link>
    </div>
  );
}
