import { format, startOfToday } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface DateFieldProps {
  label: string;
  value: Date | undefined;
  onChange: (tanggal: Date | undefined) => void;
  /** Earliest selectable day; defaults to today. */
  min?: Date | undefined;
}

export function DateField({ label, value, onChange, min }: DateFieldProps) {
  const id = useId();
  const [buka, setBuka] = useState(false);

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </Label>
      <Popover open={buka} onOpenChange={setBuka}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            className={cn(
              "h-11 w-full justify-start bg-card text-left font-medium",
              !value && "text-muted-foreground",
            )}
          >
            <CalendarIcon />
            {value ? format(value, "EEE, d MMM yyyy", { locale: localeId }) : "Pilih tanggal"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            locale={localeId}
            selected={value}
            defaultMonth={value ?? min ?? startOfToday()}
            onSelect={(tanggal) => {
              onChange(tanggal);
              if (tanggal) setBuka(false);
            }}
            disabled={{ before: min ?? startOfToday() }}
            className="pointer-events-auto p-3"
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
