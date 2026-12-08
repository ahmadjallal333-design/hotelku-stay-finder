import { useSyncExternalStore } from "react";

import {
  KAMAR_AWAL,
  hitungMalam,
  hitungTotal,
  sisaUnit,
  type Kamar,
  type Reservasi,
  type StatusReservasi,
} from "./hotel";

const KUNCI = "hotel-reservasi:v1";

export interface HotelState {
  kamar: Kamar[];
  reservasi: Reservasi[];
}

const AWAL: HotelState = { kamar: KAMAR_AWAL, reservasi: [] };

let state: HotelState = AWAL;
let dimuat = false;
const pendengar = new Set<() => void>();

function baca(): HotelState {
  try {
    const mentah = window.localStorage.getItem(KUNCI);
    if (!mentah) return AWAL;
    const data = JSON.parse(mentah) as Partial<HotelState>;
    if (Array.isArray(data.kamar) && Array.isArray(data.reservasi)) {
      return { kamar: data.kamar, reservasi: data.reservasi };
    }
  } catch {
    // Unreadable storage falls back to the starting data.
  }
  return AWAL;
}

function ambil(): HotelState {
  if (!dimuat && typeof window !== "undefined") {
    dimuat = true;
    state = baca();
  }
  return state;
}

function kabari() {
  pendengar.forEach((fn) => fn());
}

function simpan(berikut: HotelState) {
  state = berikut;
  try {
    window.localStorage.setItem(KUNCI, JSON.stringify(berikut));
  } catch {
    // Storage full or blocked: the change still applies for this visit.
  }
  kabari();
}

function langganan(fn: () => void) {
  pendengar.add(fn);
  // Another tab (e.g. the guest view) changed the data: reload it here.
  const saatBerubah = (e: StorageEvent) => {
    if (e.key === KUNCI || e.key === null) {
      state = baca();
      kabari();
    }
  };
  window.addEventListener("storage", saatBerubah);
  return () => {
    pendengar.delete(fn);
    window.removeEventListener("storage", saatBerubah);
  };
}

export function useHotel(): HotelState {
  return useSyncExternalStore(langganan, ambil, () => AWAL);
}

export function tambahKamar(kamar: Omit<Kamar, "id">) {
  const s = ambil();
  const baru: Kamar = { ...kamar, id: `kmr-${Date.now().toString(36)}` };
  simpan({ ...s, kamar: [...s.kamar, baru] });
}

export function ubahKamar(id: string, perubahan: Partial<Omit<Kamar, "id">>) {
  const s = ambil();
  simpan({ ...s, kamar: s.kamar.map((k) => (k.id === id ? { ...k, ...perubahan } : k)) });
}

export function hapusKamar(id: string) {
  const s = ambil();
  simpan({ ...s, kamar: s.kamar.filter((k) => k.id !== id) });
}

const HURUF_KODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function buatKode(sudahAda: Set<string>): string {
  for (;;) {
    let acak = "";
    for (let i = 0; i < 6; i++) {
      acak += HURUF_KODE.charAt(Math.floor(Math.random() * HURUF_KODE.length));
    }
    const kode = `HTL-${acak}`;
    if (!sudahAda.has(kode)) return kode;
  }
}

export interface DataReservasiBaru {
  kamarId: string;
  checkIn: string;
  checkOut: string;
  jumlahTamu: number;
  nama: string;
  email: string;
  hp: string;
  metodePembayaran: string;
}

export type HasilReservasi = { ok: true; kode: string } | { ok: false; pesan: string };

export function buatReservasi(data: DataReservasiBaru): HasilReservasi {
  const s = ambil();
  const kamar = s.kamar.find((k) => k.id === data.kamarId);
  if (!kamar) return { ok: false, pesan: "Kamar tidak ditemukan." };
  if (hitungMalam(data.checkIn, data.checkOut) < 1) {
    return { ok: false, pesan: "Tanggal check-out harus setelah check-in." };
  }
  if (data.jumlahTamu > kamar.kapasitas) {
    return { ok: false, pesan: `Kamar ini maksimal untuk ${kamar.kapasitas} tamu.` };
  }
  if (sisaUnit(kamar, s.reservasi, data.checkIn, data.checkOut) < 1) {
    return { ok: false, pesan: "Kamar ini sudah tidak tersedia pada tanggal tersebut." };
  }
  const kode = buatKode(new Set(s.reservasi.map((r) => r.kode)));
  const reservasi: Reservasi = {
    kode,
    kamarId: kamar.id,
    namaKamar: kamar.nama,
    tipeKamar: kamar.tipe,
    hargaPerMalam: kamar.harga,
    checkIn: data.checkIn,
    checkOut: data.checkOut,
    jumlahTamu: data.jumlahTamu,
    nama: data.nama,
    email: data.email,
    hp: data.hp,
    metodePembayaran: data.metodePembayaran,
    total: hitungTotal(kamar.harga, data.checkIn, data.checkOut),
    status: "Menunggu Konfirmasi",
    dibuatPada: new Date().toISOString(),
  };
  simpan({ ...s, reservasi: [reservasi, ...s.reservasi] });
  return { ok: true, kode };
}

export function ubahStatusReservasi(kode: string, status: StatusReservasi) {
  const s = ambil();
  simpan({
    ...s,
    reservasi: s.reservasi.map((r) => (r.kode === kode ? { ...r, status } : r)),
  });
}
