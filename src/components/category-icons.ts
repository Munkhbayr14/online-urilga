import { Cake, Heart, Scissors, Sparkles, type LucideIcon } from "lucide-react";
import type { CategoryId } from "@/types/invitation";

export const categoryIcons: Record<CategoryId, LucideIcon> = {
  wedding: Heart,
  "new-year": Sparkles,
  birthday: Cake,
  haircut: Scissors,
};
