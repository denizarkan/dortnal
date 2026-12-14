import type { AllergenCode } from "@/lib/menu/allergens";

export function AllergenIcon({ code, className }: { code: AllergenCode; className?: string }) {
  const props = {
    viewBox: "0 0 32 32",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true as const,
  };

  switch (code) {
    case 1: // Gluten (wheat stalk)
      return (
        <svg {...props}>
          <path d="M16 28V6" />
          <path d="M16 22c-4 0-6-2.5-6-5.5 3.5 0 6 2 6 5.5Z" />
          <path d="M16 22c4 0 6-2.5 6-5.5-3.5 0-6 2-6 5.5Z" />
          <path d="M16 15.5c-3.8 0-5.5-2.2-5.5-5 3.2 0 5.5 1.8 5.5 5Z" />
          <path d="M16 15.5c3.8 0 5.5-2.2 5.5-5-3.2 0-5.5 1.8-5.5 5Z" />
          <path d="M16 9.5c-2.2-1.8-2.2-4.2 0-5.5 2.2 1.3 2.2 3.7 0 5.5Z" />
        </svg>
      );
    case 2: // Crustaceans (shrimp)
      return (
        <svg {...props}>
          <path d="M22 10c-4.5-3.5-11.5-2-13.5 3.5-1.5 4.2.5 9 4.5 10.5 2.8 1 5.5.2 7-1.5" />
          <path d="M22 10c2 1.5 2.5 4.5 1 6.5-1.2 1.6-3.5 2-5.2 1-1.5-.8-2-2.6-1.2-4.2" />
          <path d="M22 10c1.5-1.8 3.8-2.5 5.5-2" />
          <path d="M23.5 12c1.8-.8 3.3-.6 4.5.2" />
          <path d="M19.5 22.5 23 26l-4.5-.5" />
          <circle cx="20.5" cy="12.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 3: // Eggs
      return (
        <svg {...props}>
          <path d="M16 5C11.5 5 8 12.2 8 18.2 8 23.2 11.6 27 16 27s8-3.8 8-8.8C24 12.2 20.5 5 16 5Z" />
          <path d="M12.2 18.5c0-2.5 1-5 2.3-7" />
        </svg>
      );
    case 4: // Milk / dairy (milk bottle)
      return (
        <svg {...props}>
          <path d="M12.5 5h7" />
          <path d="M13.5 5v4.5l-3 4.2A3 3 0 0 0 10 15.4V25a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-9.6a3 3 0 0 0-.5-1.7l-3-4.2V5" />
          <path d="M10 18.5c2-1 4-1 6 0s4 1 6 0" />
        </svg>
      );
    case 5: // Fish
      return (
        <svg {...props}>
          <path d="M26 16c-3-5-8.5-7-14-4.5L6 8.5v15l6-3c5.5 2.5 11 .5 14-4.5Z" />
          <path d="M18.5 12c-1 2.2-1 5.8 0 8" />
          <circle cx="22" cy="15" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 6: // Mustard (seed pod & seeds)
      return (
        <svg {...props}>
          <path d="M16 27V11" />
          <path d="M16 11c0-3 2-5 4.5-6" />
          <circle cx="11.5" cy="14" r="2.2" />
          <circle cx="20.5" cy="15" r="2.2" />
          <circle cx="12" cy="21" r="2.2" />
          <circle cx="20" cy="21.5" r="2.2" />
          <path d="M16 14h-2.3M16 15h2.3M16 21h-1.8M16 21.5h1.8" />
        </svg>
      );
    case 7: // Peanuts
      return (
        <svg {...props}>
          <path d="M19.5 6.5a4.5 4.5 0 0 1 6 6c-1.1 1.1-2.2 1.8-2.8 3-.6 1.2-.8 2.4-2.2 3.8l-1.2 1.2a5 5 0 0 1-7.1 0 5 5 0 0 1 0-7.1l1.2-1.2c1.4-1.4 2.6-1.6 3.8-2.2 1.2-.6 1.9-1.7 2.3-3.5Z" />
          <path d="M14 16.5l1.5 1.5M18 11.5l1.5 1.5" />
        </svg>
      );
    case 8: // Soybeans (pod)
      return (
        <svg {...props}>
          <path d="M7.5 24.5C7 17.5 12.5 9 23.5 7.5c1.5 11-5 17.5-16 17Z" />
          <circle cx="13" cy="20" r="2" />
          <circle cx="17.2" cy="15.8" r="2" />
          <circle cx="21" cy="11.8" r="1.8" />
        </svg>
      );
    case 9: // Celery
      return (
        <svg {...props}>
          <path d="M12 27c0-6 .5-11 1.5-15" />
          <path d="M16 27V11" />
          <path d="M20 27c0-6-.5-11-1.5-15" />
          <path d="M13.5 12c-2.5-.5-4-2.5-3.5-4.5 2-.5 4 .8 4.5 3" />
          <path d="M16 11c-1.5-2.2-1-4.8 1-6 1.5 1.5 1.5 4-.5 6" />
          <path d="M18.5 12c2.5-.5 4-2.5 3.5-4.5-2-.5-4 .8-4.5 3" />
        </svg>
      );
    case 10: // Lupin (lupin flower spike)
      return (
        <svg {...props}>
          <path d="M16 27V7" />
          <ellipse cx="16" cy="8.5" rx="2.5" ry="3" />
          <ellipse cx="12.5" cy="14" rx="2.3" ry="2.2" />
          <ellipse cx="19.5" cy="14" rx="2.3" ry="2.2" />
          <ellipse cx="12" cy="20" rx="2.5" ry="2.2" />
          <ellipse cx="20" cy="20" rx="2.5" ry="2.2" />
        </svg>
      );
    case 11: // Tree nuts (hazelnut)
      return (
        <svg {...props}>
          <path d="M16 26.5c-5 0-8.5-3.8-8.5-9 0-3.2 1.5-6 4-7.5h9c2.5 1.5 4 4.3 4 7.5 0 5.2-3.5 9-8.5 9Z" />
          <path d="M9.5 12.5c2-3 4.5-4.5 6.5-4.5s4.5 1.5 6.5 4.5" />
          <path d="M16 8V5.5" />
          <path d="M9 15c4.5 1.2 9.5 1.2 14 0" />
        </svg>
      );
    case 12: // Sulphites (wine glass)
      return (
        <svg {...props}>
          <path d="M10.5 6h11l-1 8a4.5 4.5 0 0 1-9 0l-1-8Z" />
          <path d="M11.2 12h9.6" />
          <path d="M16 18.5V26" />
          <path d="M12 26h8" />
        </svg>
      );
    case 13: // Molluscs (scallop shell)
      return (
        <svg {...props}>
          <path d="M6 17c0-5.8 4.5-10 10-10s10 4.2 10 10c0 3.2-2.2 5.5-5 6.5l1 2.5H10l1-2.5C8.2 22.5 6 20.2 6 17Z" />
          <path d="M16 7v16M11.5 8.2 14.5 23M20.5 8.2 17.5 23" />
        </svg>
      );
    case 14: // Sesame seeds
      return (
        <svg {...props}>
          <path d="M16 7c-2.2 2.8-2.2 5.8 0 7.5 2.2-1.7 2.2-4.7 0-7.5Z" />
          <path d="M9.5 15c-2.2 2.4-1.8 5.2.5 6.6 1.8-1.8 1.6-4.4-.5-6.6Z" />
          <path d="M22.5 15c2.2 2.4 1.8 5.2-.5 6.6-1.8-1.8-1.6-4.4.5-6.6Z" />
          <path d="M16 18.5c-2 2.4-2 5 0 6.5 2-1.5 2-4.1 0-6.5Z" />
        </svg>
      );
  }
}
