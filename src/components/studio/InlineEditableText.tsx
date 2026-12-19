"use client";

import React, { useState } from "react";

interface InlineEditableTextProps {
  value: string;
  onChange: (nextValue: string) => void;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  multiline?: boolean;
  className?: string;
  style?: React.CSSProperties;
  isBlockSelected: boolean;
  placeholder?: string;
  onEditingChange?: (editing: boolean) => void;
}

export function InlineEditableText({
  value,
  onChange,
  as = "p",
  multiline = false,
  className = "",
  style,
  isBlockSelected,
  placeholder = "",
  onEditingChange,
}: InlineEditableTextProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const startEditing = (e: React.MouseEvent) => {
    if (!isBlockSelected) return;
    e.stopPropagation();
    setDraft(value);
    setEditing(true);
    onEditingChange?.(true);
  };

  const commit = () => {
    setEditing(false);
    onEditingChange?.(false);
    if (draft !== value) {
      onChange(draft);
    }
  };

  if (editing) {
    if (multiline) {
      return (
        <textarea
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setDraft(value);
              setEditing(false);
              onEditingChange?.(false);
            }
          }}
          rows={Math.max(2, Math.ceil(draft.length / 48))}
          className={`${className} w-full bg-white/95 text-[#141312] px-1.5 py-0.5 rounded-[3px] border border-[#d95d39] outline-none resize-y`}
          style={{ ...style, minHeight: "2em" }}
        />
      );
    }

    return (
      <input
        autoFocus
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.currentTarget.blur();
          } else if (e.key === "Escape") {
            setDraft(value);
            setEditing(false);
            onEditingChange?.(false);
          }
        }}
        className={`${className} w-full bg-white/95 text-[#141312] px-1.5 py-0.5 rounded-[3px] border border-[#d95d39] outline-none`}
        style={style}
      />
    );
  }

  const Tag = as;
  return (
    <Tag
      onClick={startEditing}
      style={style}
      title={isBlockSelected ? "Нажмите для редактирования текста" : undefined}
      className={`${className} ${
        isBlockSelected
          ? "hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#d95d39] hover:outline-offset-2 cursor-text rounded-[2px]"
          : ""
      }`}
    >
      {value || placeholder}
    </Tag>
  );
}
