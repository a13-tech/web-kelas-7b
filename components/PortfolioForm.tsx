import { addPortfolioAction } from "@/app/actions";

export default function PortfolioForm({ scope }: { scope: "kelas" | "pribadi" }) {
  return (
    <details className="card">
      <summary>Tambah karya {scope === "kelas" ? "kelas" : "ke portofolio saya"}</summary>
      <form action={addPortfolioAction} className="stack">
        <input type="hidden" name="scope" value={scope} />
        <label>
          Judul
          <input name="title" required maxLength={150} placeholder="Contoh: Juara 2 Lomba Kebersihan Kelas" />
        </label>
        <label>
          Deskripsi
          <textarea name="description" maxLength={3000} placeholder="Ceritakan singkat tentang karya/prestasi ini" />
        </label>
        <div className="row">
          <label>
            Link (opsional)
            <input name="link_url" type="url" placeholder="https://..." />
          </label>
          <label>
            Link gambar (opsional)
            <input name="image_url" type="url" placeholder="https://.../foto.jpg" />
          </label>
          <label>
            Tanggal
            <input name="date" type="date" />
          </label>
        </div>
        <div><button>Simpan karya</button></div>
      </form>
    </details>
  );
}
