import { CheckCircle2, Clock, XCircle } from "lucide-react";

import type { StatusReservasi } from "@/lib/hotel";
import { cn } from "@/lib/utils";

const GAYA: Record<StatusReservasi, string> = {
  "Menunggu Konfirmasi": "bg-warning-soft text-warning",
  Dikonfirmasi: "bg-success-soft text-success",
  Dibatalkan: "bg-danger-soft text-destructive",
};

export function StatusBadge({ status, className }: { status: StatusReservasi; className?: string }) {
  const Ikon =
    status === "Dikonfirmasi" ? CheckCircle2 : status === "Dibatalkan" ? XCircle : Clock;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
        GAYA[status],
        className,
      )}
    >
      <Ikon className="size-3.5" />
      {status}
    </span>
  );
}
