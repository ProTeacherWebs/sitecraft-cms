"use client";

import React from "react";
import { STUDIO_COPY } from "@/lib/studio-i18n";
import type { Locale, StudioSection } from "@/types/sitecraft";
import { IconCms, IconEditor, IconExport, IconMedia } from "@/components/icons/StudioIcons";

interface NavRailProps {
  locale: Locale;
  activeSection: StudioSection;
  onSelect: (section: StudioSection) => void;
}

export function NavRail({ locale, activeSection, onSelect }: NavRailProps) {
  const t = STUDIO_COPY[locale];

  const items: Array<{ id: StudioSection; label: string; Icon: React.ComponentType<{ className?: string }> }> = [
    { id: "editor", label: t.rail.editor, Icon: IconEditor },
    { id: "cms", label: t.rail.cms, Icon: IconCms },
    { id: "media", label: t.rail.media, Icon: IconMedia },
    { id: "export", label: t.rail.export, Icon: IconExport },
  ];

  return (
    <nav
      aria-label="Разделы студии"
      className="w-[56px] shrink-0 bg-[var(--studio-bg)] border-r border-[var(--studio-border)] flex flex-col items-center py-2 gap-1 select-none"
    >
      {items.map(({ id, label, Icon }) => {
        const active = activeSection === id;
        return (
          <button
            key={id}
            type="button"
            data-testid={`rail-${id}`}
            onClick={() => onSelect(id)}
            aria-label={label}
            aria-current={active ? "page" : undefined}
            title={label}
            className={`relative w-[44px] h-[44px] rounded-[4px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              active
                ? "bg-[var(--studio-surface)] text-[var(--studio-ink)]"
                : "text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)] hover:bg-[var(--studio-panel)]"
            }`}
          >
            {active && (
              <span
                aria-hidden="true"
                className="absolute -left-[6px] top-2 bottom-2 w-[2px] bg-[var(--studio-accent)]"
              />
            )}
            <Icon className="w-4 h-4" />
            <span className="text-[9px] leading-none tracking-tight truncate max-w-[40px]">
              {id === "cms" ? "CMS" : id === "editor" ? (locale === "ru" ? "Макет" : "Maket") : label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
