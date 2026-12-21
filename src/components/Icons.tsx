type P = { className?: string; size?: number };
const base = (size = 22) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const BagIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M5 8h14l-1 12H6L5 8Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);
export const SearchIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </svg>
);
export const MenuIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M3 7h18M3 12h18M3 17h18" />
  </svg>
);
export const CloseIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const MinusIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M6 12h12" />
  </svg>
);
export const PlusIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M12 6v12M6 12h12" />
  </svg>
);
export const CheckIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
export const PauseIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M9 6v12M15 6v12" />
  </svg>
);
export const PlayIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M8 5.5v13l10-6.5-10-6.5Z" />
  </svg>
);
export const ChevronIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}>
    <path d="m9 6 6 6-6 6" />
  </svg>
);
export const InstagramIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
  </svg>
);
export const TrashIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" />
  </svg>
);

export const TikTokIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" />
    <path d="M14 3c.4 2.6 2.2 4.4 5 4.7" />
  </svg>
);
