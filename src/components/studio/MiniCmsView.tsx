"use client";

import React, { useEffect, useState } from "react";
import { formatUzs } from "@/lib/templates";
import { slugify } from "@/lib/slugify";
import { STUDIO_COPY } from "@/lib/studio-i18n";
import { ImageUploader } from "@/components/studio/ImageUploader";
import type { CmsCategory, CmsItem, Locale } from "@/types/sitecraft";
import { IconPlus, IconTrash } from "@/components/icons/StudioIcons";

interface MiniCmsViewProps {
  locale: Locale;
  siteKind: "articles" | "products";
  categories: CmsCategory[];
  items: CmsItem[];
  onCategoriesChange: (next: CmsCategory[]) => void;
  onItemsChange: (next: CmsItem[]) => void;
}

function createEmptyItem(kind: "article" | "product", defaultCatId: string): CmsItem {
  return {
    id: "",
    slug: "",
    kind,
    categoryId: defaultCatId,
    title: { ru: "", uz: "" },
    excerpt: { ru: "", uz: "" },
    body: { ru: "", uz: "" },
    priceUzs: kind === "product" ? 0 : undefined,
    badge: kind === "product" ? { ru: "", uz: "" } : undefined,
    image: "",
    publishedAt: new Date().toISOString().slice(0, 10),
  };
}

