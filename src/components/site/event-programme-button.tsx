"use client";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { MagneticGlowButton } from "@/components/ui/magnetic-glow-button";

export function EventProgrammeButton({ label, className, href = "/events" }: { label: string; className?: string; href?: "/events" | "/reservations" }) {
  return <MagneticGlowButton asChild className={className}>
    <Link prefetch={false} href={href}>{label}<ArrowUpRight aria-hidden="true" /></Link>
  </MagneticGlowButton>;
}
