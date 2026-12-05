import Link from "next/link";
import { sql } from "@/lib/db";
import SetupForm from "./SetupForm";

export const dynamic = "force-dynamic";

export default async function SetupPage() {
  const db = await sql();
  const [{ count }] = await db<{ count: number }[]>`SELECT count(*)::int AS count FROM members`;
  return (
    <div className="card center-card">
      <h1>Setup awal</h1>
      {count > 0 ? (
        <p>
          Admin sudah dibuat. Silakan <Link href="/login">masuk</Link>.
        </p>
      ) : (
        <>
          <p className="muted">
            Halaman ini cuma bisa dipakai sekali, untuk membuat akun admin pertama.
          </p>
          <SetupForm />
        </>
      )}
    </div>
  );
}
