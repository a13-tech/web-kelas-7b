import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getCurrentMember } from "@/lib/auth";
import { can } from "@/lib/roles";
import { logoutAction } from "./actions";

export const metadata: Metadata = {
  title: "Kelas 7B",
  description: "Website kelas 7B: tugas, kas, dan portofolio.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let me = null;
  try {
    me = await getCurrentMember();
  } catch {
    // Database belum siap: halaman tetap tampil, error ditangani di halaman.
  }
  return (
    <html lang="id">
      <body>
        <nav className="nav">
          <div className="nav-inner">
            <Link href="/" className="logo">
              Kelas <span>7B</span>
            </Link>
            {me && <Link className="link" href="/tugas">Tugas</Link>}
            {me && <Link className="link" href="/kas">Kas</Link>}
            <Link className="link" href="/portofolio">Portofolio</Link>
            {me && <Link className="link" href="/profil">Profil saya</Link>}
            {me && can.manageMembers(me.role) && <Link className="link" href="/admin">Admin</Link>}
            {me ? (
              <form action={logoutAction}>
                <button className="link-btn">Keluar</button>
              </form>
            ) : (
              <Link className="link" href="/login">Masuk</Link>
            )}
          </div>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
