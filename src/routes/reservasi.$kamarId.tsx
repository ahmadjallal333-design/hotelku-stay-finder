import { createFileRoute, Link, useHydrated, useNavigate } from "@tanstack/react-router";
import { addDays } from "date-fns";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { DateField } from "@/components/date-field";
import { GuestSelect } from "@/components/guest-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  METODE_PEMBAYARAN,
  bacaPencarian,
  dariIso,
  formatRupiah,
  formatTanggal,
  hitungMalam,
  keIso,
  sisaUnit,
  type PencarianKamar,
} from "@/lib/hotel";
import { buatReservasi, useHotel } from "@/lib/hotel-store";
import { FOTO_KAMAR } from "@/lib/room-images";

export const Route = createFileRoute("/reservasi/$kamarId")({
  validateSearch: (search: Record<string, unknown>): PencarianKamar => bacaPencarian(search),
  head: () => ({
    meta: [
      { title: "Formulir Reservasi — Hotelku" },
      { name: "description", content: "Lengkapi data tamu dan pembayaran untuk memesan kamar di Hotelku." },
      { property: "og:title", content: "Formulir Reservasi — Hotelku" },
      { property: "og:description", content: "Lengkapi data tamu dan pembayaran untuk memesan kamar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FormulirReservasi,
});

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POLA_HP = /^(\+62|62|0)8\d{7,12}$/;

type Galat = Partial<Record<"tanggal" | "nama" | "email" | "hp", string>>;

function FormulirReservasi() {
  const { kamarId } = Route.useParams();
  const cari = Route.useSearch();
  const navigate = useNavigate();
  const hydrated = useHydrated();
  const { kamar: semuaKamar, reservasi } = useHotel();
  const kamar = semuaKamar.find((k) => k.id === kamarId);

  const [checkIn, setCheckIn] = useState<Date | undefined>(() => dariIso(cari.checkin));
  const [checkOut, setCheckOut] = useState<Date | undefined>(() => dariIso(cari.checkout));
  const [tamu, setTamu] = useState(cari.tamu ?? 2);
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [hp, setHp] = useState("");
  const [metode, setMetode] = useState<string>(METODE_PEMBAYARAN[0]);
  const [galat, setGalat] = useState<Galat>({});

  if (!kamar) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        {hydrated ? (
          <>
            <h1 className="text-3xl font-semibold">Kamar tidak ditemukan</h1>
            <p className="mt-2 text-muted-foreground">Kamar ini mungkin sudah dihapus.</p>
            <Button asChild className="mt-6">
              <Link to="/kamar">Lihat daftar kamar</Link>
            </Button>
          </>
        ) : (
          <p className="text-muted-foreground">Memuat…</p>
        )}
      </div>
    );
  }

  const isoIn = checkIn ? keIso(checkIn) : "";
  const isoOut = checkOut ? keIso(checkOut) : "";
  const malam = isoIn && isoOut ? hitungMalam(isoIn, isoOut) : 0;
  const total = kamar.harga * malam;
  const jumlahTamu = Math.min(tamu, kamar.kapasitas);
  const penuh = malam > 0 && sisaUnit(kamar, reservasi, isoIn, isoOut) < 1;

  function hapusGalat(kunci: keyof Galat) {
    setGalat((lama) => {
      if (!lama[kunci]) return lama;
      const { [kunci]: _dibuang, ...sisa } = lama;
      return sisa;
    });
  }

  function pilihCheckIn(tanggal: Date | undefined) {
    setCheckIn(tanggal);
    if (tanggal && checkOut && checkOut <= tanggal) setCheckOut(addDays(tanggal, 1));
  }

  function kirim(e: FormEvent) {
    e.preventDefault();
    if (!kamar) return;
    const g: Galat = {};
    if (malam < 1) g.tanggal = "Pilih tanggal check-in dan check-out.";
    if (nama.trim().length < 3) g.nama = "Isi nama lengkap Anda.";
    if (!POLA_EMAIL.test(email.trim())) g.email = "Format email tidak valid.";
    if (!POLA_HP.test(hp.replace(/[\s-]/g, ""))) g.hp = "Isi nomor HP yang valid, mis. 081234567890.";
    setGalat(g);
    if (Object.keys(g).length > 0) return;

    const hasil = buatReservasi({
      kamarId: kamar.id,
      checkIn: isoIn,
      checkOut: isoOut,
      jumlahTamu,
      nama: nama.trim(),
      email: email.trim(),
      hp: hp.replace(/[\s-]/g, ""),
      metodePembayaran: metode,
    });
    if (!hasil.ok) {
      toast.error(hasil.pesan);
      return;
    }
    toast.success("Reservasi berhasil dibuat.");
    void navigate({ to: "/cek-booking", search: { kode: hasil.kode } });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/kamar" search={cari} className="text-sm font-medium text-muted-foreground hover:text-foreground">
        ← Kembali ke daftar kamar
      </Link>
      <h1 className="mt-3 text-4xl font-semibold">Formulir reservasi</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <form onSubmit={kirim} noValidate className="grid gap-8">
          <section className="rounded-2xl border bg-card p-6">
            <h2 className="text-xl font-semibold">Detail menginap</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <DateField label="Check-in" value={checkIn} onChange={pilihCheckIn} />
              <DateField
                label="Check-out"
                value={checkOut}
                onChange={setCheckOut}
                min={checkIn ? addDays(checkIn, 1) : undefined}
              />
              <GuestSelect value={jumlahTamu} onChange={setTamu} maks={kamar.kapasitas} />
            </div>
            {galat.tanggal && malam < 1 && (
              <p className="mt-2 text-sm text-destructive">{galat.tanggal}</p>
            )}
            {penuh && (
              <p className="mt-2 text-sm text-destructive">
                Kamar ini penuh pada tanggal tersebut. Silakan pilih tanggal lain.
              </p>
            )}
          </section>

          <section className="rounded-2xl border bg-card p-6">
            <h2 className="text-xl font-semibold">Data tamu</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5 sm:col-span-2">
                <Label htmlFor="nama">Nama lengkap</Label>
                <Input
                  id="nama"
                  value={nama}
                  onChange={(e) => {
                    setNama(e.target.value);
                    hapusGalat("nama");
                  }}
                  autoComplete="name"
                  maxLength={100}
                  aria-invalid={!!galat.nama}
                />
                {galat.nama && <p className="text-sm text-destructive">{galat.nama}</p>}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    hapusGalat("email");
                  }}
                  autoComplete="email"
                  maxLength={150}
                  aria-invalid={!!galat.email}
                />
                {galat.email && <p className="text-sm text-destructive">{galat.email}</p>}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="hp">Nomor HP</Label>
                <Input
                  id="hp"
                  type="tel"
                  inputMode="tel"
                  placeholder="081234567890"
                  value={hp}
                  onChange={(e) => {
                    setHp(e.target.value);
                    hapusGalat("hp");
                  }}
                  autoComplete="tel"
                  maxLength={20}
                  aria-invalid={!!galat.hp}
                />
                {galat.hp && <p className="text-sm text-destructive">{galat.hp}</p>}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border bg-card p-6">
            <h2 className="text-xl font-semibold">Metode pembayaran</h2>
            <RadioGroup
              value={metode}
              onValueChange={setMetode}
              aria-label="Metode pembayaran"
              className="mt-4 grid gap-3 sm:grid-cols-2"
            >
              {METODE_PEMBAYARAN.map((m) => (
                <Label
                  key={m}
                  htmlFor={`metode-${m}`}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border p-4 font-medium has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent"
                >
                  <RadioGroupItem id={`metode-${m}`} value={m} />
                  {m}
                </Label>
              ))}
            </RadioGroup>
          </section>

          <Button type="submit" size="lg" className="h-12 text-base" disabled={penuh}>
            Konfirmasi Reservasi
          </Button>
        </form>

        <aside className="h-fit overflow-hidden rounded-2xl border bg-card lg:sticky lg:top-24">
          <img
            src={FOTO_KAMAR[kamar.tipe]}
            alt={`Foto ${kamar.nama}`}
            width={1200}
            height={900}
            className="aspect-16/9 w-full object-cover"
          />
          <div className="p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Ringkasan biaya
            </p>
            <h2 className="mt-1 text-2xl font-semibold">{kamar.nama}</h2>
            <dl className="mt-5 grid gap-3 text-sm">
              <Baris label="Check-in" nilai={isoIn ? formatTanggal(isoIn, "EEE, d MMM yyyy") : "—"} />
              <Baris label="Check-out" nilai={isoOut ? formatTanggal(isoOut, "EEE, d MMM yyyy") : "—"} />
              <Baris label="Jumlah tamu" nilai={`${jumlahTamu} tamu`} />
              <Baris label="Metode pembayaran" nilai={metode} />
              <div className="my-1 border-t" />
              <Baris
                label={`${formatRupiah(kamar.harga)} × ${malam} malam`}
                nilai={formatRupiah(total)}
              />
            </dl>
            <div className="mt-5 flex items-baseline justify-between rounded-xl bg-secondary px-4 py-3">
              <span className="font-semibold">Total biaya</span>
              <span className="text-2xl font-bold" data-testid="total-biaya">
                {formatRupiah(total)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Baris({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{nilai}</dd>
    </div>
  );
}
