import { differenceInCalendarDays, format, isValid, parseISO } from "date-fns";
import { id as localeId } from "date-fns/locale";

export const TIPE_KAMAR = ["Standard", "Deluxe", "Suite"] as const;
export type TipeKamar = (typeof TIPE_KAMAR)[number];

export type StatusKamar = "Tersedia" | "Tidak Tersedia";

export interface Kamar {
  id: string;
  nama: string;
  tipe: TipeKamar;
  deskripsi: string;
  harga: number;
  kapasitas: number;
  jumlahUnit: number;
  fasilitas: string[];
  status: StatusKamar;
}

export type StatusReservasi = "Menunggu Konfirmasi" | "Dikonfirmasi" | "Dibatalkan";

export const METODE_PEMBAYARAN = [
  "Transfer Bank",
  "Kartu Kredit / Debit",
  "E-Wallet (GoPay, OVO, DANA)",
  "Bayar di Hotel",
] as const;

export interface Reservasi {
  kode: string;
  kamarId: string;
  namaKamar: string;
  tipeKamar: TipeKamar;
  hargaPerMalam: number;
  checkIn: string;
  checkOut: string;
  jumlahTamu: number;
  nama: string;
  email: string;
  hp: string;
  metodePembayaran: string;
  total: number;
  status: StatusReservasi;
  dibuatPada: string;
}

export interface PencarianKamar {
  checkin?: string;
  checkout?: string;
  tamu?: number;
}

const POLA_TANGGAL = /^\d{4}-\d{2}-\d{2}$/;

/** Reads the room-search fields from raw URL search params, dropping anything invalid. */
export function bacaPencarian(search: Record<string, unknown>): PencarianKamar {
  const hasil: PencarianKamar = {};
  const checkin = search["checkin"];
  const checkout = search["checkout"];
  const tamu = Number(search["tamu"]);
  if (typeof checkin === "string" && POLA_TANGGAL.test(checkin)) hasil.checkin = checkin;
  if (typeof checkout === "string" && POLA_TANGGAL.test(checkout)) hasil.checkout = checkout;
  if (Number.isInteger(tamu) && tamu > 0) hasil.tamu = tamu;
  return hasil;
}

export function keIso(tanggal: Date): string {
  return format(tanggal, "yyyy-MM-dd");
}

export function dariIso(iso: string | undefined): Date | undefined {
  if (!iso) return undefined;
  const tanggal = parseISO(iso);
  return isValid(tanggal) ? tanggal : undefined;
}

/** Number of nights between two yyyy-MM-dd dates; 0 when the range is invalid. */
export function hitungMalam(checkIn: string, checkOut: string): number {
  const awal = parseISO(checkIn);
  const akhir = parseISO(checkOut);
  if (!isValid(awal) || !isValid(akhir)) return 0;
  return Math.max(0, differenceInCalendarDays(akhir, awal));
}

export function hitungTotal(hargaPerMalam: number, checkIn: string, checkOut: string): number {
  return hargaPerMalam * hitungMalam(checkIn, checkOut);
}

/** Units of a room type still free for the stay; cancelled bookings free their unit. */
export function sisaUnit(
  kamar: Kamar,
  reservasi: Reservasi[],
  checkIn: string,
  checkOut: string,
): number {
  if (kamar.status !== "Tersedia") return 0;
  const terpakai = reservasi.filter(
    (r) =>
      r.kamarId === kamar.id &&
      r.status !== "Dibatalkan" &&
      r.checkIn < checkOut &&
      r.checkOut > checkIn,
  ).length;
  return Math.max(0, kamar.jumlahUnit - terpakai);
}

export function formatRupiah(nilai: number): string {
  return `Rp ${Math.round(nilai)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export function formatTanggal(iso: string, pola = "EEEE, d MMMM yyyy"): string {
  const tanggal = parseISO(iso);
  return isValid(tanggal) ? format(tanggal, pola, { locale: localeId }) : iso;
}

export const KAMAR_AWAL: Kamar[] = [
  {
    id: "standard",
    nama: "Kamar Standard",
    tipe: "Standard",
    deskripsi: "Kamar nyaman dan terang untuk perjalanan singkat, dengan jendela menghadap taman.",
    harga: 650000,
    kapasitas: 2,
    jumlahUnit: 8,
    fasilitas: ["Wi-Fi gratis", "AC", "TV 43 inci", "Sarapan untuk 2 orang", "Kamar mandi shower"],
    status: "Tersedia",
  },
  {
    id: "deluxe",
    nama: "Kamar Deluxe",
    tipe: "Deluxe",
    deskripsi: "Ruang lebih lega dengan balkon pribadi dan pemandangan laut dari tempat tidur.",
    harga: 1150000,
    kapasitas: 3,
    jumlahUnit: 5,
    fasilitas: [
      "Wi-Fi gratis",
      "AC",
      "Balkon pemandangan laut",
      "Sarapan untuk 2 orang",
      "Minibar",
      "Mesin kopi",
    ],
    status: "Tersedia",
  },
  {
    id: "suite",
    nama: "Kamar Suite",
    tipe: "Suite",
    deskripsi: "Suite luas dengan ruang tamu terpisah, bathtub, dan panorama samudra tanpa batas.",
    harga: 2400000,
    kapasitas: 4,
    jumlahUnit: 2,
    fasilitas: [
      "Wi-Fi gratis",
      "AC",
      "Ruang tamu terpisah",
      "Bathtub",
      "Sarapan untuk 4 orang",
      "Antar-jemput bandara",
      "Akses lounge",
    ],
    status: "Tersedia",
  },
];
