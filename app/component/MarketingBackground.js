"use client";

import { usePathname } from "next/navigation";
import FloatingBackground from "./FloatingBackground";

const MARKETING_PAGES = [
  "/",
  "/about",
  "/contact",
  "/help",
];

export default function MarketingBackground() {
  const pathname = usePathname();

  const shouldShowBackground =
    MARKETING_PAGES.includes(pathname);

  if (!shouldShowBackground) {
    return null;
  }

  return <FloatingBackground />;
}
