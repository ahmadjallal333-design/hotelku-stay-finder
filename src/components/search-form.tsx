import { useNavigate } from "@tanstack/react-router";
import { addDays } from "date-fns";
import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { DateField } from "@/components/date-field";
import { GuestSelect } from "@/components/guest-select";
import { Button } from "@/components/ui/button";
import { dariIso, keIso, type PencarianKamar } from "@/lib/hotel";
import { cn } from "@/lib/utils";

export function SearchForm({ awal, className }: { awal?: PencarianKamar; className?: string }) {
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState<Date | undefined>(() => dariIso(awal?.checkin));
  const [checkOut, setCheckOut] = useState<Date | undefined>(() => dariIso(awal?.checkout));
  const [tamu, setTamu] = useState(awal?.tamu ?? 2);

  function pilihCheckIn(tanggal: Date | undefined) {
    setCheckIn(tanggal);
    if (tanggal && checkOut && checkOut <= tanggal) setCheckOut(addDays(tanggal, 1));
  }

  function kirim(e: FormEvent) {
    e.preventDefault();
    if (!checkIn || !checkOut) {
      toast.error("Pilih tanggal check-in dan check-out terlebih dahulu.");
      return;
    }
    if (checkOut <= checkIn) {
      toast.error("Tanggal check-out harus setelah check-in.");
      return;
    }
    void navigate({
      to: "/kamar",
      search: { checkin: keIso(checkIn), checkout: keIso(checkOut), tamu },
    });
  }

  return (
    <form
      onSubmit={kirim}
      className={cn(
        "grid gap-4 rounded-2xl border bg-card p-5 shadow-soft sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.8fr_auto] lg:items-end",
        className,
      )}
    >
      <DateField label="Check-in" value={checkIn} onChange={pilihCheckIn} />
      <DateField
        label="Check-out"
        value={checkOut}
        onChange={setCheckOut}
        min={checkIn ? addDays(checkIn, 1) : undefined}
      />
      <GuestSelect value={tamu} onChange={setTamu} />
      <Button type="submit" size="lg" className="h-11">
        <Search />
        Cari Kamar
      </Button>
    </form>
  );
}
