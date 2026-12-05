"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import {
  generateToken,
  getCurrentMember,
  hashToken,
  loginWithToken,
  logout,
  requireMember,
  requirePermission,
} from "@/lib/auth";
import { can, isRole } from "@/lib/roles";
import { safeUrl, str } from "@/lib/format";
import { LEVELS, RANKS } from "@/lib/prestasi";

/* ---------- Login / logout ---------- */

export type LoginState = { error?: string };

export async function loginAction(_: LoginState, form: FormData): Promise<LoginState> {
  const token = str(form.get("token"), 50);
  if (!token) return { error: "Masukkan token dulu." };
  const ok = await loginWithToken(token);
  if (!ok) return { error: "Token tidak dikenal. Cek lagi atau minta ke admin." };
  redirect("/");
}

export async function logoutAction() {
  await logout();
  redirect("/login");
}

/* ---------- Setup admin pertama ---------- */

export type TokenState = { error?: string; token?: string; name?: string };

export async function setupAction(_: TokenState, form: FormData): Promise<TokenState> {
  const db = await sql();
  const [{ count }] = await db<{ count: number }[]>`SELECT count(*)::int AS count FROM members`;
  if (count > 0) return { error: "Admin sudah dibuat. Silakan login." };
  const name = str(form.get("name"), 80);
  if (!name) return { error: "Nama wajib diisi." };
  const token = generateToken();
  await db`INSERT INTO members (name, role, token_hash) VALUES (${name}, 'admin', ${hashToken(token)})`;
  return { token, name };
}

/* ---------- Admin: kelola anggota ---------- */

export async function addMemberAction(_: TokenState, form: FormData): Promise<TokenState> {
  await requirePermission(can.manageMembers);
  const name = str(form.get("name"), 80);
  const role = form.get("role");
  const mapel = str(form.get("mapel"), 60) || null;
  if (!name) return { error: "Nama wajib diisi." };
  if (!isRole(role)) return { error: "Peran tidak valid." };
  const token = generateToken();
  const db = await sql();
  await db`INSERT INTO members (name, role, mapel, token_hash)
           VALUES (${name}, ${role}, ${mapel}, ${hashToken(token)})`;
  revalidatePath("/admin");
  return { token, name };
}

export async function resetTokenAction(_: TokenState, form: FormData): Promise<TokenState> {
  await requirePermission(can.manageMembers);
  const id = Number(form.get("id"));
  const token = generateToken();
  const db = await sql();
  const rows = await db<{ name: string }[]>`
    UPDATE members SET token_hash = ${hashToken(token)} WHERE id = ${id} RETURNING name`;
  if (!rows[0]) return { error: "Anggota tidak ditemukan." };
  // Token lama langsung tidak berlaku: hapus semua sesi login anggota ini.
  await db`DELETE FROM sessions WHERE member_id = ${id}`;
  return { token, name: rows[0].name };
}

export async function updateMemberAction(form: FormData) {
  const me = await requirePermission(can.manageMembers);
  const id = Number(form.get("id"));
  const role = form.get("role");
  const mapel = str(form.get("mapel"), 60) || null;
  const name = str(form.get("name"), 80);
  if (!isRole(role) || !name) return;
  if (id === me.id && role !== "admin") return; // jangan sampai admin mengunci dirinya sendiri
  const db = await sql();
  await db`UPDATE members SET name = ${name}, role = ${role}, mapel = ${mapel} WHERE id = ${id}`;
  revalidatePath("/admin");
}

export async function deleteMemberAction(form: FormData) {
  const me = await requirePermission(can.manageMembers);
  const id = Number(form.get("id"));
  if (id === me.id) return;
  const db = await sql();
  await db`DELETE FROM members WHERE id = ${id}`;
  revalidatePath("/admin");
}

/* ---------- Tugas ---------- */

export async function addTaskAction(form: FormData) {
  const me = await requirePermission(can.writeTasks);
  const title = str(form.get("title"), 150);
  // Koordinator otomatis memakai mapelnya sendiri kalau kolom mapel dikosongkan.
  const mapel = str(form.get("mapel"), 60) || me.mapel || "Umum";
  const description = str(form.get("description"), 3000) || null;
  const deadline = str(form.get("deadline"), 10) || null;
  if (!title) return;
  const db = await sql();
  await db`INSERT INTO tasks (title, mapel, description, deadline, created_by)
           VALUES (${title}, ${mapel}, ${description}, ${deadline}, ${me.id})`;
  revalidatePath("/tugas");
  revalidatePath("/");
}

