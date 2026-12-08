import deluxe from "@/assets/kamar-deluxe.jpg";
import standard from "@/assets/kamar-standard.jpg";
import suite from "@/assets/kamar-suite.jpg";

import type { TipeKamar } from "./hotel";

// Photos follow the room type, so stored room data never holds a build-specific URL.
export const FOTO_KAMAR: Record<TipeKamar, string> = {
  Standard: standard,
  Deluxe: deluxe,
  Suite: suite,
};
