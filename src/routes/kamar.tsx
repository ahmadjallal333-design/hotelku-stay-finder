import { createFileRoute, Link } from "@tanstack/react-router";
import { BedDouble, Check, Users } from "lucide-react";

import { SearchForm } from "@/components/search-form";
import { Button } from "@/components/ui/button";
import {
  bacaPencarian,
  formatRupiah,
  formatTanggal,
  hitungMalam,
  sisaUnit,
  type Kamar,
  type PencarianKamar,
} from "@/lib/hotel";
import { useHotel } from "@/lib/hotel-store";
import { FOTO_KAMAR } from "@/lib/room-images";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/kamar")({
  validateSearch: (search: Record<string, unknown>): PencarianKamar => bacaPencarian(search),
  head: () => ({
    meta: [
      { title: "Daftar Kamar — Hotelku" },
      {
        name: "description",
        content:
          "Lihat kamar Standard, Deluxe, dan Suite di Hotelku: foto, fasilitas, harga per malam, dan ketersediaan.",
      },
      { property: "og:title", content: "Daftar Kamar — Hotelku" },
      {
        property: "og:description",
        content: "Foto, fasilitas, harga per malam, dan ketersediaan setiap tipe kamar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DaftarKamar,
});

interface Ketersediaan {
  bisaDipesan: boolean;
  label: string;
}

function DaftarKamar() {
  const cari = Route.useSearch();
  const { kamar, reservasi } = useHotel();
  const malam = cari.checkin && cari.checkout ? hitungMalam(cari.checkin, cari.checkout) : 0;

  function ketersediaan(k: Kamar): Ketersediaan {
    if (k.status !== "Tersedia") return { bisaDipesan: false, label: "Tidak Tersedia" };
    if (cari.tamu && cari.tamu > k.kapasitas) {
      return { bisaDipesan: false, label: `Maks. ${k.kapasitas} tamu` };
    }
    if (malam > 0 && cari.checkin && cari.checkout) {
      const sisa = sisaUnit(k, reservasi, cari.checkin, cari.checkout);
      return sisa > 0
        ? { bisaDipesan: true, label: `Tersedia · sisa ${sisa} kamar` }
        : { bisaDipesan: false, label: "Penuh di tanggal ini" };
    }
    return { bisaDipesan: true, label: "Tersedia" };
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl font-semibold">Daftar kamar</h1>
      <p className="mt-2 text-muted-foreground">
        {malam > 0 && cari.checkin && cari.checkout
          ? `Ketersediaan untuk ${formatTanggal(cari.checkin, "d MMM yyyy")} – ${formatTanggal(cari.checkout, "d MMM yyyy")} (${malam} malam), ${cari.tamu ?? 2} tamu.`
          : "Pilih tanggal menginap untuk melihat ketersediaan dan total biaya."}
      </p>

      <SearchForm
        key={`${cari.checkin ?? ""}-${cari.checkout ?? ""}-${cari.tamu ?? ""}`}
        awal={cari}
        className="mt-6"
      />

      <div className="mt-8 grid gap-6">
        {kamar.length === 0 && (
          <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
            Belum ada kamar yang didaftarkan.
          </p>
        )}
        {kamar.map((k) => {
          const info = ketersediaan(k);
          return (
            <article
              key={k.id}
              className="grid overflow-hidden rounded-2xl border bg-card md:grid-cols-[320px_minmax(0,1fr)]"
            >
              <div className="aspect-4/3 md:aspect-auto md:h-full">
                <img
                  src={FOTO_KAMAR[k.tipe]}
                  alt={`Foto ${k.nama}`}
                  loading="lazy"
                  width={1200}
                  height={900}
                  className="size-full object-cover"
                />
              </div>
              <div className="grid gap-5 p-6 lg:grid-cols-[minmax(0,1fr)_220px]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
                      {k.tipe}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-semibold",
                        info.bisaDipesan
                          ? "bg-success-soft text-success"
                          : "bg-danger-soft text-destructive",
                      )}
                    >
                      {info.label}
                    </span>
                  </div>
                  <h2 className="mt-3 text-2xl font-semibold">{k.nama}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{k.deskripsi}</p>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-4" /> Hingga {k.kapasitas} tamu
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BedDouble className="size-4" /> {k.jumlahUnit} kamar
                    </span>
                  </div>
                  <ul className="mt-4 grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-2">
                    {k.fasilitas.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="size-4 shrink-0 text-success" />
                        <span className="min-w-0">{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col justify-between gap-4 border-t pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                  <div>
                    <p className="text-2xl font-bold">{formatRupiah(k.harga)}</p>
                    <p className="text-sm text-muted-foreground">per malam</p>
                    {malam > 0 && (
                      <p className="mt-2 text-sm">
                        Total {malam} malam:{" "}
                        <span className="font-semibold">{formatRupiah(k.harga * malam)}</span>
                      </p>
                    )}
                  </div>
                  {info.bisaDipesan ? (
                    <Button asChild size="lg">
                      <Link to="/reservasi/$kamarId" params={{ kamarId: k.id }} search={cari}>
                        Pesan Sekarang
                      </Link>
                    </Button>
                  ) : (
                    <Button size="lg" disabled>
                      Tidak bisa dipesan
                    </Button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