export async function deleteTaskAction(form: FormData) {
  const me = await requirePermission(can.writeTasks);
  const id = Number(form.get("id"));
  const db = await sql();
  // Admin & sekretaris boleh hapus semua; koordinator hanya tugas yang ia tulis.
  if (me.role === "admin" || me.role === "sekretaris") {
    await db`DELETE FROM tasks WHERE id = ${id}`;
  } else {
    await db`DELETE FROM tasks WHERE id = ${id} AND created_by = ${me.id}`;
  }
  revalidatePath("/tugas");
  revalidatePath("/");
}

/* ---------- Kas ---------- */

export async function addKasAction(form: FormData) {
  const me = await requirePermission(can.writeKas);
  const kind = form.get("kind");
  const amount = Math.round(Number(String(form.get("amount") ?? "").replace(/[^\d]/g, "")));
  const description = str(form.get("description"), 300);
  const date = str(form.get("date"), 10) || null;
  const memberId = Number(form.get("member_id")) || null;
  if ((kind !== "masuk" && kind !== "keluar") || !amount || amount <= 0 || !description) return;
  const db = await sql();
  await db`INSERT INTO kas (kind, amount, description, date, member_id, created_by)
           VALUES (${kind}, ${amount}, ${description}, COALESCE(${date}::date, CURRENT_DATE),
                   ${memberId}, ${me.id})`;
  revalidatePath("/kas");
  revalidatePath("/");
}

export async function deleteKasAction(form: FormData) {
  await requirePermission(can.writeKas);
  const id = Number(form.get("id"));
  const db = await sql();
  await db`DELETE FROM kas WHERE id = ${id}`;
  revalidatePath("/kas");
  revalidatePath("/");
}

/* ---------- Portofolio ---------- */

export async function updateProfileAction(form: FormData) {
  const me = await requireMember();
  const bio = str(form.get("bio"), 1000) || null;
  const photo = safeUrl(form.get("photo_url"));
  const db = await sql();
  await db`UPDATE members SET bio = ${bio}, photo_url = ${photo} WHERE id = ${me.id}`;
  revalidatePath("/profil");
  revalidatePath(`/portofolio/${me.id}`);
  revalidatePath("/portofolio");
}

export async function addPortfolioAction(form: FormData) {
  const me = await requireMember();
  // scope: "kelas" (milik kelas), "pribadi" (milik sendiri), "murid" (admin/sekretaris
  // mencatat untuk murid lain, misalnya prestasi yang diumumkan guru).
  const scope = form.get("scope");
  const kind = form.get("kind") === "prestasi" ? "prestasi" : "karya";
  let owner: number | null = me.id;
  if (scope === "kelas") {
    if (!can.writeClassPortfolio(me.role)) return;
    owner = null;
  } else if (scope === "murid") {
    if (!can.writeClassPortfolio(me.role)) return;
    const target = Number(form.get("member_id"));
    owner = target > 0 ? target : null; // kosong = prestasi kelas
  }
  const title = str(form.get("title"), 150);
  if (!title) return;
  const description = str(form.get("description"), 3000) || null;
  const link = safeUrl(form.get("link_url"));
  const image = safeUrl(form.get("image_url"));
  const date = str(form.get("date"), 10) || null;
  const rankIn = str(form.get("rank"), 40);
  const levelIn = str(form.get("level"), 40);
  const rank = kind === "prestasi" && (RANKS as readonly string[]).includes(rankIn) ? rankIn : null;
  const level = kind === "prestasi" && (LEVELS as readonly string[]).includes(levelIn) ? levelIn : null;
  const db = await sql();
  await db`INSERT INTO portfolio_items (member_id, kind, title, description, rank, level, link_url, image_url, date, created_by)
           VALUES (${owner}, ${kind}, ${title}, ${description}, ${rank}, ${level}, ${link}, ${image}, ${date}, ${me.id})`;
  revalidatePath("/", "layout");
}

export async function deletePortfolioAction(form: FormData) {
  const me = await getCurrentMember();
  if (!me) redirect("/login");
  const id = Number(form.get("id"));
  const db = await sql();
  const rows = await db<{ member_id: number | null }[]>`
    SELECT member_id FROM portfolio_items WHERE id = ${id}`;
  const item = rows[0];
  if (!item) return;
  const allowed =
    can.writeClassPortfolio(me.role) || item.member_id === me.id;
  if (!allowed) return;
  await db`DELETE FROM portfolio_items WHERE id = ${id}`;
  revalidatePath("/", "layout");
}
