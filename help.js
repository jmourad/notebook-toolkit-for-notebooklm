const SUPPORT_URL = 'https://buymeacoffee.com/jmourad';
const NOTEBOOKLM_URL = 'https://notebooklm.google.com/';

function i18n(key, substitutions, fallback = key) {
  return window.NBLMLocale?.getMessage(key, substitutions, fallback) || fallback;
}

async function applyTranslations() {
  await window.NBLMLocale?.init?.();
  const localeInfo = window.NBLMLocale?.getLocaleInfo?.();
  document.documentElement.lang = localeInfo?.locale || 'en';
  document.documentElement.dir = localeInfo?.dir || 'ltr';
  document.title = i18n('extName', undefined, 'NBLM Toolkit for NotebookLM');

  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const key = element.getAttribute('data-i18n');
    element.textContent = i18n(key, undefined, element.textContent || key);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
    const key = element.getAttribute('data-i18n-placeholder');
    element.setAttribute('placeholder', i18n(key, undefined, element.getAttribute('placeholder') || key));
  });

  const versionEl = document.getElementById('help-version');
  if (versionEl) {
    versionEl.textContent = i18n('helpVersion', chrome.runtime.getManifest().version, `Version ${chrome.runtime.getManifest().version}`);
  }
}

function openExternal(url) {
  window.open(url, '_blank', 'noopener,noreferrer');
}

function renderLocaleSelector() {
  const select = document.getElementById('help-language-select');
  if (!select || !window.NBLMLocale) return;

  const currentOverride = window.NBLMLocale.getCurrentOverride?.() || '';
  const options = window.NBLMLocale.getAvailableLocales?.() || [];

  select.innerHTML = options
    .map((option) => `<option value="${option.code}">${option.label}</option>`)
    .join('');

  select.value = currentOverride;
}

document.addEventListener('DOMContentLoaded', async () => {
  await applyTranslations();
  renderLocaleSelector();

  document.getElementById('help-open-support')?.addEventListener('click', () => openExternal(SUPPORT_URL));
  document.getElementById('help-open-support-bottom')?.addEventListener('click', () => openExternal(SUPPORT_URL));
  document.getElementById('help-open-notebook')?.addEventListener('click', () => openExternal(NOTEBOOKLM_URL));
  document.getElementById('help-language-select')?.addEventListener('change', async (event) => {
    await window.NBLMLocale?.setLocaleOverride?.(event.target.value);
    await applyTranslations();
    renderLocaleSelector();
  });
});

window.addEventListener('nblm-locale-changed', async () => {
  await applyTranslations();
  renderLocaleSelector();
});
