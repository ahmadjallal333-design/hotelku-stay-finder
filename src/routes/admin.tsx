import { createFileRoute } from "@tanstack/react-router";
import { BedDouble, CalendarCheck, Clock, Wallet } from "lucide-react";

import { AdminReservations } from "@/components/admin-reservations";
import { AdminRooms } from "@/components/admin-rooms";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatRupiah } from "@/lib/hotel";
import { useHotel } from "@/lib/hotel-store";

export const Route = createFileRoute("/admin")({
  validateSearch: (search: Record<string, unknown>): { tab?: string } => {
    const tab = search["tab"];
    return typeof tab === "string" ? { tab } : {};
  },
  head: () => ({
    meta: [
      { title: "Dasbor Admin — Hotelku" },
      { name: "description", content: "Kelola kamar dan reservasi Hotelku." },
      { property: "og:title", content: "Dasbor Admin — Hotelku" },
      { property: "og:description", content: "Kelola kamar dan reservasi Hotelku." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DasborAdmin,
});

function DasborAdmin() {
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { kamar, reservasi } = useHotel();
  const aktif = tab === "kamar" ? "kamar" : "reservasi";

  const menunggu = reservasi.filter((r) => r.status === "Menunggu Konfirmasi").length;
  const dikonfirmasi = reservasi.filter((r) => r.status === "Dikonfirmasi");
  const pendapatan = dikonfirmasi.reduce((jumlah, r) => jumlah + r.total, 0);

  const ringkasan = [
    { label: "Menunggu konfirmasi", nilai: String(menunggu), ikon: Clock },
    { label: "Dikonfirmasi", nilai: String(dikonfirmasi.length), ikon: CalendarCheck },
    { label: "Pendapatan dikonfirmasi", nilai: formatRupiah(pendapatan), ikon: Wallet },
    { label: "Tipe kamar", nilai: String(kamar.length), ikon: BedDouble },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl font-semibold">Dasbor admin</h1>
      <p className="mt-2 text-muted-foreground">Kelola kamar dan pesanan yang masuk.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ringkasan.map(({ label, nilai, ikon: Ikon }) => (
          <div key={label} className="rounded-2xl border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">{label}</p>
              <Ikon className="size-4 shrink-0 text-muted-foreground" />
            </div>
            <p className="mt-2 text-2xl font-bold">{nilai}</p>
          </div>
        ))}
      </div>

      <Tabs
        value={aktif}
        onValueChange={(v) =>
          void navigate({ to: ".", search: v === "kamar" ? { tab: "kamar" } : {} })
        }
        className="mt-8"
      >
        <TabsList>
          <TabsTrigger value="reservasi">
            Reservasi
            {menunggu > 0 && (
              <span className="ml-2 rounded-full bg-gold px-1.5 text-xs font-semibold text-gold-foreground">
                {menunggu}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="kamar">Kamar</TabsTrigger>
        </TabsList>
        <TabsContent value="reservasi" className="mt-6">
          <AdminReservations reservasi={reservasi} />
        </TabsContent>
        <TabsContent value="kamar" className="mt-6">
          <AdminRooms kamar={kamar} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
