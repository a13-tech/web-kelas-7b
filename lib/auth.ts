import "server-only";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sql } from "./db";
import type { Role } from "./roles";

const COOKIE = "kelas_session";
// Huruf yang gampang dibaca (tanpa 0/O, 1/I/L) supaya token tidak salah ketik.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export type Member = {
  id: number;
  name: string;
  role: Role;
  mapel: string | null;
  bio: string | null;
  photo_url: string | null;
};

export function generateToken() {
  const part = () =>
    Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `7B-${part()}-${part()}`;
}

export function normalizeToken(t: string) {
  return t.trim().toUpperCase().replace(/\s+/g, "");
}

export function hashToken(token: string) {
  return createHash("sha256").update(normalizeToken(token)).digest("hex");
}

export async function getCurrentMember(): Promise<Member | null> {
  const sid = (await cookies()).get(COOKIE)?.value;
  if (!sid) return null;
  const db = await sql();
  const rows = await db<Member[]>`
    SELECT m.id, m.name, m.role, m.mapel, m.bio, m.photo_url
    FROM sessions s JOIN members m ON m.id = s.member_id
    WHERE s.id = ${sid}`;
  return rows[0] ?? null;
}

/** Wajib login. Kalau belum, lempar ke halaman login. */
export async function requireMember(): Promise<Member> {
  const m = await getCurrentMember();
  if (!m) redirect("/login");
  return m;
}

/** Wajib login dan punya izin tertentu. */
export async function requirePermission(check: (r: Role) => boolean) {
  const m = await requireMember();
  if (!check(m.role)) redirect("/?error=akses");
  return m;
}

export async function loginWithToken(token: string): Promise<boolean> {
  const db = await sql();
  const rows = await db<{ id: number }[]>`
    SELECT id FROM members WHERE token_hash = ${hashToken(token)}`;
  if (!rows[0]) return false;
  const sid = randomBytes(32).toString("hex");
  await db`INSERT INTO sessions (id, member_id) VALUES (${sid}, ${rows[0].id})`;
  (await cookies()).set(COOKIE, sid, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90, // 90 hari
  });
  return true;
}

export async function logout() {
  const store = await cookies();
  const sid = store.get(COOKIE)?.value;
  if (sid) {
    const db = await sql();
    await db`DELETE FROM sessions WHERE id = ${sid}`;
  }
  store.delete(COOKIE);
}
