import React from "react";
import { Feather, HandHeart, Heart, Sparkles, Sun } from "lucide-react-native";

import { PrayerSupportType } from "@/types/prayerChain";

interface SupportReactionIconProps {
  type: PrayerSupportType | string;
  size?: number;
  color: string;
}

export function SupportReactionIcon({
  type,
  size = 14,
  color,
}: SupportReactionIconProps) {
  switch (type) {
    case "ENVIANDO_LUZ":
      return <Sun size={size} color={color} />;
    case "EM_PRECE":
      return <HandHeart size={size} color={color} />;
    case "PAZ_E_FORCA":
      return <Feather size={size} color={color} />;
    case "FORCA_E_FE":
      return <Heart size={size} color={color} />;
    case "GRATIDAO":
    default:
      return <Sparkles size={size} color={color} />;
  }
}
