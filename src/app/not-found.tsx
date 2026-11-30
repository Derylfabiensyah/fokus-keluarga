import { ErrorStateCard } from '@/components/ErrorStateCard';

export default function NotFoundPage() {
  return (
    <ErrorStateCard
      badgeLabel="Error 404"
      badgeVariant="indigo"
      title="Halaman tidak ditemukan"
      description="Alamat yang kamu buka mungkin salah ketik atau sudah pindah. Yuk kembali ke beranda untuk lanjut fokus."
      primaryLabel="Kembali ke Beranda"
      primaryHref="/"
      secondaryLabel="Masuk"
      secondaryHref="/login"
    />
  );
}
