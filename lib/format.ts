export function rupiah(n: number | bigint | string) {
  const v = typeof n === "number" ? n : Number(n);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(v);
}

export function tanggal(d: Date | string | null | undefined) {
  if (!d) return "-";
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** Selisih hari dari hari ini (zona WIB) ke tanggal deadline. */
export function sisaHari(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  const now = new Date(Date.now() + 7 * 3600 * 1000); // WIB
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const target = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return Math.round((target - today) / 86400000);
}

/** Hanya izinkan link http/https supaya tidak bisa disisipi javascript: */
export function safeUrl(u: FormDataEntryValue | null): string | null {
  const s = typeof u === "string" ? u.trim() : "";
  if (!s) return null;
  try {
    const url = new URL(s);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function str(v: FormDataEntryValue | null, max = 2000): string {
  return (typeof v === "string" ? v.trim() : "").slice(0, max);
}
