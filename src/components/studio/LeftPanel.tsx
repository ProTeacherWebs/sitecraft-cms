"use client";

import React, { useMemo, useState } from "react";
import { BLOCK_CATALOG } from "@/lib/templates";
import { STUDIO_COPY } from "@/lib/studio-i18n";
import { compileTailwindClasses } from "@/lib/tailwind-runtime";
import { applyDataFieldsToHtml } from "@/lib/sanitize-html";
import type {
  BlockInstance,
  BlockType,
  CustomChromeBlock,
  LeftTab,
  Locale,
} from "@/types/sitecraft";
import {
  IconBlocks,
  IconChrome,
  IconCopy,
  IconEye,
  IconEyeOff,
  IconGrip,
  IconLayers,
  IconPlus,
  IconTrash,
} from "@/components/icons/StudioIcons";

interface LeftPanelProps {
  locale: Locale;
  activeTab: LeftTab;
  onTabChange: (tab: LeftTab) => void;
  blocks: BlockInstance[];
  customBlocks: CustomChromeBlock[];
  customLoading: boolean;
  selectedBlockId: string | null;
  onSelectBlock: (id: string) => void;
  onAddBlock: (type: Exclude<BlockType, "chrome">) => void;
  onAddChromeBlock: (cb: CustomChromeBlock) => void;
  onDeleteCustomBlock: (id: string) => void;
  onRefreshCustomBlocks: () => void;
  onOpenDesignPrompt: (cb: CustomChromeBlock) => void;
  onDuplicateBlock: (id: string) => void;
  onToggleHideBlock: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  onReorderBlocks: (fromIndex: number, toIndex: number) => void;
}

