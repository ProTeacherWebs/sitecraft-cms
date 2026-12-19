"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { BUILTIN_IMAGES } from "@/lib/templates";
import { STUDIO_COPY } from "@/lib/studio-i18n";
import type { Locale, MediaAsset } from "@/types/sitecraft";
import { IconMedia, IconTrash } from "@/components/icons/StudioIcons";

interface ImageUploaderProps {
  locale: Locale;
  value: string;
  onChange: (url: string) => void;
  label?: string;
  testIdPrefix?: string;
}

const MEDIA_EVENT = "sitecraft:media-updated";

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ImageUploader({
  locale,
  value,
  onChange,
  label,
  testIdPrefix = "media-uploader",
}: ImageUploaderProps) {
  const t = STUDIO_COPY[locale].uploader;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [tab, setTab] = useState<"uploaded" | "builtin">("uploaded");
  const [files, setFiles] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFiles = useCallback(async () => {
    try {
      const res = await fetch("/api/media", { cache: "no-store" });
      if (!res.ok) throw new Error("fetch failed");
      const data = (await res.json()) as { files?: MediaAsset[] };
      setFiles(Array.isArray(data.files) ? data.files : []);
      setError(null);
    } catch {
      setError(locale === "ru" ? "Не удалось загрузить список." : "Ro'yxat yuklanmadi.");
    } finally {
      setLoading(false);
    }
  }, [locale]);

  useEffect(() => {
    let active = true;
    fetch("/api/media", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("fetch failed");
        return res.json() as Promise<{ files?: MediaAsset[] }>;
      })
      .then((data) => {
        if (!active) return;
        setFiles(Array.isArray(data.files) ? data.files : []);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError(locale === "ru" ? "Не удалось загрузить список." : "Ro'yxat yuklanmadi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const handler = () => {
      void loadFiles();
    };
    window.addEventListener(MEDIA_EVENT, handler);
    return () => {
      active = false;
      window.removeEventListener(MEDIA_EVENT, handler);
    };
  }, [loadFiles, locale]);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/media/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { file?: MediaAsset; error?: string };
      if (!res.ok || !data.file) {
        setError(data.error ?? (locale === "ru" ? "Ошибка загрузки." : "Yuklash xatosi."));
        return;
      }
      onChange(data.file.url);
      setTab("uploaded");
      window.dispatchEvent(new CustomEvent(MEDIA_EVENT));
    } catch {
      setError(locale === "ru" ? "Сетевая ошибка при загрузке." : "Yuklashda tarmoq xatosi.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (filename: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/media/${encodeURIComponent(filename)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? (locale === "ru" ? "Не удалось удалить." : "O'chirib bo'lmadi."));
        return;
      }
      if (value === `/api/media/file/${filename}`) {
        onChange("");
      }
      window.dispatchEvent(new CustomEvent(MEDIA_EVENT));
    } catch {
      setError(locale === "ru" ? "Ошибка удаления." : "O'chirish xatosi.");
    }
  };

  return (
    <div className="space-y-2" data-testid={testIdPrefix}>
      {(label || value) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <span className="text-[11px] font-bold text-[var(--studio-ink-muted)] truncate">
              {label}
            </span>
          )}
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="text-[10px] font-bold text-[var(--studio-danger)] hover:underline shrink-0"
            >
              {t.clear}
            </button>
          )}
        </div>
      )}

      {/* Превью и зона Drag-and-Drop */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) void handleUpload(dropped);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`rounded-[6px] border border-dashed p-2.5 text-center transition-colors ${
          dragOver
            ? "border-[var(--studio-accent)] bg-[var(--studio-accent-soft)]"
            : "border-[var(--studio-border-strong)] bg-[var(--studio-bg)] hover:border-[var(--studio-accent)]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          data-testid={`${testIdPrefix}-file-input`}
          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleUpload(f);
            e.target.value = "";
          }}
        />
        <div className="flex items-center justify-center gap-2 text-[11px] font-bold text-[var(--studio-ink)]">
          <IconMedia className="w-3.5 h-3.5 text-[var(--studio-accent)]" />
          <span>{uploading ? t.uploading : t.dropTitle}</span>
        </div>
        <div className="text-[10px] text-[var(--studio-ink-dim)] mt-0.5">{t.dropHint}</div>
      </div>

      {error && (
        <p className="text-[11px] text-[var(--studio-danger)] bg-[#dc4c4618] border border-[#dc4c4644] rounded-[4px] px-2 py-1">
          {error}
        </p>
      )}

      {/* Прямой URL */}
      <input
        type="text"
        aria-label={t.directUrl}
        data-testid={`${testIdPrefix}-url-input`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="/api/media/file/... или https://..."
        className="w-full h-7 rounded-[4px] bg-[var(--studio-surface)] border border-[var(--studio-border-strong)] px-2 text-[11px] font-mono text-[var(--studio-ink)] outline-none focus:border-[var(--studio-accent)]"
      />

      {/* Вкладки библиотеки */}
      <div className="grid grid-cols-2 border border-[var(--studio-border)] rounded-[4px] bg-[var(--studio-bg)] p-0.5">
        <button
          type="button"
          onClick={() => setTab("uploaded")}
          className={`h-6 rounded-[3px] text-[10px] font-bold ${
            tab === "uploaded"
              ? "bg-[var(--studio-surface)] text-[var(--studio-ink)]"
              : "text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
          }`}
        >
          {t.uploadedTab} ({files.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("builtin")}
          className={`h-6 rounded-[3px] text-[10px] font-bold ${
            tab === "builtin"
              ? "bg-[var(--studio-surface)] text-[var(--studio-ink)]"
              : "text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
          }`}
        >
          {t.builtinTab} ({BUILTIN_IMAGES.length})
        </button>
      </div>

      {tab === "uploaded" ? (
        loading ? (
          <p className="text-[11px] text-[var(--studio-ink-dim)] py-2 text-center">{t.loading}</p>
        ) : files.length === 0 ? (
          <p className="text-[11px] text-[var(--studio-ink-dim)] py-2 text-center">{t.empty}</p>
        ) : (
          <div className="grid grid-cols-3 gap-1.5 max-h-[168px] overflow-y-auto studio-scroll pr-0.5">
            {files.map((asset) => {
              const active = value === asset.url;
              return (
                <div
                  key={asset.filename}
                  className={`group relative rounded-[4px] overflow-hidden border aspect-[3/2] bg-[var(--studio-bg)] ${
                    active ? "border-[var(--studio-accent)] ring-1 ring-[var(--studio-accent)]" : "border-[var(--studio-border)]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onChange(asset.url)}
                    title={`${asset.filename} (${formatFileSize(asset.sizeBytes)})`}
                    className="w-full h-full block"
                  >
                    <img
                      src={asset.url}
                      alt={asset.filename}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    aria-label={t.deleteLabel}
                    title={t.deleteLabel}
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleDelete(asset.filename);
                    }}
                    className="absolute top-1 right-1 w-5 h-5 rounded-[3px] bg-[#141312]/85 text-[#ede9e3] hover:bg-[var(--studio-danger)] grid place-items-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                  >
                    <IconTrash className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="grid grid-cols-3 gap-1.5">
          {BUILTIN_IMAGES.map((img) => {
            const active = value === img.url;
            return (
              <button
                key={img.url}
                type="button"
                onClick={() => onChange(img.url)}
                title={img.label[locale]}
                className={`rounded-[4px] overflow-hidden border aspect-[3/2] ${
                  active ? "border-[var(--studio-accent)] ring-1 ring-[var(--studio-accent)]" : "border-[var(--studio-border)]"
                }`}
              >
                <img src={img.url} alt={img.label[locale]} className="w-full h-full object-cover" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
