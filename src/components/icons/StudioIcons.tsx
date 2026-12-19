import React from "react";

interface IconProps {
  className?: string;
}

const base = (className?: string) => ({
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
  className: className ?? "w-4 h-4",
  "aria-hidden": true as const,
});

export const IconEditor = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <rect x="2.5" y="3" width="15" height="14" />
    <line x1="6.5" y1="3" x2="6.5" y2="17" />
    <line x1="13.5" y1="3" x2="13.5" y2="17" />
  </svg>
);

export const IconCms = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <rect x="2.5" y="3" width="15" height="14" />
    <line x1="2.5" y1="7.5" x2="17.5" y2="7.5" />
    <line x1="2.5" y1="12" x2="17.5" y2="12" />
    <line x1="7.5" y1="7.5" x2="7.5" y2="17" />
  </svg>
);

export const IconMedia = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <rect x="2.5" y="3.5" width="15" height="13" />
    <polyline points="3.5,14 7.5,9.5 11.5,13 14,10.5 16.5,14" />
    <circle cx="13.5" cy="7" r="1.2" />
  </svg>
);

export const IconExport = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <polyline points="6,8 10,4 14,8" />
    <line x1="10" y1="4" x2="10" y2="13" />
    <polyline points="3.5,12.5 3.5,16.5 16.5,16.5 16.5,12.5" />
  </svg>
);

export const IconDesktop = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <rect x="2.5" y="3.5" width="15" height="10" />
    <line x1="7" y1="16.5" x2="13" y2="16.5" />
    <line x1="10" y1="13.5" x2="10" y2="16.5" />
  </svg>
);

export const IconTablet = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <rect x="4" y="2.5" width="12" height="15" />
    <line x1="9" y1="15" x2="11" y2="15" />
  </svg>
);

export const IconMobile = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <rect x="6" y="2.5" width="8" height="15" />
    <line x1="9.2" y1="15" x2="10.8" y2="15" />
  </svg>
);

export const IconUndo = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <polyline points="6.5,5.5 3,9 6.5,12.5" />
    <path d="M3.5 9h8.5a4 4 0 0 1 0 8h-3" />
  </svg>
);

export const IconRedo = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <polyline points="13.5,5.5 17,9 13.5,12.5" />
    <path d="M16.5 9H8a4 4 0 0 0 0 8h3" />
  </svg>
);

export const IconPlus = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <line x1="10" y1="4" x2="10" y2="16" />
    <line x1="4" y1="10" x2="16" y2="10" />
  </svg>
);

export const IconTrash = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <line x1="3.5" y1="5.5" x2="16.5" y2="5.5" />
    <polyline points="7,5.5 7,3.5 13,3.5 13,5.5" />
    <polyline points="5.5,5.5 6.2,16.5 13.8,16.5 14.5,5.5" />
  </svg>
);

export const IconCopy = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <rect x="7" y="7" width="9.5" height="9.5" />
    <polyline points="13,7 13,3.5 3.5,3.5 3.5,13 7,13" />
  </svg>
);

export const IconEye = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <path d="M2 10s3.2-5 8-5 8 5 8 5-3.2 5-8 5-8-5-8-5z" />
    <circle cx="10" cy="10" r="2.2" />
  </svg>
);

export const IconEyeOff = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <path d="M2 10s3.2-5 8-5c1.8 0 3.3.6 4.6 1.5M18 10s-3.2 5-8 5c-1.8 0-3.3-.6-4.6-1.5" />
    <line x1="3" y1="3" x2="17" y2="17" />
  </svg>
);

export const IconArrowUp = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <polyline points="5,11 10,6 15,11" />
    <line x1="10" y1="6.5" x2="10" y2="16" />
  </svg>
);

export const IconArrowDown = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <polyline points="5,9 10,14 15,9" />
    <line x1="10" y1="4" x2="10" y2="13.5" />
  </svg>
);

export const IconGrip = ({ className }: IconProps) => (
  <svg {...base(className)} strokeWidth="0" fill="currentColor">
    <rect x="6" y="4" width="2.2" height="2.2" />
    <rect x="11.8" y="4" width="2.2" height="2.2" />
    <rect x="6" y="8.9" width="2.2" height="2.2" />
    <rect x="11.8" y="8.9" width="2.2" height="2.2" />
    <rect x="6" y="13.8" width="2.2" height="2.2" />
    <rect x="11.8" y="13.8" width="2.2" height="2.2" />
  </svg>
);

export const IconChevronDown = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <polyline points="5.5,7.5 10,12 14.5,7.5" />
  </svg>
);

export const IconCheck = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <polyline points="4,10.5 8,14.5 16,6" />
  </svg>
);

export const IconChrome = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <circle cx="10" cy="10" r="7" />
    <circle cx="10" cy="10" r="2.8" />
    <line x1="10" y1="7.2" x2="16.4" y2="7.2" />
    <line x1="7.6" y1="11.4" x2="4.4" y2="5.6" />
    <line x1="12.4" y1="11.4" x2="9.2" y2="16.8" />
  </svg>
);

export const IconLayers = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <polygon points="10,3 17.5,7 10,11 2.5,7" />
    <polyline points="2.5,10.5 10,14.5 17.5,10.5" />
    <polyline points="2.5,14 10,18 17.5,14" />
  </svg>
);

export const IconBlocks = ({ className }: IconProps) => (
  <svg {...base(className)}>
    <rect x="3" y="3" width="6" height="6" />
    <rect x="11" y="3" width="6" height="6" />
    <rect x="3" y="11" width="6" height="6" />
    <rect x="11" y="11" width="6" height="6" />
  </svg>
);
