import { createFileRoute, Link, useHydrated, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";

import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatRupiah, formatTanggal, hitungMalam, type Reservasi } from "@/lib/hotel";
import { useHotel } from "@/lib/hotel-store";

export const Route = createFileRoute("/cek-booking")({
  validateSearch: (search: Record<string, unknown>): { kode?: string } => {
    const kode = search["kode"];
    return typeof kode === "string" && kode.trim() ? { kode: kode.trim().toUpperCase() } : {};
  },
  head: () => ({
    meta: [
      { title: "Cek Booking — Hotelku" },
      {
        name: "description",
        content: "Masukkan kode booking untuk melihat detail dan status reservasi Anda di Hotelku.",
      },
      { property: "og:title", content: "Cek Booking — Hotelku" },
      {
        property: "og:description",
        content: "Lihat detail dan status reservasi Anda dengan kode booking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CekBooking,
});

function CekBooking() {
  const { kode } = Route.useSearch();
  const navigate = useNavigate();
  const hydrated = useHydrated();
  const { reservasi } = useHotel();
  const [masukan, setMasukan] = useState(kode ?? "");
  const hasil = kode ? reservasi.find((r) => r.kode === kode) : undefined;

  function kirim(e: FormEvent) {
    e.preventDefault();
    const bersih = masukan.trim().toUpperCase();
    void navigate({ to: "/cek-booking", search: bersih ? { kode: bersih } : {} });
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-4xl font-semibold">Cek booking</h1>
      <p className="mt-2 text-muted-foreground">
        Masukkan kode booking untuk melihat detail dan status reservasi Anda.
      </p>

      <form onSubmit={kirim} className="mt-6 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="grid gap-1.5">
          <Label htmlFor="kode">Kode booking</Label>
          <Input
            id="kode"
            value={masukan}
            onChange={(e) => setMasukan(e.target.value)}
            placeholder="HTL-XXXXXX"
            maxLength={20}
            className="h-11 bg-card font-mono uppercase"
          />
        </div>
        <Button type="submit" size="lg" className="h-11">
          <Search />
          Cek Status
        </Button>
      </form>

      <div className="mt-8">
        {hasil ? (
          <Struk r={hasil} />
        ) : kode && hydrated ? (
          <div className="rounded-2xl border border-dashed p-10 text-center">
            <p className="font-semibold">Kode booking “{kode}” tidak ditemukan.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Periksa kembali kodenya. Reservasi tersimpan di peramban tempat pemesanan dibuat.
            </p>
          </div>
        ) : !kode ? (
          <RiwayatSingkat daftar={reservasi} />
        ) : null}
      </div>
    </div>
  );
}

function RiwayatSingkat({ daftar }: { daftar: Reservasi[] }) {
  if (daftar.length === 0) return null;
  return (
    <div>
      <h2 className="text-xl font-semibold">Reservasi di perangkat ini</h2>
      <ul className="mt-3 grid gap-2">
        {daftar.slice(0, 5).map((r) => (
          <li key={r.kode}>
            <Link
              to="/cek-booking"
              search={{ kode: r.kode }}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-card px-4 py-3 hover:bg-accent"
            >
              <span className="min-w-0">
                <span className="block font-mono font-semibold">{r.kode}</span>
                <span className="block truncate text-sm text-muted-foreground">
                  {r.namaKamar} · {formatTanggal(r.checkIn, "d MMM yyyy")}
                </span>
              </span>
              <StatusBadge status={r.status} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Struk({ r }: { r: Reservasi }) {
  const malam = hitungMalam(r.checkIn, r.checkOut);
  return (
    <article className="overflow-hidden rounded-2xl border bg-card shadow-soft" aria-label="Struk reservasi">
      <header className="flex flex-wrap items-start justify-between gap-4 bg-primary px-6 py-5 text-primary-foreground">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/75">
            Kode booking
          </p>
          <p className="mt-1 font-mono text-3xl font-bold tracking-wider" data-testid="kode-booking">
            {r.kode}
          </p>
        </div>
        <StatusBadge status={r.status} className="mt-1" />
      </header>
      <div className="grid gap-6 p-6 sm:grid-cols-2">
        <Bagian judul="Tamu">
          <Butir label="Nama" nilai={r.nama} />
          <Butir label="Email" nilai={r.email} />
          <Butir label="Nomor HP" nilai={r.hp} />
        </Bagian>
        <Bagian judul="Menginap">
          <Butir label="Kamar" nilai={`${r.namaKamar} (${r.tipeKamar})`} />
          <Butir label="Check-in" nilai={formatTanggal(r.checkIn)} />
          <Butir label="Check-out" nilai={formatTanggal(r.checkOut)} />
          <Butir label="Jumlah tamu" nilai={`${r.jumlahTamu} tamu`} />
        </Bagian>
      </div>
      <div className="border-t border-dashed px-6 py-5">
        <dl className="grid gap-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">
              {formatRupiah(r.hargaPerMalam)} × {malam} malam
            </dt>
            <dd className="font-medium">{formatRupiah(r.total)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Metode pembayaran</dt>
            <dd className="font-medium">{r.metodePembayaran}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Dipesan pada</dt>
            <dd className="font-medium">{formatTanggal(r.dibuatPada.slice(0, 10), "d MMM yyyy")}</dd>
          </div>
        </dl>
        <div className="mt-4 flex items-baseline justify-between rounded-xl bg-secondary px-4 py-3">
          <span className="font-semibold">Total biaya</span>
          <span className="text-2xl font-bold">{formatRupiah(r.total)}</span>
        </div>
        {r.status === "Menunggu Konfirmasi" && (
          <p className="mt-4 text-sm text-muted-foreground">
            Reservasi Anda sedang menunggu konfirmasi dari pihak hotel. Simpan kode booking ini.
          </p>
        )}
      </div>
    </article>
  );
}

function Bagian({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground font-sans">
        {judul}
      </h2>
      <dl className="mt-3 grid gap-2.5 text-sm">{children}</dl>
    </section>
  );
}

function Butir({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="break-words font-medium">{nilai}</dd>
    </div>
  );
}
