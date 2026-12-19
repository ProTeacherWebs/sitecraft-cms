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
                const showPT =
                  resolved && (spacingHighlight === "paddingTop" || spacingHighlight === "all");
                const showPB =
                  resolved && (spacingHighlight === "paddingBottom" || spacingHighlight === "all");
                const showPX =
                  resolved && (spacingHighlight === "paddingX" || spacingHighlight === "all");
                const showMT =
                  resolved && (spacingHighlight === "marginTop" || spacingHighlight === "all");
                const showMB =
                  resolved && (spacingHighlight === "marginBottom" || spacingHighlight === "all");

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
                      onFieldChange={(field, value) => onFieldChange(block.id, field, value)}
                      onEditingChange={setInlineEditing}
                    />

                    {/* Живая подсветка padding / margin при настройке ползунков */}
                    {resolved && (
                      <div
                        data-testid="spacing-overlay"
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none z-20"
                      >
                        {showMT && resolved.marginTop > 0 && (
                          <div
                            className="w-full border-b border-dashed border-[#d98a2b] flex items-center justify-center"
                            style={{
                              position: "absolute",
                              top: 0,
                              left: 0,
                              right: 0,
                              height: `${resolved.marginTop}px`,
                              backgroundColor: "rgba(217, 138, 43, 0.24)",
                            }}
                          >
                            <span className="font-mono text-[10px] font-semibold bg-[#1c1b19] text-[#f5d08c] px-1.5 py-0.5 rounded-[2px]">
                              MT {resolved.marginTop}px
                            </span>
                          </div>
                        )}
                        {showMB && resolved.marginBottom > 0 && (
                          <div
                            className="w-full border-t border-dashed border-[#d98a2b] flex items-center justify-center"
                            style={{
                              position: "absolute",
                              bottom: 0,
                              left: 0,
                              right: 0,
                              height: `${resolved.marginBottom}px`,
                              backgroundColor: "rgba(217, 138, 43, 0.24)",
                            }}
                          >
                            <span className="font-mono text-[10px] font-semibold bg-[#1c1b19] text-[#f5d08c] px-1.5 py-0.5 rounded-[2px]">
                              MB {resolved.marginBottom}px
                            </span>
                          </div>
                        )}
                        {showPT && (
                          <div
                            className="border-b border-[#d95d39] flex items-center justify-center"
                            style={{
                              position: "absolute",
                              top: `${resolved.marginTop}px`,
                              left: 0,
                              right: 0,
                              height: `${Math.max(resolved.paddingTop, 2)}px`,
                              backgroundColor: "rgba(217, 93, 57, 0.24)",
                            }}
                          >
                            <span className="font-mono text-[10px] font-semibold bg-[#d95d39] text-[#fffdfb] px-1.5 py-0.5 rounded-[2px]">
                              PT {resolved.paddingTop}px
                            </span>
                          </div>
                        )}
                        {showPB && (
                          <div
                            className="border-t border-[#d95d39] flex items-center justify-center"
                            style={{
                              position: "absolute",
                              bottom: `${resolved.marginBottom}px`,
                              left: 0,
                              right: 0,
                              height: `${Math.max(resolved.paddingBottom, 2)}px`,
                              backgroundColor: "rgba(217, 93, 57, 0.24)",
                            }}
                          >
                            <span className="font-mono text-[10px] font-semibold bg-[#d95d39] text-[#fffdfb] px-1.5 py-0.5 rounded-[2px]">
                              PB {resolved.paddingBottom}px
                            </span>
                          </div>
                        )}
                        {showPX && (
                          <>
                            <div
                              className="border-r border-[#d95d39] flex items-center justify-center"
                              style={{
                                position: "absolute",
                                top: `${resolved.marginTop}px`,
                                bottom: `${resolved.marginBottom}px`,
                                left: 0,
                                width: `${Math.max(resolved.paddingX, 2)}px`,
                                backgroundColor: "rgba(217, 93, 57, 0.22)",
                              }}
                            >
                              <span className="font-mono text-[10px] font-semibold bg-[#d95d39] text-[#fffdfb] px-1 py-0.5 rounded-[2px]">
                                {resolved.paddingX}
                              </span>
                            </div>
                            <div
                              className="border-l border-[#d95d39] flex items-center justify-center"
                              style={{
                                position: "absolute",
                                top: `${resolved.marginTop}px`,
                                bottom: `${resolved.marginBottom}px`,
                                right: 0,
                                width: `${Math.max(resolved.paddingX, 2)}px`,
                                backgroundColor: "rgba(217, 93, 57, 0.22)",
                              }}
                            >
                              <span className="font-mono text-[10px] font-semibold bg-[#d95d39] text-[#fffdfb] px-1 py-0.5 rounded-[2px]">
                                {resolved.paddingX}
                              </span>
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
