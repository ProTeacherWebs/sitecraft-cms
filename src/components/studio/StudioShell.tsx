"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createBlockInstance,
  createDefaultDesign,
  createInitialTemplateData,
  createUid,
} from "@/lib/templates";
import { STUDIO_COPY } from "@/lib/studio-i18n";
import type {
  BlockDesignBase,
  BlockInstance,
  BlockType,
  Breakpoint,
  CmsCategory,
  CmsItem,
  CustomChromeBlock,
  InspectorTab,
  LeftTab,
  Locale,
  SiteProject,
  SpacingHighlight,
  StudioSection,
  TemplateBundle,
  TemplateId,
} from "@/types/sitecraft";
import { TopBar } from "@/components/studio/TopBar";
import { NavRail } from "@/components/studio/NavRail";
import { LeftPanel } from "@/components/studio/LeftPanel";
import { CanvasViewport } from "@/components/studio/CanvasViewport";
import { RightInspector } from "@/components/studio/RightInspector";
import { SectionOverview } from "@/components/studio/SectionOverview";
import { MediaLibraryView } from "@/components/studio/MediaLibraryView";
import { MiniCmsView } from "@/components/studio/MiniCmsView";
import { DesignPromptDrawer } from "@/components/studio/DesignPromptDrawer";
import { ExportModal } from "@/components/studio/ExportModal";

interface HistoryState {
  past: SiteProject[];
  present: SiteProject;
  future: SiteProject[];
}

const HISTORY_LIMIT = 50;

function cloneProject(proj: SiteProject): SiteProject {
  return JSON.parse(JSON.stringify(proj)) as SiteProject;
}

