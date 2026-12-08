import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { TIPE_KAMAR, formatRupiah, type Kamar, type TipeKamar } from "@/lib/hotel";
import { hapusKamar, tambahKamar, ubahKamar } from "@/lib/hotel-store";
import { FOTO_KAMAR } from "@/lib/room-images";

interface IsiForm {
  nama: string;
  tipe: TipeKamar;
  harga: string;
  kapasitas: string;
  jumlahUnit: string;
  fasilitas: string;
  deskripsi: string;
  tersedia: boolean;
}

const KOSONG: IsiForm = {
  nama: "",
  tipe: "Standard",
  harga: "",
  kapasitas: "2",
  jumlahUnit: "1",
  fasilitas: "",
  deskripsi: "",
  tersedia: true,
};

function dariKamar(k: Kamar): IsiForm {
  return {
    nama: k.nama,
    tipe: k.tipe,
    harga: String(k.harga),
    kapasitas: String(k.kapasitas),
    jumlahUnit: String(k.jumlahUnit),
    fasilitas: k.fasilitas.join(", "),
    deskripsi: k.deskripsi,
    tersedia: k.status === "Tersedia",
  };
}

export function AdminRooms({ kamar }: { kamar: Kamar[] }) {
  // null = closed, "baru" = adding, otherwise the room being edited.
  const [target, setTarget] = useState<Kamar | "baru" | null>(null);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Manajemen kamar</h2>
          <p className="text-sm text-muted-foreground">
            Tambah tipe kamar, ubah harga dan status, atau hapus.
          </p>
        </div>
        <Button onClick={() => setTarget("baru")}>
          <Plus />
          Tambah Kamar
        </Button>
      </div>

      <div className="mt-5 overflow-x-auto rounded-2xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kamar</TableHead>
              <TableHead>Tipe</TableHead>
              <TableHead className="text-right">Harga / malam</TableHead>
              <TableHead className="text-center">Kapasitas</TableHead>
              <TableHead className="text-center">Jumlah kamar</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {kamar.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  Belum ada kamar. Tambahkan kamar pertama Anda.
                </TableCell>
              </TableRow>
            )}
            {kamar.map((k) => (
              <TableRow key={k.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <img
                      src={FOTO_KAMAR[k.tipe]}
                      alt=""
                      loading="lazy"
                      width={56}
                      height={42}
                      className="h-[42px] w-14 shrink-0 rounded-md object-cover"
                    />
                    <span className="whitespace-nowrap font-semibold">{k.nama}</span>
                  </div>
                </TableCell>
                <TableCell>{k.tipe}</TableCell>
                <TableCell className="whitespace-nowrap text-right font-medium">
                  {formatRupiah(k.harga)}
                </TableCell>
                <TableCell className="text-center">{k.kapasitas} tamu</TableCell>
                <TableCell className="text-center">{k.jumlahUnit}</TableCell>
                <TableCell>
                  <label className="flex items-center gap-2 whitespace-nowrap text-sm">
                    <Switch
                      checked={k.status === "Tersedia"}
                      onCheckedChange={(v) =>
                        ubahKamar(k.id, { status: v ? "Tersedia" : "Tidak Tersedia" })
                      }
                      aria-label={`Status ${k.nama}`}
                    />
                    {k.status}
                  </label>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setTarget(k)}>
                      <Pencil />
                      Ubah
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 />
                          Hapus
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Hapus {k.nama}?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Kamar ini tidak akan muncul lagi di halaman tamu. Reservasi yang sudah ada
                            tetap tersimpan.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => {
                              hapusKamar(k.id);
                              toast.success(`${k.nama} dihapus.`);
                            }}
                          >
                            Ya, hapus
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={target !== null} onOpenChange={(buka) => !buka && setTarget(null)}>
        {target !== null && (
          <FormKamar
            key={target === "baru" ? "baru" : target.id}
            kamar={target === "baru" ? null : target}
            tutup={() => setTarget(null)}
          />
        )}
      </Dialog>
    </div>
  );
}

