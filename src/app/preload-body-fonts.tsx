"use client";

import { preload } from "react-dom";

const fontFiles = {
  400: "400-GT-Walsheim-Pro-Regular.woff2",
  500: "500-GT-Walsheim-Pro-Medium.woff2",
  700: "700-GT-Walsheim-Pro-Bold.woff2",
} as const;

export function PreloadBodyFonts({ weights }: { weights: (keyof typeof fontFiles)[] }) {
  // Next.js sends these as response hints. Hydration should not issue them again.
  if (typeof window !== "undefined") return null;
  for (const weight of weights) {
    preload(`/assets/fonts/gt-walsheim-pro/${fontFiles[weight]}`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
  return null;
}
