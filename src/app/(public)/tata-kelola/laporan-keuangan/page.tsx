import { permanentRedirect } from "next/navigation";

export default function LegacyLaporanKeuanganRedirect() {
  permanentRedirect("/tata-kelola/laporan-perusahaan");
}