export function MiniCmsView({
  locale,
  siteKind,
  categories,
  items,
  onCategoriesChange,
  onItemsChange,
}: MiniCmsViewProps) {
  const t = STUDIO_COPY[locale].cmsPreview;
  const isShop = siteKind === "products";

  const [catFilter, setCatFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [newCatRu, setNewCatRu] = useState("");
  const [newCatUz, setNewCatUz] = useState("");
  const [catBusy, setCatBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [formLocale, setFormLocale] = useState<Locale>(locale);
  const [draft, setDraft] = useState<CmsItem>(() =>
    createEmptyItem(isShop ? "product" : "article", categories[0]?.id ?? ""),
  );
  const [saving, setSaving] = useState(false);
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const visibleItems = items.filter((item) => {
    const matchCat = catFilter === "all" || item.categoryId === catFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.title.ru.toLowerCase().includes(q) ||
      item.title.uz.toLowerCase().includes(q) ||
      item.slug.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatRu.trim()) return;
    setCatBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/cms/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: { ru: newCatRu.trim(), uz: newCatUz.trim() || newCatRu.trim() },
        }),
      });
      const data = (await res.json()) as { category?: CmsCategory; error?: string };
      if (!res.ok || !data.category) {
        setError(data.error ?? "Не удалось добавить категорию.");
        return;
      }
      onCategoriesChange([...categories, data.category]);
      setNewCatRu("");
      setNewCatUz("");
    } catch {
      setError("Сетевая ошибка при создании категории.");
    } finally {
      setCatBusy(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/cms/categories/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      onCategoriesChange(categories.filter((c) => c.id !== id));
      onItemsChange(
        items.map((item) => (item.categoryId === id ? { ...item, categoryId: "" } : item)),
      );
      if (catFilter === id) setCatFilter("all");
    } catch {
      setError("Не удалось удалить категорию.");
    }
  };

  const openCreateDrawer = () => {
    setDraft(
      createEmptyItem(
        isShop ? "product" : "article",
        catFilter !== "all" ? catFilter : categories[0]?.id ?? "",
      ),
    );
    setFormLocale(locale);
    setDrawerError(null);
    setAiNote(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (item: CmsItem) => {
    setDraft(JSON.parse(JSON.stringify(item)) as CmsItem);
    setFormLocale(locale);
    setDrawerError(null);
    setAiNote(null);
    setDrawerOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.ru.trim()) {
      setDrawerError(
        locale === "ru" ? "Заполните название на русском (RU)." : "Ruscha nomini (RU) kiriting.",
      );
      return;
    }

    setSaving(true);
    setDrawerError(null);
    const payload = {
      slug: draft.slug.trim() || slugify(draft.title.ru, isShop ? "product" : "article"),
      kind: isShop ? "product" : "article",
      categoryId: draft.categoryId,
      title: draft.title,
      excerpt: draft.excerpt,
      body: draft.body,
      priceUzs: isShop ? Number(draft.priceUzs ?? 0) : undefined,
      badge: isShop ? draft.badge : undefined,
      image: draft.image || undefined,
      publishedAt: draft.publishedAt || new Date().toISOString().slice(0, 10),
    };

    try {
      const isEdit = Boolean(draft.id);
      const res = await fetch(
        isEdit ? `/api/cms/items/${encodeURIComponent(draft.id)}` : "/api/cms/items",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json()) as { item?: CmsItem; error?: string };
      if (!res.ok || !data.item) {
        setDrawerError(data.error ?? "Не удалось сохранить запись.");
        return;
      }

      if (isEdit) {
        onItemsChange(items.map((x) => (x.id === data.item!.id ? data.item! : x)));
      } else {
        onItemsChange([data.item, ...items]);
      }
      setDrawerOpen(false);
    } catch {
      setDrawerError("Сетевая ошибка при сохранении записи.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async () => {
    if (!draft.id) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/cms/items/${encodeURIComponent(draft.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setDrawerError("Не удалось удалить запись.");
        return;
      }
      onItemsChange(items.filter((x) => x.id !== draft.id));
      setDrawerOpen(false);
    } catch {
      setDrawerError("Сетевая ошибка при удалении.");
    } finally {
      setSaving(false);
    }
  };

  const handleAiTranslateItem = async () => {
    const from: Locale = formLocale;
    const to: Locale = formLocale === "ru" ? "uz" : "ru";
    const fields: Record<string, string> = {
      title: draft.title[from],
      excerpt: draft.excerpt[from],
      body: draft.body[from],
    };
    if (isShop && draft.badge?.[from]) {
      fields.badge = draft.badge[from];
    }

    setAiBusy(true);
    setDrawerError(null);
    setAiNote(null);
    try {
      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "fields", from, to, fields }),
      });
      const data = (await res.json()) as {
        fields?: Record<string, string>;
        provider?: string;
        error?: string;
      };
      if (!res.ok || !data.fields) {
        setDrawerError(data.error ?? "ИИ-перевод недоступен.");
        return;
      }
      setDraft((prev) => ({
        ...prev,
        title: { ...prev.title, [to]: data.fields?.title ?? prev.title[to] },
        excerpt: { ...prev.excerpt, [to]: data.fields?.excerpt ?? prev.excerpt[to] },
        body: { ...prev.body, [to]: data.fields?.body ?? prev.body[to] },
        badge: isShop
          ? {
              ru: prev.badge?.ru ?? "",
              uz: prev.badge?.uz ?? "",
              [to]: data.fields?.badge ?? prev.badge?.[to] ?? "",
            }
          : prev.badge,
      }));
      setFormLocale(to);
      setAiNote(`${STUDIO_COPY[locale].ai.okPrefix} ${data.provider ?? "AI"}`);
    } catch {
      setDrawerError("Сетевая ошибка при запросе ИИ-перевода.");
    } finally {
      setAiBusy(false);
    }
  };

  return (
    <main className="flex-1 min-w-0 min-h-0 overflow-y-auto studio-scroll bg-[var(--studio-bg)] p-6">
      <div className="max-w-[1160px] mx-auto space-y-5">
        {/* Заголовок, поиск и добавление */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1
              className="text-[22px] font-bold text-[var(--studio-ink)]"
              style={{ fontFamily: "var(--font-display), sans-serif" }}
            >
              {isShop ? t.titleProducts : t.titleArticles}
            </h1>
            <p className="text-[13px] text-[var(--studio-ink-muted)] max-w-[72ch]">
              {t.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="search"
              data-testid="cms-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="h-9 w-[220px] rounded-[4px] bg-[var(--studio-panel)] border border-[var(--studio-border-strong)] px-3 text-[12px] text-[var(--studio-ink)] outline-none focus:border-[var(--studio-accent)]"
            />
            <button
              type="button"
              data-testid="cms-add-item"
              onClick={openCreateDrawer}
              className="h-9 px-3.5 rounded-[4px] bg-[var(--studio-accent)] hover:bg-[var(--studio-accent-hover)] text-[var(--studio-accent-ink)] text-[12px] font-bold flex items-center gap-1.5"
            >
              <IconPlus className="w-3.5 h-3.5" />
              <span>{isShop ? t.addProduct : t.addArticle}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-[4px] border border-[#dc4c4655] bg-[#dc4c4618] px-3 py-2 text-[12px] text-[var(--studio-danger)]">
            {error}
          </div>
        )}

        {/* Фильтр и добавление категорий */}
        <div className="rounded-[6px] border border-[var(--studio-border)] bg-[var(--studio-panel)] p-3 space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCatFilter("all")}
              className={`h-7 px-3 rounded-[4px] border text-[12px] font-bold ${
                catFilter === "all"
                  ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                  : "bg-[var(--studio-bg)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
              }`}
            >
              {t.allCategories} ({items.length})
            </button>
            {categories.map((cat) => {
              const count = items.filter((i) => i.categoryId === cat.id).length;
              const active = catFilter === cat.id;
              return (
                <div
                  key={cat.id}
                  className={`inline-flex items-center h-7 rounded-[4px] border text-[12px] font-bold overflow-hidden ${
                    active
                      ? "bg-[var(--studio-accent)] border-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                      : "bg-[var(--studio-bg)] border-[var(--studio-border-strong)] text-[var(--studio-ink-muted)]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setCatFilter(cat.id)}
                    className="h-full px-2.5 hover:opacity-90"
                  >
                    {cat.name[locale] || cat.name.ru} ({count})
                  </button>
                  <button
                    type="button"
                    aria-label={t.deleteCategory}
                    title={t.deleteCategory}
                    onClick={() => void handleDeleteCategory(cat.id)}
                    className="h-full px-1.5 border-l border-current/20 hover:bg-[#dc4c46] hover:text-white text-[11px]"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={(e) => void handleAddCategory(e)}
            className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--studio-border)]"
          >
            <input
              type="text"
              data-testid="cms-cat-ru"
              value={newCatRu}
              onChange={(e) => setNewCatRu(e.target.value)}
              placeholder={t.catPlaceholderRu}
              className="h-8 w-[190px] rounded-[4px] bg-[var(--studio-bg)] border border-[var(--studio-border-strong)] px-2.5 text-[12px] text-[var(--studio-ink)] outline-none focus:border-[var(--studio-accent)]"
            />
            <input
              type="text"
              data-testid="cms-cat-uz"
              value={newCatUz}
              onChange={(e) => setNewCatUz(e.target.value)}
              placeholder={t.catPlaceholderUz}
              className="h-8 w-[190px] rounded-[4px] bg-[var(--studio-bg)] border border-[var(--studio-border-strong)] px-2.5 text-[12px] text-[var(--studio-ink)] outline-none focus:border-[var(--studio-accent)]"
            />
            <button
              type="submit"
              data-testid="cms-add-cat"
              disabled={catBusy || !newCatRu.trim()}
              className="h-8 px-3 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:bg-[var(--studio-surface-hover)] disabled:opacity-40 text-[12px] font-bold text-[var(--studio-ink)] flex items-center gap-1"
            >
              <IconPlus className="w-3 h-3" />
              <span>{t.addCategory}</span>
            </button>
          </form>
        </div>

        {/* Плотная таблица 42px */}
        <div className="border border-[var(--studio-border)] rounded-[6px] overflow-x-auto bg-[var(--studio-panel)]">
          <table className="w-full border-collapse text-[13px]" data-testid="cms-table">
            <thead>
              <tr className="h-[38px] border-b border-[var(--studio-border)] text-left text-[11px] uppercase tracking-[0.04em] text-[var(--studio-ink-muted)] bg-[var(--studio-bg)]">
                <th className="px-3 font-bold">{t.colTitle}</th>
                <th className="px-3 font-bold">{t.colCategory}</th>
                {isShop && <th className="px-3 font-bold text-right">{t.colPrice}</th>}
                <th className="px-3 font-bold">{t.colDate}</th>
                <th className="px-3 font-bold text-right">{t.colStatus}</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={isShop ? 5 : 4}
                    className="px-3 py-8 text-center text-[var(--studio-ink-muted)]"
                  >
                    {t.empty}
                  </td>
                </tr>
              ) : (
                visibleItems.map((item) => {
                  const cat = categories.find((c) => c.id === item.categoryId);
                  const ruOk = Boolean(item.title.ru?.trim());
                  const uzOk = Boolean(item.title.uz?.trim());
                  return (
                    <tr
                      key={item.id}
                      data-testid={`cms-row-${item.id}`}
                      onClick={() => openEditDrawer(item)}
                      className="h-[42px] border-b last:border-b-0 border-[var(--studio-border)] hover:bg-[var(--studio-surface)] cursor-pointer"
                    >
                      <td className="px-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt=""
                              className="w-7 h-7 rounded-[3px] object-cover shrink-0 border border-[var(--studio-border)] bg-[#141312]"
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="w-7 h-7 rounded-[3px] shrink-0 border border-[var(--studio-border)] bg-[var(--studio-bg)]"
                            />
                          )}
                          <span className="font-bold text-[var(--studio-ink)] truncate">
                            {item.title[locale] || item.title.ru}
                          </span>
                          {item.badge?.[locale] && (
                            <span className="px-1.5 py-0.5 rounded-[3px] text-[10px] font-bold bg-[var(--studio-surface-hover)] text-[var(--studio-accent)] shrink-0">
                              {item.badge[locale]}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 text-[var(--studio-ink-muted)]">
                        {cat ? cat.name[locale] || cat.name.ru : t.noCategory}
                      </td>
                      {isShop && (
                        <td className="px-3 text-right font-mono tabular-nums text-[var(--studio-ink)] whitespace-nowrap">
                          {typeof item.priceUzs === "number" ? formatUzs(item.priceUzs) : ""}
                        </td>
                      )}
                      <td className="px-3 font-mono text-[12px] tabular-nums text-[var(--studio-ink-muted)]">
                        {item.publishedAt}
                      </td>
                      <td className="px-3 text-right font-mono text-[11px] space-x-2 whitespace-nowrap">
                        <span className={ruOk ? "text-[var(--studio-ok)]" : "text-[var(--studio-warn)]"}>
                          RU{ruOk ? "✓" : "!"}
                        </span>
                        <span className={uzOk ? "text-[var(--studio-ok)]" : "text-[var(--studio-warn)]"}>
                          UZ{uzOk ? "✓" : "!"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Правая шторка редактирования 560px */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/55"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          data-testid="cms-item-drawer"
        >
          <form
            onSubmit={(e) => void handleSaveItem(e)}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[560px] h-full bg-[var(--studio-panel)] border-l border-[var(--studio-border-strong)] shadow-2xl flex flex-col"
          >
            <div className="h-[52px] shrink-0 px-4 border-b border-[var(--studio-border)] bg-[var(--studio-bg)] flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-bold text-[var(--studio-ink)]">
                {draft.id ? t.editItem : t.newItem}
              </h2>
              <div className="flex items-center gap-2">
                <div className="flex items-center border border-[var(--studio-border)] rounded-[4px] bg-[var(--studio-panel)] p-0.5">
                  {(["ru", "uz"] as const).map((lng) => (
                    <button
                      key={lng}
                      type="button"
                      data-testid={`cms-drawer-lang-${lng}`}
                      onClick={() => setFormLocale(lng)}
                      className={`h-6 px-2.5 rounded-[3px] font-mono text-[11px] font-semibold ${
                        formLocale === lng
                          ? "bg-[var(--studio-accent)] text-[var(--studio-accent-ink)]"
                          : "text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
                      }`}
                    >
                      {lng.toUpperCase()}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  data-testid="cms-ai-translate"
                  disabled={aiBusy}
                  onClick={() => void handleAiTranslateItem()}
                  className="h-7 px-2.5 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:border-[var(--studio-accent)] text-[11px] font-bold text-[var(--studio-ink)] disabled:opacity-45"
                >
                  {aiBusy ? t.aiTranslating : t.aiTranslate}
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto studio-scroll p-4 space-y-3.5">
              {drawerError && (
                <div className="rounded-[4px] border border-[#dc4c4655] bg-[#dc4c4618] px-3 py-2 text-[12px] text-[var(--studio-danger)]">
                  {drawerError}
                </div>
              )}
              {aiNote && (
                <div className="rounded-[4px] border border-[#3b9b6d55] bg-[#3b9b6d18] px-3 py-2 text-[12px] text-[var(--studio-ok)]">
                  {aiNote}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  {t.fieldTitle} ({formLocale.toUpperCase()})
                </label>
                <input
                  type="text"
                  data-testid="cms-field-title"
                  value={draft.title[formLocale]}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      title: { ...prev.title, [formLocale]: e.target.value },
                    }))
                  }
                  className="w-full h-9 rounded-[4px] bg-[var(--studio-bg)] border border-[var(--studio-border-strong)] px-3 text-[13px] text-[var(--studio-ink)] outline-none focus:border-[var(--studio-accent)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                    {t.fieldSlug}
                  </label>
                  <input
                    type="text"
                    data-testid="cms-field-slug"
                    value={draft.slug}
                    onChange={(e) => setDraft((prev) => ({ ...prev, slug: e.target.value }))}
                    placeholder={slugify(draft.title.ru, "item")}
                    className="w-full h-8 rounded-[4px] bg-[var(--studio-bg)] border border-[var(--studio-border-strong)] px-2.5 text-[12px] font-mono text-[var(--studio-ink)] outline-none focus:border-[var(--studio-accent)]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                    {t.fieldCategory}
                  </label>
                  <select
                    data-testid="cms-field-category"
                    value={draft.categoryId}
                    onChange={(e) => setDraft((prev) => ({ ...prev, categoryId: e.target.value }))}
                    className="w-full h-8 rounded-[4px] bg-[var(--studio-bg)] border border-[var(--studio-border-strong)] px-2 text-[12px] text-[var(--studio-ink)] outline-none focus:border-[var(--studio-accent)]"
                  >
                    <option value="">{t.noCategory}</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name[locale] || cat.name.ru}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {isShop && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                      {t.fieldPrice}
                    </label>
                    <input
                      type="number"
                      data-testid="cms-field-price"
                      min={0}
                      step={1000}
                      value={draft.priceUzs ?? 0}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, priceUzs: Number(e.target.value) }))
                      }
                      className="w-full h-8 rounded-[4px] bg-[var(--studio-bg)] border border-[var(--studio-border-strong)] px-2.5 text-[12px] font-mono tabular-nums text-[var(--studio-ink)] outline-none focus:border-[var(--studio-accent)]"
                    />
                  </div>
                )}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                    {t.fieldDate}
                  </label>
                  <input
                    type="date"
                    data-testid="cms-field-date"
                    value={draft.publishedAt}
                    onChange={(e) => setDraft((prev) => ({ ...prev, publishedAt: e.target.value }))}
                    className="w-full h-8 rounded-[4px] bg-[var(--studio-bg)] border border-[var(--studio-border-strong)] px-2.5 text-[12px] font-mono text-[var(--studio-ink)] outline-none focus:border-[var(--studio-accent)]"
                  />
                </div>
              </div>

              {isShop && (
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                    {t.fieldBadge} ({formLocale.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    data-testid="cms-field-badge"
                    value={draft.badge?.[formLocale] ?? ""}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        badge: {
                          ru: prev.badge?.ru ?? "",
                          uz: prev.badge?.uz ?? "",
                          [formLocale]: e.target.value,
                        },
                      }))
                    }
                    className="w-full h-8 rounded-[4px] bg-[var(--studio-bg)] border border-[var(--studio-border-strong)] px-2.5 text-[12px] text-[var(--studio-ink)] outline-none focus:border-[var(--studio-accent)]"
                  />
                </div>
              )}

              <ImageUploader
                locale={locale}
                value={draft.image ?? ""}
                onChange={(url) => setDraft((prev) => ({ ...prev, image: url }))}
                label={t.fieldImage}
                testIdPrefix="cms-item-media"
              />

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  {t.fieldExcerpt} ({formLocale.toUpperCase()})
                </label>
                <textarea
                  rows={2}
                  data-testid="cms-field-excerpt"
                  value={draft.excerpt[formLocale]}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      excerpt: { ...prev.excerpt, [formLocale]: e.target.value },
                    }))
                  }
                  className="w-full rounded-[4px] bg-[var(--studio-bg)] border border-[var(--studio-border-strong)] px-2.5 py-1.5 text-[12px] text-[var(--studio-ink)] outline-none focus:border-[var(--studio-accent)] resize-y"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  {t.fieldBody} ({formLocale.toUpperCase()})
                </label>
                <textarea
                  rows={4}
                  data-testid="cms-field-body"
                  value={draft.body[formLocale]}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      body: { ...prev.body, [formLocale]: e.target.value },
                    }))
                  }
                  className="w-full rounded-[4px] bg-[var(--studio-bg)] border border-[var(--studio-border-strong)] px-2.5 py-1.5 text-[12px] text-[var(--studio-ink)] outline-none focus:border-[var(--studio-accent)] resize-y"
                />
              </div>
            </div>

            <div className="h-[56px] shrink-0 px-4 border-t border-[var(--studio-border)] bg-[var(--studio-bg)] flex items-center justify-between gap-2">
              <div>
                {draft.id && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleDeleteItem()}
                    className="h-8 px-3 rounded-[4px] border border-[#dc4c4655] text-[var(--studio-danger)] hover:bg-[var(--studio-danger)] hover:text-white text-[12px] font-bold flex items-center gap-1"
                  >
                    <IconTrash className="w-3.5 h-3.5" />
                    <span>{t.deleteItem}</span>
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="h-8 px-3 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] text-[12px] font-bold"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  data-testid="cms-save-item"
                  disabled={saving}
                  className="h-8 px-4 rounded-[4px] bg-[var(--studio-accent)] hover:bg-[var(--studio-accent-hover)] disabled:opacity-50 text-[var(--studio-accent-ink)] text-[12px] font-bold"
                >
                  {saving ? t.saving : t.save}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