function ChromeMiniPreview({ cb, locale }: { cb: CustomChromeBlock; locale: Locale }) {
  const scopeId = `mini-${cb.id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const previewCss = useMemo(
    () => compileTailwindClasses(cb.html, `[data-mini-scope="${scopeId}"]`),
    [cb.html, scopeId],
  );
  const renderedHtml = useMemo(() => {
    const fields = { ...(cb.fields.ru ?? {}), ...(cb.fields[locale] ?? {}) };
    return applyDataFieldsToHtml(cb.html, fields);
  }, [cb.html, cb.fields, locale]);

  if (cb.previewImage) {
    return (
      <div className="h-[88px] rounded-[4px] overflow-hidden border border-[var(--studio-border)] bg-white">
        <img src={cb.previewImage} alt={cb.name} className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div className="h-[88px] rounded-[4px] overflow-hidden border border-[var(--studio-border)] bg-white relative pointer-events-none select-none">
      <style dangerouslySetInnerHTML={{ __html: previewCss }} />
      <div
        data-mini-scope={scopeId}
        style={{
          width: "1024px",
          transform: "scale(0.235)",
          transformOrigin: "top left",
        }}
        dangerouslySetInnerHTML={{ __html: renderedHtml }}
      />
    </div>
  );
}

function BlockWireframe({ type }: { type: Exclude<BlockType, "chrome"> }) {
  return (
    <svg
      viewBox="0 0 68 38"
      className="w-[68px] h-[38px] shrink-0 rounded-[3px] border border-[var(--studio-border-strong)] bg-[#141312]"
      aria-hidden="true"
    >
      {type === "navbar" && (
        <>
          <rect x="4" y="13" width="60" height="12" fill="#242220" stroke="#433f3a" />
          <rect x="8" y="17.5" width="12" height="3" fill="#ede9e3" />
          <rect x="25" y="18" width="6" height="2" fill="#78716c" />
          <rect x="33" y="18" width="6" height="2" fill="#78716c" />
          <rect x="41" y="18" width="6" height="2" fill="#78716c" />
          <rect x="51" y="16.5" width="9" height="5" fill="#d95d39" />
        </>
      )}
      {type === "hero" && (
        <>
          <rect x="6" y="8" width="26" height="4" fill="#ede9e3" />
          <rect x="6" y="15" width="22" height="2.5" fill="#78716c" />
          <rect x="6" y="23" width="14" height="5" fill="#d95d39" />
          <rect x="38" y="7" width="24" height="24" fill="#2e2b28" stroke="#433f3a" />
        </>
      )}
      {type === "split" && (
        <>
          <rect x="6" y="7" width="24" height="24" fill="#2e2b28" stroke="#433f3a" />
          <rect x="36" y="9" width="24" height="3.5" fill="#ede9e3" />
          <rect x="36" y="16" width="22" height="2" fill="#78716c" />
          <rect x="36" y="20" width="18" height="2" fill="#78716c" />
          <rect x="36" y="26" width="12" height="4" fill="#d95d39" />
        </>
      )}
      {type === "features" && (
        <>
          <rect x="18" y="5" width="32" height="3" fill="#ede9e3" />
          <rect x="6" y="13" width="16" height="19" fill="#242220" stroke="#433f3a" />
          <rect x="26" y="13" width="16" height="19" fill="#242220" stroke="#433f3a" />
          <rect x="46" y="13" width="16" height="19" fill="#242220" stroke="#433f3a" />
        </>
      )}
      {type === "metrics" && (
        <>
          <rect x="6" y="12" width="14" height="6" fill="#d95d39" />
          <rect x="27" y="12" width="14" height="6" fill="#ede9e3" />
          <rect x="48" y="12" width="14" height="6" fill="#ede9e3" />
          <rect x="6" y="22" width="14" height="2.5" fill="#78716c" />
          <rect x="27" y="22" width="14" height="2.5" fill="#78716c" />
          <rect x="48" y="22" width="14" height="2.5" fill="#78716c" />
        </>
      )}
      {type === "pricing" && (
        <>
          <rect x="8" y="7" width="23" height="25" fill="#242220" stroke="#433f3a" />
          <rect x="37" y="7" width="23" height="25" fill="#242220" stroke="#d95d39" />
          <rect x="12" y="12" width="12" height="3" fill="#ede9e3" />
          <rect x="41" y="12" width="12" height="3" fill="#ede9e3" />
        </>
      )}
      {type === "feed" && (
        <>
          <rect x="6" y="6" width="10" height="3" fill="#d95d39" />
          <rect x="19" y="6" width="10" height="3" fill="#433f3a" />
          <rect x="32" y="6" width="10" height="3" fill="#433f3a" />
          <rect x="6" y="13" width="16" height="19" fill="#2e2b28" />
          <rect x="26" y="13" width="16" height="19" fill="#2e2b28" />
          <rect x="46" y="13" width="16" height="19" fill="#2e2b28" />
        </>
      )}
      {type === "cta" && (
        <>
          <rect x="14" y="10" width="40" height="4" fill="#ede9e3" />
          <rect x="20" y="17" width="28" height="2.5" fill="#78716c" />
          <rect x="24" y="24" width="20" height="6" fill="#d95d39" />
        </>
      )}
      {type === "text" && (
        <>
          <rect x="10" y="8" width="32" height="3.5" fill="#ede9e3" />
          <rect x="10" y="15" width="48" height="2.2" fill="#78716c" />
          <rect x="10" y="20" width="44" height="2.2" fill="#78716c" />
          <rect x="10" y="25" width="34" height="2.2" fill="#78716c" />
        </>
      )}
      {type === "footer" && (
        <>
          <rect x="4" y="19" width="60" height="15" fill="#242220" stroke="#433f3a" />
          <rect x="9" y="24" width="16" height="3" fill="#ede9e3" />
          <rect x="42" y="24" width="16" height="2.5" fill="#78716c" />
        </>
      )}
    </svg>
  );
}

export function LeftPanel({
  locale,
  activeTab,
  onTabChange,
  blocks,
  customBlocks,
  customLoading,
  selectedBlockId,
  onSelectBlock,
  onAddBlock,
  onAddChromeBlock,
  onDeleteCustomBlock,
  onRefreshCustomBlocks,
  onOpenDesignPrompt,
  onDuplicateBlock,
  onToggleHideBlock,
  onDeleteBlock,
  onReorderBlocks,
}: LeftPanelProps) {
  const t = STUDIO_COPY[locale];
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  return (
    <aside className="w-[284px] shrink-0 bg-[var(--studio-panel)] border-r border-[var(--studio-border)] flex flex-col min-h-0">
      {/* Вкладки левой панели */}
      <div
        role="tablist"
        aria-label="Палитра редактора"
        className="h-[42px] shrink-0 border-b border-[var(--studio-border)] grid grid-cols-3 bg-[var(--studio-bg)]"
      >
        {(
          [
            { id: "blocks", label: t.leftTabs.blocks, Icon: IconBlocks },
            {
              id: "chrome",
              label:
                customBlocks.length > 0
                  ? `${t.leftTabs.chrome} (${customBlocks.length})`
                  : t.leftTabs.chrome,
              Icon: IconChrome,
            },
            { id: "structure", label: t.leftTabs.structure, Icon: IconLayers },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`left-tab-${id}`}
              onClick={() => onTabChange(id)}
              className={`flex items-center justify-center gap-1 px-1 text-[11px] font-bold border-b-2 transition-colors ${
                active
                  ? "border-[var(--studio-accent)] bg-[var(--studio-panel)] text-[var(--studio-ink)]"
                  : "border-transparent text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Независимо прокручиваемый список */}
      <div
        data-testid="left-panel-scroll"
        className="flex-1 min-h-0 overflow-y-auto studio-scroll p-3 space-y-2"
      >
        {activeTab === "blocks" && (
          <>
            <p className="text-[11px] text-[var(--studio-ink-muted)] pb-1">{t.addBlockHint}</p>
            <div className="space-y-2">
              {BLOCK_CATALOG.map((entry) => (
                <div
                  key={entry.type}
                  draggable
                  data-testid={`catalog-block-${entry.type}`}
                  onDragStart={(e) => {
                    e.dataTransfer.setData("application/x-sitecraft-new-block", entry.type);
                    e.dataTransfer.effectAllowed = "copy";
                  }}
                  className="group flex items-center gap-2.5 p-2 rounded-[6px] bg-[var(--studio-surface)] border border-[var(--studio-border)] hover:border-[var(--studio-border-strong)] cursor-grab active:cursor-grabbing"
                >
                  <BlockWireframe type={entry.type} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] font-bold text-[var(--studio-ink)] truncate">
                      {entry.label[locale]}
                    </div>
                    <div className="text-[11px] text-[var(--studio-ink-muted)] line-clamp-2 leading-snug">
                      {entry.description[locale]}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`${entry.label[locale]} +`}
                    data-testid={`add-block-${entry.type}`}
                    onClick={() => onAddBlock(entry.type)}
                    className="w-7 h-7 shrink-0 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-panel)] text-[var(--studio-ink)] hover:bg-[var(--studio-accent)] hover:border-[var(--studio-accent)] hover:text-[var(--studio-accent-ink)] grid place-items-center transition-colors"
                  >
                    <IconPlus className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === "chrome" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-[var(--studio-ink-dim)]">
                {t.emptyChromeEndpoint}
              </span>
              <button
                type="button"
                data-testid="btn-refresh-chrome"
                onClick={onRefreshCustomBlocks}
                className="h-6 px-2 rounded-[3px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:bg-[var(--studio-surface-hover)] text-[10px] font-bold text-[var(--studio-ink)]"
              >
                {t.chrome.refresh}
              </button>
            </div>

            {customLoading ? (
              <p className="text-[12px] text-[var(--studio-ink-muted)] py-4 text-center">
                {t.chrome.loading}
              </p>
            ) : customBlocks.length === 0 ? (
              <div className="rounded-[6px] border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface)] p-4 space-y-2">
                <div className="flex items-center gap-2 text-[var(--studio-ink)]">
                  <IconChrome className="w-4 h-4 text-[var(--studio-accent)]" />
                  <h3 className="text-[13px] font-bold">{t.emptyChromeTitle}</h3>
                </div>
                <p className="text-[12px] text-[var(--studio-ink-muted)] leading-relaxed">
                  {t.emptyChromeDesc}
                </p>
                <div className="text-[11px] font-mono text-[var(--studio-ink-dim)] bg-[var(--studio-bg)] border border-[var(--studio-border)] rounded-[4px] px-2.5 py-2">
                  {t.emptyChromeEndpoint}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {customBlocks.map((cb) => (
                  <article
                    key={cb.id}
                    draggable
                    data-testid={`chrome-card-${cb.id}`}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("application/x-sitecraft-chrome-block", cb.id);
                      e.dataTransfer.effectAllowed = "copy";
                    }}
                    className="rounded-[6px] border border-[var(--studio-border)] bg-[var(--studio-surface)] hover:border-[var(--studio-border-strong)] p-2 space-y-2 cursor-grab active:cursor-grabbing"
                  >
                    <ChromeMiniPreview cb={cb} locale={locale} />
                    <div className="space-y-0.5">
                      <div className="text-[12px] font-bold text-[var(--studio-ink)] truncate">
                        {cb.name}
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-[var(--studio-ink-dim)]">
                        <span className="truncate">{cb.sourceDomain}</span>
                        <span className="uppercase px-1 py-0.5 rounded-[2px] bg-[var(--studio-bg)] border border-[var(--studio-border)]">
                          {cb.category}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        data-testid={`add-chrome-block-${cb.id}`}
                        onClick={() => onAddChromeBlock(cb)}
                        className="flex-1 h-7 rounded-[4px] bg-[var(--studio-accent)] hover:bg-[var(--studio-accent-hover)] text-[var(--studio-accent-ink)] text-[11px] font-bold"
                      >
                        {t.chrome.addToCanvas}
                      </button>
                      <button
                        type="button"
                        data-testid={`btn-design-prompt-${cb.id}`}
                        onClick={() => onOpenDesignPrompt(cb)}
                        className="h-7 px-2 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-panel)] hover:bg-[var(--studio-surface-hover)] text-[10px] font-bold text-[var(--studio-ink)]"
                      >
                        Prompt
                      </button>
                      <button
                        type="button"
                        aria-label={t.chrome.deleteBlock}
                        onClick={() => onDeleteCustomBlock(cb.id)}
                        className="h-7 w-7 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-panel)] hover:bg-[var(--studio-danger)] hover:border-[var(--studio-danger)] hover:text-white grid place-items-center text-[var(--studio-ink-muted)]"
                      >
                        <IconTrash className="w-3 h-3" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "structure" && (
          <div className="space-y-1.5">
            {blocks.length === 0 ? (
              <p className="text-[12px] text-[var(--studio-ink-muted)] py-4 text-center">
                {t.emptyCanvas}
              </p>
            ) : (
              blocks.map((block, index) => {
                const selected = block.id === selectedBlockId;
                const isOver = overIndex === index && dragIndex !== null && dragIndex !== index;
                return (
                  <div
                    key={block.id}
                    draggable
                    data-testid={`layer-item-${block.id}`}
                    onDragStart={(e) => {
                      setDragIndex(index);
                      e.dataTransfer.setData("application/x-sitecraft-layer-index", String(index));
                      e.dataTransfer.effectAllowed = "move";
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setOverIndex(index);
                    }}
                    onDragLeave={() => {
                      if (overIndex === index) setOverIndex(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const raw = e.dataTransfer.getData("application/x-sitecraft-layer-index");
                      const from = raw ? Number(raw) : dragIndex;
                      if (from !== null && !Number.isNaN(from) && from !== index) {
                        onReorderBlocks(from, index);
                      }
                      setDragIndex(null);
                      setOverIndex(null);
                    }}
                    onDragEnd={() => {
                      setDragIndex(null);
                      setOverIndex(null);
                    }}
                    className={`relative rounded-[4px] border px-2 py-1.5 flex items-center gap-1.5 transition-colors ${
                      selected
                        ? "bg-[var(--studio-surface)] border-[var(--studio-accent)] text-[var(--studio-ink)]"
                        : "bg-[var(--studio-bg)] border-[var(--studio-border)] text-[var(--studio-ink-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-ink)]"
                    } ${block.hidden ? "opacity-55" : ""}`}
                  >
                    {isOver && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 -top-1 h-[2px] bg-[var(--studio-accent)]"
                      />
                    )}
                    <span
                      className="text-[var(--studio-ink-dim)] cursor-grab shrink-0"
                      aria-hidden="true"
                    >
                      <IconGrip className="w-3.5 h-3.5" />
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectBlock(block.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="text-[12px] font-bold truncate">
                        {block.label[locale] || block.label.ru}
                      </div>
                      <div className="text-[10px] font-mono text-[var(--studio-ink-dim)] uppercase">
                        {block.type}
                        {block.hidden ? ` · ${t.hiddenBadge}` : ""}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleHideBlock(block.id)}
                      aria-label={block.hidden ? t.blockActions.show : t.blockActions.hide}
                      className="w-6 h-6 rounded-[3px] grid place-items-center hover:bg-[var(--studio-surface-hover)]"
                    >
                      {block.hidden ? (
                        <IconEyeOff className="w-3 h-3" />
                      ) : (
                        <IconEye className="w-3 h-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateBlock(block.id)}
                      aria-label={t.blockActions.duplicate}
                      className="w-6 h-6 rounded-[3px] grid place-items-center hover:bg-[var(--studio-surface-hover)]"
                    >
                      <IconCopy className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBlock(block.id)}
                      aria-label={t.blockActions.delete}
                      className="w-6 h-6 rounded-[3px] grid place-items-center hover:bg-[var(--studio-danger)] hover:text-white"
                    >
                      <IconTrash className="w-3 h-3" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
