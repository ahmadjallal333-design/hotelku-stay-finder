import { describe, expect, it } from "vitest";

import {
  KAMAR_AWAL,
  formatRupiah,
  hitungMalam,
  hitungTotal,
  sisaUnit,
  type Kamar,
  type Reservasi,
} from "@/lib/hotel";

const kamar: Kamar = { ...KAMAR_AWAL[0]!, id: "k1", harga: 650000, jumlahUnit: 2 };

function pesanan(over: Partial<Reservasi>): Reservasi {
  return {
    kode: "HTL-TEST01",
    kamarId: "k1",
    namaKamar: kamar.nama,
    tipeKamar: kamar.tipe,
    hargaPerMalam: kamar.harga,
    checkIn: "2027-01-10",
    checkOut: "2027-01-12",
    jumlahTamu: 2,
    nama: "Budi",
    email: "budi@example.com",
    hp: "081234567890",
    metodePembayaran: "Transfer Bank",
    total: 1300000,
    status: "Menunggu Konfirmasi",
    dibuatPada: "2027-01-01T00:00:00.000Z",
    ...over,
  };
}

describe("biaya reservasi", () => {
  it("total = harga per malam x jumlah malam", () => {
    expect(hitungMalam("2027-01-10", "2027-01-13")).toBe(3);
    expect(hitungTotal(650000, "2027-01-10", "2027-01-13")).toBe(1950000);
  });

  it("check-out sebelum atau sama dengan check-in menghasilkan 0 malam", () => {
    expect(hitungMalam("2027-01-10", "2027-01-10")).toBe(0);
    expect(hitungMalam("2027-01-10", "2027-01-08")).toBe(0);
  });

  it("menampilkan rupiah dengan pemisah ribuan", () => {
    expect(formatRupiah(1150000)).toBe("Rp 1.150.000");
  });
});

describe("ketersediaan kamar", () => {
  it("reservasi yang tanggalnya bertumpuk mengurangi unit tersedia", () => {
    expect(sisaUnit(kamar, [pesanan({})], "2027-01-11", "2027-01-14")).toBe(1);
    expect(
      sisaUnit(kamar, [pesanan({}), pesanan({ kode: "HTL-TEST02" })], "2027-01-11", "2027-01-14"),
    ).toBe(0);
  });

  it("check-in pada hari check-out tamu lain tidak bertumpuk", () => {
    expect(sisaUnit(kamar, [pesanan({})], "2027-01-12", "2027-01-14")).toBe(2);
  });

  it("reservasi yang dibatalkan membebaskan unitnya", () => {
    expect(sisaUnit(kamar, [pesanan({ status: "Dibatalkan" })], "2027-01-10", "2027-01-12")).toBe(
      2,
    );
  });

  it("kamar yang dinonaktifkan admin tidak tersedia", () => {
    expect(sisaUnit({ ...kamar, status: "Tidak Tersedia" }, [], "2027-01-10", "2027-01-12")).toBe(
      0,
    );
  });
});
