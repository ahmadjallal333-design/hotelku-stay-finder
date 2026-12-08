import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Coffee, ShieldCheck, Sparkles, Wifi } from "lucide-react";

import hero from "@/assets/hero.jpg";
import { SearchForm } from "@/components/search-form";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/hotel";
import { useHotel } from "@/lib/hotel-store";
import { FOTO_KAMAR } from "@/lib/room-images";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Hotelku — Reservasi Kamar Hotel" },
      {
        name: "description",
        content:
          "Cari kamar Standard, Deluxe, atau Suite di Hotelku berdasarkan tanggal menginap dan jumlah tamu, lalu pesan langsung.",
      },
      { property: "og:title", content: "Hotelku — Reservasi Kamar Hotel" },
      {
        property: "og:description",
        content: "Cari kamar berdasarkan tanggal menginap dan jumlah tamu, lalu pesan langsung.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Beranda,
});

const KEUNGGULAN = [
  { ikon: Sparkles, judul: "Pesan dalam hitungan menit", isi: "Pilih tanggal, pilih kamar, isi data. Selesai." },
  { ikon: ShieldCheck, judul: "Kode booking langsung", isi: "Simpan kodenya untuk mengecek status kapan saja." },
  { ikon: Coffee, judul: "Sarapan termasuk", isi: "Setiap kamar sudah termasuk sarapan pagi." },
  { ikon: Wifi, judul: "Wi-Fi di semua kamar", isi: "Koneksi gratis selama Anda menginap." },
];

function Beranda() {
  const { kamar } = useHotel();

  return (
    <>
      <section className="relative isolate">
        <img
          src={hero}
          alt=""
          fetchPriority="high"
          width={1792}
          height={1008}
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-primary/85 via-primary/45 to-primary/20" />
        <div className="mx-auto flex min-h-[560px] max-w-6xl flex-col justify-end px-4 pb-32 pt-24 text-primary-foreground">
          <p className="mb-4 w-fit rounded-full bg-gold px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-foreground">
            Selamat datang di Hotelku
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold leading-tight sm:text-6xl">
            Menginap tenang, pesan tanpa repot.
          </h1>
          <p className="mt-4 max-w-xl text-base text-primary-foreground/90 sm:text-lg">
            Tentukan tanggal menginap dan jumlah tamu, lalu lihat kamar yang tersedia untuk Anda.
          </p>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-20 max-w-6xl px-4">
        <SearchForm />
      </div>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold">Pilihan kamar</h2>
            <p className="mt-1 text-muted-foreground">Tiga tipe kamar untuk setiap kebutuhan.</p>
          </div>
          <Button asChild variant="ghost">
            <Link to="/kamar">
              Lihat semua kamar
              <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {kamar.slice(0, 3).map((k) => (
            <Link
              key={k.id}
              to="/kamar"
              className="group overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-soft"
            >
              <div className="aspect-4/3 overflow-hidden">
                <img
                  src={FOTO_KAMAR[k.tipe]}
                  alt={`Foto ${k.nama}`}
                  loading="lazy"
                  width={1200}
                  height={900}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {k.tipe}
                </p>
                <h3 className="mt-1 text-xl font-semibold">{k.nama}</h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  Mulai{" "}
                  <span className="text-base font-bold text-foreground">{formatRupiah(k.harga)}</span>{" "}
                  / malam
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t bg-secondary/50">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {KEUNGGULAN.map(({ ikon: Ikon, judul, isi }) => (
            <div key={judul}>
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Ikon className="size-5" />
              </span>
              <p className="mt-4 font-semibold">{judul}</p>
              <p className="mt-1 text-sm text-muted-foreground">{isi}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
