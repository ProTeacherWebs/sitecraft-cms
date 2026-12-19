import type { Locale, TemplateId } from "@/types/sitecraft";

export const STUDIO_COPY: Record<
  Locale,
  {
    appName: string;
    templateLabel: string;
    templates: Record<TemplateId, string>;
    pages: string;
    addPage: string;
    newPagePrompt: string;
    newPageDefault: string;
    exportZip: string;
    undo: string;
    redo: string;
    breakpoints: { desktop: string; tablet: string; mobile: string };
    rail: { editor: string; cms: string; media: string; export: string };
    leftTabs: { blocks: string; chrome: string; structure: string };
    inspectorTabs: { content: string; design: string };
    addBlockHint: string;
    emptyCanvas: string;
    emptyChromeTitle: string;
    emptyChromeDesc: string;
    emptyChromeEndpoint: string;
    chrome: {
      refresh: string;
      loading: string;
      designPrompt: string;
      addToCanvas: string;
      deleteBlock: string;
      source: string;
      adaptPalette: string;
      adaptPaletteHint: string;
      dataFieldsHeading: string;
      copyPrompt: string;
      copiedPrompt: string;
      noPrompt: string;
      close: string;
    };
    hiddenBadge: string;
    blockActions: {
      drag: string;
      up: string;
      down: string;
      duplicate: string;
      hide: string;
      show: string;
      delete: string;
    };
    inspector: {
      noSelection: string;
      noSelectionHint: string;
      editingBreakpoint: string;
      overrideCount: string;
      resetDesign: string;
      resetBreakpoint: string;
      clearOverrideHint: string;
      mediaUrl: string;
      mediaBuiltin: string;
      clearImage: string;
      brandPalette: string;
      gradientEnable: string;
      gradientType: string;
      gradientLinear: string;
      gradientRadial: string;
      gradientFrom: string;
      gradientFromPos: string;
      gradientMidEnable: string;
      gradientMid: string;
      gradientMidPos: string;
      gradientTo: string;
      gradientToPos: string;
      gradientAngle: string;
      gradientShape: string;
      gradientEllipse: string;
      gradientCircle: string;
      gradientPosX: string;
      gradientPosY: string;
      gradientSwap: string;
      gradientPresets: string;
      backgroundImage: string;
      backgroundOverlay: string;
      spacingPresets: {
        label: string;
        compact: string;
        standard: string;
        spacious: string;
        zero: string;
      };
      alignOptions: { left: string; center: string; right: string };
      vAlignOptions: { start: string; center: string; end: string };
      layoutOptions: { "text-left": string; "media-left": string; stacked: string };
      displayModeLabel: string;
      displayOptions: { auto: string; flex: string; grid: string };
      flexDirectionLabel: string;
      flexDirOptions: { row: string; column: string };
      flexWrapLabel: string;
      flexWrapOptions: { wrap: string; nowrap: string };
      justifyLabel: string;
      justifyOptions: {
        "flex-start": string;
        center: string;
        "flex-end": string;
        "space-between": string;
        "space-around": string;
      };
      themeOptions: { light: string; muted: string; dark: string; brand: string; custom: string };
      shadowOptions: { none: string; sm: string; md: string; lg: string; xl: string };
      fontOptions: { auto: string; sans: string; serif: string; mono: string };
      accordions: {
        layout: string;
        spacing: string;
        surface: string;
        colors: string;
        typography: string;
      };
      fields: {
        blockWidthPct: string;
        containerMaxWidth: string;
        minHeight: string;
        horizontalAlign: string;
        verticalAlign: string;
        layoutMode: string;
        columns: string;
        gap: string;
        paddingTop: string;
        paddingBottom: string;
        paddingX: string;
        marginTop: string;
        marginBottom: string;
        blockRadius: string;
        cardRadius: string;
        buttonRadius: string;
        borderWidth: string;
        borderColor: string;
        shadow: string;
        opacity: string;
        surfaceTheme: string;
        backgroundColor: string;
        textColor: string;
        accentColor: string;
        headingFont: string;
        headingSize: string;
        bodySize: string;
        headingWeight: string;
        lineHeight: string;
        letterSpacing: string;
      };
    };
    cmsPreview: {
      titleArticles: string;
      titleProducts: string;
      subtitle: string;
      colTitle: string;
      colCategory: string;
      colPrice: string;
      colDate: string;
      colStatus: string;
      allCategories: string;
      empty: string;
      searchPlaceholder: string;
      addProduct: string;
      addArticle: string;
      catPlaceholderRu: string;
      catPlaceholderUz: string;
      addCategory: string;
      deleteCategory: string;
      editItem: string;
      newItem: string;
      fieldTitle: string;
      fieldSlug: string;
      fieldCategory: string;
      noCategory: string;
      fieldPrice: string;
      fieldBadge: string;
      fieldDate: string;
      fieldImage: string;
      fieldExcerpt: string;
      fieldBody: string;
      save: string;
      saving: string;
      cancel: string;
      deleteItem: string;
      aiTranslate: string;
      aiTranslating: string;
    };
    ai: {
      translateBlock: string;
      translatePage: string;
      busy: string;
      okPrefix: string;
    };
    mediaPreview: {
      title: string;
      subtitle: string;
      uploadedHeading: string;
      builtinHeading: string;
      copyUrl: string;
      copied: string;
      deleteFile: string;
      emptyUploaded: string;
      loading: string;
      loadError: string;
    };
    uploader: {
      dropTitle: string;
      dropHint: string;
      uploading: string;
      uploadedTab: string;
      builtinTab: string;
      directUrl: string;
      clear: string;
      empty: string;
      loading: string;
      deleteLabel: string;
      autoWebpNote: string;
    };
    syncStatus: {
      saving: string;
      saved: string;
      error: string;
    };
    exportPreview: {
      title: string;
      subtitle: string;
      pagesCount: string;
      blocksCount: string;
      itemsCount: string;
      localeReady: string;
      localeMissing: string;
      fileListTitle: string;
      downloadBtn: string;
      downloading: string;
      downloadedOk: string;
      downloadError: string;
      close: string;
    };
  }
