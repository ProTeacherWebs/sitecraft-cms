import type { Locale } from "@/types/sitecraft";

export interface TranslateResult {
  fields: Record<string, string>;
  translated: boolean;
  provider: "gemini" | "groq" | "none";
  warning?: string;
}

function buildPrompt(
  fields: Record<string, string>,
  from: Locale,
  to: Locale,
): string {
  const targetLang =
    to === "uz"
      ? "Uzbek (Latin script, natural business tone)"
      : "Russian (natural business tone)";
  const sourceLang = from === "ru" ? "Russian" : "Uzbek (Latin script)";

  return [
    `Translate the JSON string values from ${sourceLang} to ${targetLang}.`,
    `Preserve every JSON key exactly. Do NOT use em dash characters (—); use comma, colon or parentheses.`,
    `Keep prices in UZS, URLs, emails, phone numbers, and brand names intact.`,
    `Return ONLY a valid JSON object without markdown fences or explanations.`,
    JSON.stringify(fields, null, 2),
  ].join("\n");
}

function parseJsonObject(text: string): Record<string, string> | null {
  const trimmed = text.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    const parsed = JSON.parse(unfenced) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      out[k] = typeof v === "string" ? v : String(v ?? "");
    }
    return out;
  } catch {
    return null;
  }
}

async function callGemini(
  fields: Record<string, string>,
  from: Locale,
  to: Locale,
): Promise<Record<string, string> | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: buildPrompt(fields, from, to) }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  return parseJsonObject(text);
}

async function callGroq(
  fields: Record<string, string>,
  from: Locale,
  to: Locale,
): Promise<Record<string, string> | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;
  const model = process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        { role: "system", content: "You are a precise RU/UZ business translator returning only valid JSON." },
        { role: "user", content: buildPrompt(fields, from, to) },
      ],
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content ?? "";
  return parseJsonObject(text);
}

export async function translateFieldsMap(
  fields: Record<string, string>,
  from: Locale,
  to: Locale,
): Promise<TranslateResult> {
  const nonEmpty: Record<string, string> = {};
  for (const [k, v] of Object.entries(fields)) {
    if (v?.trim()) nonEmpty[k] = v;
  }

  if (Object.keys(nonEmpty).length === 0) {
    return { fields: { ...fields }, translated: true, provider: "none" };
  }

  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasGroq = Boolean(process.env.GROQ_API_KEY?.trim());

  if (!hasGemini && !hasGroq) {
    return {
      fields: {},
      translated: false,
      provider: "none",
      warning: "Ключи GEMINI_API_KEY и GROQ_API_KEY не заданы в .env. Перевод пропущен.",
    };
  }

  if (hasGemini) {
    try {
      const result = await callGemini(nonEmpty, from, to);
      if (result) {
        return { fields: result, translated: true, provider: "gemini" };
      }
    } catch {
      // Переход к fallback на Groq
    }
  }

  if (hasGroq) {
    try {
      const result = await callGroq(nonEmpty, from, to);
      if (result) {
        return { fields: result, translated: true, provider: "groq" };
      }
    } catch {
      // Fallback также недоступен
    }
  }

  return {
    fields: {},
    translated: false,
    provider: "none",
    warning: "Не удалось получить ответ от Gemini API и Groq API.",
  };
}
