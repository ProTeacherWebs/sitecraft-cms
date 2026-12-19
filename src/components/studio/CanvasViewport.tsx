"use client";

import React, { useState } from "react";
import { STUDIO_COPY } from "@/lib/studio-i18n";
import { resolveBlockDesign } from "@/lib/templates";
import type {
  BlockInstance,
  BlockType,
  Breakpoint,
  CmsCategory,
  CmsItem,
  Locale,
  SiteBrand,
  SpacingHighlight,
} from "@/types/sitecraft";
import { CanvasRuler } from "@/components/studio/CanvasRuler";
import { BlockRenderer } from "@/components/studio/BlockRenderer";
import {
  IconArrowDown,
  IconArrowUp,
  IconCopy,
  IconEye,
  IconEyeOff,
  IconGrip,
  IconTrash,
} from "@/components/icons/StudioIcons";

interface CanvasViewportProps {
  locale: Locale;
  breakpoint: Breakpoint;
  brand: SiteBrand;
  blocks: BlockInstance[];
  categories: CmsCategory[];
  items: CmsItem[];
  selectedBlockId: string | null;
  flashedBlockId: string | null;
  spacingHighlight: SpacingHighlight;
  onSelectBlock: (id: string) => void;
  onFieldChange: (blockId: string, field: string, value: string) => void;
  onMoveBlock: (blockId: string, direction: "up" | "down") => void;
  onDuplicateBlock: (blockId: string) => void;
  onToggleHideBlock: (blockId: string) => void;
  onDeleteBlock: (blockId: string) => void;
  onReorderBlocks: (fromIndex: number, toIndex: number) => void;
  onInsertNewBlockAt: (type: Exclude<BlockType, "chrome">, index: number) => void;
  onInsertChromeBlockAt: (customBlockId: string, index: number) => void;
}

const FRAME_WIDTH: Record<Breakpoint, string> = {
  desktop: "1280px",
  tablet: "768px",
  mobile: "390px",
};