function FormKamar({ kamar, tutup }: { kamar: Kamar | null; tutup: () => void }) {
  const [isi, setIsi] = useState<IsiForm>(() => (kamar ? dariKamar(kamar) : KOSONG));
  const [galat, setGalat] = useState("");

  function ubah<K extends keyof IsiForm>(kunci: K, nilai: IsiForm[K]) {
    setIsi((lama) => ({ ...lama, [kunci]: nilai }));
  }

  function kirim(e: FormEvent) {
    e.preventDefault();
    const harga = Number(isi.harga);
    const kapasitas = Number(isi.kapasitas);
    const jumlahUnit = Number(isi.jumlahUnit);
    if (isi.nama.trim().length < 3) return setGalat("Isi nama kamar.");
    if (!Number.isFinite(harga) || harga <= 0) return setGalat("Harga harus lebih dari 0.");
    if (!Number.isInteger(kapasitas) || kapasitas < 1) return setGalat("Kapasitas minimal 1 tamu.");
    if (!Number.isInteger(jumlahUnit) || jumlahUnit < 1) return setGalat("Jumlah kamar minimal 1.");

    const data: Omit<Kamar, "id"> = {
      nama: isi.nama.trim(),
      tipe: isi.tipe,
      harga: Math.round(harga),
      kapasitas,
      jumlahUnit,
      fasilitas: isi.fasilitas
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean),
      deskripsi: isi.deskripsi.trim(),
      status: isi.tersedia ? "Tersedia" : "Tidak Tersedia",
    };
    if (kamar) {
      ubahKamar(kamar.id, data);
      toast.success(`${data.nama} diperbarui.`);
    } else {
      tambahKamar(data);
      toast.success(`${data.nama} ditambahkan.`);
    }
    tutup();
  }

  return (
    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>{kamar ? "Ubah kamar" : "Tambah kamar"}</DialogTitle>
        <DialogDescription>Foto kamar mengikuti tipe yang dipilih.</DialogDescription>
      </DialogHeader>
      <form onSubmit={kirim} noValidate className="grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="k-nama">Nama kamar</Label>
          <Input
            id="k-nama"
            value={isi.nama}
            maxLength={60}
            onChange={(e) => ubah("nama", e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="k-tipe">Tipe</Label>
            <Select value={isi.tipe} onValueChange={(v) => ubah("tipe", v as TipeKamar)}>
              <SelectTrigger id="k-tipe" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIPE_KAMAR.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="k-harga">Harga per malam (Rp)</Label>
            <Input
              id="k-harga"
              type="number"
              min={1}
              step={1000}
              inputMode="numeric"
              value={isi.harga}
              onChange={(e) => ubah("harga", e.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="k-kapasitas">Kapasitas (tamu)</Label>
            <Input
              id="k-kapasitas"
              type="number"
              min={1}
              max={10}
              value={isi.kapasitas}
              onChange={(e) => ubah("kapasitas", e.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="k-unit">Jumlah kamar</Label>
            <Input
              id="k-unit"
              type="number"
              min={1}
              value={isi.jumlahUnit}
              onChange={(e) => ubah("jumlahUnit", e.target.value)}
            />
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="k-fasilitas">Fasilitas (pisahkan dengan koma)</Label>
          <Input
            id="k-fasilitas"
            value={isi.fasilitas}
            maxLength={300}
            placeholder="Wi-Fi gratis, AC, Sarapan"
            onChange={(e) => ubah("fasilitas", e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="k-deskripsi">Deskripsi singkat</Label>
          <Textarea
            id="k-deskripsi"
            rows={2}
            maxLength={300}
            value={isi.deskripsi}
            onChange={(e) => ubah("deskripsi", e.target.value)}
          />
        </div>
        <label className="flex items-center gap-3 text-sm font-medium">
          <Switch
            checked={isi.tersedia}
            onCheckedChange={(v) => ubah("tersedia", v)}
            aria-label="Tersedia untuk dipesan"
          />
          Tersedia untuk dipesan
        </label>
        {galat && <p className="text-sm text-destructive">{galat}</p>}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={tutup}>
            Batal
          </Button>
          <Button type="submit">{kamar ? "Simpan Perubahan" : "Tambah Kamar"}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