> = {
  ru: {
    appName: "SiteCraft",
    templateLabel: "Шаблон",
    templates: {
      news: "Ташкентский Вестник (Новости)",
      shop: "Rishton Craft (Магазин UZS)",
      business: "SilkWay Logistics (Бизнес)",
      corporate: "Chorsu Arch (Бюро услуг)",
    },
    pages: "Страницы",
    addPage: "Добавить страницу",
    newPagePrompt: "Название новой страницы:",
    newPageDefault: "О компании",
    exportZip: "Экспорт ZIP",
    undo: "Отменить (Ctrl+Z)",
    redo: "Повторить (Ctrl+Shift+Z)",
    breakpoints: {
      desktop: "Desktop",
      tablet: "Tablet",
      mobile: "Mobile",
    },
    rail: {
      editor: "Редактор",
      cms: "Мини-CMS",
      media: "Медиа",
      export: "Экспорт",
    },
    leftTabs: {
      blocks: "Блоки",
      chrome: "Из Chrome",
      structure: "Структура",
    },
    inspectorTabs: {
      content: "Контент",
      design: "Дизайн",
    },
    addBlockHint: "Перетащите блок на холст или нажмите «+»",
    emptyCanvas: "На странице пока нет блоков. Перетащите блок из левой панели.",
    emptyChromeTitle: "Импорт блоков из Chrome",
    emptyChromeDesc:
      "Отправьте JSON с полями name, category, sourceUrl, html (с data-field), designPrompt и fields: { ru, uz }.",
    emptyChromeEndpoint: "POST /api/blocks/import",
    chrome: {
      refresh: "Обновить",
      loading: "Загрузка Chrome-блоков...",
      designPrompt: "Design Prompt",
      addToCanvas: "На холст",
      deleteBlock: "Удалить блок",
      source: "Источник",
      adaptPalette: "Адаптировать под палитру сайта",
      adaptPaletteHint: "Подстраивает фон, заголовки, кнопки и рамки импортированного блока под тему проекта.",
      dataFieldsHeading: "Поля data-field",
      copyPrompt: "Скопировать промпт",
      copiedPrompt: "Скопировано",
      noPrompt: "Design Prompt для этого блока не был передан.",
      close: "Закрыть",
    },
    hiddenBadge: "Скрыт",
    blockActions: {
      drag: "Перетащить блок",
      up: "Поднять выше",
      down: "Опустить ниже",
      duplicate: "Дублировать блок",
      hide: "Скрыть блок",
      show: "Показать блок",
      delete: "Удалить блок",
    },
    inspector: {
      noSelection: "Блок не выбран",
      noSelectionHint: "Кликните по любому блоку на холсте или во вкладке «Структура».",
      editingBreakpoint: "Режим правок",
      overrideCount: "Переопределений",
      resetDesign: "Сбросить стили",
      resetBreakpoint: "Сбросить правки экрана",
      clearOverrideHint: "Нажмите, чтобы сбросить переопределение",
      mediaUrl: "URL изображения",
      mediaBuiltin: "Встроенная графика",
      clearImage: "Убрать фото",
      brandPalette: "Палитра бренда",
      gradientEnable: "Градиентный фон",
      gradientType: "Тип градиента",
      gradientLinear: "Linear (линейный)",
      gradientRadial: "Radial (радиальный)",
      gradientFrom: "Цвет 1",
      gradientFromPos: "Граница цвета 1 (%)",
      gradientMidEnable: "Промежуточный цвет",
      gradientMid: "Средний цвет",
      gradientMidPos: "Граница середины (%)",
      gradientTo: "Цвет 2",
      gradientToPos: "Граница цвета 2 (%)",
      gradientAngle: "Угол градиента",
      gradientShape: "Форма",
      gradientEllipse: "Эллипс",
      gradientCircle: "Круг",
      gradientPosX: "Центр X (%)",
      gradientPosY: "Центр Y (%)",
      gradientSwap: "Поменять местами",
      gradientPresets: "Пресеты",
      backgroundImage: "Фоновое изображение",
      backgroundOverlay: "Затемнение фона",
      spacingPresets: {
        label: "Быстрые пресеты",
        compact: "Компакт",
        standard: "Стандарт",
        spacious: "Просторно",
        zero: "0 px",
      },
      alignOptions: { left: "Слева", center: "Центр", right: "Справа" },
      vAlignOptions: { start: "Верх", center: "Центр", end: "Низ" },
      layoutOptions: { "text-left": "Текст слева", "media-left": "Медиа слева", stacked: "Столбцом" },
      displayModeLabel: "Модель раскладки",
      displayOptions: { auto: "Авто", flex: "Flex", grid: "Grid" },
      flexDirectionLabel: "Направление Flex",
      flexDirOptions: { row: "Строка", column: "Столбец" },
      flexWrapLabel: "Перенос Flex",
      flexWrapOptions: { wrap: "Перенос", nowrap: "В 1 линию" },
      justifyLabel: "Выравнивание (justify)",
      justifyOptions: {
        "flex-start": "Старт",
        center: "Центр",
        "flex-end": "Конец",
        "space-between": "Между",
        "space-around": "Вокруг",
      },
      themeOptions: { light: "Светлая", muted: "Мягкая", dark: "Тёмная", brand: "Бренд", custom: "Своя" },
      shadowOptions: { none: "Нет", sm: "S", md: "M", lg: "L", xl: "XL" },
      fontOptions: { auto: "Авто", sans: "Sans", serif: "Serif", mono: "Mono" },
      accordions: {
        layout: "Макет и размеры",
        spacing: "Отступы",
        surface: "Скругление, рамки и тень",
        colors: "Фон и цвета",
        typography: "Типографика",
      },
      fields: {
        blockWidthPct: "Ширина блока (%)",
        containerMaxWidth: "Ширина контейнера (px)",
        minHeight: "Мин. высота (px)",
        horizontalAlign: "Выравнивание по горизонтали",
        verticalAlign: "Выравнивание по вертикали",
        layoutMode: "Расположение",
        columns: "Колонки",
        gap: "Расстояние между элементами",
        paddingTop: "Отступ сверху (padding)",
        paddingBottom: "Отступ снизу (padding)",
        paddingX: "Боковой отступ (paddingX)",
        marginTop: "Внешний верх (margin)",
        marginBottom: "Внешний низ (margin)",
        blockRadius: "Скругление блока",
        cardRadius: "Скругление карточек",
        buttonRadius: "Скругление кнопок",
        borderWidth: "Толщина рамки",
        borderColor: "Цвет рамки",
        shadow: "Тень",
        opacity: "Прозрачность",
        surfaceTheme: "Тема секции",
        backgroundColor: "Цвет фона",
        textColor: "Цвет текста",
        accentColor: "Акцент",
        headingFont: "Шрифт заголовков",
        headingSize: "Размер заголовка",
        bodySize: "Размер текста",
        headingWeight: "Жирность заголовка",
        lineHeight: "Межстрочный интервал",
        letterSpacing: "Трекинг (em)",
      },
    },
    cmsPreview: {
      titleArticles: "Мини-CMS: статьи и публикации",
      titleProducts: "Мини-CMS: товары каталога (UZS)",
      subtitle:
        "Управление категориями и записями на RU/UZ. Все изменения мгновенно отображаются в блоке ленты на холсте и сохраняются в SQLite.",
      colTitle: "Название",
      colCategory: "Категория",
      colPrice: "Цена (UZS)",
      colDate: "Дата",
      colStatus: "Языки",
      allCategories: "Все",
      empty: "Записи отсутствуют.",
      searchPlaceholder: "Поиск по названию...",
      addProduct: "Новый товар",
      addArticle: "Новая статья",
      catPlaceholderRu: "Категория (RU)",
      catPlaceholderUz: "Kategoriya (UZ)",
      addCategory: "Категория",
      deleteCategory: "Удалить категорию",
      editItem: "Редактирование записи",
      newItem: "Новая запись",
      fieldTitle: "Название",
      fieldSlug: "Slug (URL)",
      fieldCategory: "Категория",
      noCategory: "Без категории",
      fieldPrice: "Цена (UZS)",
      fieldBadge: "Бейдж (напр. В наличии)",
      fieldDate: "Дата публикации",
      fieldImage: "Фотография",
      fieldExcerpt: "Краткое описание",
      fieldBody: "Полный текст",
      save: "Сохранить",
      saving: "Сохранение...",
      cancel: "Отмена",
      deleteItem: "Удалить запись",
      aiTranslate: "Перевести ИИ (RU ↔ UZ)",
      aiTranslating: "Перевод...",
    },
    ai: {
      translateBlock: "ИИ-перевод блока",
      translatePage: "Вся страница",
      busy: "Перевод...",
      okPrefix: "Переведено через",
    },
    mediaPreview: {
      title: "Медиабиблиотека",
      subtitle:
        "Загрузка реальных фотографий с автоматическим ресайзом до 1600px и сжатием в .webp через sharp.",
      uploadedHeading: "Загруженные файлы (.webp)",
      builtinHeading: "Встроенная графика шаблонов",
      copyUrl: "Копировать URL",
      copied: "Скопировано",
      deleteFile: "Удалить",
      emptyUploaded: "Загруженных фото пока нет. Перетащите файл в область выше.",
      loading: "Загрузка списка файлов...",
      loadError: "Не удалось загрузить медиабиблиотеку.",
    },
    uploader: {
      dropTitle: "Перетащите фото или выберите файл",
      dropHint: "PNG, JPG, WebP, GIF, AVIF до 10 МБ",
      uploading: "Сжатие в WebP...",
      uploadedTab: "Загруженные",
      builtinTab: "Встроенные",
      directUrl: "Прямой URL",
      clear: "Убрать",
      empty: "Загруженных фото пока нет.",
      loading: "Загрузка...",
      deleteLabel: "Удалить фото",
      autoWebpNote: "Авто-ресайз до 1600px и сжатие в .webp",
    },
    syncStatus: {
      saving: "Сохранение...",
      saved: "Сохранено",
      error: "Ошибка БД",
    },
    exportPreview: {
      title: "Экспорт автономного ZIP-сайта",
      subtitle:
        "Готовый многостраничный архив с перенесёнными .webp-изображениями, адаптивными @media, скомпилированным Tailwind и живым переключателем RU / UZ без бэкенда.",
      pagesCount: "Страниц",
      blocksCount: "Блоков",
      itemsCount: "Записей CMS",
      localeReady: "Перевод RU / UZ заполнен",
      localeMissing: "Есть незаполненные поля",
      fileListTitle: "Файлы в архиве",
      downloadBtn: "Скачать ZIP-архив",
      downloading: "Сборка архива...",
      downloadedOk: "ZIP-архив собран и скачан.",
      downloadError: "Не удалось скачать ZIP-архив.",
      close: "Закрыть",
    },
  },
  uz: {
    appName: "SiteCraft",
    templateLabel: "Shablon",
    templates: {
      news: "Toshkent Xabar (Yangiliklar)",
      shop: "Rishton Craft (Do'kon UZS)",
      business: "SilkWay Logistics (Biznes)",
      corporate: "Chorsu Arch (Xizmatlar byurosi)",
    },
    pages: "Sahifalar",
    addPage: "Sahifa qo'shish",
    newPagePrompt: "Yangi sahifa nomi:",
    newPageDefault: "Kompaniya haqida",
    exportZip: "ZIP eksport",
    undo: "Bekor qilish (Ctrl+Z)",
    redo: "Takrorlash (Ctrl+Shift+Z)",
    breakpoints: {
      desktop: "Desktop",
      tablet: "Tablet",
      mobile: "Mobile",
    },
    rail: {
      editor: "Muharrir",
      cms: "Mini-CMS",
      media: "Media",
      export: "Eksport",
    },
    leftTabs: {
      blocks: "Bloklar",
      chrome: "Chrome'dan",
      structure: "Tuzilma",
    },
    inspectorTabs: {
      content: "Kontent",
      design: "Dizayn",
    },
    addBlockHint: "Blokni xolstga sudrang yoki «+» tugmasini bosing",
    emptyCanvas: "Sahifada hali blok yo'q. Chap paneldan blok sudrab tashlang.",
    emptyChromeTitle: "Chrome'dan blok importi",
    emptyChromeDesc:
      "name, category, sourceUrl, html (data-field bilan), designPrompt va fields: { ru, uz } maydonli JSON yuboring.",
    emptyChromeEndpoint: "POST /api/blocks/import",
    chrome: {
      refresh: "Yangilash",
      loading: "Chrome bloklari yuklanmoqda...",
      designPrompt: "Design Prompt",
      addToCanvas: "Xolstga",
      deleteBlock: "Blokni o'chirish",
      source: "Manba",
      adaptPalette: "Sayt palitrasiga moslashtirish",
      adaptPaletteHint: "Import qilingan blok foni, sarlavhalari, tugmalari va hoshiyalarini loyiha mavzusiga moslaydi.",
      dataFieldsHeading: "data-field maydonlari",
      copyPrompt: "Promptni nusxalash",
      copiedPrompt: "Nusxalandi",
      noPrompt: "Bu blok uchun Design Prompt yuborilmagan.",
      close: "Yopish",
    },
    hiddenBadge: "Yashirin",
    blockActions: {
      drag: "Blokni ko'chirish",
      up: "Yuqoriga",
      down: "Pastga",
      duplicate: "Nusxalash",
      hide: "Yashirish",
      show: "Ko'rsatish",
      delete: "O'chirish",
    },
    inspector: {
      noSelection: "Blok tanlanmagan",
      noSelectionHint: "Xolstdagi yoki «Tuzilma» ro'yxatidagi istalgan blokni bosing.",
      editingBreakpoint: "Tahrir rejimi",
      overrideCount: "O'zgarishlar",
      resetDesign: "Stilni tiklash",
      resetBreakpoint: "Ekran o'zgarishlarini tiklash",
      clearOverrideHint: "O'zgarishni bekor qilish uchun bosing",
      mediaUrl: "Rasm URL manzili",
      mediaBuiltin: "Ichki grafika",
      clearImage: "Rasmni olib tashlash",
      brandPalette: "Brend palitrasi",
      gradientEnable: "Gradient fon",
      gradientType: "Gradient turi",
      gradientLinear: "Linear (chiziqli)",
      gradientRadial: "Radial (doiraviy)",
      gradientFrom: "Rang 1",
      gradientFromPos: "1-rang chegarasi (%)",
      gradientMidEnable: "Oraliq rang",
      gradientMid: "O'rta rang",
      gradientMidPos: "O'rta chegara (%)",
      gradientTo: "Rang 2",
      gradientToPos: "2-rang chegarasi (%)",
      gradientAngle: "Gradient burchagi",
      gradientShape: "Shakl",
      gradientEllipse: "Ellips",
      gradientCircle: "Doira",
      gradientPosX: "Markaz X (%)",
      gradientPosY: "Markaz Y (%)",
      gradientSwap: "Almashtirish",
      gradientPresets: "Shablonlar",
      backgroundImage: "Fon rasmi",
      backgroundOverlay: "Fon qoraytirilishi",
      spacingPresets: {
        label: "Tezkor shablonlar",
        compact: "Ixcham",
        standard: "Standart",
        spacious: "Keng",
        zero: "0 px",
      },
      alignOptions: { left: "Chap", center: "Markaz", right: "O'ng" },
      vAlignOptions: { start: "Yuqori", center: "Markaz", end: "Pastki" },
      layoutOptions: { "text-left": "Matn chapda", "media-left": "Media chapda", stacked: "Ustun" },
      displayModeLabel: "Joylashuv modeli",
      displayOptions: { auto: "Avto", flex: "Flex", grid: "Grid" },
      flexDirectionLabel: "Flex yo'nalishi",
      flexDirOptions: { row: "Qator", column: "Ustun" },
      flexWrapLabel: "Flex o'rash",
      flexWrapOptions: { wrap: "O'rash", nowrap: "1 qatorda" },
      justifyLabel: "Tekislash (justify)",
      justifyOptions: {
        "flex-start": "Boshi",
        center: "Markaz",
        "flex-end": "Oxiri",
        "space-between": "Orada",
        "space-around": "Atrofda",
      },
      themeOptions: { light: "Yorug'", muted: "Yumshoq", dark: "To'q", brand: "Brend", custom: "Maxsus" },
      shadowOptions: { none: "Yo'q", sm: "S", md: "M", lg: "L", xl: "XL" },
      fontOptions: { auto: "Avto", sans: "Sans", serif: "Serif", mono: "Mono" },
      accordions: {
        layout: "Maket va o'lchamlar",
        spacing: "Oraliqlar",
        surface: "Yumaloqlash, hoshiya va soya",
        colors: "Fon va ranglar",
        typography: "Tipografiya",
      },
      fields: {
        blockWidthPct: "Blok kengligi (%)",
        containerMaxWidth: "Konteyner kengligi (px)",
        minHeight: "Min. balandlik (px)",
        horizontalAlign: "Gorizontal tekislash",
        verticalAlign: "Vertikal tekislash",
        layoutMode: "Joylashuv",
        columns: "Ustunlar",
        gap: "Elementlar oralig'i",
        paddingTop: "Yuqori padding",
        paddingBottom: "Pastki padding",
        paddingX: "Yon padding (paddingX)",
        marginTop: "Yuqori margin",
        marginBottom: "Pastki margin",
        blockRadius: "Blok radiusi",
        cardRadius: "Kartochka radiusi",
        buttonRadius: "Tugma radiusi",
        borderWidth: "Hoshiya qalinligi",
        borderColor: "Hoshiya rangi",
        shadow: "Soya",
        opacity: "Shaffoflik",
        surfaceTheme: "Bo'lim mavzusi",
        backgroundColor: "Fon rangi",
        textColor: "Matn rangi",
        accentColor: "Aksent",
        headingFont: "Sarlavha shrifti",
        headingSize: "Sarlavha o'lchami",
        bodySize: "Matn o'lchami",
        headingWeight: "Sarlavha qalinligi",
        lineHeight: "Qator oralig'i",
        letterSpacing: "Harf oralig'i (em)",
      },
    },
    cmsPreview: {
      titleArticles: "Mini-CMS: maqolalar va nashrlar",
      titleProducts: "Mini-CMS: katalog tovarlari (UZS)",
      subtitle:
        "Kategoriyalar va RU/UZ yozuvlarini boshqarish. O'zgarishlar darhol xolstdagi lenta blokida aks etadi va SQLite'ga saqlanadi.",
      colTitle: "Nomi",
      colCategory: "Kategoriya",
      colPrice: "Narx (UZS)",
      colDate: "Sana",
      colStatus: "Tillar",
      allCategories: "Barchasi",
      empty: "Yozuvlar mavjud emas.",
      searchPlaceholder: "Nomi bo'yicha qidirish...",
      addProduct: "Yangi tovar",
      addArticle: "Yangi maqola",
      catPlaceholderRu: "Kategoriya (RU)",
      catPlaceholderUz: "Kategoriya (UZ)",
      addCategory: "Kategoriya",
      deleteCategory: "Kategoriyani o'chirish",
      editItem: "Yozuvni tahrirlash",
      newItem: "Yangi yozuv",
      fieldTitle: "Nomi",
      fieldSlug: "Slug (URL)",
      fieldCategory: "Kategoriya",
      noCategory: "Kategoriyasiz",
      fieldPrice: "Narx (UZS)",
      fieldBadge: "Yorliq (masalan, Mavjud)",
      fieldDate: "Nashr sanasi",
      fieldImage: "Rasm",
      fieldExcerpt: "Qisqa tavsif",
      fieldBody: "To'liq matn",
      save: "Saqlash",
      saving: "Saqlanmoqda...",
      cancel: "Bekor qilish",
      deleteItem: "Yozuvni o'chirish",
      aiTranslate: "AI tarjima (RU ↔ UZ)",
      aiTranslating: "Tarjima...",
    },
    ai: {
      translateBlock: "Blok AI tarjimasi",
      translatePage: "Butun sahifa",
      busy: "Tarjima...",
      okPrefix: "Tarjima qilindi:",
    },
    mediaPreview: {
      title: "Media kutubxona",
      subtitle:
        "Real rasmlarni yuklash, avtomatik 1600px o'lchamga keltirish va sharp orqali .webp siqish.",
      uploadedHeading: "Yuklangan fayllar (.webp)",
      builtinHeading: "Shablonlarning ichki grafikasi",
      copyUrl: "URL nusxalash",
      copied: "Nusxalandi",
      deleteFile: "O'chirish",
      emptyUploaded: "Yuklangan rasmlar hali yo'q. Faylni yuqoridagi maydonga tashlang.",
      loading: "Fayllar ro'yxati yuklanmoqda...",
      loadError: "Media kutubxonani yuklab bo'lmadi.",
    },
    uploader: {
      dropTitle: "Rasmni sudrang yoki faylni tanlang",
      dropHint: "PNG, JPG, WebP, GIF, AVIF (10 MB gacha)",
      uploading: "WebP ga siqilmoqda...",
      uploadedTab: "Yuklangan",
      builtinTab: "Ichki",
      directUrl: "To'g'ridan-to'g'ri URL",
      clear: "Olib tashlash",
      empty: "Yuklangan rasmlar hali yo'q.",
      loading: "Yuklanmoqda...",
      deleteLabel: "Rasmni o'chirish",
      autoWebpNote: "Avtomatik 1600px va .webp siqish",
    },
    syncStatus: {
      saving: "Saqlanmoqda...",
      saved: "Saqlandi",
      error: "DB xatosi",
    },
    exportPreview: {
      title: "Avtonom ZIP sayt eksporti",
      subtitle:
        "Barcha .webp rasmlar, moslashuvchan @media, kompilyatsiya qilingan Tailwind va serversiz RU / UZ almashtirgichli tayyor arxiv.",
      pagesCount: "Sahifalar",
      blocksCount: "Bloklar",
      itemsCount: "CMS yozuvlari",
      localeReady: "RU / UZ tarjima to'liq",
      localeMissing: "Bo'sh maydonlar mavjud",
      fileListTitle: "Arxivdagi fayllar",
      downloadBtn: "ZIP arxivni yuklash",
      downloading: "Arxiv yig'ilmoqda...",
      downloadedOk: "ZIP arxiv tayyor va yuklandi.",
      downloadError: "ZIP arxivni yuklab bo'lmadi.",
      close: "Yopish",
    },
  },
};

