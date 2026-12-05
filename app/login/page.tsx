import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCurrentMember()) redirect("/");
  return (
    <div className="center-card">
      <div className="page-head center" style={{ paddingBottom: "1.5rem" }}>
        <span className="label">Khusus anggota 7B</span>
        <h1 className="title">Masuk <em>dulu.</em></h1>
        <p className="lead">Pakai token yang kamu dapat dari admin kelas.</p>
      </div>
      <div className="card glow">
      <LoginForm />
      </div>
      <p className="mono muted" style={{ marginTop: "1rem", fontSize: ".72rem", textAlign: "center" }}>
        Belum punya token? Minta ke admin. Admin baru? <Link href="/setup">Setup awal</Link>
      </p>
    </div>
  );
}