export function StudioShell() {
  const initialBundle = useMemo(() => createInitialTemplateData("shop"), []);
  const [history, setHistory] = useState<HistoryState>({
    past: [],
    present: initialBundle.project,
    future: [],
  });
  const [categories, setCategories] = useState<CmsCategory[]>(initialBundle.categories);
  const [items, setItems] = useState<CmsItem[]>(initialBundle.items);
  const [activeSection, setActiveSection] = useState<StudioSection>("editor");
  const [leftTab, setLeftTab] = useState<LeftTab>("blocks");
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("content");
  const [locale, setLocale] = useState<Locale>("ru");
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("desktop");
  const [activePageId, setActivePageId] = useState<string>(initialBundle.project.pages[0].id);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    initialBundle.project.pages[0].blocks[0]?.id ?? null,
  );
  const [flashedBlockId, setFlashedBlockId] = useState<string | null>(null);
  const [spacingHighlight, setSpacingHighlight] = useState<SpacingHighlight>(null);
  const [syncState, setSyncState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [customBlocks, setCustomBlocks] = useState<CustomChromeBlock[]>([]);
  const [customLoading, setCustomLoading] = useState(false);
  const [promptDrawerBlock, setPromptDrawerBlock] = useState<CustomChromeBlock | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiStatus, setAiStatus] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const hydratedRef = useRef(false);
  const skipNextSaveRef = useRef(false);
  const flashTimerRef = useRef<number | null>(null);

  const fetchCustomBlocks = useCallback(async () => {
    setCustomLoading(true);
    try {
      const res = await fetch("/api/blocks/custom", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { blocks?: CustomChromeBlock[] };
      setCustomBlocks(Array.isArray(data.blocks) ? data.blocks : []);
    } finally {
      setCustomLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/blocks/custom", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<{ blocks?: CustomChromeBlock[] }>) : null))
      .then((data) => {
        if (!active || !data?.blocks) return;
        setCustomBlocks(data.blocks);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const project = history.present;
  const activePage = project.pages.find((p) => p.id === activePageId) ?? project.pages[0];
  const selectedBlock =
    activePage.blocks.find((b) => b.id === selectedBlockId) ?? null;

  // Загрузка сохранённого проекта из SQLite при открытии студии
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/project", { cache: "no-store" });
        if (!res.ok) return;
        const bundle = (await res.json()) as TemplateBundle;
        if (cancelled || !bundle?.project?.pages?.length) return;
        skipNextSaveRef.current = true;
        setHistory({ past: [], present: bundle.project, future: [] });
        setCategories(bundle.categories);
        setItems(bundle.items);
        setActivePageId(bundle.project.pages[0].id);
        setSelectedBlockId(bundle.project.pages[0].blocks[0]?.id ?? null);
        setSyncState("saved");
      } catch {
        if (!cancelled) setSyncState("error");
      } finally {
        if (!cancelled) hydratedRef.current = true;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced авто-сохранение изменений проекта в SQLite
  useEffect(() => {
    if (!hydratedRef.current) return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    const timer = window.setTimeout(async () => {
      setSyncState("saving");
      try {
        const res = await fetch("/api/project", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ project }),
        });
        setSyncState(res.ok ? "saved" : "error");
      } catch {
        setSyncState("error");
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [project]);

  const triggerFlash = useCallback((blockId: string | null) => {
    if (!blockId) return;
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    setFlashedBlockId(null);
    requestAnimationFrame(() => {
      setFlashedBlockId(blockId);
      flashTimerRef.current = window.setTimeout(() => setFlashedBlockId(null), 700);
    });
  }, []);

  const commitProject = useCallback(
    (updater: (draft: SiteProject) => SiteProject, flashId?: string | null) => {
      setHistory((prev) => {
        const next = updater(cloneProject(prev.present));
        next.updatedAt = new Date().toISOString();
        const past = [...prev.past, prev.present].slice(-HISTORY_LIMIT);
        return { past, present: next, future: [] };
      });
      if (flashId) triggerFlash(flashId);
    },
    [triggerFlash],
  );

  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      const nextPast = prev.past.slice(0, -1);
      return { past: nextPast, present: previous, future: [prev.present, ...prev.future] };
    });
    if (selectedBlockId) triggerFlash(selectedBlockId);
  }, [selectedBlockId, triggerFlash]);

  const handleRedo = useCallback(() => {
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;
      const next = prev.future[0];
      const nextFuture = prev.future.slice(1);
      return { past: [...prev.past, prev.present], present: next, future: nextFuture };
    });
    if (selectedBlockId) triggerFlash(selectedBlockId);
  }, [selectedBlockId, triggerFlash]);

  // Горячие клавиши Undo / Redo (Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingField =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isEditingField) return;

      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;

      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  const handleTemplateChange = async (templateId: TemplateId) => {
    setSyncState("saving");
    try {
      const res = await fetch("/api/project", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "switch-template", templateId }),
      });
      if (res.ok) {
        const bundle = (await res.json()) as TemplateBundle;
        skipNextSaveRef.current = true;
        setHistory({ past: [], present: bundle.project, future: [] });
        setCategories(bundle.categories);
        setItems(bundle.items);
        setActivePageId(bundle.project.pages[0].id);
        setSelectedBlockId(bundle.project.pages[0].blocks[0]?.id ?? null);
        setActiveSection("editor");
        setSyncState("saved");
        return;
      }
    } catch {
      setSyncState("error");
    }
    const bundle = createInitialTemplateData(templateId);
    setHistory({ past: [], present: bundle.project, future: [] });
    setCategories(bundle.categories);
    setItems(bundle.items);
    setActivePageId(bundle.project.pages[0].id);
    setSelectedBlockId(bundle.project.pages[0].blocks[0]?.id ?? null);
    setActiveSection("editor");
  };

  const handleAddPage = () => {
    const t = STUDIO_COPY[locale];
    const title = window.prompt(t.newPagePrompt, t.newPageDefault);
    if (!title?.trim()) return;
    const clean = title.trim();
    const slug =
      clean
        .toLowerCase()
        .replace(/[^a-z0-9а-яё]+/gi, "-")
        .replace(/^-|-$/g, "") || `page-${project.pages.length + 1}`;
    const newPageId = createUid("page");
    const firstBlock = createBlockInstance("text", project.brand);
    commitProject((draft) => {
      draft.pages.push({
        id: newPageId,
        slug: `${slug}-${project.pages.length + 1}`,
        title: { ru: clean, uz: clean },
        blocks: [firstBlock],
      });
      return draft;
    });
    setActivePageId(newPageId);
    setSelectedBlockId(firstBlock.id);
    setActiveSection("editor");
  };

  const handleInsertNewBlockAt = (type: Exclude<BlockType, "chrome">, index: number) => {
    const newBlock = createBlockInstance(type, project.brand);
    commitProject((draft) => {
      const page = draft.pages.find((p) => p.id === activePage.id);
      if (!page) return draft;
      page.blocks.splice(index, 0, newBlock);
      return draft;
    }, newBlock.id);
    setSelectedBlockId(newBlock.id);
  };

  const handleAddBlock = (type: Exclude<BlockType, "chrome">) => {
    const currentIndex = activePage.blocks.findIndex((b) => b.id === selectedBlockId);
    const insertAt = currentIndex >= 0 ? currentIndex + 1 : activePage.blocks.length;
    handleInsertNewBlockAt(type, insertAt);
  };

  const buildChromeInstance = (cb: CustomChromeBlock): BlockInstance => ({
    id: createUid("blk-chrome"),
    type: "chrome",
    label: { ru: cb.name, uz: cb.name },
    hidden: false,
    design: createDefaultDesign({
      paddingTop: 24,
      paddingBottom: 24,
      paddingX: 20,
      backgroundColor: "#ffffff",
      textColor: project.brand.ink,
      accentColor: project.brand.accent,
    }),
    content: {
      ru: { ...(cb.fields.ru ?? {}) },
      uz: { ...(cb.fields.uz ?? {}) },
    },
    chromeMeta: {
      customBlockId: cb.id,
      sourceUrl: cb.sourceUrl,
      category: cb.category,
      rawHtml: cb.html,
      designPrompt: cb.designPrompt,
      adaptToPalette: false,
    },
  });

  const handleInsertChromeBlockAt = (customBlockId: string, index: number) => {
    const cb = customBlocks.find((item) => item.id === customBlockId);
    if (!cb) return;
    const newBlock = buildChromeInstance(cb);
    commitProject((draft) => {
      const page = draft.pages.find((p) => p.id === activePage.id);
      if (!page) return draft;
      page.blocks.splice(index, 0, newBlock);
      return draft;
    }, newBlock.id);
    setSelectedBlockId(newBlock.id);
  };

  const handleAddChromeBlock = (cb: CustomChromeBlock) => {
    const currentIndex = activePage.blocks.findIndex((b) => b.id === selectedBlockId);
    const insertAt = currentIndex >= 0 ? currentIndex + 1 : activePage.blocks.length;
    const newBlock = buildChromeInstance(cb);
    commitProject((draft) => {
      const page = draft.pages.find((p) => p.id === activePage.id);
      if (!page) return draft;
      page.blocks.splice(insertAt, 0, newBlock);
      return draft;
    }, newBlock.id);
    setSelectedBlockId(newBlock.id);
  };

  const handleDeleteCustomBlock = async (id: string) => {
    const res = await fetch(`/api/blocks/custom/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCustomBlocks((prev) => prev.filter((item) => item.id !== id));
      if (promptDrawerBlock?.id === id) setPromptDrawerBlock(null);
    }
  };

  const handleToggleAdaptPalette = (enabled: boolean) => {
    if (!selectedBlockId) return;
    commitProject((draft) => {
      const page = draft.pages.find((p) => p.id === activePage.id);
      const blk = page?.blocks.find((b) => b.id === selectedBlockId);
      if (blk?.chromeMeta) {
        blk.chromeMeta.adaptToPalette = enabled;
      }
      return draft;
    }, selectedBlockId);
  };

  const handleAiTranslateBlock = async () => {
    if (!selectedBlock) return;
    const from: Locale = locale;
    const to: Locale = locale === "ru" ? "uz" : "ru";
    setAiBusy(true);
    setAiStatus(null);
    try {
      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "fields",
          from,
          to,
          fields: selectedBlock.content[from],
        }),
      });
      const data = (await res.json()) as {
        fields?: Record<string, string>;
        provider?: string;
        error?: string;
      };
      if (!res.ok || !data.fields) {
        setAiStatus({ tone: "error", text: data.error ?? "ИИ-перевод недоступен." });
        return;
      }
      commitProject((draft) => {
        const page = draft.pages.find((p) => p.id === activePage.id);
        const blk = page?.blocks.find((b) => b.id === selectedBlock.id);
        if (!blk) return draft;
        blk.content[to] = { ...(blk.content[to] ?? {}), ...data.fields };
        return draft;
      }, selectedBlock.id);
      setLocale(to);
      setAiStatus({
        tone: "ok",
        text: `${STUDIO_COPY[locale].ai.okPrefix} ${data.provider ?? "AI"}`,
      });
    } catch {
      setAiStatus({ tone: "error", text: "Сетевая ошибка при запросе ИИ-перевода." });
    } finally {
      setAiBusy(false);
    }
  };

  const handleAiTranslatePage = async () => {
    const from: Locale = locale;
    const to: Locale = locale === "ru" ? "uz" : "ru";
    setAiBusy(true);
    setAiStatus(null);
    try {
      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "page",
          from,
          to,
          blocks: activePage.blocks.map((b) => ({ id: b.id, fields: b.content[from] })),
        }),
      });
      const data = (await res.json()) as {
        blocks?: Array<{ id: string; fields: Record<string, string> }>;
        provider?: string;
        error?: string;
      };
      if (!res.ok || !data.blocks) {
        setAiStatus({ tone: "error", text: data.error ?? "ИИ-перевод недоступен." });
        return;
      }
      const map = new Map(data.blocks.map((b) => [b.id, b.fields]));
      commitProject((draft) => {
        const page = draft.pages.find((p) => p.id === activePage.id);
        if (!page) return draft;
        for (const blk of page.blocks) {
          const translated = map.get(blk.id);
          if (translated) {
            blk.content[to] = { ...(blk.content[to] ?? {}), ...translated };
          }
        }
        return draft;
      }, selectedBlockId);
      setLocale(to);
      setAiStatus({
        tone: "ok",
        text: `${STUDIO_COPY[locale].ai.okPrefix} ${data.provider ?? "AI"}`,
      });
    } catch {
      setAiStatus({ tone: "error", text: "Сетевая ошибка при запросе ИИ-перевода." });
    } finally {
      setAiBusy(false);
    }
  };

  const handleReorderBlocks = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    const movedId = activePage.blocks[fromIndex]?.id ?? null;
    commitProject((draft) => {
      const page = draft.pages.find((p) => p.id === activePage.id);
      if (!page) return draft;
      const [moved] = page.blocks.splice(fromIndex, 1);
      if (!moved) return draft;
      page.blocks.splice(toIndex, 0, moved);
      return draft;
    }, movedId);
  };

  const handleMoveBlock = (blockId: string, direction: "up" | "down") => {
    const idx = activePage.blocks.findIndex((b) => b.id === blockId);
    if (idx < 0) return;
    const target = direction === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= activePage.blocks.length) return;
    handleReorderBlocks(idx, target);
  };

  const handleDuplicateBlock = (blockId: string) => {
    const idx = activePage.blocks.findIndex((b) => b.id === blockId);
    if (idx < 0) return;
    const copy = JSON.parse(JSON.stringify(activePage.blocks[idx])) as BlockInstance;
    copy.id = createUid(`blk-${copy.type}`);
    commitProject((draft) => {
      const page = draft.pages.find((p) => p.id === activePage.id);
      if (!page) return draft;
      page.blocks.splice(idx + 1, 0, copy);
      return draft;
    }, copy.id);
    setSelectedBlockId(copy.id);
  };

  const handleToggleHideBlock = (blockId: string) => {
    commitProject((draft) => {
      const page = draft.pages.find((p) => p.id === activePage.id);
      const blk = page?.blocks.find((b) => b.id === blockId);
      if (blk) blk.hidden = !blk.hidden;
      return draft;
    }, blockId);
  };

  const handleDeleteBlock = (blockId: string) => {
    const idx = activePage.blocks.findIndex((b) => b.id === blockId);
    commitProject((draft) => {
      const page = draft.pages.find((p) => p.id === activePage.id);
      if (!page) return draft;
      page.blocks = page.blocks.filter((b) => b.id !== blockId);
      return draft;
    });
    if (selectedBlockId === blockId) {
      const fallback = activePage.blocks[idx + 1] ?? activePage.blocks[idx - 1] ?? null;
      setSelectedBlockId(fallback?.id ?? null);
    }
  };

  const handleFieldChange = (blockId: string, field: string, value: string) => {
    commitProject((draft) => {
      const page = draft.pages.find((p) => p.id === activePage.id);
      const blk = page?.blocks.find((b) => b.id === blockId);
      if (!blk) return draft;
      blk.content[locale][field] = value;
      return draft;
    });
  };

  const handleMediaChange = (url: string) => {
    if (!selectedBlockId) return;
    commitProject((draft) => {
      const page = draft.pages.find((p) => p.id === activePage.id);
      const blk = page?.blocks.find((b) => b.id === selectedBlockId);
      if (!blk) return draft;
      blk.media = { ...(blk.media ?? {}), image: url };
      return draft;
    });
  };

  const handleDesignChange = <K extends keyof BlockDesignBase>(
    key: K,
    value: BlockDesignBase[K],
  ) => {
    if (!selectedBlockId) return;
    commitProject((draft) => {
      const page = draft.pages.find((p) => p.id === activePage.id);
      const blk = page?.blocks.find((b) => b.id === selectedBlockId);
      if (!blk) return draft;
      if (breakpoint === "desktop") {
        blk.design[key] = value;
      } else {
        blk.design.responsive = blk.design.responsive ?? {};
        blk.design.responsive[breakpoint] = {
          ...(blk.design.responsive[breakpoint] ?? {}),
          [key]: value,
        };
      }
      return draft;
    });
  };

  const handleDesignBatchChange = (patch: Partial<BlockDesignBase>) => {
    if (!selectedBlockId) return;
    commitProject((draft) => {
      const page = draft.pages.find((p) => p.id === activePage.id);
      const blk = page?.blocks.find((b) => b.id === selectedBlockId);
      if (!blk) return draft;
      if (breakpoint === "desktop") {
        Object.assign(blk.design, patch);
      } else {
        blk.design.responsive = blk.design.responsive ?? {};
        blk.design.responsive[breakpoint] = {
          ...(blk.design.responsive[breakpoint] ?? {}),
          ...patch,
        };
      }
      return draft;
    });
  };

  const handleClearDesignOverride = (key: keyof BlockDesignBase) => {
    if (!selectedBlockId || breakpoint === "desktop") return;
    commitProject((draft) => {
      const page = draft.pages.find((p) => p.id === activePage.id);
      const blk = page?.blocks.find((b) => b.id === selectedBlockId);
      const bpMap = blk?.design.responsive?.[breakpoint];
      if (!blk || !bpMap) return draft;
      delete bpMap[key];
      if (Object.keys(bpMap).length === 0 && blk.design.responsive) {
        delete blk.design.responsive[breakpoint];
      }
      return draft;
    }, selectedBlockId);
  };

  const handleResetDesign = () => {
    if (!selectedBlockId) return;
    commitProject((draft) => {
      const page = draft.pages.find((p) => p.id === activePage.id);
      const blk = page?.blocks.find((b) => b.id === selectedBlockId);
      if (!blk) return draft;
      if (breakpoint === "desktop") {
        blk.design = createDefaultDesign({
          backgroundColor: draft.brand.surface,
          textColor: draft.brand.ink,
          accentColor: draft.brand.accent,
        });
      } else if (blk.design.responsive) {
        delete blk.design.responsive[breakpoint];
      }
      return draft;
    }, selectedBlockId);
  };

  const ruComplete = activePage.blocks.every((b) =>
    Object.keys(b.content.ru).every((k) => Boolean(b.content.ru[k]?.trim())),
  );
  const uzComplete = activePage.blocks.every((b) =>
    Object.keys(b.content.ru).every((k) => Boolean(b.content.uz[k]?.trim())),
  );

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[var(--studio-bg)]">
      <TopBar
        locale={locale}
        onLocaleChange={setLocale}
        templateId={project.templateId}
        onTemplateChange={handleTemplateChange}
        pages={project.pages}
        activePageId={activePage.id}
        onPageChange={(id) => {
          setActivePageId(id);
          const nextPage = project.pages.find((p) => p.id === id);
          setSelectedBlockId(nextPage?.blocks[0]?.id ?? null);
        }}
        onAddPage={handleAddPage}
        breakpoint={breakpoint}
        onBreakpointChange={setBreakpoint}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onOpenExport={() => setExportOpen(true)}
        ruComplete={ruComplete}
        uzComplete={uzComplete}
        syncState={syncState}
      />

      <div className="flex-1 min-h-0 flex overflow-hidden">
        <NavRail
          locale={locale}
          activeSection={activeSection}
          onSelect={(section) => {
            if (section === "export") {
              setExportOpen(true);
            } else {
              setActiveSection(section);
            }
          }}
        />

        {activeSection === "editor" ? (
          <>
            <LeftPanel
              locale={locale}
              activeTab={leftTab}
              onTabChange={(tab) => {
                setLeftTab(tab);
                if (tab === "chrome") void fetchCustomBlocks();
              }}
              blocks={activePage.blocks}
              customBlocks={customBlocks}
              customLoading={customLoading}
              selectedBlockId={selectedBlockId}
              onSelectBlock={(id) => {
                setSelectedBlockId(id);
                triggerFlash(id);
              }}
              onAddBlock={handleAddBlock}
              onAddChromeBlock={handleAddChromeBlock}
              onDeleteCustomBlock={(id) => void handleDeleteCustomBlock(id)}
              onRefreshCustomBlocks={() => void fetchCustomBlocks()}
              onOpenDesignPrompt={setPromptDrawerBlock}
              onDuplicateBlock={handleDuplicateBlock}
              onToggleHideBlock={handleToggleHideBlock}
              onDeleteBlock={handleDeleteBlock}
              onReorderBlocks={handleReorderBlocks}
            />

            <CanvasViewport
              locale={locale}
              breakpoint={breakpoint}
              brand={project.brand}
              blocks={activePage.blocks}
              categories={categories}
              items={items}
              selectedBlockId={selectedBlockId}
              flashedBlockId={flashedBlockId}
              spacingHighlight={spacingHighlight}
              onSelectBlock={setSelectedBlockId}
              onFieldChange={handleFieldChange}
              onMoveBlock={handleMoveBlock}
              onDuplicateBlock={handleDuplicateBlock}
              onToggleHideBlock={handleToggleHideBlock}
              onDeleteBlock={handleDeleteBlock}
              onReorderBlocks={handleReorderBlocks}
              onInsertNewBlockAt={handleInsertNewBlockAt}
              onInsertChromeBlockAt={handleInsertChromeBlockAt}
            />

            <RightInspector
              locale={locale}
              breakpoint={breakpoint}
              onBreakpointChange={setBreakpoint}
              activeTab={inspectorTab}
              onTabChange={setInspectorTab}
              brand={project.brand}
              block={selectedBlock}
              onFieldChange={(field, value) => {
                if (selectedBlockId) handleFieldChange(selectedBlockId, field, value);
              }}
              onMediaChange={handleMediaChange}
              onDesignChange={handleDesignChange}
              onDesignBatchChange={handleDesignBatchChange}
              onClearDesignOverride={handleClearDesignOverride}
              onResetDesign={handleResetDesign}
              onSpacingHighlightChange={setSpacingHighlight}
              onToggleAdaptPalette={handleToggleAdaptPalette}
              aiBusy={aiBusy}
              aiStatus={aiStatus}
              onAiTranslateBlock={() => void handleAiTranslateBlock()}
              onAiTranslatePage={() => void handleAiTranslatePage()}
              onOpenBlockPrompt={
                selectedBlock?.chromeMeta
                  ? () => {
                      const found = customBlocks.find(
                        (item) => item.id === selectedBlock.chromeMeta?.customBlockId,
                      );
                      if (found) {
                        setPromptDrawerBlock(found);
                      } else if (selectedBlock.chromeMeta) {
                        setPromptDrawerBlock({
                          id: selectedBlock.chromeMeta.customBlockId,
                          name: selectedBlock.label.ru,
                          category: selectedBlock.chromeMeta.category,
                          sourceUrl: selectedBlock.chromeMeta.sourceUrl,
                          sourceDomain: selectedBlock.chromeMeta.sourceUrl || "custom",
                          html: selectedBlock.chromeMeta.rawHtml,
                          designPrompt: selectedBlock.chromeMeta.designPrompt,
                          fields: selectedBlock.content,
                          createdAt: new Date().toISOString(),
                        });
                      }
                    }
                  : undefined
              }
            />
          </>
        ) : activeSection === "cms" ? (
          <MiniCmsView
            locale={locale}
            siteKind={project.siteKind}
            categories={categories}
            items={items}
            onCategoriesChange={setCategories}
            onItemsChange={setItems}
          />
        ) : activeSection === "media" ? (
          <MediaLibraryView locale={locale} />
        ) : (
          <SectionOverview
            section={activeSection}
            locale={locale}
            project={project}
            categories={categories}
            items={items}
          />
        )}
      </div>

      <DesignPromptDrawer
        locale={locale}
        block={promptDrawerBlock}
        onClose={() => setPromptDrawerBlock(null)}
      />

      <ExportModal
        open={exportOpen}
        locale={locale}
        project={project}
        categories={categories}
        items={items}
        onClose={() => setExportOpen(false)}
      />
    </div>
  );
}
