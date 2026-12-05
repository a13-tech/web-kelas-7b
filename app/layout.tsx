import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { getCurrentMember } from "@/lib/auth";
import { can } from "@/lib/roles";
import { logoutAction } from "./actions";
import NavLinks from "@/components/NavLinks";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
});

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
  const links = [
    ...(me ? [{ href: "/tugas", label: "Tugas" }, { href: "/kas", label: "Kas" }] : []),
    { href: "/prestasi", label: "Prestasi" },
    { href: "/portofolio", label: "Portofolio" },
    ...(me ? [{ href: "/profil", label: "Profil" }] : []),
    ...(me && can.manageMembers(me.role) ? [{ href: "/admin", label: "Admin" }] : []),
  ];
  return (
    <html lang="id" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <div className="bg-glow" aria-hidden />
        <nav className="nav">
          <Link href="/" className="logo">
            <span className="logo-mark">7B</span>
            Kelas 7B
          </Link>
          <NavLinks links={links} />
          <div className="nav-right">
            {me ? (
              <form action={logoutAction}>
                <button className="pill ghost sm">Keluar</button>
              </form>
            ) : (
              <Link className="pill light sm" href="/login">Masuk</Link>
            )}
          </div>
        </nav>
        <main>{children}</main>
        <footer className="foot mono">Kelas 7B · dibuat bareng-bareng, dengan sayang ✦</footer>
      </body>
    </html>
  );
}
