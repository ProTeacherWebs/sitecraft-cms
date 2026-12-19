"use client";

import React, { useEffect, useState } from "react";
import { STUDIO_COPY } from "@/lib/studio-i18n";
import type { CustomChromeBlock, Locale } from "@/types/sitecraft";
import { IconCopy } from "@/components/icons/StudioIcons";

interface DesignPromptDrawerProps {
  locale: Locale;
  block: CustomChromeBlock | null;
  onClose: () => void;
}

export function DesignPromptDrawer({
  locale,
  block,
  onClose,
}: DesignPromptDrawerProps) {
  const t = STUDIO_COPY[locale].chrome;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!block) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [block, onClose]);

  if (!block) return null;

  const fieldKeys = Object.keys(block.fields.ru ?? {});

  const handleCopy = async () => {
    if (!block.designPrompt) return;
    try {
      await navigator.clipboard.writeText(block.designPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Design Prompt: ${block.name}`}
      data-testid="design-prompt-drawer"
    >
      <div
        className="w-full max-w-[480px] h-full bg-[var(--studio-panel)] border-l border-[var(--studio-border-strong)] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[52px] shrink-0 px-4 border-b border-[var(--studio-border)] flex items-center justify-between gap-2 bg-[var(--studio-bg)]">
          <div className="min-w-0">
            <div className="text-[13px] font-bold text-[var(--studio-ink)] truncate">
              {block.name}
            </div>
            <div className="text-[10px] font-mono text-[var(--studio-ink-dim)] uppercase">
              {block.category} · {block.sourceDomain}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-testid="btn-close-prompt-drawer"
            className="h-7 px-2.5 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:bg-[var(--studio-surface-hover)] text-[11px] font-bold text-[var(--studio-ink)]"
          >
            {t.close}
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto studio-scroll p-4 space-y-4">
          {block.sourceUrl && (
            <div className="text-[11px] flex items-center justify-between gap-2 border-b border-[var(--studio-border)] pb-2.5">
              <span className="text-[var(--studio-ink-muted)]">{t.source}</span>
              <a
                href={block.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[var(--studio-accent)] hover:underline truncate max-w-[280px]"
              >
                {block.sourceDomain}
              </a>
            </div>
          )}

          {fieldKeys.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                {t.dataFieldsHeading} ({fieldKeys.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {fieldKeys.map((key) => (
                  <span
                    key={key}
                    className="px-2 py-0.5 rounded-[3px] font-mono text-[11px] bg-[var(--studio-surface)] border border-[var(--studio-border-strong)] text-[var(--studio-ink)]"
                  >
                    {key}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                {t.designPrompt}
              </span>
              {block.designPrompt && (
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="h-7 px-2.5 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:bg-[var(--studio-surface-hover)] text-[11px] font-bold text-[var(--studio-ink)] flex items-center gap-1"
                >
                  <IconCopy className="w-3 h-3" />
                  <span>{copied ? t.copiedPrompt : t.copyPrompt}</span>
                </button>
              )}
            </div>
            <pre
              data-testid="design-prompt-text"
              className="m-0 p-3 rounded-[6px] border border-[var(--studio-border)] bg-[var(--studio-bg)] font-mono text-[12px] leading-relaxed text-[var(--studio-ink)] whitespace-pre-wrap break-words"
            >
              {block.designPrompt || t.noPrompt}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