export function CanvasViewport({
  locale,
  breakpoint,
  brand,
  blocks,
  categories,
  items,
  selectedBlockId,
  flashedBlockId,
  spacingHighlight,
  onSelectBlock,
  onFieldChange,
  onMoveBlock,
  onDuplicateBlock,
  onToggleHideBlock,
  onDeleteBlock,
  onReorderBlocks,
  onInsertNewBlockAt,
  onInsertChromeBlockAt,
}: CanvasViewportProps) {
  const t = STUDIO_COPY[locale];
  const [dragBlockIndex, setDragBlockIndex] = useState<number | null>(null);
  const [dropSlot, setDropSlot] = useState<number | null>(null);
  const [inlineEditing, setInlineEditing] = useState(false);

  const handleDropAt = (e: React.DragEvent, slotIndex: number) => {
    e.preventDefault();
    const chromeId = e.dataTransfer.getData("application/x-sitecraft-chrome-block");
    if (chromeId) {
      onInsertChromeBlockAt(chromeId, slotIndex);
      setDropSlot(null);
      setDragBlockIndex(null);
      return;
    }

    const newType = e.dataTransfer.getData("application/x-sitecraft-new-block") as Exclude<
      BlockType,
      "chrome"
    >;
    if (newType) {
      onInsertNewBlockAt(newType, slotIndex);
      setDropSlot(null);
      setDragBlockIndex(null);
      return;
    }

    const rawIndex = e.dataTransfer.getData("application/x-sitecraft-canvas-index");
    const from = rawIndex ? Number(rawIndex) : dragBlockIndex;
    if (from !== null && !Number.isNaN(from)) {
      const target = slotIndex > from ? slotIndex - 1 : slotIndex;
      if (target !== from) {
        onReorderBlocks(from, target);
      }
    }
    setDropSlot(null);
    setDragBlockIndex(null);
  };

  return (
    <main className="flex-1 min-w-0 min-h-0 flex flex-col bg-[var(--studio-canvas-desk)]">
      <CanvasRuler breakpoint={breakpoint} />

      <div
        data-testid="canvas-scroll"
        className="flex-1 min-h-0 overflow-y-auto overflow-x-auto desk-scroll p-5 md:p-7"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          if (dropSlot !== null) {
            handleDropAt(e, dropSlot);
          } else if (blocks.length === 0) {
            handleDropAt(e, 0);
          }
        }}
      >
        <div
          data-testid="canvas-frame"
          className="sc-canvas-frame mx-auto bg-white border border-[#cbc3b7]"
          style={{
            width: FRAME_WIDTH[breakpoint],
            maxWidth: "100%",
            minHeight: "640px",
          }}
        >
          {blocks.length === 0 ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDropSlot(0);
              }}
              onDrop={(e) => handleDropAt(e, 0)}
              className="min-h-[360px] flex items-center justify-center p-10 text-center text-[#5c554c] border-2 border-dashed border-[#cbc3b7] m-6 rounded-[6px]"
            >
              {t.emptyCanvas}
            </div>
          ) : (
            <div className="flex flex-col">
              {blocks.map((block, index) => {
                const isSelected = block.id === selectedBlockId;
                const isFlashed = block.id === flashedBlockId;
                const hasTablet = Boolean(
                  block.design.responsive?.tablet &&
                    Object.keys(block.design.responsive.tablet).length,
                );
                const hasMobile = Boolean(
                  block.design.responsive?.mobile &&
                    Object.keys(block.design.responsive.mobile).length,
                );
                const resolved =
                  isSelected && spacingHighlight
                    ? resolveBlockDesign(block.design, breakpoint)
                    : null;
                const showMT =
                  resolved && (spacingHighlight === "marginTop" || spacingHighlight === "all");
                const showMB =
                  resolved && (spacingHighlight === "marginBottom" || spacingHighlight === "all");
                const showBlockWidth = resolved && spacingHighlight === "blockWidthPct";

                return (
                  <div
                    key={block.id}
                    draggable={!inlineEditing}
                    data-testid={`canvas-block-${block.id}`}
                    data-block-index={index}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectBlock(block.id);
                    }}
                    onDragStart={(e) => {
                      if (inlineEditing) {
                        e.preventDefault();
                        return;
                      }
                      setDragBlockIndex(index);
                      e.dataTransfer.setData("application/x-sitecraft-canvas-index", String(index));
                      e.dataTransfer.effectAllowed = "move";
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      const rect = e.currentTarget.getBoundingClientRect();
                      const midpoint = rect.top + rect.height / 2;
                      setDropSlot(e.clientY < midpoint ? index : index + 1);
                    }}
                    onDrop={(e) => {
                      e.stopPropagation();
                      const rect = e.currentTarget.getBoundingClientRect();
                      const midpoint = rect.top + rect.height / 2;
                      const slot = e.clientY < midpoint ? index : index + 1;
                      handleDropAt(e, slot);
                    }}
                    onDragEnd={() => {
                      setDragBlockIndex(null);
                      setDropSlot(null);
                    }}
                    className={`sc-block-item relative group ${
                      isFlashed ? "sc-block-flash z-10" : ""
                    } ${block.hidden ? "opacity-45" : ""}`}
                    style={{
                      outline: isSelected ? "2px solid #d95d39" : undefined,
                      outlineOffset: isSelected ? "-2px" : undefined,
                    }}
                  >
                    {/* Верхняя линия вставки DnD */}
                    {dropSlot === index && (
                      <div
                        data-testid="drop-indicator"
                        className="absolute left-0 right-0 top-0 h-[3px] bg-[#d95d39] z-30 pointer-events-none"
                      />
                    )}

                    {/* Ховер-контур для невыделенных блоков */}
                    {!isSelected && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none border border-transparent group-hover:border-[#d95d39]/60 z-20"
                      />
                    )}

                    {/* Тулбар выделенного блока */}
                    {isSelected && (
                      <div
                        data-testid="block-toolbar"
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-2 left-2 z-30 flex items-center gap-0.5 bg-[#1c1b19] text-[#ede9e3] border border-[#3f3c37] rounded-[4px] px-1 py-0.5 shadow-md"
                      >
                        <span
                          title={t.blockActions.drag}
                          className="w-6 h-6 grid place-items-center text-[#a8a29e] cursor-grab"
                        >
                          <IconGrip className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-[11px] font-bold px-1.5 border-r border-[#3f3c37] max-w-[140px] truncate">
                          {block.label[locale] || block.label.ru}
                        </span>
                        {hasTablet && (
                          <span className="px-1 text-[9px] font-mono bg-[#2e2b28] text-[#d98a2b] rounded-[2px] ml-0.5">
                            MD
                          </span>
                        )}
                        {hasMobile && (
                          <span className="px-1 text-[9px] font-mono bg-[#2e2b28] text-[#d95d39] rounded-[2px] ml-0.5">
                            SM
                          </span>
                        )}
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => onMoveBlock(block.id, "up")}
                          aria-label={t.blockActions.up}
                          title={t.blockActions.up}
                          className="w-6 h-6 rounded-[3px] grid place-items-center hover:bg-[#2e2b28] disabled:opacity-30"
                        >
                          <IconArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === blocks.length - 1}
                          onClick={() => onMoveBlock(block.id, "down")}
                          aria-label={t.blockActions.down}
                          title={t.blockActions.down}
                          className="w-6 h-6 rounded-[3px] grid place-items-center hover:bg-[#2e2b28] disabled:opacity-30"
                        >
                          <IconArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          data-testid="toolbar-duplicate"
                          onClick={() => onDuplicateBlock(block.id)}
                          aria-label={t.blockActions.duplicate}
                          title={t.blockActions.duplicate}
                          className="w-6 h-6 rounded-[3px] grid place-items-center hover:bg-[#2e2b28]"
                        >
                          <IconCopy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleHideBlock(block.id)}
                          aria-label={block.hidden ? t.blockActions.show : t.blockActions.hide}
                          title={block.hidden ? t.blockActions.show : t.blockActions.hide}
                          className="w-6 h-6 rounded-[3px] grid place-items-center hover:bg-[#2e2b28]"
                        >
                          {block.hidden ? (
                            <IconEyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <IconEye className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          data-testid="toolbar-delete"
                          onClick={() => onDeleteBlock(block.id)}
                          aria-label={t.blockActions.delete}
                          title={t.blockActions.delete}
                          className="w-6 h-6 rounded-[3px] grid place-items-center hover:bg-[#dc4c46]"
                        >
                          <IconTrash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <BlockRenderer
                      block={block}
                      locale={locale}
                      breakpoint={breakpoint}
                      brand={brand}
                      categories={categories}
                      items={items}
                      isSelected={isSelected}
                      spacingHighlight={isSelected ? spacingHighlight : null}
                      onFieldChange={(field, value) => onFieldChange(block.id, field, value)}
                      onEditingChange={setInlineEditing}
                    />

                    {/* Внешние зоны DevTools: margin-top / margin-bottom (оранжевая штриховка) и width (%) */}
                    {resolved && (showMT || showMB || showBlockWidth) && (
                      <div
                        data-testid="spacing-overlay"
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none z-30"
                      >
                        {showMT && (
                          <div
                            className="w-full border-b border-dashed border-[#e69138] flex items-center justify-center"
                            style={{
                              position: "absolute",
                              top: 0,
                              left: 0,
                              right: 0,
                              height: `${Math.max(resolved.marginTop, 2)}px`,
                              backgroundImage:
                                "repeating-linear-gradient(135deg, rgba(246,178,107,0.48) 0 5px, rgba(246,178,107,0.2) 5px 10px)",
                            }}
                          >
                            <span className="font-mono text-[10px] font-semibold bg-[#1c1b19] text-[#fde68a] px-1.5 py-0.5 rounded-[3px] shadow whitespace-nowrap">
                              margin-top: {resolved.marginTop}px
                            </span>
                          </div>
                        )}
                        {showMB && (
                          <div
                            className="w-full border-t border-dashed border-[#e69138] flex items-center justify-center"
                            style={{
                              position: "absolute",
                              bottom: 0,
                              left: 0,
                              right: 0,
                              height: `${Math.max(resolved.marginBottom, 2)}px`,
                              backgroundImage:
                                "repeating-linear-gradient(135deg, rgba(246,178,107,0.48) 0 5px, rgba(246,178,107,0.2) 5px 10px)",
                            }}
                          >
                            <span className="font-mono text-[10px] font-semibold bg-[#1c1b19] text-[#fde68a] px-1.5 py-0.5 rounded-[3px] shadow whitespace-nowrap">
                              margin-bottom: {resolved.marginBottom}px
                            </span>
                          </div>
                        )}
                        {showBlockWidth && (
                          <>
                            {resolved.blockWidthPct < 100 && (
                              <>
                                <div
                                  style={{
                                    position: "absolute",
                                    top: 0,
                                    bottom: 0,
                                    left: 0,
                                    width: `${(100 - resolved.blockWidthPct) / 2}%`,
                                    backgroundImage:
                                      "repeating-linear-gradient(135deg, rgba(59,130,246,0.26) 0 5px, rgba(59,130,246,0.08) 5px 10px)",
                                    borderRight: "1px dashed #2563eb",
                                  }}
                                />
                                <div
                                  style={{
                                    position: "absolute",
                                    top: 0,
                                    bottom: 0,
                                    right: 0,
                                    width: `${(100 - resolved.blockWidthPct) / 2}%`,
                                    backgroundImage:
                                      "repeating-linear-gradient(135deg, rgba(59,130,246,0.26) 0 5px, rgba(59,130,246,0.08) 5px 10px)",
                                    borderLeft: "1px dashed #2563eb",
                                  }}
                                />
                              </>
                            )}
                            <div
                              className="flex items-center"
                              style={{
                                position: "absolute",
                                top: "10px",
                                left: `${(100 - resolved.blockWidthPct) / 2}%`,
                                width: `${resolved.blockWidthPct}%`,
                              }}
                            >
                              <span className="h-3 w-px bg-[#2563eb]" />
                              <span className="flex-1 h-px bg-[#2563eb]" />
                              <span className="mx-1.5 font-mono text-[10px] font-semibold bg-[#1c1b19] text-[#bfdbfe] px-2 py-0.5 rounded-[3px] shadow whitespace-nowrap">
                                width: {resolved.blockWidthPct}%
                              </span>
                              <span className="flex-1 h-px bg-[#2563eb]" />
                              <span className="h-3 w-px bg-[#2563eb]" />
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {/* Нижняя линия вставки DnD */}
                    {index === blocks.length - 1 && dropSlot === blocks.length && (
                      <div
                        data-testid="drop-indicator"
                        className="absolute left-0 right-0 bottom-0 h-[3px] bg-[#d95d39] z-30 pointer-events-none"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
