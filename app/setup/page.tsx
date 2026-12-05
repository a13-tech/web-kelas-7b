import Link from "next/link";
import { sql } from "@/lib/db";
import SetupForm from "./SetupForm";

export const dynamic = "force-dynamic";

export default async function SetupPage() {
  const db = await sql();
  const [{ count }] = await db<{ count: number }[]>`SELECT count(*)::int AS count FROM members`;
  return (
    <div className="center-card">
      <div className="page-head center" style={{ paddingBottom: "1.5rem" }}>
        <span className="label">Setup awal</span>
        <h1 className="title">Halo, <em>admin.</em></h1>
      </div>
      <div className="card glow">
      {count > 0 ? (
        <p>
          Admin sudah dibuat. Silakan <Link href="/login">masuk</Link>.
        </p>
      ) : (
        <>
          <p className="lead" style={{ marginBottom: "1rem" }}>
            Halaman ini cuma bisa dipakai sekali, untuk membuat akun admin pertama.
          </p>
          <SetupForm />
        </>
      )}
      </div>
    </div>
  );
}
