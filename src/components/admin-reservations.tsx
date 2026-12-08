import { Check, X } from "lucide-react";
import { toast } from "sonner";

import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatRupiah, formatTanggal, hitungMalam, type Reservasi } from "@/lib/hotel";
import { ubahStatusReservasi } from "@/lib/hotel-store";

export function AdminReservations({ reservasi }: { reservasi: Reservasi[] }) {
  return (
    <div>
      <h2 className="text-2xl font-semibold">Manajemen reservasi</h2>
      <p className="text-sm text-muted-foreground">
        Pesanan baru dari halaman tamu langsung muncul di sini.
      </p>

      <div className="mt-5 overflow-x-auto rounded-2xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kode</TableHead>
              <TableHead>Tamu</TableHead>
              <TableHead>Kamar</TableHead>
              <TableHead>Tanggal menginap</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reservasi.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">
                  Belum ada reservasi masuk.
                </TableCell>
              </TableRow>
            )}
            {reservasi.map((r) => (
              <TableRow key={r.kode}>
                <TableCell className="whitespace-nowrap font-mono font-semibold">{r.kode}</TableCell>
                <TableCell>
                  <p className="whitespace-nowrap font-medium">{r.nama}</p>
                  <p className="text-xs text-muted-foreground">{r.email}</p>
                  <p className="text-xs text-muted-foreground">{r.hp}</p>
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {r.namaKamar}
                  <p className="text-xs text-muted-foreground">{r.jumlahTamu} tamu</p>
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {formatTanggal(r.checkIn, "d MMM yyyy")} – {formatTanggal(r.checkOut, "d MMM yyyy")}
                  <p className="text-xs text-muted-foreground">
                    {hitungMalam(r.checkIn, r.checkOut)} malam
                  </p>
                </TableCell>
                <TableCell className="whitespace-nowrap text-right font-semibold">
                  {formatRupiah(r.total)}
                  <p className="text-xs font-normal text-muted-foreground">{r.metodePembayaran}</p>
                </TableCell>
                <TableCell>
                  <StatusBadge status={r.status} />
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      size="sm"
                      disabled={r.status === "Dikonfirmasi"}
                      onClick={() => {
                        ubahStatusReservasi(r.kode, "Dikonfirmasi");
                        toast.success(`Reservasi ${r.kode} dikonfirmasi.`);
                      }}
                      aria-label={`Konfirmasi ${r.kode}`}
                    >
                      <Check />
                      Konfirmasi
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={r.status === "Dibatalkan"}
                      onClick={() => {
                        ubahStatusReservasi(r.kode, "Dibatalkan");
                        toast.success(`Reservasi ${r.kode} dibatalkan.`);
                      }}
                      aria-label={`Batalkan ${r.kode}`}
                    >
                      <X />
                      Batalkan
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
