import { Users } from "lucide-react";
import { useId } from "react";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface GuestSelectProps {
  value: number;
  onChange: (jumlah: number) => void;
  maks?: number;
}

export function GuestSelect({ value, onChange, maks = 6 }: GuestSelectProps) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Jumlah tamu
      </Label>
      <Select value={String(value)} onValueChange={(v) => onChange(Number(v))}>
        <SelectTrigger id={id} className="h-11 w-full bg-card font-medium">
          <div className="flex min-w-0 items-center gap-2">
            <Users className="size-4 text-muted-foreground" />
            <SelectValue />
          </div>
        </SelectTrigger>
        <SelectContent>
          {Array.from({ length: maks }, (_, i) => i + 1).map((n) => (
            <SelectItem key={n} value={String(n)}>
              {n} tamu
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
