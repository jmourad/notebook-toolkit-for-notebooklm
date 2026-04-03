(() => {
  const STORAGE_KEY = 'nblmLocaleOverride';
  const RTL_LANGUAGES = ['ar', 'fa', 'he', 'iw', 'ps', 'ur'];
  const AVAILABLE_LOCALES = [
    { code: 'ar', label: 'العربية' },
    { code: 'de', label: 'Deutsch' },
    { code: 'el', label: 'Ελληνικά' },
    { code: 'en', label: 'English' },
    { code: 'es', label: 'Español' },
    { code: 'fr', label: 'Français' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'it', label: 'Italiano' },
    { code: 'ja', label: '日本語' },
    { code: 'ko', label: '한국어' },
    { code: 'nl', label: 'Nederlands' },
    { code: 'pl', label: 'Polski' },
    { code: 'pt_BR', label: 'Português (Brasil)' },
    { code: 'pt_PT', label: 'Português (Portugal)' },
    { code: 'ru', label: 'Русский' },
    { code: 'tr', label: 'Türkçe' },
    { code: 'zh_CN', label: '简体中文' }
  ];

  let initialized = false;
  let initPromise = null;
  let overrideLocale = '';
  let loadedCatalogLocale = '';
  let loadedCatalog = null;

  function normalizeLocaleCode(value) {
    const raw = String(value || '').trim();
    if (!raw || raw.toLowerCase() === 'auto') return '';

    const exact = AVAILABLE_LOCALES.find((locale) => locale.code.toLowerCase() === raw.toLowerCase());
    if (exact) return exact.code;

    const hyphenated = raw.replace(/_/g, '-');
    const lower = hyphenated.toLowerCase();
    const language = lower.split('-')[0];
    const region = lower.split('-')[1] || '';

    if (language === 'pt') {
      if (region === 'br') return 'pt_BR';
      if (region === 'pt') return 'pt_PT';
    }

    if (language === 'zh') return 'zh_CN';

    const languageOnly = AVAILABLE_LOCALES.find((locale) => locale.code.toLowerCase() === language);
    return languageOnly ? languageOnly.code : '';
  }

  function resolveSupportedLocale(value) {
    return normalizeLocaleCode(value) || 'en';
  }

  function getBrowserLocale() {
    try {
      return chrome.i18n?.getUILanguage?.() || '';
    } catch {
      return '';
    }
  }

  function toBcp47(localeCode) {
    const normalized = resolveSupportedLocale(localeCode);
    return normalized.replace('_', '-');
  }

  function getDirection(localeCode) {
    const language = resolveSupportedLocale(localeCode).toLowerCase().split(/[-_]/)[0];
    return RTL_LANGUAGES.includes(language) ? 'rtl' : 'ltr';
  }

  function getLocaleInfo() {
    const effectiveLocale = overrideLocale || resolveSupportedLocale(
      getBrowserLocale() || document.documentElement.lang || navigator.language || 'en'
    );

    return {
      locale: toBcp47(effectiveLocale),
      extensionLocale: effectiveLocale,
      language: effectiveLocale.toLowerCase().split(/[-_]/)[0] || 'en',
      dir: getDirection(effectiveLocale),
      source: overrideLocale ? 'override' : 'browser'
    };
  }

  function interpolateMessage(entry, substitutions) {
    const rawMessage = entry && typeof entry.message === 'string' ? entry.message : '';
    if (!rawMessage) return '';

    const values = Array.isArray(substitutions)
      ? substitutions
      : substitutions === undefined
        ? []
        : [substitutions];

    let message = rawMessage;
    const placeholders = entry && entry.placeholders && typeof entry.placeholders === 'object'
      ? entry.placeholders
      : {};

    Object.entries(placeholders).forEach(([name, spec]) => {
      const content = spec && typeof spec.content === 'string' ? spec.content : '';
      const match = content.match(/\$(\d+)/);
      if (!match) return;
      const index = Number(match[1]) - 1;
      const replacement = values[index] ?? '';
      message = message.replace(new RegExp(`\\$${name}\\$`, 'gi'), String(replacement));
    });

    return message.replace(/\$(\d+)/g, (_, index) => String(values[Number(index) - 1] ?? ''));
  }

  async function loadLocaleCatalog(localeCode) {
    const normalized = normalizeLocaleCode(localeCode);
    if (!normalized) {
      loadedCatalogLocale = '';
      loadedCatalog = null;
      return null;
    }

    if (loadedCatalog && loadedCatalogLocale === normalized) {
      return loadedCatalog;
    }

    try {
      const response = await fetch(chrome.runtime.getURL(`_locales/${normalized}/messages.json`));
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      loadedCatalog = await response.json();
      loadedCatalogLocale = normalized;
      return loadedCatalog;
    } catch {
      loadedCatalog = null;
      loadedCatalogLocale = normalized;
      return null;
    }
  }

  async function readStoredOverride() {
    if (!chrome.storage?.local) return '';

    try {
      const stored = await chrome.storage.local.get(STORAGE_KEY);
      return normalizeLocaleCode(stored?.[STORAGE_KEY]);
    } catch {
      return '';
    }
  }

  async function init() {
    if (initialized) return getLocaleInfo();
    if (initPromise) return initPromise;

    initPromise = (async () => {
      overrideLocale = await readStoredOverride();
      if (overrideLocale) {
        await loadLocaleCatalog(overrideLocale);
      }
      initialized = true;
      return getLocaleInfo();
    })();

    return initPromise;
  }

  async function setLocaleOverride(localeCode) {
    const normalized = normalizeLocaleCode(localeCode);

    if (chrome.storage?.local) {
      if (normalized) {
        await chrome.storage.local.set({ [STORAGE_KEY]: normalized });
      } else {
        await chrome.storage.local.remove(STORAGE_KEY);
      }
    }

    overrideLocale = normalized;
    if (overrideLocale) {
      await loadLocaleCatalog(overrideLocale);
    } else {
      loadedCatalog = null;
      loadedCatalogLocale = '';
    }

    dispatchLocaleChange();
    return getLocaleInfo();
  }

  function getCurrentOverride() {
    return overrideLocale;
  }

  function getAvailableLocales() {
    return [
      {
        code: '',
        label: getMessage('languageAutoOption', undefined, 'Use browser language')
      },
      ...AVAILABLE_LOCALES
    ];
  }

  function getMessage(key, substitutions = undefined, fallback = key) {
    if (overrideLocale && loadedCatalog && loadedCatalog[key]) {
      const localizedMessage = interpolateMessage(loadedCatalog[key], substitutions);
      if (localizedMessage) return localizedMessage;
    }

    try {
      const chromeMessage = chrome.i18n.getMessage(key, substitutions);
      if (chromeMessage) return chromeMessage;
    } catch {}

    return fallback;
  }

  function dispatchLocaleChange() {
    window.dispatchEvent(new CustomEvent('nblm-locale-changed', {
      detail: {
        overrideLocale,
        localeInfo: getLocaleInfo()
      }
    }));
  }

  if (chrome.storage?.onChanged) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'local' || !changes[STORAGE_KEY]) return;

      Promise.resolve()
        .then(async () => {
          overrideLocale = normalizeLocaleCode(changes[STORAGE_KEY].newValue);
          if (overrideLocale) {
            await loadLocaleCatalog(overrideLocale);
          } else {
            loadedCatalog = null;
            loadedCatalogLocale = '';
          }
          dispatchLocaleChange();
        })
        .catch(() => {});
    });
  }

  window.NBLMLocale = {
    init,
    getMessage,
    getLocaleInfo,
    getAvailableLocales,
    getCurrentOverride,
    setLocaleOverride,
    storageKey: STORAGE_KEY
  };
})();
