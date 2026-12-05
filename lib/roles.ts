export const ROLES = {
  admin: "Admin",
  bendahara: "Bendahara",
  sekretaris: "Sekretaris",
  koordinator: "Koordinator Mapel",
  anggota: "Anggota",
} as const;

export type Role = keyof typeof ROLES;

export function isRole(v: unknown): v is Role {
  return typeof v === "string" && v in ROLES;
}

export const can = {
  manageMembers: (r: Role) => r === "admin",
  writeTasks: (r: Role) =>
    r === "admin" || r === "sekretaris" || r === "koordinator",
  writeKas: (r: Role) => r === "admin" || r === "bendahara",
  writeClassPortfolio: (r: Role) => r === "admin" || r === "sekretaris",
};
