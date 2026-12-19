import type {
  BlockDesign,
  BlockDesignBase,
  BlockInstance,
  BlockType,
  LocalizedText,
  SiteBrand,
  TemplateBundle,
  TemplateId,
} from "@/types/sitecraft";

export const BUILTIN_IMAGES = [
  { url: "/builtin/rishton-ceramic.svg", label: { ru: "Риштанская керамика", uz: "Rishton keramikasi" } },
  { url: "/builtin/rishton-textile.svg", label: { ru: "Текстильный орнамент", uz: "To'qimachilik naqshi" } },
  { url: "/builtin/tashkent-news.svg", label: { ru: "Редакционная вёрстка", uz: "Tahririyat maketi" } },
  { url: "/builtin/silkway-hub.svg", label: { ru: "Логистический хаб", uz: "Logistika markazi" } },
  { url: "/builtin/chorsu-arch.svg", label: { ru: "Архитектурный фасад", uz: "Me'moriy fasad" } },
  { url: "/builtin/studio-abstract.svg", label: { ru: "Композиция макета", uz: "Maket kompozitsiyasi" } },
];

export function createDefaultDesign(overrides?: Partial<BlockDesign>): BlockDesign {
  return {
    blockWidthPct: 100,
    containerMaxWidth: 1160,
    minHeight: 0,
    horizontalAlign: "left",
    verticalAlign: "center",
    layoutMode: "text-left",
    columns: 3,
    gap: 24,
    paddingTop: 56,
    paddingBottom: 56,
    paddingX: 32,
    marginTop: 0,
    marginBottom: 0,
    blockRadius: 0,
    cardRadius: 8,
    buttonRadius: 4,
    borderWidth: 0,
    borderColor: "#d6d0c4",
    shadow: "none",
    opacity: 1,
    surfaceTheme: "light",
    backgroundColor: "#ffffff",
    gradientEnabled: false,
    gradientType: "linear",
    gradientFrom: "#1f2933",
    gradientFromPos: 0,
    gradientMidEnabled: false,
    gradientMid: "#334155",
    gradientMidPos: 50,
    gradientTo: "#111827",
    gradientToPos: 100,
    gradientAngle: 135,
    gradientRadialShape: "ellipse",
    gradientRadialPosX: 50,
    gradientRadialPosY: 50,
    backgroundImage: "",
    backgroundOverlay: 0.45,
    textColor: "#1b1a18",
    accentColor: "#c2410c",
    headingFont: "auto",
    headingSize: 38,
    bodySize: 16,
    headingWeight: 700,
    lineHeight: 1.45,
    letterSpacing: -0.02,
    ...overrides,
  };
}

export function resolveBlockDesign(
  design: BlockDesign,
  breakpoint: "desktop" | "tablet" | "mobile",
): BlockDesignBase {
  const { responsive, ...base } = design;
  const merged =
    breakpoint === "tablet"
      ? { ...base, ...(responsive?.tablet ?? {}) }
      : breakpoint === "mobile"
        ? { ...base, ...(responsive?.tablet ?? {}), ...(responsive?.mobile ?? {}) }
        : base;

  return {
    ...merged,
    gradientType: merged.gradientType ?? "linear",
    gradientFromPos: merged.gradientFromPos ?? 0,
    gradientMidEnabled: merged.gradientMidEnabled ?? false,
    gradientMid: merged.gradientMid ?? "#334155",
    gradientMidPos: merged.gradientMidPos ?? 50,
    gradientToPos: merged.gradientToPos ?? 100,
    gradientRadialShape: merged.gradientRadialShape ?? "ellipse",
    gradientRadialPosX: merged.gradientRadialPosX ?? 50,
    gradientRadialPosY: merged.gradientRadialPosY ?? 50,
  };
}

export function countDesignOverrides(
  design: BlockDesign,
  breakpoint: "desktop" | "tablet" | "mobile",
): number {
  if (breakpoint === "desktop") return 0;
  const part = design.responsive?.[breakpoint];
  return part ? Object.keys(part).length : 0;
}

export function formatUzs(amount: number): string {
  return `${new Intl.NumberFormat("ru-RU").format(amount).replace(/\u00a0/g, " ")} UZS`;
}

