import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCurrentMember()) redirect("/");
  return (
    <div className="card center-card">
      <h1>Masuk</h1>
      <p className="muted">Pakai token yang kamu dapat dari admin kelas.</p>
      <LoginForm />
      <p className="small muted" style={{ marginTop: "1rem" }}>
        Belum punya token? Minta ke admin. Admin baru? <Link href="/setup">Setup awal</Link>
      </p>
    </div>
  );
}
