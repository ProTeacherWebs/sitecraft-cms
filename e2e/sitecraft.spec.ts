import fs from "node:fs";
import path from "node:path";
import JSZip from "jszip";
import sharp from "sharp";
import { expect, test } from "@playwright/test";

const E2E_DB_BASE = path.resolve(process.cwd(), "data", "e2e-sitecraft.db");
const uploadedFilesToCleanup: string[] = [];

function removeE2eDb() {
  for (const suffix of ["", "-wal", "-shm"]) {
    const file = `${E2E_DB_BASE}${suffix}`;
    if (fs.existsSync(file)) {
      try {
        fs.unlinkSync(file);
      } catch {
        // ignore busy handle on exit
      }
    }
  }
}

test.describe.serial("SiteCraft Studio end-to-end", () => {
  let importedBlockId = "";
  let uploadedFilename = "";

  test.beforeAll(() => {
    removeE2eDb();
  });

  test.afterAll(async ({ request }) => {
    if (importedBlockId) {
      await request.delete(`/api/blocks/custom/${importedBlockId}`).catch(() => undefined);
    }
    for (const filename of uploadedFilesToCleanup) {
      await request.delete(`/api/media/${encodeURIComponent(filename)}`).catch(() => undefined);
    }
    removeE2eDb();
  });

  test("1. canvas mouse wheel scrolling, templates, breakpoints, DnD and undo/redo", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByTestId("canvas-frame")).toBeVisible();

    // Проверяем наличие блока навигации в шаблоне по умолчанию
    await expect(page.locator('[data-block-id="shop-navbar"]')).toBeVisible();

    // Прокрутка холста колёсиком мыши
    const canvasScroll = page.getByTestId("canvas-scroll");
    const box = await canvasScroll.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.wheel(0, 700);
    await page.waitForTimeout(200);
    const scrollTop = await canvasScroll.evaluate((el) => el.scrollTop);
    expect(scrollTop).toBeGreaterThan(0);

    // Переключение шаблона news -> shop
    await page.getByTestId("template-select").selectOption("news");
    await expect(page.locator('[data-block-id="news-hero"]')).toBeVisible();
    await page.getByTestId("template-select").selectOption("shop");
    await expect(page.locator('[data-block-id="shop-hero"]')).toBeVisible();

    // Переключение брейкпоинтов
    await page.getByTestId("bp-tablet").click();
    await expect(page.getByTestId("canvas-ruler")).toContainText("768px");
    await page.getByTestId("bp-mobile").click();
    await expect(page.getByTestId("canvas-ruler")).toContainText("390px");
    await page.getByTestId("bp-desktop").click();
    await expect(page.getByTestId("canvas-ruler")).toContainText("1280px");

    // Drag-and-Drop нового блока из левой панели на холст
    const initialCount = await page.locator("[data-block-id]").count();
    await page.getByTestId("catalog-block-cta").dragTo(page.locator('[data-block-id="shop-hero"]'));
    await expect(page.locator("[data-block-id]")).toHaveCount(initialCount + 1);

    // Undo / Redo
    await page.getByTestId("btn-undo").click();
    await expect(page.locator("[data-block-id]")).toHaveCount(initialCount);
    await page.getByTestId("btn-redo").click();
    await expect(page.locator("[data-block-id]")).toHaveCount(initialCount + 1);
    await page.getByTestId("btn-undo").click();
    await expect(page.locator("[data-block-id]")).toHaveCount(initialCount);
  });

  test("2. design sliders and separate Mobile overrides", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator('[data-block-id="shop-hero"]');
    await hero.click();
    await page.getByTestId("inspector-tab-design").click();

    await page.getByTestId("design-blockWidthPct-num").fill("92");
    await page.getByTestId("design-minHeight-num").fill("420");
    await page.getByTestId("design-align-center").click();

    // Скругление, рамки и тень
    await page.getByRole("button", { name: /Скругление|Yumaloqlash/i }).click();
    await page.getByTestId("design-blockRadius-16").click();

    const desktopWidth = await hero.evaluate((el) => el.style.width);
    expect(desktopWidth).toBe("92%");

    // Проверяем ручное переключение Flex / Grid
    await page.getByTestId("design-display-flex").click();
    await page.getByTestId("design-flex-column").click();
    const heroLayout = hero.locator(".sc-layout").first();
    expect(await heroLayout.evaluate((el) => el.style.display)).toBe("flex");
    expect(await heroLayout.evaluate((el) => el.style.flexDirection)).toBe("column");

    await page.getByTestId("design-display-grid").click();
    await page.getByTestId("design-cols-2").click();
    expect(await heroLayout.evaluate((el) => el.style.display)).toBe("grid");

    // Проверяем DevTools-подсветку gap и padding-top на макете
    await page.getByTestId("design-gap-num").focus();
    await expect(page.getByTestId("devtools-box-overlay")).toContainText(/gap:/i);
    await page.getByTestId("design-paddingTop-num").focus();
    await expect(page.getByTestId("devtools-box-overlay")).toContainText(/padding-top:/i);
    await page.getByTestId("design-paddingTop-num").blur();

    // Включаем градиент, переключаем на radial и задаём границы 15% и 85%
    await page.getByRole("button", { name: /Фон и цвета|Fon va ranglar/i }).click();
    await page.getByTestId("gradient-enabled-toggle").check();
    await page.getByTestId("gradient-type-radial").click();
    await page.getByTestId("gradient-fromPos-num").fill("15");
    await page.getByTestId("gradient-toPos-num").fill("85");
    const heroBg = await hero.evaluate((el) => el.style.background);
    expect(heroBg).toContain("radial-gradient");
    expect(heroBg).toContain("15%");
    expect(heroBg).toContain("85%");

    // Переключаемся на Mobile и задаём отдельные отступы
    await page.getByTestId("inspector-bp-mobile").click();
    await page.getByTestId("design-paddingTop-num").fill("108");
    await expect(page.getByTestId("inspector-override-count")).toBeVisible();

    const mobilePadding = await hero.evaluate((el) => el.style.paddingTop);
    expect(mobilePadding).toBe("108px");

    // Возврат на Desktop: значение не сломалось
    await page.getByTestId("inspector-bp-desktop").click();
    const backDesktopPadding = await hero.evaluate((el) => el.style.paddingTop);
    expect(backDesktopPadding).not.toBe("108px");

    await page.waitForTimeout(800);
    await expect(page.getByTestId("sync-status")).toContainText(/Сохранено|Saqlandi/);
  });

  test("3. real PNG upload compresses to .webp and loads without 404", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    await page.locator('[data-block-id="shop-hero"]').click();
    await page.getByTestId("inspector-tab-content").click();

    const pngBuffer = await sharp({
      create: {
        width: 1800,
        height: 900,
        channels: 4,
        background: { r: 30, g: 77, b: 123, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    await page.getByTestId("hero-media-file-input").setInputFiles({
      name: "e2e-ceramic.png",
      mimeType: "image/png",
      buffer: pngBuffer,
    });

    const urlInput = page.getByTestId("hero-media-url-input");
    await expect(urlInput).toHaveValue(/^\/api\/media\/file\/.*\.webp$/);
    const mediaUrl = await urlInput.inputValue();
    uploadedFilename = mediaUrl.split("/").pop() || "";
    uploadedFilesToCleanup.push(uploadedFilename);

    // Проверяем HTTP-ответ и авто-сжатие
    const fileRes = await request.get(mediaUrl);
    expect(fileRes.status()).toBe(200);
    expect(fileRes.headers()["content-type"]).toContain("image/webp");

    // Проверяем рендер на холсте без 404
    const heroImg = page.locator(`[data-block-id="shop-hero"] img[src="${mediaUrl}"]`);
    await expect(heroImg).toBeVisible();
    const naturalWidth = await heroImg.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(naturalWidth).toBe(1600);

    // Ждём debounced авто-сохранение в SQLite
    await page.waitForTimeout(800);
    await expect(page.getByTestId("sync-status")).toContainText(/Сохранено|Saqlandi/);
  });

  test("4. Chrome extension import (CORS + autoTranslate), Design Prompt, palette adapt and RU/UZ fields", async ({
    page,
    request,
  }) => {
    const optRes = await request.fetch("/api/blocks/import", { method: "OPTIONS" });
    expect(optRes.status()).toBe(204);
    expect(optRes.headers()["access-control-allow-origin"]).toBe("*");

    const importRes = await request.post("/api/blocks/import", {
      data: {
        name: "E2E Banner",
        category: "cta",
        sourceUrl: "https://example.uz/landing",
        designPrompt: "Keep high contrast and clean typographic hierarchy.",
        html: `<section class="bg-indigo-600 text-white p-8 rounded-2xl"><script>window.__xss=1</script><h2 data-field="headline">Исходный заголовок</h2><a href="#" data-field="cta" class="inline-flex px-4 py-2 rounded-lg bg-white text-gray-900">Подробнее</a></section>`,
        fields: {
          ru: {
            headline: "Новый блок из Chrome",
            cta: "Открыть предложение",
          },
        },
        autoTranslate: true,
      },
    });
    expect(importRes.status()).toBe(201);
    const importJson = (await importRes.json()) as {
      block: { id: string; html: string };
    };
    importedBlockId = importJson.block.id;
    expect(importJson.block.html).not.toContain("<script");

    await page.goto("/");
    await page.getByTestId("left-tab-chrome").click();
    await expect(page.getByTestId(`chrome-card-${importedBlockId}`)).toBeVisible();

    // Просмотр Design Prompt в боковой шторке
    await page.getByTestId(`btn-design-prompt-${importedBlockId}`).click();
    await expect(page.getByTestId("design-prompt-drawer")).toBeVisible();
    await expect(page.getByTestId("design-prompt-text")).toContainText(
      "Keep high contrast and clean typographic hierarchy.",
    );
    await page.getByTestId("btn-close-prompt-drawer").click();

    // Добавление на холст, включение адаптации и редактирование RU / UZ
    await page.getByTestId(`add-chrome-block-${importedBlockId}`).click();
    await page.getByTestId("inspector-tab-content").click();
    await page.getByTestId("toggle-adapt-palette").click();
    await expect(page.getByTestId("toggle-adapt-palette")).toHaveAttribute(
      "aria-checked",
      "true",
    );

    await page.getByTestId("chrome-field-headline").fill("Обновлённый Chrome RU");
    await expect(page.getByTestId("canvas-frame")).toContainText("Обновлённый Chrome RU");

    await page.getByTestId("locale-uz").click();
    await page.getByTestId("chrome-field-headline").fill("Yangilangan Chrome UZ");
    await expect(page.getByTestId("canvas-frame")).toContainText("Yangilangan Chrome UZ");
    await page.getByTestId("locale-ru").click();

    await page.waitForTimeout(800);
    await expect(page.getByTestId("sync-status")).toContainText(/Сохранено|Saqlandi/);
  });

  test("5. Mini-CMS create category and UZS product", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("rail-cms").click();
    await expect(page.getByTestId("cms-table")).toBeVisible();

    await page.getByTestId("cms-cat-ru").fill("Вазы");
    await page.getByTestId("cms-cat-uz").fill("Vazalar");
    await page.getByTestId("cms-add-cat").click();
    await expect(page.getByText("Вазы (0)")).toBeVisible();

    await page.getByTestId("cms-add-item").click();
    await expect(page.getByTestId("cms-item-drawer")).toBeVisible();
    await page.getByTestId("cms-field-title").fill("Ваза «Регистан»");
    await page.getByTestId("cms-field-price").fill("750000");
    await page.getByTestId("cms-field-badge").fill("Хит");
    await page.getByTestId("cms-field-excerpt").fill("Керамическая ваза ручной работы.");
    await page.getByTestId("cms-drawer-lang-uz").click();
    await page.getByTestId("cms-field-title").fill("«Registon» vazasi");
    await page.getByTestId("cms-field-excerpt").fill("Qo'lda yasalgan sopol vaza.");
    await page.getByTestId("cms-save-item").click();

    await expect(page.getByTestId("cms-item-drawer")).not.toBeVisible();
    await expect(page.getByTestId("cms-table")).toContainText("Ваза «Регистан»");
    await expect(page.getByTestId("cms-table")).toContainText("750 000 UZS");
  });

  test("6. Export autonomous ZIP and inspect contents", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("btn-open-export").click();
    await expect(page.getByTestId("export-modal")).toBeVisible();

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("btn-download-zip").click(),
    ]);

    const zipPath = await download.path();
    expect(zipPath).not.toBeNull();
    const zipBuffer = fs.readFileSync(zipPath!);
    const zip = await JSZip.loadAsync(zipBuffer);
    const entries = Object.keys(zip.files);

    expect(entries).toContain("index.html");
    expect(entries).toContain("app.js");
    expect(entries).toContain("styles.css");
    expect(entries.some((name) => name.startsWith("items/") && name.endsWith(".html"))).toBe(true);
    expect(entries.some((name) => name.startsWith("assets/") && name.endsWith(".webp"))).toBe(true);

    const stylesCss = await zip.file("styles.css")!.async("string");
    expect(stylesCss).toContain("@media (max-width: 768px)");
    expect(stylesCss).toContain("radial-gradient");
    expect(stylesCss).toContain("15%");
    expect(stylesCss).toContain("85%");
    expect(stylesCss).toContain(".sc-layout");
    expect(stylesCss).toContain("bg-indigo-600");
    expect(stylesCss).toContain(".sc-adapt-palette");

    const appJs = await zip.file("app.js")!.async("string");
    expect(appJs).toContain("data-i18n-uz");
    expect(appJs).toContain("data-feed-filter");

    const indexHtml = await zip.file("index.html")!.async("string");
    expect(indexHtml).toContain('data-block-type="navbar"');
    expect(indexHtml).toContain("assets/");
    expect(indexHtml).not.toContain("/api/media/file/");
    expect(indexHtml).not.toContain("<script>window.__xss");
  });
});
