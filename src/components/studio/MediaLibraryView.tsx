"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { BUILTIN_IMAGES } from "@/lib/templates";
import { STUDIO_COPY } from "@/lib/studio-i18n";
import { formatFileSize } from "@/components/studio/ImageUploader";
import type { Locale, MediaAsset } from "@/types/sitecraft";
import { IconCopy, IconMedia, IconTrash } from "@/components/icons/StudioIcons";

interface MediaLibraryViewProps {
  locale: Locale;
}

const MEDIA_EVENT = "sitecraft:media-updated";

export function MediaLibraryView({ locale }: MediaLibraryViewProps) {
  const t = STUDIO_COPY[locale].mediaPreview;
  const u = STUDIO_COPY[locale].uploader;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const loadFiles = useCallback(async () => {
    try {
      const res = await fetch("/api/media", { cache: "no-store" });
      if (!res.ok) throw new Error("failed");
      const data = (await res.json()) as { files?: MediaAsset[] };
      setFiles(Array.isArray(data.files) ? data.files : []);
      setError(null);
    } catch {
      setError(t.loadError);
    } finally {
      setLoading(false);
    }
  }, [t.loadError]);

  useEffect(() => {
    let active = true;
    fetch("/api/media", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("failed");
        return res.json() as Promise<{ files?: MediaAsset[] }>;
      })
      .then((data) => {
        if (!active) return;
        setFiles(Array.isArray(data.files) ? data.files : []);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError(t.loadError);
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
  }, [loadFiles, t.loadError]);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/media/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { file?: MediaAsset; error?: string };
      if (!res.ok || !data.file) {
        setError(data.error ?? t.loadError);
        return;
      }
      window.dispatchEvent(new CustomEvent(MEDIA_EVENT));
    } catch {
      setError(t.loadError);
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
      if (!res.ok) throw new Error("delete failed");
      window.dispatchEvent(new CustomEvent(MEDIA_EVENT));
    } catch {
      setError(t.loadError);
    }
  };

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      window.setTimeout(() => setCopiedUrl((prev) => (prev === url ? null : prev)), 1500);
    } catch {
      setCopiedUrl(null);
    }
  };

  return (
    <main className="flex-1 min-w-0 min-h-0 overflow-y-auto studio-scroll bg-[var(--studio-bg)] p-6">
      <div className="max-w-[1080px] mx-auto space-y-6">
        <div className="space-y-1">
          <h1
            className="text-[22px] font-bold text-[var(--studio-ink)]"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            {t.title}
          </h1>
          <p className="text-[13px] text-[var(--studio-ink-muted)] max-w-[70ch]">{t.subtitle}</p>
        </div>

        {/* Большая зона загрузки */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const f = e.dataTransfer.files?.[0];
            if (f) void handleUpload(f);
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
          className={`rounded-[6px] border-2 border-dashed px-6 py-8 text-center transition-colors ${
            dragOver
              ? "border-[var(--studio-accent)] bg-[var(--studio-accent-soft)]"
              : "border-[var(--studio-border-strong)] bg-[var(--studio-panel)] hover:border-[var(--studio-accent)]"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            data-testid="media-library-file-input"
            accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleUpload(f);
              e.target.value = "";
            }}
          />
          <IconMedia className="w-6 h-6 mx-auto text-[var(--studio-accent)] mb-2" />
          <div className="text-[14px] font-bold text-[var(--studio-ink)]">
            {uploading ? u.uploading : u.dropTitle}
          </div>
          <div className="text-[12px] text-[var(--studio-ink-muted)] mt-1">
            {u.dropHint} ({u.autoWebpNote})
          </div>
        </div>

        {error && (
          <div className="rounded-[4px] border border-[#dc4c4644] bg-[#dc4c4618] px-3 py-2 text-[12px] text-[var(--studio-danger)]">
            {error}
          </div>
        )}

        {/* Загруженные .webp */}
        <section className="space-y-3">
          <h2 className="text-[14px] font-bold text-[var(--studio-ink)]">
            {t.uploadedHeading} ({files.length})
          </h2>
          {loading ? (
            <p className="text-[13px] text-[var(--studio-ink-muted)]">{t.loading}</p>
          ) : files.length === 0 ? (
            <p className="text-[13px] text-[var(--studio-ink-muted)] border border-dashed border-[var(--studio-border)] rounded-[6px] p-6 text-center">
              {t.emptyUploaded}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {files.map((asset) => (
                <article
                  key={asset.filename}
                  data-testid={`media-asset-${asset.filename}`}
                  className="rounded-[6px] overflow-hidden border border-[var(--studio-border)] bg-[var(--studio-panel)] flex flex-col"
                >
                  <div className="aspect-[3/2] bg-[#141312] overflow-hidden">
                    <img
                      src={asset.url}
                      alt={asset.filename}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 space-y-2">
                    <div className="text-[12px] font-bold text-[var(--studio-ink)] truncate">
                      {asset.filename}
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-[var(--studio-ink-dim)] tabular-nums">
                      <span>
                        {asset.width && asset.height ? `${asset.width}x${asset.height}` : "WEBP"}
                      </span>
                      <span>{formatFileSize(asset.sizeBytes)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleCopy(asset.url)}
                        className="flex-1 h-7 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:bg-[var(--studio-surface-hover)] text-[11px] font-bold text-[var(--studio-ink)] flex items-center justify-center gap-1"
                      >
                        <IconCopy className="w-3 h-3" />
                        <span>{copiedUrl === asset.url ? t.copied : t.copyUrl}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(asset.filename)}
                        aria-label={t.deleteFile}
                        className="h-7 w-7 rounded-[4px] border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:bg-[var(--studio-danger)] hover:border-[var(--studio-danger)] hover:text-white grid place-items-center text-[var(--studio-ink-muted)]"
                      >
                        <IconTrash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Встроенная графика */}
        <section className="space-y-3 pt-2 border-t border-[var(--studio-border)]">
          <h2 className="text-[14px] font-bold text-[var(--studio-ink)]">{t.builtinHeading}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {BUILTIN_IMAGES.map((img) => (
              <figure
                key={img.url}
                className="m-0 rounded-[6px] overflow-hidden border border-[var(--studio-border)] bg-[var(--studio-panel)]"
              >
                <img
                  src={img.url}
                  alt={img.label[locale]}
                  width={960}
                  height={640}
                  className="w-full aspect-[3/2] object-cover block"
                />
                <figcaption className="px-3 py-2 flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-bold text-[var(--studio-ink)]">{img.label[locale]}</span>
                  <span className="font-mono text-[10px] text-[var(--studio-ink-dim)]">SVG</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
