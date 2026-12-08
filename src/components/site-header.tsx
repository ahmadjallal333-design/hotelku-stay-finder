import { Link, useLocation } from "@tanstack/react-router";
import { ArrowLeft, LogIn } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";

const TAUTAN_TAMU = [
  { to: "/", label: "Beranda" },
  { to: "/kamar", label: "Kamar" },
  { to: "/cek-booking", label: "Cek Booking" },
] as const;

const kelasTautan =
  "rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";

function NavTamu({ className }: { className: string }) {
  return (
    <nav aria-label="Navigasi utama" className={className}>
      {TAUTAN_TAMU.map((t) => (
        <Link
          key={t.to}
          to={t.to}
          className={kelasTautan}
          activeOptions={{ exact: t.to === "/", includeSearch: false }}
          activeProps={{ className: "bg-accent text-accent-foreground" }}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

export function SiteHeader() {
  const diAdmin = useLocation({ select: (l) => l.pathname.startsWith("/admin") });

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex min-w-0 items-center gap-6">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <BrandMark className="size-9" />
            <span className="font-display text-xl font-semibold tracking-tight">Hotelku</span>
          </Link>
          {diAdmin ? (
            <span className="rounded-full bg-gold px-3 py-1 text-xs font-semibold text-gold-foreground">
              Dasbor Admin
            </span>
          ) : (
            <NavTamu className="hidden items-center gap-1 md:flex" />
          )}
        </div>
        {diAdmin ? (
          <Button asChild variant="outline">
            <Link to="/">
              <ArrowLeft />
              Tampilan Tamu
            </Link>
          </Button>
        ) : (
          <Button asChild>
            <Link to="/admin">
              <LogIn />
              Login Admin
            </Link>
          </Button>
        )}
      </div>
      {!diAdmin && (
        <NavTamu className="flex items-center gap-1 overflow-x-auto border-t px-3 py-2 md:hidden" />
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t bg-secondary/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <BrandMark className="size-6" />
          <span className="font-semibold text-foreground">Hotelku</span>
        </div>
        <p>Sistem reservasi kamar daring.</p>
      </div>
    </footer>
  );
}
