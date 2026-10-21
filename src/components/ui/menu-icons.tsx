/*
 * ISC License
 * Copyright (c) 2026 Lucide Icons and Contributors
 *
 * Permission to use, copy, modify, and/or distribute this software for any
 * purpose with or without fee is hereby granted, provided that the above
 * copyright notice and this permission notice appear in all copies.
 * THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
 * WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
 * MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
 * ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
 * WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
 * ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
 * OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
 */
import { createLucideIcon } from "lucide-react";

// Official Lucide icons not included in the installed 0.468 release.
// Sources: https://github.com/lucide-icons/lucide/tree/main/icons
export const BottleWine = createLucideIcon("BottleWine", [
  ["path", { d: "M10 3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a6 6 0 0 0 1.2 3.6l.6.8A6 6 0 0 1 17 13v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-8a6 6 0 0 1 1.2-3.6l.6-.8A6 6 0 0 0 10 5z", key: "bottle" }],
  ["path", { d: "M17 13h-4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h4", key: "label" }],
]);

export const Barrel = createLucideIcon("Barrel", [
  ["path", { d: "M10.5 2a34.5 34.5 0 000 20", key: "left" }],
  ["path", { d: "M13.5 2a34.5 34.5 0 010 20", key: "right" }],
  ["path", { d: "M4.67 17h14.67", key: "lower" }],
  ["path", { d: "M4.67 7h14.67", key: "upper" }],
  ["path", { d: "M6.23 3.06a19 19 0 000 17.88A2 2 0 008 22h8a2 2 0 001.77-1.06 19 19 0 000-17.88A2 2 0 0016 2H8a2 2 0 00-1.77 1.06", key: "outline" }],
]);

export const TubeLotion = createLucideIcon("TubeLotion", [
  ["path", { d: "M15 18v3a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-3", key: "cap" }],
  ["path", { d: "M17 2a2 2 0 0 1 1.6 3.2A8 8 0 0 0 17 10v6a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-6a8 8 0 0 0-1.6-4.8A2 2 0 0 1 7 2z", key: "tube" }],
  ["path", { d: "M7 10a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0", key: "wave" }],
]);

export const MirrorRound = createLucideIcon("MirrorRound", [
  ["path", { d: "M10 6.6 8.6 8", key: "shine" }],
  ["path", { d: "M12 18v4", key: "stem" }],
  ["path", { d: "M15 7.5 9.5 13", key: "reflection" }],
  ["path", { d: "M7 22h10", key: "base" }],
  ["circle", { cx: "12", cy: "10", r: "8", key: "mirror" }],
]);