export const FIELD_LABELS: Record<string, { ru: string; uz: string; multiline?: boolean }> = {
  brand: { ru: "Бренд", uz: "Brend" },
  eyebrow: { ru: "Подпись раздела", uz: "Bo'lim yorlig'i" },
  title: { ru: "Заголовок", uz: "Sarlavha" },
  subtitle: { ru: "Подзаголовок", uz: "Quyi sarlavha", multiline: true },
  ctaLabel: { ru: "Текст кнопки", uz: "Tugma matni" },
  ctaSecondary: { ru: "Вторая кнопка", uz: "Ikkinchi tugma" },
  ctaHref: { ru: "Ссылка кнопки", uz: "Tugma havolasi" },
  link1Label: { ru: "Ссылка 1: текст", uz: "1-havola: matn" },
  link1Href: { ru: "Ссылка 1: URL", uz: "1-havola: URL" },
  link2Label: { ru: "Ссылка 2: текст", uz: "2-havola: matn" },
  link2Href: { ru: "Ссылка 2: URL", uz: "2-havola: URL" },
  link3Label: { ru: "Ссылка 3: текст", uz: "3-havola: matn" },
  link3Href: { ru: "Ссылка 3: URL", uz: "3-havola: URL" },
  link4Label: { ru: "Ссылка 4: текст", uz: "4-havola: matn" },
  link4Href: { ru: "Ссылка 4: URL", uz: "4-havola: URL" },
  body: { ru: "Основной текст", uz: "Asosiy matn", multiline: true },
  caption: { ru: "Подпись к фото", uz: "Rasm osti yozuvi" },
  note: { ru: "Примечание", uz: "Izoh" },
  meta: { ru: "Метаданные", uz: "Metama'lumot" },
  item1Title: { ru: "Пункт 1: заголовок", uz: "1-band: sarlavha" },
  item1Text: { ru: "Пункт 1: описание", uz: "1-band: tavsif", multiline: true },
  item2Title: { ru: "Пункт 2: заголовок", uz: "2-band: sarlavha" },
  item2Text: { ru: "Пункт 2: описание", uz: "2-band: tavsif", multiline: true },
  item3Title: { ru: "Пункт 3: заголовок", uz: "3-band: sarlavha" },
  item3Text: { ru: "Пункт 3: описание", uz: "3-band: tavsif", multiline: true },
  item4Title: { ru: "Пункт 4: заголовок", uz: "4-band: sarlavha" },
  item4Text: { ru: "Пункт 4: описание", uz: "4-band: tavsif", multiline: true },
  metric1Value: { ru: "Показатель 1", uz: "Ko'rsatkich 1" },
  metric1Label: { ru: "Подпись 1", uz: "Yorliq 1" },
  metric2Value: { ru: "Показатель 2", uz: "Ko'rsatkich 2" },
  metric2Label: { ru: "Подпись 2", uz: "Yorliq 2" },
  metric3Value: { ru: "Показатель 3", uz: "Ko'rsatkich 3" },
  metric3Label: { ru: "Подпись 3", uz: "Yorliq 3" },
  plan1Name: { ru: "Тариф 1: название", uz: "1-tarif: nomi" },
  plan1Price: { ru: "Тариф 1: цена", uz: "1-tarif: narxi" },
  plan1Desc: { ru: "Тариф 1: условия", uz: "1-tarif: shartlari", multiline: true },
  plan2Name: { ru: "Тариф 2: название", uz: "2-tarif: nomi" },
  plan2Price: { ru: "Тариф 2: цена", uz: "2-tarif: narxi" },
  plan2Desc: { ru: "Тариф 2: условия", uz: "2-tarif: shartlari", multiline: true },
  address: { ru: "Адрес", uz: "Manzil" },
  phone: { ru: "Телефон", uz: "Telefon" },
  email: { ru: "Email", uz: "Email" },
  copyright: { ru: "Копирайт", uz: "Mualliflik huquqi" },
};