let blockCounter = 0;
export function createUid(prefix: string): string {
  blockCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${blockCounter.toString(36)}`;
}

export interface CatalogEntry {
  type: Exclude<BlockType, "chrome">;
  label: LocalizedText;
  description: LocalizedText;
}

export const BLOCK_CATALOG: CatalogEntry[] = [
  {
    type: "hero",
    label: { ru: "Первый экран (Hero)", uz: "Birinchi ekran (Hero)" },
    description: { ru: "Заголовок, описание, кнопки и фото", uz: "Sarlavha, tavsif, tugmalar va rasm" },
  },
  {
    type: "split",
    label: { ru: "Текст + медиа", uz: "Matn + media" },
    description: { ru: "Двухколоночный акцентный блок", uz: "Ikki ustunli aksent blok" },
  },
  {
    type: "features",
    label: { ru: "Преимущества", uz: "Afzalliklar" },
    description: { ru: "Сетка 1..4 пунктов с описанием", uz: "1..4 bandli tavsif tarmog'i" },
  },
  {
    type: "metrics",
    label: { ru: "Показатели", uz: "Ko'rsatkichlar" },
    description: { ru: "Ключевые цифры в ряд", uz: "Asosiy raqamlar qatori" },
  },
  {
    type: "pricing",
    label: { ru: "Тарифы (UZS)", uz: "Tariflar (UZS)" },
    description: { ru: "Сравнение 2 пакетов услуг", uz: "2 ta xizmat paketini taqqoslash" },
  },
  {
    type: "feed",
    label: { ru: "Лента CMS", uz: "CMS lentasi" },
    description: { ru: "Статьи или товары с фильтрацией", uz: "Filtrlangan maqola yoki tovarlar" },
  },
  {
    type: "cta",
    label: { ru: "Призыв к действию", uz: "Harakatga chaqiruv" },
    description: { ru: "Заявка, подписка или консультация", uz: "Ariza, obuna yoki maslahat" },
  },
  {
    type: "text",
    label: { ru: "Текстовая колонка", uz: "Matn bo'limi" },
    description: { ru: "Редакционный абзац или условия", uz: "Tahririy matn yoki shartlar" },
  },
  {
    type: "footer",
    label: { ru: "Подвал сайта", uz: "Sayt pastki qismi" },
    description: { ru: "Контакты, адрес и копирайт", uz: "Aloqa, manzil va mualliflik" },
  },
];

export function createBlockInstance(
  type: Exclude<BlockType, "chrome">,
  brand: SiteBrand,
): BlockInstance {
  const id = createUid(`blk-${type}`);
  switch (type) {
    case "hero":
      return {
        id,
        type,
        label: { ru: "Первый экран", uz: "Birinchi ekran" },
        hidden: false,
        design: createDefaultDesign({
          paddingTop: 72,
          paddingBottom: 72,
          backgroundColor: brand.surface,
          textColor: brand.ink,
          accentColor: brand.accent,
          headingSize: 44,
          columns: 2,
          layoutMode: "text-left",
          responsive: {
            mobile: { paddingTop: 40, paddingBottom: 40, paddingX: 20, headingSize: 30, layoutMode: "stacked" },
          },
        }),
        content: {
          ru: {
            eyebrow: "Новый раздел",
            title: "Заголовок первого экрана для вашего проекта",
            subtitle: "Коротко объясните, какую задачу решает продукт, сроки и условия работы в Узбекистане.",
            ctaLabel: "Оставить заявку",
            ctaSecondary: "Смотреть подробнее",
            ctaHref: "#feed",
          },
          uz: {
            eyebrow: "Yangi bo'lim",
            title: "Loyihangiz uchun birinchi ekran sarlavhasi",
            subtitle: "Mahsulot qanday vazifani hal qilishini, muddatlar va O'zbekiston bo'ylab shartlarni qisqa yozing.",
            ctaLabel: "Ariza qoldirish",
            ctaSecondary: "Batafsil ko'rish",
            ctaHref: "#feed",
          },
        },
        media: {
          image: "/builtin/studio-abstract.svg",
          imageAlt: { ru: "Иллюстрация блока", uz: "Blok tasviri" },
        },
      };
    case "split":
      return {
        id,
        type,
        label: { ru: "Текст и медиа", uz: "Matn va media" },
        hidden: false,
        design: createDefaultDesign({
          backgroundColor: "#ffffff",
          textColor: brand.ink,
          accentColor: brand.accent,
          layoutMode: "media-left",
          headingSize: 34,
          columns: 2,
          responsive: { mobile: { paddingX: 20, headingSize: 26, layoutMode: "stacked" } },
        }),
        content: {
          ru: {
            eyebrow: "О подходе",
            title: "Подробный рассказ о процессе и контроле качества",
            body: "Опишите реальные этапы работы, материалы, гарантию и способы связи с командой без общих лозунгов.",
            caption: "Рабочий процесс, Ташкент",
            ctaLabel: "Уточнить условия",
            ctaHref: "#contact",
          },
          uz: {
            eyebrow: "Yondashuv",
            title: "Jarayon va sifat nazorati haqida batafsil",
            body: "Ish bosqichlari, materiallar, kafolat va jamoa bilan bog'lanish usullarini aniq ko'rsating.",
            caption: "Ish jarayoni, Toshkent",
            ctaLabel: "Shartlarni bilish",
            ctaHref: "#contact",
          },
        },
        media: {
          image: "/builtin/chorsu-arch.svg",
          imageAlt: { ru: "Фото процесса", uz: "Jarayon rasmi" },
        },
      };
    case "features":
      return {
        id,
        type,
        label: { ru: "Преимущества", uz: "Afzalliklar" },
        hidden: false,
        design: createDefaultDesign({
          backgroundColor: brand.surface,
          textColor: brand.ink,
          accentColor: brand.accent,
          columns: 3,
          headingSize: 32,
          responsive: { tablet: { columns: 2 }, mobile: { columns: 1, paddingX: 20 } },
        }),
        content: {
          ru: {
            eyebrow: "Условия",
            title: "Практические преимущества сотрудничества",
            item1Title: "Прямые договоры",
            item1Text: "Работаем с юридическими и частными лицами по прозрачным счетам в UZS.",
            item2Title: "Контроль сроков",
            item2Text: "Фиксируем календарный план до старта работ и отчитываемся по этапам.",
            item3Title: "Поддержка на RU и UZ",
            item3Text: "Менеджеры отвечают в рабочее время на русском и узбекском языках.",
            item4Title: "Документация",
            item4Text: "Предоставляем полный пакет закрывающих документов через электронный оборот.",
          },
          uz: {
            eyebrow: "Shartlar",
            title: "Hamkorlikning amaliy afzalliklari",
            item1Title: "To'g'ridan-to'g'ri shartnoma",
            item1Text: "Yuridik va jismoniy shaxslar bilan UZS hisob-fakturalar orqali ishlaymiz.",
            item2Title: "Muddat nazorati",
            item2Text: "Boshlanishidan oldin taqvim rejasini belgilaymiz va bosqichma-bosqich hisobot beramiz.",
            item3Title: "RU va UZ qo'llab-quvvatlash",
            item3Text: "Menejerlar ish vaqtida rus va o'zbek tillarida javob beradi.",
            item4Title: "Hujjatlar to'plami",
            item4Text: "Elektron hujjat aylanishi orqali barcha yopuvchi hujjatlarni taqdim etamiz.",
          },
        },
      };
    case "metrics":
      return {
        id,
        type,
        label: { ru: "Показатели", uz: "Ko'rsatkichlar" },
        hidden: false,
        design: createDefaultDesign({
          surfaceTheme: "dark",
          backgroundColor: brand.primary,
          textColor: "#f5f2ed",
          accentColor: brand.accent,
          paddingTop: 48,
          paddingBottom: 48,
          columns: 3,
          headingSize: 30,
          responsive: { mobile: { columns: 1, paddingX: 20 } },
        }),
        content: {
          ru: {
            title: "Операционные ориентиры",
            metric1Value: "[УКАЗАТЬ]",
            metric1Label: "Выполненных заказов за год",
            metric2Value: "24 ч",
            metric2Label: "Средний срок ответа менеджера",
            metric3Value: "14 дней",
            metric3Label: "Стандартный срок согласования",
          },
          uz: {
            title: "Asosiy ko'rsatkichlar",
            metric1Value: "[KIRITING]",
            metric1Label: "Yil davomida bajarilgan buyurtmalar",
            metric2Value: "24 s",
            metric2Label: "Menejer javob berish muddati",
            metric3Value: "14 kun",
            metric3Label: "Standart kelishuv muddati",
          },
        },
      };
    case "pricing":
      return {
        id,
        type,
        label: { ru: "Тарифы UZS", uz: "Tariflar UZS" },
        hidden: false,
        design: createDefaultDesign({
          backgroundColor: "#ffffff",
          textColor: brand.ink,
          accentColor: brand.accent,
          columns: 2,
          headingSize: 32,
          responsive: { mobile: { columns: 1, paddingX: 20 } },
        }),
        content: {
          ru: {
            eyebrow: "Стоимость",
            title: "Два прозрачных формата работы",
            plan1Name: "Базовый пакет",
            plan1Price: "4 500 000 UZS",
            plan1Desc: "Подходит для разовой задачи или запуска пилотного направления.",
            plan2Name: "Сопровождение",
            plan2Price: "9 800 000 UZS",
            plan2Desc: "Ежемесячная поддержка, приоритетные сроки и персональный менеджер.",
            ctaLabel: "Запросить расчёт",
            ctaHref: "#contact",
          },
          uz: {
            eyebrow: "Narxlar",
            title: "Ikki xil shaffof ish formati",
            plan1Name: "Boshlang'ich paket",
            plan1Price: "4 500 000 UZS",
            plan1Desc: "Bir martalik vazifa yoki pilot yo'nalishni ishga tushirish uchun qulay.",
            plan2Name: "Doimiy hamrohlik",
            plan2Price: "9 800 000 UZS",
            plan2Desc: "Oylik qo'llab-quvvatlash, ustuvor muddatlar va shaxsiy menejer.",
            ctaLabel: "Hisob-kitob so'rash",
            ctaHref: "#contact",
          },
        },
      };
    case "feed":
      return {
        id,
        type,
        label: { ru: "Лента записей CMS", uz: "CMS yozuvlar lentasi" },
        hidden: false,
        design: createDefaultDesign({
          backgroundColor: brand.surface,
          textColor: brand.ink,
          accentColor: brand.accent,
          columns: 3,
          headingSize: 34,
          responsive: { tablet: { columns: 2 }, mobile: { columns: 1, paddingX: 20 } },
        }),
        content: {
          ru: {
            eyebrow: "Каталог",
            title: "Актуальные материалы и предложения",
            subtitle: "Используйте фильтр категорий ниже для быстрого просмотра нужного раздела.",
          },
          uz: {
            eyebrow: "Katalog",
            title: "Dolzarb materiallar va takliflar",
            subtitle: "Kerakli bo'limni tez topish uchun quyidagi kategoriya filtridan foydalaning.",
          },
        },
      };
    case "cta":
      return {
        id,
        type,
        label: { ru: "Призыв к действию", uz: "Harakatga chaqiruv" },
        hidden: false,
        design: createDefaultDesign({
          surfaceTheme: "dark",
          backgroundColor: brand.primary,
          textColor: "#f7f4ee",
          accentColor: brand.accent,
          horizontalAlign: "center",
          paddingTop: 64,
          paddingBottom: 64,
          headingSize: 34,
          responsive: { mobile: { paddingX: 20, headingSize: 26 } },
        }),
        content: {
          ru: {
            eyebrow: "Обратная связь",
            title: "Обсудите задачу с нашей командой",
            subtitle: "Ответим с ориентировочной сметой и графиком работ в течение одного рабочего дня.",
            ctaLabel: "Написать в отдел продаж",
            ctaHref: "mailto:info@example.uz",
            note: "Работаем с понедельника по субботу, 09:00–18:00",
          },
          uz: {
            eyebrow: "Bog'lanish",
            title: "Vazifangizni jamoamiz bilan muhokama qiling",
            subtitle: "Bir ish kuni ichida taxminiy smeta va ish jadvali bilan javob beramiz.",
            ctaLabel: "Savdo bo'limiga yozish",
            ctaHref: "mailto:info@example.uz",
            note: "Dushanbadan shanbagacha, 09:00–18:00 ishlaymiz",
          },
        },
      };
    case "text":
      return {
        id,
        type,
        label: { ru: "Текстовый блок", uz: "Matn bloki" },
        hidden: false,
        design: createDefaultDesign({
          backgroundColor: "#ffffff",
          textColor: brand.ink,
          accentColor: brand.accent,
          containerMaxWidth: 820,
          headingSize: 28,
          responsive: { mobile: { paddingX: 20 } },
        }),
        content: {
          ru: {
            title: "Дополнительные сведения",
            body: "Используйте этот блок для описания условий доставки, гарантийной политики, требований к техническому заданию или редакторских принципов.",
          },
          uz: {
            title: "Qo'shimcha ma'lumotlar",
            body: "Bu blokdan yetkazib berish shartlari, kafolat qoidalari, texnik topshiriq talablari yoki tahririyat tamoyillari uchun foydalaning.",
          },
        },
      };
    case "footer":
      return {
        id,
        type,
        label: { ru: "Подвал сайта", uz: "Sayt pastki qismi" },
        hidden: false,
        design: createDefaultDesign({
          surfaceTheme: "dark",
          backgroundColor: "#141312",
          textColor: "#ede9e3",
          accentColor: brand.accent,
          paddingTop: 40,
          paddingBottom: 40,
          headingSize: 20,
          responsive: { mobile: { paddingX: 20 } },
        }),
        content: {
          ru: {
            brand: "Название проекта",
            address: "г. Ташкент, ул. Амира Темура, 108",
            phone: "+998 71 200 00 00",
            email: "info@example.uz",
            copyright: "Все права защищены.",
          },
          uz: {
            brand: "Loyiha nomi",
            address: "Toshkent sh., Amir Temur ko'chasi, 108",
            phone: "+998 71 200 00 00",
            email: "info@example.uz",
            copyright: "Barcha huquqlar himoyalangan.",
          },
        },
      };
  }
}

export function createInitialTemplateData(templateId: TemplateId): TemplateBundle {
  const now = "2026-12-19";

  if (templateId === "news") {
    const brand: SiteBrand = {
      primary: "#1b1a18",
      accent: "#8c1d24",
      surface: "#f7f4ee",
      ink: "#1b1a18",
      headingFont: "var(--font-serif), Georgia, serif",
      bodyFont: "var(--font-sans), sans-serif",
    };

    return {
      project: {
        id: "proj-news",
        templateId: "news",
        name: { ru: "Ташкентский Вестник", uz: "Toshkent Xabar" },
        siteKind: "articles",
        brand,
        updatedAt: new Date().toISOString(),
        pages: [
          {
            id: "page-news-index",
            slug: "index",
            title: { ru: "Главная", uz: "Bosh sahifa" },
            blocks: [
              {
                id: "news-hero",
                type: "hero",
                label: { ru: "Главный номер", uz: "Bosh son" },
                hidden: false,
                design: createDefaultDesign({
                  backgroundColor: "#f7f4ee",
                  textColor: "#1b1a18",
                  accentColor: "#8c1d24",
                  headingFont: "serif",
                  headingSize: 46,
                  paddingTop: 56,
                  paddingBottom: 56,
                  borderWidth: 1,
                  borderColor: "#d5cec0",
                  layoutMode: "text-left",
                  responsive: {
                    tablet: { headingSize: 36, paddingTop: 40, paddingBottom: 40 },
                    mobile: { headingSize: 28, paddingX: 20, layoutMode: "stacked" },
                  },
                }),
                content: {
                  ru: {
                    eyebrow: "Выпуск 19 декабря 2026",
                    title: "Как городские кварталы Ташкента адаптируются к летней жаре",
                    subtitle:
                      "Разбор новых стандартов озеленения, затенённых пешеходных маршрутов и обновления арычной системы в пяти районах столицы.",
                    ctaLabel: "Читать спецрепортаж",
                    ctaSecondary: "Все рубрики",
                    ctaHref: "#feed",
                  },
                  uz: {
                    eyebrow: "2026-yil 19-dekabr soni",
                    title: "Toshkent mahallalari yozgi issiqqa qanday moslashmoqda",
                    subtitle:
                      "Poytaxtning beshta tumanida ko'kalamzorlashtirish me'yorlari, soyali piyoda yo'laklari va ariq tizimini yangilash tahlili.",
                    ctaLabel: "Maxsus reportajni o'qish",
                    ctaSecondary: "Barcha ruknlar",
                    ctaHref: "#feed",
                  },
                },
                media: {
                  image: "/builtin/tashkent-news.svg",
                  imageAlt: { ru: "Полоса газеты Ташкентский Вестник", uz: "Toshkent Xabar sahifasi" },
                },
              },
              {
                id: "news-feed",
                type: "feed",
                label: { ru: "Лента публикаций", uz: "Maqolalar lentasi" },
                hidden: false,
                design: createDefaultDesign({
                  backgroundColor: "#ffffff",
                  textColor: "#1b1a18",
                  accentColor: "#8c1d24",
                  headingFont: "serif",
                  headingSize: 34,
                  columns: 3,
                  gap: 24,
                  paddingTop: 56,
                  paddingBottom: 56,
                  responsive: {
                    tablet: { columns: 2 },
                    mobile: { columns: 1, paddingX: 20 },
                  },
                }),
                content: {
                  ru: {
                    eyebrow: "Свежие материалы",
                    title: "Город, экономика и культура недели",
                    subtitle: "Редакционные заметки, репортажи и интервью с фильтрацией по рубрикам.",
                  },
                  uz: {
                    eyebrow: "So'nggi materiallar",
                    title: "Hafta davomida shahar, iqtisodiyot va madaniyat",
                    subtitle: "Ruknlar bo'yicha saralangan tahririy maqolalar, reportajlar va suhbatlar.",
                  },
                },
              },
              {
                id: "news-split",
                type: "split",
                label: { ru: "Редакционный разбор", uz: "Tahririy tahlil" },
                hidden: false,
                design: createDefaultDesign({
                  backgroundColor: "#f0ebe1",
                  textColor: "#1b1a18",
                  accentColor: "#8c1d24",
                  headingFont: "serif",
                  headingSize: 32,
                  layoutMode: "media-left",
                  responsive: { mobile: { layoutMode: "stacked", paddingX: 20, headingSize: 26 } },
                }),
                content: {
                  ru: {
                    eyebrow: "Архитектурный архив",
                    title: "Карта модернистских зданий 1960–1980 годов в Узбекистане",
                    body: "Редакция собрала открытые сведения о фасадах, мозаиках и общественных залах, которые сохранили исходную геометрию после реставрации.",
                    caption: "Серия материалов «Городская среда»",
                    ctaLabel: "Открыть архив",
                    ctaHref: "#feed",
                  },
                  uz: {
                    eyebrow: "Me'moriy arxiv",
                    title: "O'zbekistondagi 1960–1980 yillar modernist binolari xaritasi",
                    body: "Tahririyat ta'mirlashdan keyin asl geometriyasi saqlanib qolgan fasadlar, mozaikalar va jamoat zallari haqidagi ma'lumotlarni jamladi.",
                    caption: "«Shahar muhiti» maqolalar turkumi",
                    ctaLabel: "Arxivni ochish",
                    ctaHref: "#feed",
                  },
                },
                media: {
                  image: "/builtin/chorsu-arch.svg",
                  imageAlt: { ru: "Архитектурный фасад", uz: "Me'moriy fasad" },
                },
              },
              {
                id: "news-cta",
                type: "cta",
                label: { ru: "Утренняя рассылка", uz: "Ertalabki xabarnoma" },
                hidden: false,
                design: createDefaultDesign({
                  surfaceTheme: "dark",
                  backgroundColor: "#1b1a18",
                  textColor: "#f7f4ee",
                  accentColor: "#8c1d24",
                  headingFont: "serif",
                  headingSize: 32,
                  horizontalAlign: "center",
                  paddingTop: 56,
                  paddingBottom: 56,
                }),
                content: {
                  ru: {
                    eyebrow: "Рассылка",
                    title: "Пять главных событий утра на вашу почту",
                    subtitle: "Короткий дайджест без спама и лишних уведомлений по будням в 08:30.",
                    ctaLabel: "Подписаться на дайджест",
                    ctaHref: "mailto:desk@toshkentxabar.uz",
                    note: "Выходит на русском и узбекском языках",
                  },
                  uz: {
                    eyebrow: "Xabarnoma",
                    title: "Tongning beshta asosiy voqeasi elektron pochtangizda",
                    subtitle: "Ish kunlari soat 08:30 da spamsiz va qisqa xulosa.",
                    ctaLabel: "Obuna bo'lish",
                    ctaHref: "mailto:desk@toshkentxabar.uz",
                    note: "Rus va o'zbek tillarida chiqadi",
                  },
                },
              },
              {
                id: "news-footer",
                type: "footer",
                label: { ru: "Подвал редакции", uz: "Tahririyat pastki qismi" },
                hidden: false,
                design: createDefaultDesign({
                  surfaceTheme: "dark",
                  backgroundColor: "#141312",
                  textColor: "#e8e3d9",
                  accentColor: "#8c1d24",
                  paddingTop: 36,
                  paddingBottom: 36,
                  headingSize: 20,
                }),
                content: {
                  ru: {
                    brand: "Ташкентский Вестник",
                    address: "г. Ташкент, ул. Бухоро, 14",
                    phone: "+998 71 233 44 10",
                    email: "desk@toshkentxabar.uz",
                    copyright: "Редакция «Ташкентский Вестник».",
                  },
                  uz: {
                    brand: "Toshkent Xabar",
                    address: "Toshkent sh., Buxoro ko'chasi, 14",
                    phone: "+998 71 233 44 10",
                    email: "desk@toshkentxabar.uz",
                    copyright: "«Toshkent Xabar» tahririyati.",
                  },
                },
              },
            ],
          },
          {
            id: "page-news-editorial",
            slug: "editorial",
            title: { ru: "О редакции", uz: "Tahririyat haqida" },
            blocks: [
              {
                id: "news-ed-text",
                type: "text",
                label: { ru: "Принципы редакции", uz: "Tahririyat tamoyillari" },
                hidden: false,
                design: createDefaultDesign({
                  backgroundColor: "#f7f4ee",
                  textColor: "#1b1a18",
                  accentColor: "#8c1d24",
                  headingFont: "serif",
                  containerMaxWidth: 820,
                  paddingTop: 72,
                  paddingBottom: 72,
                }),
                content: {
                  ru: {
                    title: "Редакционный стандарт проверки фактов",
                    body: "Мы публикуем материалы только после подтверждения первоисточника, указываем дату обновления и отделяем новостные сводки от авторских колонок. Исправления вносятся открыто с пометкой в начале заметки.",
                  },
                  uz: {
                    title: "Faktlarni tekshirish standarti",
                    body: "Biz materiallarni faqat birlamchi manba tasdiqlangandan keyin e'lon qilamiz, yangilanish sanasini ko'rsatamiz va xabarlarni mualliflik maqolalaridan ajratamiz.",
                  },
                },
              },
              {
                id: "news-ed-footer",
                type: "footer",
                label: { ru: "Подвал редакции", uz: "Tahririyat pastki qismi" },
                hidden: false,
                design: createDefaultDesign({
                  surfaceTheme: "dark",
                  backgroundColor: "#141312",
                  textColor: "#e8e3d9",
                  accentColor: "#8c1d24",
                  paddingTop: 36,
                  paddingBottom: 36,
                  headingSize: 20,
                }),
                content: {
                  ru: {
                    brand: "Ташкентский Вестник",
                    address: "г. Ташкент, ул. Бухоро, 14",
                    phone: "+998 71 233 44 10",
                    email: "desk@toshkentxabar.uz",
                    copyright: "Редакция «Ташкентский Вестник».",
                  },
                  uz: {
                    brand: "Toshkent Xabar",
                    address: "Toshkent sh., Buxoro ko'chasi, 14",
                    phone: "+998 71 233 44 10",
                    email: "desk@toshkentxabar.uz",
                    copyright: "«Toshkent Xabar» tahririyati.",
                  },
                },
              },
            ],
          },
        ],
      },
      categories: [
        { id: "cat-news-city", slug: "city", name: { ru: "Город", uz: "Shahar" } },
        { id: "cat-news-econ", slug: "economy", name: { ru: "Экономика", uz: "Iqtisodiyot" } },
        { id: "cat-news-culture", slug: "culture", name: { ru: "Культура", uz: "Madaniyat" } },
      ],
      items: [
        {
          id: "item-news-1",
          slug: "aryk-system-update",
          kind: "article",
          categoryId: "cat-news-city",
          title: {
            ru: "Обновление арычной сети в Юнусабадском и Мирзо-Улугбекском районах",
            uz: "Yunusobod va Mirzo Ulug'bek tumanlarida ariq tizimini yangilash",
          },
          excerpt: {
            ru: "Как прочистка магистральных каналов влияет на микроклимат дворов в летний период.",
            uz: "Magistral kanallarni tozalash yozgi davrda hovlilar mikroiqlimiga qanday ta'sir qiladi.",
          },
          body: {
            ru: "Коммунальные службы приступили к расчистке лотков и замене повреждённых стыков на ключевых перекрёстках. Работы ведутся поэтапно без перекрытия пешеходных переходов.",
            uz: "Kommunal xizmatlar asosiy chorrahalarda lotoklarni tozalash va shikastlangan qismlarni almashtirishni boshladi.",
          },
          image: "/builtin/tashkent-news.svg",
          publishedAt: now,
        },
        {
          id: "item-news-2",
          slug: "small-business-export",
          kind: "article",
          categoryId: "cat-news-econ",
          title: {
            ru: "Малые мастерские Ферганской долины выходят на прямые экспортные заказы",
            uz: "Farg'ona vodiysidagi kichik ustaxonalar to'g'ridan-to'g'ri eksportga chiqmoqda",
          },
          excerpt: {
            ru: "Объём отправок керамики и текстиля растёт за счёт компактной упаковки и единых каталогов.",
            uz: "Keramika va to'qimachilik jo'natmalari ixcham qadoqlash va yagona kataloglar hisobiga o'smoqda.",
          },
          body: {
            ru: "Предприниматели объединяются в кооперативы для совместной логистики в Казахстан и Европу, сокращая стоимость перевозки каждой партии.",
            uz: "Tadbirkorlar Qozog'iston va Yevropaga birgalikda logistika qilish uchun kooperativlarga birlashmoqda.",
          },
          image: "/builtin/rishton-ceramic.svg",
          publishedAt: "2026-12-17",
        },
        {
          id: "item-news-3",
          slug: "modernist-mosaics-guide",
          kind: "article",
          categoryId: "cat-news-culture",
          title: {
            ru: "Путеводитель по сохранившимся мозаичным панно Ташкента",
            uz: "Toshkentdagi saqlanib qolgan mozaika pannolari bo'yicha yo'lko'rsatkich",
          },
          excerpt: {
            ru: "Десять адресов, где можно увидеть оригинальную смальту и авторские композиции.",
            uz: "Asl smalta va mualliflik kompozitsiyalarini ko'rish mumkin bo'lgan o'nta manzil.",
          },
          body: {
            ru: "Маршрут рассчитан на пешую прогулку продолжительностью около двух часов и охватывает фасады культурных центров и жилых кварталов.",
            uz: "Yo'nalish taxminan ikki soatlik piyoda sayr uchun mo'ljallangan bo'lib, madaniyat markazlari fasadlarini qamrab oladi.",
          },
          image: "/builtin/chorsu-arch.svg",
          publishedAt: "2026-12-15",
        },
        {
          id: "item-news-4",
          slug: "rail-freight-schedule",
          kind: "article",
          categoryId: "cat-news-econ",
          title: {
            ru: "Новое расписание контейнерных поездов между Ташкентом и Самаркандом",
            uz: "Toshkent va Samarqand o'rtasidagi konteyner poyezdlarining yangi jadvali",
          },
          excerpt: {
            ru: "Регулярные ночные составы позволяют доставлять грузы на склад к началу рабочего дня.",
            uz: "Muntazam tungi reyslar yuklarni ish kuni boshiga qadar omborga yetkazish imkonini beradi.",
          },
          body: {
            ru: "Перевозчики переходят на фиксированные окна погрузки, что уменьшает простои автотранспорта на терминалах.",
            uz: "Tashuvchilar yuklashning belgilangan oynalariga o'tmoqda, bu terminallarda kutish vaqtini qisqartiradi.",
          },
          image: "/builtin/silkway-hub.svg",
          publishedAt: "2026-12-12",
        },
      ],
    };
  }

  if (templateId === "business") {
    const brand: SiteBrand = {
      primary: "#182026",
      accent: "#b86b1a",
      surface: "#f3f4f6",
      ink: "#182026",
      headingFont: "var(--font-manrope), sans-serif",
      bodyFont: "var(--font-sans), sans-serif",
    };

    return {
      project: {
        id: "proj-business",
        templateId: "business",
        name: { ru: "SilkWay Logistics", uz: "Ipak Yo'li Logistika" },
        siteKind: "articles",
        brand,
        updatedAt: new Date().toISOString(),
        pages: [
          {
            id: "page-biz-index",
            slug: "index",
            title: { ru: "Главная", uz: "Bosh sahifa" },
            blocks: [
              {
                id: "biz-hero",
                type: "hero",
                label: { ru: "Главный экран B2B", uz: "B2B bosh ekran" },
                hidden: false,
                design: createDefaultDesign({
                  surfaceTheme: "dark",
                  backgroundColor: "#182026",
                  textColor: "#f5f2ed",
                  accentColor: "#b86b1a",
                  headingSize: 44,
                  paddingTop: 76,
                  paddingBottom: 76,
                  responsive: { mobile: { layoutMode: "stacked", headingSize: 28, paddingX: 20 } },
                }),
                content: {
                  ru: {
                    eyebrow: "B2B логистика и фулфилмент",
                    title: "Складская обработка и доставка грузов по Узбекистану и СНГ",
                    subtitle:
                      "Собственный кросс-докинг терминал в Сергели, сборные авторейсы в 12 регионов и прозрачная отчётность по каждой накладной.",
                    ctaLabel: "Рассчитать перевозку",
                    ctaSecondary: "Смотреть тарифы",
                    ctaHref: "#pricing",
                  },
                  uz: {
                    eyebrow: "B2B logistika va fulfilmment",
                    title: "O'zbekiston va MDH bo'ylab ombor xizmati va yuk yetkazish",
                    subtitle:
                      "Sergelidagi shaxsiy kross-doking terminali, 12 ta hududga yig'ma avtoreyslar va har bir yuk xati bo'yicha shaffof hisobot.",
                    ctaLabel: "Tashish narxini hisoblash",
                    ctaSecondary: "Tariflarni ko'rish",
                    ctaHref: "#pricing",
                  },
                },
                media: {
                  image: "/builtin/silkway-hub.svg",
                  imageAlt: { ru: "Схема логистического хаба SilkWay", uz: "SilkWay logistika markazi chizmasi" },
                },
              },
              {
                id: "biz-metrics",
                type: "metrics",
                label: { ru: "Операционные рамки", uz: "Operatsion ko'rsatkichlar" },
                hidden: false,
                design: createDefaultDesign({
                  surfaceTheme: "dark",
                  backgroundColor: "#202a32",
                  textColor: "#f5f2ed",
                  accentColor: "#b86b1a",
                  paddingTop: 40,
                  paddingBottom: 40,
                  columns: 3,
                  responsive: { mobile: { columns: 1, paddingX: 20 } },
                }),
                content: {
                  ru: {
                    title: "Режим работы терминала",
                    metric1Value: "24/7",
                    metric1Label: "Приёмка и выгрузка паллет",
                    metric2Value: "12",
                    metric2Label: "Регулярных региональных направлений",
                    metric3Value: "48 ч",
                    metric3Label: "Доставка по крупным городам",
                  },
                  uz: {
                    title: "Terminal ish tartibi",
                    metric1Value: "24/7",
                    metric1Label: "Paletalarni qabul qilish va tushirish",
                    metric2Value: "12",
                    metric2Label: "Muntazam hududiy yo'nalishlar",
                    metric3Value: "48 s",
                    metric3Label: "Yirik shaharlarga yetkazib berish",
                  },
                },
              },
              {
                id: "biz-pricing",
                type: "pricing",
                label: { ru: "Тарифы обслуживания", uz: "Xizmat tariflari" },
                hidden: false,
                design: createDefaultDesign({
                  backgroundColor: "#ffffff",
                  textColor: "#182026",
                  accentColor: "#b86b1a",
                  columns: 2,
                  headingSize: 34,
                  responsive: { mobile: { columns: 1, paddingX: 20 } },
                }),
                content: {
                  ru: {
                    eyebrow: "Два формата договора",
                    title: "Стоимость складского и транспортного обслуживания",
                    plan1Name: "Сборный груз (паллета)",
                    plan1Price: "650 000 UZS",
                    plan1Desc: "Ежедневная отправка из Ташкента, страховка груза и трекинг по номеру накладной.",
                    plan2Name: "Фулфилмент под ключ",
                    plan2Price: "4 200 000 UZS",
                    plan2Desc: "Хранение, маркировка, комплектация заказов для торговых сетей и маркетплейсов.",
                    ctaLabel: "Запросить договор",
                    ctaHref: "mailto:logistics@silkway.uz",
                  },
                  uz: {
                    eyebrow: "Ikki shartnoma formati",
                    title: "Ombor va transport xizmati narxlari",
                    plan1Name: "Yig'ma yuk (paleta)",
                    plan1Price: "650 000 UZS",
                    plan1Desc: "Toshkentdan har kungi jo'natish, yuk sug'urtasi va yuk xati bo'yicha kuzatuv.",
                    plan2Name: "To'liq fulfilmment",
                    plan2Price: "4 200 000 UZS",
                    plan2Desc: "Saqlash, markirovka, savdo tarmoqlari va marketpleyslar uchun buyurtma yig'ish.",
                    ctaLabel: "Shartnoma so'rash",
                    ctaHref: "mailto:logistics@silkway.uz",
                  },
                },
              },
              {
                id: "biz-feed",
                type: "feed",
                label: { ru: "Маршруты и регламенты", uz: "Yo'nalishlar va tartiblar" },
                hidden: false,
                design: createDefaultDesign({
                  backgroundColor: "#f3f4f6",
                  textColor: "#182026",
                  accentColor: "#b86b1a",
                  columns: 3,
                  responsive: { tablet: { columns: 2 }, mobile: { columns: 1, paddingX: 20 } },
                }),
                content: {
                  ru: {
                    eyebrow: "Справочник клиента",
                    title: "Актуальные направления и условия",
                    subtitle: "Подберите маршрут или ознакомьтесь с требованиями к упаковке грузов.",
                  },
                  uz: {
                    eyebrow: "Mijoz qo'llanmasi",
                    title: "Dolzarb yo'nalishlar va shartlar",
                    subtitle: "Yo'nalishni tanlang yoki yuk qadoqlash talablari bilan tanishing.",
                  },
                },
              },
              {
                id: "biz-cta",
                type: "cta",
                label: { ru: "Расчёт сметы", uz: "Smeta hisobi" },
                hidden: false,
                design: createDefaultDesign({
                  surfaceTheme: "dark",
                  backgroundColor: "#182026",
                  textColor: "#f5f2ed",
                  accentColor: "#b86b1a",
                  horizontalAlign: "left",
                  paddingTop: 56,
                  paddingBottom: 56,
                }),
                content: {
                  ru: {
                    eyebrow: "Отдел корпоративных продаж",
                    title: "Получите тарифную сетку под ваш объём отправок",
                    subtitle: "Пришлите вес, габариты и маршрут — подготовим коммерческое предложение в день обращения.",
                    ctaLabel: "Отправить запрос на расчёт",
                    ctaHref: "mailto:logistics@silkway.uz",
                    note: "Работаем по безналичному расчёту с НДС",
                  },
                  uz: {
                    eyebrow: "Korporativ savdo bo'limi",
                    title: "Jo'natmalar hajmingizga mos tarif jadvalini oling",
                    subtitle: "Vazn, o'lcham va yo'nalishni yuboring, murojaat kuni tijorat taklifi tayyorlaymiz.",
                    ctaLabel: "Hisob-kitob so'rovi yuborish",
                    ctaHref: "mailto:logistics@silkway.uz",
                    note: "QQS bilan naqd pulsiz hisob-kitob",
                  },
                },
              },
              {
                id: "biz-footer",
                type: "footer",
                label: { ru: "Подвал SilkWay", uz: "SilkWay pastki qismi" },
                hidden: false,
                design: createDefaultDesign({
                  surfaceTheme: "dark",
                  backgroundColor: "#11161a",
                  textColor: "#dce2e6",
                  accentColor: "#b86b1a",
                  paddingTop: 36,
                  paddingBottom: 36,
                  headingSize: 20,
                }),
                content: {
                  ru: {
                    brand: "SilkWay Logistics",
                    address: "г. Ташкент, Сергелийский р-н, промзона Южная, 7",
                    phone: "+998 71 205 18 90",
                    email: "logistics@silkway.uz",
                    copyright: "SilkWay Logistics MCHJ.",
                  },
                  uz: {
                    brand: "Ipak Yo'li Logistika",
                    address: "Toshkent sh., Sergeli tumani, Janubiy sanoat zonasi, 7",
                    phone: "+998 71 205 18 90",
                    email: "logistics@silkway.uz",
                    copyright: "Ipak Yo'li Logistika MCHJ.",
                  },
                },
              },
            ],
          },
          {
            id: "page-biz-routes",
            slug: "routes",
            title: { ru: "Упаковка и приёмка", uz: "Qadoqlash va qabul" },
            blocks: [
              {
                id: "biz-routes-text",
                type: "text",
                label: { ru: "Правила сдачи груза", uz: "Yuk topshirish qoidalari" },
                hidden: false,
                design: createDefaultDesign({
                  backgroundColor: "#ffffff",
                  textColor: "#182026",
                  accentColor: "#b86b1a",
                  containerMaxWidth: 860,
                  paddingTop: 64,
                  paddingBottom: 64,
                }),
                content: {
                  ru: {
                    title: "Требования к паллетированию и маркировке",
                    body: "Все грузы свыше 30 кг принимаются на стандартных европаллетах 1200×800 мм с обмоткой стрейч-плёнкой. На каждой коробке должна быть читаемая этикетка с городом назначения и номером заказа.",
                  },
                  uz: {
                    title: "Paletalash va markirovka talablari",
                    body: "30 kg dan og'ir barcha yuklar 1200×800 mm yevropaletalarda qabul qilinadi. Har bir qutida shahar va buyurtma raqami ko'rsatilgan yorliq bo'lishi kerak.",
                  },
                },
              },
            ],
          },
        ],
      },
      categories: [
        { id: "cat-biz-auto", slug: "road", name: { ru: "Автоперевозки", uz: "Avtotashish" } },
        { id: "cat-biz-wh", slug: "warehouse", name: { ru: "Склад и хранение", uz: "Ombor xizmati" } },
      ],
      items: [
        {
          id: "item-biz-1",
          slug: "tashkent-samarkand-line",
          kind: "article",
          categoryId: "cat-biz-auto",
          title: { ru: "Регулярная линия Ташкент — Самарканд — Бухара", uz: "Toshkent, Samarqand, Buxoro muntazam liniyasi" },
          excerpt: { ru: "Выезд ежедневно в 21:00, выгрузка на терминалах на следующий день.", uz: "Har kuni soat 21:00 da jo'nash, ertasi kuni terminallarda tushirish." },
          body: { ru: "Обслуживаем магазины стройматериалов, электроники и товаров повседневного спроса.", uz: "Qurilish materiallari, elektronika va kundalik tovar do'konlariga xizmat ko'rsatamiz." },
          image: "/builtin/silkway-hub.svg",
          publishedAt: now,
        },
        {
          id: "item-biz-2",
          slug: "fergana-valley-shuttle",
          kind: "article",
          categoryId: "cat-biz-auto",
          title: { ru: "Сборные рейсы в Фергану, Андижан и Наманган", uz: "Farg'ona, Andijon va Namanganga yig'ma reyslar" },
          excerpt: { ru: "Доставка через перевал Камчик на закрытых тентованных фургонах.", uz: "Qamchiq dovoni orqali yopiq furgonlarda yetkazib berish." },
          body: { ru: "Отдельная страховка и фотофиксация пломб перед выходом машины на маршрут.", uz: "Alohida sug'urta va marshrutga chiqishdan oldin plomba fotofiksatsiyasi." },
          image: "/builtin/silkway-hub.svg",
          publishedAt: "2026-12-16",
        },
        {
          id: "item-biz-3",
          slug: "cold-chain-storage",
          kind: "article",
          categoryId: "cat-biz-wh",
          title: { ru: "Адресное хранение с партионным учётом", uz: "Partiya hisobi bilan manzilli saqlash" },
          excerpt: { ru: "Контроль сроков годности, быстрая сборка коробок и передача курьерам.", uz: "Yaroqlilik muddati nazorati, tez yig'ish va kuryerga topshirish." },
          body: { ru: "Интеграция остатков по выгрузке CSV/Excel в личный кабинет клиента.", uz: "Qoldiqlarni CSV/Excel orqali mijoz kabinetiga yuklash." },
          image: "/builtin/studio-abstract.svg",
          publishedAt: "2026-12-11",
        },
      ],
    };
  }

  if (templateId === "corporate") {
    const brand: SiteBrand = {
      primary: "#1f2933",
      accent: "#1e5649",
      surface: "#f3f4f6",
      ink: "#1f2933",
      headingFont: "var(--font-golos), sans-serif",
      bodyFont: "var(--font-sans), sans-serif",
    };

    return {
      project: {
        id: "proj-corporate",
        templateId: "corporate",
        name: { ru: "Chorsu Arch & Engineering", uz: "Chorsu Arch & Engineering" },
        siteKind: "articles",
        brand,
        updatedAt: new Date().toISOString(),
        pages: [
          {
            id: "page-corp-index",
            slug: "index",
            title: { ru: "Главная", uz: "Bosh sahifa" },
            blocks: [
              {
                id: "corp-hero",
                type: "hero",
                label: { ru: "Обложка бюро", uz: "Byuro muqovasi" },
                hidden: false,
                design: createDefaultDesign({
                  backgroundColor: "#eceff1",
                  textColor: "#1f2933",
                  accentColor: "#1e5649",
                  headingSize: 44,
                  paddingTop: 72,
                  paddingBottom: 72,
                  borderWidth: 1,
                  borderColor: "#cfd8dc",
                  responsive: { mobile: { layoutMode: "stacked", headingSize: 28, paddingX: 20 } },
                }),
                content: {
                  ru: {
                    eyebrow: "Архитектурно-инженерное бюро",
                    title: "Проектирование общественных зданий и промышленных объектов",
                    subtitle:
                      "От градостроительной концепции и расчёта конструкций до рабочей документации и авторского надзора в Узбекистане.",
                    ctaLabel: "Запросить встречу",
                    ctaSecondary: "Смотреть проекты",
                    ctaHref: "#feed",
                  },
                  uz: {
                    eyebrow: "Me'moriy-muhandislik byurosi",
                    title: "Jamoat binolari va sanoat obyektlarini loyihalash",
                    subtitle:
                      "Shaharsozlik konsepsiyasidan tortib konstruksiya hisobi, ishchi hujjatlar va mualliflik nazoratigacha.",
                    ctaLabel: "Uchrashuv belgilash",
                    ctaSecondary: "Loyihalarni ko'rish",
                    ctaHref: "#feed",
                  },
                },
                media: {
                  image: "/builtin/chorsu-arch.svg",
                  imageAlt: { ru: "Архитектурный объём и ламели фасада", uz: "Me'moriy bino fasadi" },
                },
              },
              {
                id: "corp-split",
                type: "split",
                label: { ru: "Методология BIM", uz: "BIM metodologiyasi" },
                hidden: false,
                design: createDefaultDesign({
                  backgroundColor: "#ffffff",
                  textColor: "#1f2933",
                  accentColor: "#1e5649",
                  layoutMode: "media-left",
                  headingSize: 32,
                  responsive: { mobile: { layoutMode: "stacked", paddingX: 20, headingSize: 26 } },
                }),
                content: {
                  ru: {
                    eyebrow: "Подход к работе",
                    title: "Единая информационная модель снижает количество переделок на стройке",
                    body: "Инженеры вентиляции, электрики и конструкторы работают в одной среде координации, проверяя коллизии до выхода подрядчика на площадку.",
                    caption: "Отдел координации, ул. Навои",
                    ctaLabel: "Изучить состав проекта",
                    ctaHref: "#features",
                  },
                  uz: {
                    eyebrow: "Ish yondashuvi",
                    title: "Yagona axborot modeli qurilishdagi qayta ishlashlarni kamaytiradi",
                    body: "Ventilyatsiya, elektr va konstruktorlar bir muhitda ishlab, to'qnashuvlarni qurilish boshlanishidan oldin tekshiradi.",
                    caption: "Koordinatsiya bo'limi, Navoiy ko'chasi",
                    ctaLabel: "Loyiha tarkibini ko'rish",
                    ctaHref: "#features",
                  },
                },
                media: {
                  image: "/builtin/studio-abstract.svg",
                  imageAlt: { ru: "Схема координации разделов", uz: "Bo'limlar koordinatsiyasi chizmasi" },
                },
              },
              {
                id: "corp-features",
                type: "features",
                label: { ru: "Направления услуг", uz: "Xizmat yo'nalishlari" },
                hidden: false,
                design: createDefaultDesign({
                  backgroundColor: "#f3f4f6",
                  textColor: "#1f2933",
                  accentColor: "#1e5649",
                  columns: 4,
                  gap: 20,
                  headingSize: 32,
                  responsive: { tablet: { columns: 2 }, mobile: { columns: 1, paddingX: 20 } },
                }),
                content: {
                  ru: {
                    eyebrow: "Компетенции",
                    title: "Четыре ключевых направления бюро",
                    item1Title: "Архитектура",
                    item1Text: "Эскизные концепции, посадка на участок, паспорта фасадов и интерьеры.",
                    item2Title: "Конструкции",
                    item2Text: "Сейсмостойкий расчёт каркасов, фундаментов и металлоконструкций.",
                    item3Title: "Инженерные сети",
                    item3Text: "ОВиК, водоснабжение, электроснабжение и слаботочные системы.",
                    item4Title: "Авторский надзор",
                    item4Text: "Выезды инженеров на объект и контроль соответствия чертежам.",
                  },
                  uz: {
                    eyebrow: "Yo'nalishlar",
                    title: "Byuroning to'rtta asosiy xizmat turi",
                    item1Title: "Arxitektura",
                    item1Text: "Eskiz konsepsiyalari, uchastkaga joylashtirish, fasad pasportlari va interyerlar.",
                    item2Title: "Konstruksiyalar",
                    item2Text: "Seysmik chidamli karkas, poydevor va metall konstruksiyalar hisobi.",
                    item3Title: "Muhandislik tarmoqlari",
                    item3Text: "Isitish-ventilyatsiya, suv, elektr va zaif tok tizimlari.",
                    item4Title: "Mualliflik nazorati",
                    item4Text: "Muhandislarning obyektga chiqishi va chizmalarga muvofiqlik nazorati.",
                  },
                },
              },
              {
                id: "corp-feed",
                type: "feed",
                label: { ru: "Проекты и заметки", uz: "Loyihalar va maqolalar" },
                hidden: false,
                design: createDefaultDesign({
                  backgroundColor: "#ffffff",
                  textColor: "#1f2933",
                  accentColor: "#1e5649",
                  columns: 3,
                  responsive: { tablet: { columns: 2 }, mobile: { columns: 1, paddingX: 20 } },
                }),
                content: {
                  ru: {
                    eyebrow: "Портфолио",
                    title: "Реализованные кейсы и методические статьи",
                    subtitle: "Фильтруйте публикации по типу объектов.",
                  },
                  uz: {
                    eyebrow: "Portfolio",
                    title: "Bajarilgan ishlar va uslubiy maqolalar",
                    subtitle: "Obyekt turi bo'yicha saralang.",
                  },
                },
              },
              {
                id: "corp-cta",
                type: "cta",
                label: { ru: "Запрос ТЗ", uz: "Texnik topshiriq" },
                hidden: false,
                design: createDefaultDesign({
                  surfaceTheme: "dark",
                  backgroundColor: "#1f2933",
                  textColor: "#f3f4f6",
                  accentColor: "#1e5649",
                  horizontalAlign: "left",
                  paddingTop: 56,
                  paddingBottom: 56,
                }),
                content: {
                  ru: {
                    eyebrow: "Новые объекты",
                    title: "Передайте исходные данные для оценки сроков проектирования",
                    subtitle: "Рассматриваем общественные, офисные и производственные участки по всему Узбекистану.",
                    ctaLabel: "Связаться с главным инженером",
                    ctaHref: "mailto:office@chorsu-arch.uz",
                    note: "Лицензия на проектирование категорий I–III",
                  },
                  uz: {
                    eyebrow: "Yangi obyektlar",
                    title: "Loyihalash muddatini baholash uchun boshlang'ich ma'lumotlarni yuboring",
                    subtitle: "Butun O'zbekiston bo'ylab jamoat, ofis va ishlab chiqarish obyektlarini ko'rib chiqamiz.",
                    ctaLabel: "Bosh muhandis bilan bog'lanish",
                    ctaHref: "mailto:office@chorsu-arch.uz",
                    note: "I–III toifadagi loyihalash ishlari",
                  },
                },
              },
              {
                id: "corp-footer",
                type: "footer",
                label: { ru: "Подвал бюро", uz: "Byuro pastki qismi" },
                hidden: false,
                design: createDefaultDesign({
                  surfaceTheme: "dark",
                  backgroundColor: "#151b21",
                  textColor: "#d9e2ec",
                  accentColor: "#1e5649",
                  paddingTop: 36,
                  paddingBottom: 36,
                  headingSize: 20,
                }),
                content: {
                  ru: {
                    brand: "Chorsu Arch & Engineering",
                    address: "г. Ташкент, ул. Алишера Навои, 24",
                    phone: "+998 71 244 82 10",
                    email: "office@chorsu-arch.uz",
                    copyright: "Chorsu Arch & Engineering.",
                  },
                  uz: {
                    brand: "Chorsu Arch & Engineering",
                    address: "Toshkent sh., Alisher Navoiy ko'chasi, 24",
                    phone: "+998 71 244 82 10",
                    email: "office@chorsu-arch.uz",
                    copyright: "Chorsu Arch & Engineering.",
                  },
                },
              },
            ],
          },
          {
            id: "page-corp-services",
            slug: "services",
            title: { ru: "Этапы работы", uz: "Ish bosqichlari" },
            blocks: [
              {
                id: "corp-srv-text",
                type: "text",
                label: { ru: "Стадии проектирования", uz: "Loyihalash bosqichlari" },
                hidden: false,
                design: createDefaultDesign({
                  backgroundColor: "#eceff1",
                  textColor: "#1f2933",
                  accentColor: "#1e5649",
                  containerMaxWidth: 860,
                  paddingTop: 64,
                  paddingBottom: 64,
                }),
                content: {
                  ru: {
                    title: "Порядок прохождения экспертизы",
                    body: "Последовательно выпускаем эскизный проект, рабочий проект для государственной экспертизы и комплект рабочих чертежей со спецификациями материалов.",
                  },
                  uz: {
                    title: "Ekspertizadan o'tish tartibi",
                    body: "Ketma-ket eskiz loyiha, davlat ekspertizasi uchun ishchi loyiha va materiallar spetsifikatsiyasi bilan ishchi chizmalarni tayyorlaymiz.",
                  },
                },
              },
            ],
          },
        ],
      },
      categories: [
        { id: "cat-corp-public", slug: "public", name: { ru: "Общественные", uz: "Jamoat" } },
        { id: "cat-corp-ind", slug: "industrial", name: { ru: "Производственные", uz: "Sanoat" } },
        { id: "cat-corp-guide", slug: "guides", name: { ru: "Методика", uz: "Uslubiyat" } },
      ],
      items: [
        {
          id: "item-corp-1",
          slug: "nurafshon-culture-hall",
          kind: "article",
          categoryId: "cat-corp-public",
          title: { ru: "Общественный центр и библиотека в Нурафшоне", uz: "Nurafshondagi jamoat markazi va kutubxona" },
          excerpt: { ru: "Пассивная солнцезащита вертикальными ламелями и светлый центральный атриум.", uz: "Vertikal lamellar yordamida quyoshdan himoya va yorug' markaziy atrium." },
          body: { ru: "Проект объединяет читальный зал, лектории и открытый внутренний двор с теневым навесом.", uz: "Loyiha o'quv zali, ma'ruza xonalari va soyali ichki hovlini birlashtiradi." },
          image: "/builtin/chorsu-arch.svg",
          publishedAt: now,
        },
        {
          id: "item-corp-2",
          slug: "yangiyul-assembly-plant",
          kind: "article",
          categoryId: "cat-corp-ind",
          title: { ru: "Производственный корпус лёгкой сборки в Янгиюле", uz: "Yangiyo'ldagi yengil yig'uv ishlab chiqarish binosi" },
          excerpt: { ru: "Большепролётный металлический каркас с естественным верхним светом.", uz: "Tabiiy yuqori yorug'likka ega keng oralikli metall karkas." },
          body: { ru: "Инженерные сети разведены по открытым фермам для удобного перепрофилирования линий.", uz: "Muhandislik tarmoqlari qulay xizmat ko'rsatish uchun ochiq fermalarga joylashtirilgan." },
          image: "/builtin/silkway-hub.svg",
          publishedAt: "2026-12-10",
        },
        {
          id: "item-corp-3",
          slug: "seismic-facade-notes",
          kind: "article",
          categoryId: "cat-corp-guide",
          title: { ru: "Узлы крепления навесных фасадов для сейсмических зон", uz: "Seysmik hududlar uchun osma fasad mahkamlash tugunlari" },
          excerpt: { ru: "Практические рекомендации по выбору анкеров и деформационных швов.", uz: "Anker va deformatsion choklarni tanlash bo'yicha amaliy tavsiyalar." },
          body: { ru: "Правильная компенсация температурных и сейсмических смещений продлевает срок службы облицовки.", uz: "Harorat va seysmik siljishlarni to'g'ri kompensatsiya qilish qoplama umrini uzaytiradi." },
          image: "/builtin/studio-abstract.svg",
          publishedAt: "2026-12-06",
        },
      ],
    };
  }

  // Default: 'shop' (Rishton Craft & Home)
  const brand: SiteBrand = {
    primary: "#143759",
    accent: "#1e4d7b",
    surface: "#faf8f5",
    ink: "#1c1917",
    headingFont: "var(--font-serif), Georgia, serif",
    bodyFont: "var(--font-sans), sans-serif",
  };

  return {
    project: {
      id: "proj-shop",
      templateId: "shop",
      name: { ru: "Rishton Craft & Home", uz: "Rishton Craft & Home" },
      siteKind: "products",
      brand,
      updatedAt: new Date().toISOString(),
      pages: [
        {
          id: "page-shop-index",
          slug: "index",
          title: { ru: "Каталог", uz: "Katalog" },
          blocks: [
            {
              id: "shop-hero",
              type: "hero",
              label: { ru: "Витрина коллекции", uz: "Kolleksiya vitrinasi" },
              hidden: false,
              design: createDefaultDesign({
                backgroundColor: "#faf8f5",
                textColor: "#1c1917",
                accentColor: "#1e4d7b",
                headingFont: "serif",
                headingSize: 44,
                layoutMode: "media-left",
                paddingTop: 64,
                paddingBottom: 64,
                borderWidth: 1,
                borderColor: "#e5ddd1",
                responsive: {
                  tablet: { headingSize: 36, paddingTop: 48, paddingBottom: 48 },
                  mobile: { layoutMode: "stacked", headingSize: 28, paddingX: 20, paddingTop: 36, paddingBottom: 36 },
                },
              }),
              content: {
                ru: {
                  eyebrow: "Ручная роспись, Риштан",
                  title: "Керамическая посуда и текстиль для дома с доставкой по Ташкенту",
                  subtitle:
                    "Ляганы, сервизы и льняные дорожки из семейных мастерских Ферганской долины. Бережная упаковка и оплата в UZS.",
                  ctaLabel: "Выбрать изделия",
                  ctaSecondary: "Условия доставки",
                  ctaHref: "#feed",
                },
                uz: {
                  eyebrow: "Qo'lda naqshlangan, Rishton",
                  title: "Toshkent bo'ylab yetkazib beriladigan sopol idishlar va matolar",
                  subtitle:
                    "Farg'ona vodiysi oilaviy ustaxonalaridan laganlar, choy to'plamlari va zig'ir dasturxonlar. Ehtiyotkor qadoqlash va UZS to'lov.",
                  ctaLabel: "Mahsulotlarni tanlash",
                  ctaSecondary: "Yetkazib berish shartlari",
                  ctaHref: "#feed",
                },
              },
              media: {
                image: "/builtin/rishton-ceramic.svg",
                imageAlt: { ru: "Кобальтовое блюдо и кувшин из Риштана", uz: "Rishton kobalt lagani va ko'zasi" },
              },
            },
            {
              id: "shop-feed",
              type: "feed",
              label: { ru: "Каталог товаров UZS", uz: "Tovarlar katalogi UZS" },
              hidden: false,
              design: createDefaultDesign({
                backgroundColor: "#ffffff",
                textColor: "#1c1917",
                accentColor: "#1e4d7b",
                headingFont: "serif",
                headingSize: 34,
                columns: 4,
                gap: 20,
                paddingTop: 56,
                paddingBottom: 56,
                cardRadius: 8,
                responsive: {
                  tablet: { columns: 2 },
                  mobile: { columns: 1, paddingX: 20 },
                },
              }),
              content: {
                ru: {
                  eyebrow: "В наличии",
                  title: "Изделия текущего обжига",
                  subtitle: "Фильтруйте каталог по категориям. Цены указаны в сумах (UZS).",
                },
                uz: {
                  eyebrow: "Mavjud",
                  title: "Yangi pishirilgan buyumlar",
                  subtitle: "Katalogni kategoriyalar bo'yicha saralang. Narxlar so'mda (UZS).",
                },
              },
            },
            {
              id: "shop-split",
              type: "split",
              label: { ru: "О мастерской", uz: "Ustaxona haqida" },
              hidden: false,
              design: createDefaultDesign({
                backgroundColor: "#f2ece2",
                textColor: "#1c1917",
                accentColor: "#1e4d7b",
                headingFont: "serif",
                headingSize: 32,
                layoutMode: "text-left",
                responsive: { mobile: { layoutMode: "stacked", paddingX: 20, headingSize: 26 } },
              }),
              content: {
                ru: {
                  eyebrow: "Технология глазури",
                  title: "Кобальтовая и бирюзовая роспись по традиционным ишкорным глазурям",
                  body: "Каждое блюдо формуется на круге, сушится в тени и проходит два обжига. Оттенок узора слегка меняется от партии к партии, сохраняя живой характер ручной работы.",
                  caption: "Мастерская Насруллаевых, Риштан",
                  ctaLabel: "Заказать подарочный набор",
                  ctaHref: "mailto:orders@rishtoncraft.uz",
                },
                uz: {
                  eyebrow: "Sir texnologiyasi",
                  title: "An'anaviy ishkor sirlarida kobalt va feruza naqshlar",
                  body: "Har bir lagan charxda yasaladi, soyada quritiladi va ikki marta pishiriladi. Naqsh rangi har bir partiyada qo'l mehnati ruhini saqlaydi.",
                  caption: "Nasrullayevlar ustaxonasi, Rishton",
                  ctaLabel: "Sovg'a to'plamini buyurtma qilish",
                  ctaHref: "mailto:orders@rishtoncraft.uz",
                },
              },
              media: {
                image: "/builtin/rishton-textile.svg",
                imageAlt: { ru: "Текстильный орнамент ручной работы", uz: "Qo'lda to'qilgan naqsh" },
              },
            },
            {
              id: "shop-features",
              type: "features",
              label: { ru: "Доставка и упаковка", uz: "Yetkazib berish va qadoqlash" },
              hidden: false,
              design: createDefaultDesign({
                backgroundColor: "#faf8f5",
                textColor: "#1c1917",
                accentColor: "#1e4d7b",
                columns: 3,
                headingSize: 30,
                responsive: { tablet: { columns: 2 }, mobile: { columns: 1, paddingX: 20 } },
              }),
              content: {
                ru: {
                  eyebrow: "Сервис магазина",
                  title: "Как мы отправляем хрупкие заказы",
                  item1Title: "Двойная упаковка",
                  item1Text: "Каждый предмет оборачивается в крафт-бумагу и помещается в коробку с перегородками.",
                  item2Title: "Курьер по Ташкенту",
                  item2Text: "Привозим в течение 24 часов после подтверждения. Можно проверить заказ при получении.",
                  item3Title: "Корпоративные подарки",
                  item3Text: "Собираем брендированные наборы для партнёров и оплачиваем по договору в UZS.",
                  item4Title: "Обмен при бое",
                  item4Text: "Если изделие пострадало в дороге, бесплатно отправим замену по фото.",
                },
                uz: {
                  eyebrow: "Do'kon xizmati",
                  title: "Mo'rt buyurtmalarni qanday yuboramiz",
                  item1Title: "Ikki qavatli qadoq",
                  item1Text: "Har bir buyum kraft-qog'ozga o'raladi va bo'linmali qutiga joylanadi.",
                  item2Title: "Toshkent bo'ylab kuryer",
                  item2Text: "Tasdiqlangandan keyin 24 soat ichida yetkazamiz. Olishda tekshirish mumkin.",
                  item3Title: "Korporativ sovg'alar",
                  item3Text: "Hamkorlar uchun to'plamlar yig'amiz va UZS shartnomasi asosida ishlaymiz.",
                  item4Title: "Almashtirish kafolati",
                  item4Text: "Agar yo'lda zarar yetsa, surat asosida bepul yangisini yuboramiz.",
                },
              },
            },
            {
              id: "shop-footer",
              type: "footer",
              label: { ru: "Подвал магазина", uz: "Do'kon pastki qismi" },
              hidden: false,
              design: createDefaultDesign({
                surfaceTheme: "dark",
                backgroundColor: "#143759",
                textColor: "#f5f2ed",
                accentColor: "#d98a2b",
                paddingTop: 36,
                paddingBottom: 36,
                headingSize: 20,
              }),
              content: {
                ru: {
                  brand: "Rishton Craft & Home",
                  address: "г. Ташкент, ул. Тараса Шевченко, 22",
                  phone: "+998 90 123 45 67",
                  email: "orders@rishtoncraft.uz",
                  copyright: "Rishton Craft & Home.",
                },
                uz: {
                  brand: "Rishton Craft & Home",
                  address: "Toshkent sh., Taras Shevchenko ko'chasi, 22",
                  phone: "+998 90 123 45 67",
                  email: "orders@rishtoncraft.uz",
                  copyright: "Rishton Craft & Home.",
                },
              },
            },
          ],
        },
        {
          id: "page-shop-delivery",
          slug: "delivery",
          title: { ru: "Доставка и оплата", uz: "Yetkazib berish" },
          blocks: [
            {
              id: "shop-del-text",
              type: "text",
              label: { ru: "Условия доставки", uz: "Yetkazib berish shartlari" },
              hidden: false,
              design: createDefaultDesign({
                backgroundColor: "#faf8f5",
                textColor: "#1c1917",
                accentColor: "#1e4d7b",
                headingFont: "serif",
                containerMaxWidth: 820,
                paddingTop: 64,
                paddingBottom: 64,
              }),
              content: {
                ru: {
                  title: "Доставка по Ташкенту и регионам Узбекистана",
                  body: "Курьерская доставка по Ташкенту выполняется ежедневно с 10:00 до 20:00. Отправка в Самарканд, Бухару, Навои и города Ферганской долины занимает 2–3 рабочих дня.",
                },
                uz: {
                  title: "Toshkent va viloyatlarga yetkazib berish",
                  body: "Toshkent bo'ylab kuryer har kuni 10:00 dan 20:00 gacha ishlaydi. Samarqand, Buxoro, Navoiy va vodiy shaharlariga yetkazish 2–3 ish kunini oladi.",
                },
              },
            },
          ],
        },
      ],
    },
    categories: [
      { id: "cat-shop-plates", slug: "plates", name: { ru: "Ляганы и блюда", uz: "Laganlar" } },
      { id: "cat-shop-tea", slug: "tea-sets", name: { ru: "Чайные наборы", uz: "Choy to'plamlari" } },
      { id: "cat-shop-textile", slug: "textile", name: { ru: "Текстиль", uz: "To'qimachilik" } },
    ],
    items: [
      {
        id: "item-shop-1",
        slug: "lyagan-cobalt-38",
        kind: "product",
        categoryId: "cat-shop-plates",
        title: { ru: "Ляган «Кобальтовый круг» 38 см", uz: "«Kobalt doira» lagani 38 sm" },
        excerpt: { ru: "Ручная кистевая роспись, плотная глазурь для подачи плова.", uz: "Qo'lda mo'yqalam bilan chizilgan, osh tortish uchun qalin sir." },
        body: { ru: "Диаметр 38 см. Подходит для ежедневного использования и ручной мойки.", uz: "Diametri 38 sm. Kundalik foydalanish va qo'lda yuvish uchun mos." },
        priceUzs: 480000,
        badge: { ru: "В наличии", uz: "Mavjud" },
        image: "/builtin/rishton-ceramic.svg",
        publishedAt: now,
      },
      {
        id: "item-shop-2",
        slug: "tea-set-6-persons",
        kind: "product",
        categoryId: "cat-shop-tea",
        title: { ru: "Чайный сервиз на 6 персон", uz: "6 kishilik choy to'plami" },
        excerpt: { ru: "Заварочный чайник 800 мл и 6 пиал с геометрической каймой.", uz: "800 ml choynak va geometrik hoshiyali 6 ta piyola." },
        body: { ru: "Комплект упакован в подарочный короб с защитными перегородками.", uz: "To'plam himoya bo'linmali sovg'a qutisida yetkaziladi." },
        priceUzs: 1250000,
        badge: { ru: "Новинка", uz: "Yangi" },
        image: "/builtin/rishton-ceramic.svg",
        publishedAt: "2026-12-18",
      },
      {
        id: "item-shop-3",
        slug: "linen-table-runner",
        kind: "product",
        categoryId: "cat-shop-textile",
        title: { ru: "Дорожка на стол «Икат» 180 см", uz: "«Ikat» stol yo'lakchasi 180 sm" },
        excerpt: { ru: "Плотный лён с хлопком, сине-терракотовый печатный узор.", uz: "Zig'ir va paxta aralashmasi, ko'k-terrakota naqshli." },
        body: { ru: "Размер 180×42 см. Стирается при 30°C без усадки.", uz: "O'lchami 180×42 sm. 30°C haroratda kichraymasdan yuviladi." },
        priceUzs: 320000,
        badge: { ru: "В наличии", uz: "Mavjud" },
        image: "/builtin/rishton-textile.svg",
        publishedAt: "2026-12-15",
      },
      {
        id: "item-shop-4",
        slug: "jug-and-bowls-gift",
        kind: "product",
        categoryId: "cat-shop-tea",
        title: { ru: "Кувшин «Самарканд» и две косы", uz: "«Samarqand» ko'za va ikkita kosa" },
        excerpt: { ru: "Набор для подачи супа и холодных напитков, глазурь ишкор.", uz: "Sho'rva va salqin ichimliklar uchun ishkor sirli to'plam." },
        body: { ru: "Высота кувшина 26 см, объём 1.4 л. Отличается глубоким синим оттенком.", uz: "Ko'za balandligi 26 sm, hajmi 1.4 l. Chuqur ko'k tus bilan ajralib turadi." },
        priceUzs: 890000,
        badge: { ru: "Под заказ", uz: "Buyurtmaga" },
        image: "/builtin/rishton-ceramic.svg",
        publishedAt: "2026-12-14",
      },
    ],
  };
}
