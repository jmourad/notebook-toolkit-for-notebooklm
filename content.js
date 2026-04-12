// NotebookLM Downloader (Strict Menu Cleanup & State)

const SELECTORS = {
    CONTAINER: '.create-artifact-buttons-container',
    ARTIFACT_LIST: '.artifact-item-button',
    NOTE_LIST: 'artifact-library-note',
    TITLE: '.artifact-title',
    ICON: '.artifact-icon',
    ARTIFACT_OPEN_BUTTON: 'button.artifact-stretched-button',
    MORE_BUTTON: 'button.artifact-more-button',
    MENU_PANEL: '.mat-mdc-menu-panel',
    CDK_OVERLAY_BACKDROP: '.cdk-overlay-backdrop',
    SOURCE_PANEL: '.source-panel-content',
    SOURCE_BUTTON_ROW: '.source-panel-content .button-row',
    SOURCE_ITEM: '.single-source-container',
    SOURCE_TITLE: '.source-title',
    SOURCE_TITLE_COLUMN: '.source-title-column',
    SOURCE_MORE_BUTTON: 'button.source-item-more-button',
    SOURCE_CHECKBOX: '.select-checkbox input.mdc-checkbox__native-control',
    SOURCE_ICON: '.source-item-source-icon',
    SOURCE_FAVICON: '.source-item-source-icon.favicon-icon',
    SOURCE_STRETCHED_BUTTON: 'button.source-stretched-button',
    CHAT_PANEL_CONTENT: 'chat-panel > div:first-child',
    NOTE_EDITOR_FORM: 'form.note-form',
    NOTE_TITLE_INPUT: 'form.note-form .note-title-container input',
    STUDIO_PANEL: 'section.studio-panel',
    ARTIFACT_VIEWER: '.artifact-viewer-container',
    ARTIFACT_VIEWER_HEADER: '.artifact-header',
    ARTIFACT_VIEWER_TITLE_INPUT: '.artifact-title-form input[formcontrolname="title"], .artifact-title-form input[aria-label]',
    ARTIFACT_VIEWER_SUBTITLE: '.artifact-subtitle',
    MINDMAP_VIEWER: 'mindmap-viewer',
    MINDMAP_TITLE: '.mindmap-title',
    MINDMAP_DOWNLOAD_BUTTON: 'button.mindmap-download-button, button[aria-label="Descargar"]',
    MINDMAP_CLOSE_BUTTON: 'button[aria-label="Cerrar vista del mapa mental"], button[aria-label="Close mindmap view"], button.mindmap-collapse-view-button, button[aria-label="Contraer"], button[aria-label="Collapse"]',
    REPORT_VIEWER_ROOT: 'report-viewer',
    TABLE_VIEWER_ROOT: 'table-viewer',
    ARTIFACT_DOCUMENT_VIEWER_ROOT: 'report-viewer, table-viewer',
    ARTIFACT_DOCUMENT_VIEWER_DOC: 'report-viewer labs-tailwind-doc-viewer, report-viewer, table-viewer labs-tailwind-doc-viewer, table-viewer',
};

const ICONS_TO_TYPE = {
    'audio_magic_eraser': 'Audio',
    'subscriptions': 'Video',
    'tablet': 'Presentation',
    'stacked_bar_chart': 'Infographic',
    'cards_star': 'Flashcards',
    'quiz': 'Quiz',
    'table_view': 'Data Table',
    'table_chart': 'Data Table',
    'dataset': 'Data Table',
    'auto_tab_group': 'Report',
    'article': 'Report',
    'description': 'Text',
    'flowchart': 'Mindmap'
};

let isProcessing = false;
let stopRequested = false;
let downloadResolver = null;
let lastArtifactMenuContext = null;
let lastArtifactViewerMenuContext = null;
let activeToastTimer = null;
let activeProcessingSummary = '';
const NUMBER_PREFIX_REGEX = /^(\d+)\s*-\s*/;
const EXPORT_ACTION_SETTLE_MS = 1800;
const MINDMAP_ICON_NAME = 'flowchart';
const MINDMAP_MENU_CONTEXT_MAX_AGE_MS = 4000;
const MINDMAP_EXPORT_FOLDER = 'NotebookLM/Mindmaps';
const GENERATED_EXPORT_FOLDER = 'NotebookLM/Exports';
const BRIEFING_PORTAL_ASSETS_FOLDER = 'Portal Assets';
const MINDMAP_MENU_ITEM_CLASS = 'nblm-mindmap-export-menu-item';
const MINDMAP_MENU_ITEM_ATTRIBUTE = 'data-nblm-mindmap-export';
const ARTIFACT_EXPORT_MENU_ITEM_CLASS = 'nblm-artifact-export-menu-item';
const ARTIFACT_EXPORT_MENU_ITEM_ATTRIBUTE = 'data-nblm-artifact-export';
const MINDMAP_LEVEL_TOLERANCE_PX = 28;
const MINDMAP_NODE_KEY_GRANULARITY_PX = 10;
const MINDMAP_EXPAND_ALL_LABELS = [
    'show all nodes',
    'expand all nodes',
    'expand all',
    'mostrar todos los nodos',
    'expandir todos los nodos',
    'expandir todo',
    'mostrar todo'
];
const MINDMAP_COLLAPSE_ALL_LABELS = [
    'show fewer nodes',
    'collapse all nodes',
    'collapse all',
    'hide nodes',
    'mostrar menos nodos',
    'contraer todos los nodos',
    'contraer todo',
    'ocultar nodos'
];
const SOURCE_ACTION_NUMBER = 'number';
const SOURCE_ACTION_DELETE = 'delete';
const SOURCE_ACTION_SORT = 'sort';
const SOURCE_SORT_CRITERION_NONE = 'none';
const SOURCE_SORT_CRITERION_NAME = 'name';
const SOURCE_SORT_CRITERION_TYPE = 'type';
const SOURCE_SORT_CRITERION_DATE = 'date';
const SOURCE_MONTH_ALIASES = {
    january: 1,
    jan: 1,
    enero: 1,
    ene: 1,
    february: 2,
    feb: 2,
    febrero: 2,
    march: 3,
    mar: 3,
    marzo: 3,
    april: 4,
    apr: 4,
    abril: 4,
    abr: 4,
    may: 5,
    mayo: 5,
    june: 6,
    jun: 6,
    junio: 6,
    july: 7,
    jul: 7,
    julio: 7,
    august: 8,
    aug: 8,
    agosto: 8,
    ago: 8,
    september: 9,
    sept: 9,
    sep: 9,
    septiembre: 9,
    setiembre: 9,
    october: 10,
    oct: 10,
    octubre: 10,
    november: 11,
    nov: 11,
    noviembre: 11,
    december: 12,
    dec: 12,
    diciembre: 12,
    dic: 12
};
const SOURCE_MONTH_PATTERN = Object.keys(SOURCE_MONTH_ALIASES)
    .sort((left, right) => right.length - left.length)
    .join('|');
const BUY_ME_A_COFFEE_URL = 'https://buymeacoffee.com/jmourad';
const EXPORT_SCOPE_NOTEBOOK = 'notebook';
const EXPORT_SCOPE_SAVED_NOTES = 'saved_notes';
const EXPORT_FORMAT_PDF = 'pdf';
const EXPORT_FORMAT_DOC = 'doc';
const EXPORT_FORMAT_HTML = 'html';
const SAVED_NOTE_ICON_NAME = 'sticky_note_2';
const EXCLUDED_ARTIFACT_TYPES_FOR_DOWNLOAD_AND_PORTAL = new Set(['Flashcards', 'Quiz']);
const REVIEW_PROMPT_STORAGE_KEY = 'nblmReviewPromptState';
const REVIEW_PROMPT_RETRY_DELAY_MS = 1200;
const REVIEW_PROMPT_INITIAL_DELAY_MS = 1600;
const REVIEW_PROMPT_MAX_DEFER_ATTEMPTS = 10;
const REVIEW_PROMPT_CONFIG = {
    reviewUrl: '',
    feedbackUrl: BUY_ME_A_COFFEE_URL,
    minimumSuccessfulActions: 2,
    cooldownDays: 30,
    maxImpressions: 2
};

function getMessage(key, substitutions = undefined, fallback = key) {
    if (window.NBLMLocale?.getMessage) {
        return window.NBLMLocale.getMessage(key, substitutions, fallback);
    }
    try {
        const message = chrome.i18n.getMessage(key, substitutions);
        if (message) return message;
    } catch { }
    return fallback;
}

function getUiLocaleInfo() {
    if (window.NBLMLocale?.getLocaleInfo) {
        return window.NBLMLocale.getLocaleInfo();
    }
    let locale = '';
    try {
        locale = chrome.i18n?.getUILanguage?.() || '';
    } catch { }

    locale = String(locale || document.documentElement.lang || navigator.language || 'en').trim() || 'en';
    const lowerLocale = locale.toLowerCase();
    const isRtl = ['ar', 'fa', 'he', 'iw', 'ps', 'ur'].some(prefix => lowerLocale === prefix || lowerLocale.startsWith(`${prefix}-`));

    return {
        locale,
        language: lowerLocale.split('-')[0] || 'en',
        dir: isRtl ? 'rtl' : 'ltr'
    };
}

function getProgressMessage(key, current, total, fallbackLabel) {
    return getMessage(key, [String(current), String(total)], `${fallbackLabel} ${current}/${total}`);
}

function shouldSkipArtifactForDownloadAndPortal(artifactType) {
    return EXCLUDED_ARTIFACT_TYPES_FOR_DOWNLOAD_AND_PORTAL.has(String(artifactType || '').trim());
}

function getReviewPromptUrl() {
    const configuredUrl = String(REVIEW_PROMPT_CONFIG.reviewUrl || '').trim();
    if (/^https?:\/\//i.test(configuredUrl)) return configuredUrl;

    const runtimeId = String(chrome.runtime?.id || '').trim();
    if (!/^[a-p]{32}$/i.test(runtimeId)) return '';

    return `https://chrome.google.com/webstore/detail/${runtimeId}`;
}

function isReviewPromptEnabled() {
    return Boolean(getReviewPromptUrl());
}

function getReviewPromptDefaultState() {
    return {
        successfulActions: 0,
        impressionCount: 0,
        lastPromptAt: 0,
        ratedAt: 0,
        dismissedAt: 0
    };
}

async function readReviewPromptState() {
    if (!chrome.storage?.local) return getReviewPromptDefaultState();

    try {
        const stored = await chrome.storage.local.get(REVIEW_PROMPT_STORAGE_KEY);
        return {
            ...getReviewPromptDefaultState(),
            ...(stored?.[REVIEW_PROMPT_STORAGE_KEY] || {})
        };
    } catch {
        return getReviewPromptDefaultState();
    }
}

async function writeReviewPromptState(nextState) {
    if (!chrome.storage?.local) return;
    await chrome.storage.local.set({
        [REVIEW_PROMPT_STORAGE_KEY]: nextState
    });
}

async function recordSuccessfulReviewAction(actionName) {
    if (!isReviewPromptEnabled()) return;

    const nextState = await readReviewPromptState();
    nextState.successfulActions += 1;
    await writeReviewPromptState(nextState);

    scheduleReviewPromptCheck(actionName);
}

function scheduleReviewPromptCheck(actionName = 'generic', attempt = 0, delayMs = REVIEW_PROMPT_INITIAL_DELAY_MS) {
    window.setTimeout(() => {
        maybeShowReviewPrompt(actionName, attempt).catch(() => { });
    }, delayMs);
}

async function maybeShowReviewPrompt(actionName = 'generic', attempt = 0) {
    if (!isReviewPromptEnabled()) return;
    if (document.getElementById('nblm-review-toast')) return;
    if (document.getElementById('nblm-config-overlay')) {
        if (attempt < REVIEW_PROMPT_MAX_DEFER_ATTEMPTS) {
            scheduleReviewPromptCheck(actionName, attempt + 1, REVIEW_PROMPT_RETRY_DELAY_MS);
        }
        return;
    }

    const reviewState = await readReviewPromptState();
    const now = Date.now();
    const cooldownMs = REVIEW_PROMPT_CONFIG.cooldownDays * 24 * 60 * 60 * 1000;
    const dismissedAt = Number(reviewState.dismissedAt || 0);

    if (reviewState.ratedAt) return;
    if (reviewState.successfulActions < REVIEW_PROMPT_CONFIG.minimumSuccessfulActions) return;
    if (reviewState.impressionCount >= REVIEW_PROMPT_CONFIG.maxImpressions) return;
    if (dismissedAt && now - dismissedAt < cooldownMs) return;

    reviewState.impressionCount += 1;
    reviewState.lastPromptAt = now;
    await writeReviewPromptState(reviewState);
    showReviewPrompt(actionName);
}

function showReviewPrompt(actionName = 'generic') {
    if (document.getElementById('nblm-review-toast')) return;

    const reviewToast = document.createElement('div');
    reviewToast.id = 'nblm-review-toast';
    reviewToast.className = 'nblm-review-toast';

    const successMessage = resolveReviewPromptMessage(actionName);
    reviewToast.innerHTML = `
    <div class="nblm-review-toast__card" role="dialog" aria-live="polite" aria-label="${escapeHtml(getMessage('reviewPromptTitle', undefined, 'Enjoying NBLM Toolkit?'))}">
        <button type="button" class="nblm-review-toast__close" aria-label="${escapeHtml(getMessage('reviewPromptClose', undefined, 'Close'))}">
            <mat-icon class="mat-icon google-symbols">close</mat-icon>
        </button>
        <div class="nblm-review-toast__eyebrow">${escapeHtml(successMessage)}</div>
        <div class="nblm-review-toast__title">${escapeHtml(getMessage('reviewPromptTitle', undefined, 'Enjoying NBLM Toolkit?'))}</div>
        <div class="nblm-review-toast__text">${escapeHtml(getMessage('reviewPromptText', undefined, 'If the extension saved you time, a quick rating in the store helps a lot.'))}</div>
        <div class="nblm-review-toast__stars" aria-label="${escapeHtml(getMessage('reviewPromptRateLabel', undefined, 'Rate extension'))}">
            ${Array.from({ length: 5 }, (_, index) => `
                <button type="button" class="nblm-review-toast__star" data-star="${index + 1}" aria-label="${escapeHtml(getMessage('reviewPromptStarAria', [String(index + 1)], `Rate ${index + 1} stars`))}">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
                </button>
            `).join('')}
        </div>
        <div class="nblm-review-toast__actions">
            <button type="button" class="nblm-review-toast__link" data-review-action="later">${escapeHtml(getMessage('reviewPromptLater', undefined, 'Maybe later'))}</button>
            <button type="button" class="nblm-review-toast__link" data-review-action="feedback">${escapeHtml(getMessage('reviewPromptFeedback', undefined, 'Send feedback'))}</button>
        </div>
    </div>`;

    document.body.appendChild(reviewToast);
    window.requestAnimationFrame(() => reviewToast.classList.add('is-visible'));

    const closePrompt = (reason = 'later') => dismissReviewPrompt(reason).catch(() => { });
    reviewToast.querySelector('.nblm-review-toast__close')?.addEventListener('click', () => closePrompt('close'));
    reviewToast.querySelector('[data-review-action="later"]')?.addEventListener('click', () => closePrompt('later'));
    reviewToast.querySelector('[data-review-action="feedback"]')?.addEventListener('click', () => {
        if (REVIEW_PROMPT_CONFIG.feedbackUrl) {
            window.open(REVIEW_PROMPT_CONFIG.feedbackUrl, '_blank', 'noopener,noreferrer');
        }
        closePrompt('feedback');
    });

    reviewToast.querySelectorAll('.nblm-review-toast__star').forEach((starButton) => {
        starButton.addEventListener('click', () => {
            const reviewUrl = getReviewPromptUrl();
            if (reviewUrl) {
                window.open(reviewUrl, '_blank', 'noopener,noreferrer');
            }
            markReviewPromptAsRated().catch(() => { });
            removeReviewPrompt();
        });
    });
}

function resolveReviewPromptMessage(actionName) {
    const keyByAction = {
        artifact_download_batch: 'reviewPromptSuccessDownload',
        mindmap_export: 'reviewPromptSuccessMindmap',
        notebook_export: 'reviewPromptSuccessNotebook',
        saved_notes_export: 'reviewPromptSuccessNotes'
    };
    const messageKey = keyByAction[actionName] || 'reviewPromptSuccessGeneric';
    return getMessage(messageKey, undefined, 'Action completed successfully.');
}

async function dismissReviewPrompt(reason) {
    const reviewState = await readReviewPromptState();
    reviewState.dismissedAt = Date.now();
    if (reason === 'feedback') {
        reviewState.lastPromptAt = Date.now();
    }
    await writeReviewPromptState(reviewState);
    removeReviewPrompt();
}

async function markReviewPromptAsRated() {
    const reviewState = await readReviewPromptState();
    reviewState.ratedAt = Date.now();
    await writeReviewPromptState(reviewState);
}

function removeReviewPrompt() {
    const reviewToast = document.getElementById('nblm-review-toast');
    if (!reviewToast) return;

    reviewToast.classList.remove('is-visible');
    window.setTimeout(() => {
        reviewToast.remove();
    }, 180);
}

async function init() {
    console.log(`[NBLM-STRICT] Content Script Injected (runtime=${chrome.runtime?.id || 'missing'})`);
    if (!chrome.runtime?.id) {
        console.error("[NBLM] Extension context INVALID on load.");
        return;
    }

    try {
        await window.NBLMLocale?.init?.();
    } catch { }

    // LISTENER for Background Messages
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === "downloadComplete") {
            console.log(`[NBLM-BG] Status: ${request.status}`);
            handleDownloadCompletion(request);
        }
        // NEW: Background says "I see the file coming!" -> EXTEND WAIT
        else if (request.action === "downloadStarted") {
            console.log(`[NBLM-BG] Download STARTED! Extending wait time...`);
            extendDownloadWait(request);
        } else if (request.action === 'isSavedNoteExportReady') {
            sendResponse(isSavedNoteExportReady());
            return true;
        } else if (request.action === 'openSavedStudioNoteByIndex') {
            sendResponse(openSavedStudioNoteByIndex(request.noteIndex));
            return true;
        } else if (request.action === 'isSavedStudioNoteEditorReady') {
            sendResponse(isSavedStudioNoteEditorReady());
            return true;
        } else if (request.action === 'extractSavedStudioNoteExportData') {
            sendResponse(extractSavedStudioNoteExportData());
            return true;
        } else if (request.action === 'returnToSavedStudioLibrary') {
            sendResponse(returnToSavedStudioLibrary());
            return true;
        }
    });
    window.addEventListener('nblm-locale-changed', () => {
        showToast(getMessage('languageRefreshHint', undefined, 'Reload the NotebookLM tab to update existing controls.'));
    });
    attachArtifactMenuTracking();
    observeDOM();
}

// removed duplicate definition

let extendWaitResolver = null; // New toggle

function handleDownloadCompletion(status) {
    if (!downloadResolver) return;
    if (typeof status === 'object' && status !== null) {
        downloadResolver(status);
        return;
    }
    downloadResolver(status === 'success' ? { status } : { status: 'error' });
}

function extendDownloadWait(payload = true) {
    if (extendWaitResolver) extendWaitResolver(payload);
}


function observeDOM() {
    const observer = new MutationObserver((mutations) => {
        const container = document.querySelector(SELECTORS.CONTAINER);
        if (container && !container.querySelector('.notebooklm-export-wrapper')) {
            injectButtons(container);
        }
        const sourceButtonRow = document.querySelector(SELECTORS.SOURCE_BUTTON_ROW);
        if (sourceButtonRow && !sourceButtonRow.querySelector('.notebooklm-source-number-wrapper')) {
            injectSourceButtons(sourceButtonRow);
        }
        enhanceVisibleArtifactMenus();
        enhanceVisibleArtifactViewers();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const container = document.querySelector(SELECTORS.CONTAINER);
    if (container) injectButtons(container);
    const sourceButtonRow = document.querySelector(SELECTORS.SOURCE_BUTTON_ROW);
    if (sourceButtonRow) injectSourceButtons(sourceButtonRow);
    enhanceVisibleArtifactMenus();
    enhanceVisibleArtifactViewers();
}

function attachArtifactMenuTracking() {
    const rememberContext = (event) => {
        const moreButton = event.target?.closest?.(SELECTORS.MORE_BUTTON);
        if (moreButton) {
            const item = moreButton.closest(SELECTORS.ARTIFACT_LIST);
            if (item) {
                lastArtifactMenuContext = buildArtifactMenuContext(item, moreButton);
                return;
            }
        }

        const viewerMenuButton = event.target?.closest?.(`${SELECTORS.ARTIFACT_VIEWER_HEADER} button[aria-haspopup="menu"], ${SELECTORS.ARTIFACT_VIEWER_HEADER} .mat-mdc-menu-trigger`);
        if (!viewerMenuButton) return;

        const viewer = viewerMenuButton.closest(SELECTORS.ARTIFACT_VIEWER);
        if (!viewer || !isArtifactViewerDocumentExportable(viewer)) return;

        lastArtifactViewerMenuContext = buildArtifactViewerMenuContext(viewer, viewerMenuButton);
    };

    document.addEventListener('pointerdown', rememberContext, true);
    document.addEventListener('click', rememberContext, true);
}

function buildArtifactMenuContext(item, moreButton) {
    const title = item.querySelector(SELECTORS.TITLE)?.innerText.trim() || getMessage('mindmapExportDefaultTitle', undefined, 'mindmap');
    const iconName = getArtifactIconName(item);
    const artifactType = getArtifactType(item);

    return {
        item,
        moreButton,
        title,
        iconName,
        artifactType,
        isMindmap: iconName === normalizeText(MINDMAP_ICON_NAME),
        isDocumentExportable: ['Report', 'Data Table'].includes(artifactType),
        createdAt: Date.now()
    };
}

function buildArtifactViewerMenuContext(viewer, menuButton) {
    const titleInput = viewer?.querySelector?.(SELECTORS.ARTIFACT_VIEWER_TITLE_INPUT);
    const title = (
        titleInput?.value ||
        titleInput?.getAttribute?.('value') ||
        titleInput?.textContent ||
        ''
    ).trim() || getMessage('exportUntitledArtifact', undefined, 'Untitled artifact');

    return {
        viewer,
        menuButton,
        title,
        viewerKind: getArtifactViewerKind(viewer),
        createdAt: Date.now()
    };
}

function getArtifactIconName(item) {
    const iconElement = item?.querySelector?.(SELECTORS.ICON);
    const directIconText = normalizeText(iconElement?.innerText || iconElement?.textContent || '');
    if (directIconText) return directIconText;

    const iconHtml = normalizeText(iconElement?.outerHTML || '');
    const itemHtml = normalizeText(item?.innerHTML || '');
    const fallbackIconNames = [
        MINDMAP_ICON_NAME,
        SAVED_NOTE_ICON_NAME,
        'cards_star',
        'table_view',
        'table_chart',
        'auto_tab_group'
    ];

    for (const iconName of fallbackIconNames) {
        const normalizedIconName = normalizeText(iconName);
        if (iconHtml.includes(normalizedIconName) || itemHtml.includes(normalizedIconName)) {
            return normalizedIconName;
        }
    }

    return '';
}

function enhanceVisibleArtifactMenus() {
    const panels = document.querySelectorAll(SELECTORS.MENU_PANEL);
    for (const panel of panels) {
        if (!isElementVisible(panel)) continue;
        injectMindmapExportMenuItem(panel);
        injectArtifactExportMenuItems(panel);
    }
}

function injectMindmapExportMenuItem(panel) {
    if (!isFreshMindmapMenuContext(lastArtifactMenuContext)) return;
    if (panel.querySelector(`.${MINDMAP_MENU_ITEM_CLASS}`)) return;

    const menuContent = panel.querySelector('.mat-mdc-menu-content') || panel;
    const menuActions = getMenuActionElements(panel);
    if (menuActions.length === 0) return;

    const exportButton = createMindmapExportMenuItem(lastArtifactMenuContext);
    const deleteAction = menuActions.find(action => isDeleteMenuAction(action));
    if (deleteAction?.parentElement === menuContent) {
        menuContent.insertBefore(exportButton, deleteAction);
    } else {
        menuContent.appendChild(exportButton);
    }
}

function isFreshMindmapMenuContext(context) {
    if (!context?.isMindmap) return false;
    if (Date.now() - context.createdAt > MINDMAP_MENU_CONTEXT_MAX_AGE_MS) return false;
    if (!document.body.contains(context.item)) return false;
    return true;
}

function isFreshArtifactExportLibraryMenuContext(context) {
    if (!context?.isDocumentExportable) return false;
    if (Date.now() - context.createdAt > MINDMAP_MENU_CONTEXT_MAX_AGE_MS) return false;
    if (!document.body.contains(context.item)) return false;
    return true;
}

function isFreshArtifactExportViewerMenuContext(context) {
    if (!context?.viewer || !context?.viewerKind) return false;
    if (Date.now() - context.createdAt > MINDMAP_MENU_CONTEXT_MAX_AGE_MS) return false;
    if (!document.body.contains(context.viewer)) return false;
    if (!isArtifactViewerDocumentExportable(context.viewer)) return false;
    return true;
}

function isDeleteMenuAction(action) {
    const label = readActionText(action);
    return label.includes('delete') || label.includes('eliminar') || label.includes('borrar');
}

function createMindmapExportMenuItem(context) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('role', 'menuitem');
    button.setAttribute(MINDMAP_MENU_ITEM_ATTRIBUTE, 'true');
    button.className = `mat-mdc-menu-item mdc-list-item ${MINDMAP_MENU_ITEM_CLASS}`;
    button.innerHTML = `
        <span class="mat-mdc-menu-item-text nblm-mindmap-export-menu-item__text">
            <mat-icon class="mat-icon notranslate google-symbols mat-icon-no-color">account_tree</mat-icon>
            <span>${escapeHtml(getMessage('mindmapExportMenuLabel', undefined, 'Export mindmap'))}</span>
        </span>
    `;

    button.addEventListener('click', async (event) => {
        if (event.cancelable) event.preventDefault();
        event.stopPropagation();
        if (typeof event.stopImmediatePropagation === 'function') {
            event.stopImmediatePropagation();
        }

        await handleMindmapExportMenuAction(context);
    }, true);

    return button;
}

function injectArtifactExportMenuItems(panel) {
    if (panel.querySelector(`.${ARTIFACT_EXPORT_MENU_ITEM_CLASS}`)) return;

    const libraryContext = isFreshArtifactExportLibraryMenuContext(lastArtifactMenuContext) ? lastArtifactMenuContext : null;
    const viewerContext = isFreshArtifactExportViewerMenuContext(lastArtifactViewerMenuContext) ? lastArtifactViewerMenuContext : null;
    const context = viewerContext || libraryContext;
    if (!context) return;

    const menuContent = panel.querySelector('.mat-mdc-menu-content') || panel;
    const menuActions = getMenuActionElements(panel);
    if (menuActions.length === 0) return;

    const buttons = getArtifactExportDefinitionsForContext(context).map((definition) => createArtifactExportMenuItem({
        ...definition,
        context
    }));

    const deleteAction = menuActions.find(action => isDeleteMenuAction(action));
    if (deleteAction?.parentElement === menuContent) {
        [...buttons].reverse().forEach((button) => menuContent.insertBefore(button, deleteAction));
    } else {
        buttons.forEach((button) => menuContent.appendChild(button));
    }
}

function createArtifactExportMenuItem({ format, label, icon, context }) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('role', 'menuitem');
    button.setAttribute(ARTIFACT_EXPORT_MENU_ITEM_ATTRIBUTE, format);
    button.className = `mat-mdc-menu-item mdc-list-item ${ARTIFACT_EXPORT_MENU_ITEM_CLASS}`;
    button.innerHTML = `
        <span class="mat-mdc-menu-item-text nblm-artifact-export-menu-item__text">
            <mat-icon class="mat-icon notranslate google-symbols mat-icon-no-color">${escapeHtml(icon)}</mat-icon>
            <span>${escapeHtml(label)}</span>
        </span>
    `;

    button.addEventListener('click', async (event) => {
        if (event.cancelable) event.preventDefault();
        event.stopPropagation();
        if (typeof event.stopImmediatePropagation === 'function') {
            event.stopImmediatePropagation();
        }

        if (context.viewer) {
            await handleArtifactViewerMenuExportAction(format, context.viewer);
            return;
        }

        await handleArtifactLibraryMenuExportAction(format, context);
    }, true);

    return button;
}

function getArtifactExportDefinitionsForContext(context) {
    const isTable = context?.viewerKind === 'table' || normalizeText(context?.artifactType || '') === normalizeText('Data Table');
    const definitions = [
        {
            format: EXPORT_FORMAT_PDF,
            icon: 'picture_as_pdf',
            label: getMessage('artifactExportMenuPdf', undefined, 'Download PDF')
        },
        {
            format: EXPORT_FORMAT_DOC,
            icon: 'description',
            label: getMessage('artifactExportMenuDoc', undefined, 'Download DOC')
        }
    ];

    if (isTable) {
        definitions.push(
            {
                format: 'xls',
                icon: 'table_chart',
                label: getMessage('artifactExportMenuXls', undefined, 'Download XLS')
            },
            {
                format: 'csv',
                icon: 'view_list',
                label: getMessage('artifactExportMenuCsv', undefined, 'Download CSV')
            }
        );
    }

    return definitions;
}

function injectButtons(parent) {
    parent.querySelectorAll('.notebooklm-support-wrapper').forEach((element) => element.remove());
    if (!parent.querySelector('.notebooklm-download-wrapper')) {
        parent.appendChild(createActionButton({
            wrapperClass: 'notebooklm-download-wrapper',
            buttonClass: 'notebooklm-download-btn',
            icon: 'download',
            label: getMessage('downloadAll', undefined, 'Download'),
            handler: handleDownloadClick
        }));
    }

    if (!parent.querySelector('.notebooklm-export-wrapper')) {
        parent.appendChild(createActionButton({
            wrapperClass: 'notebooklm-export-wrapper',
            buttonClass: 'notebooklm-export-btn',
            icon: 'save_alt',
            label: getMessage('exportAll', undefined, 'Export'),
            handler: handleExportClick
        }));
    }

    if (!parent.querySelector('.notebooklm-briefing-wrapper')) {
        parent.appendChild(createActionButton({
            wrapperClass: 'notebooklm-briefing-wrapper',
            buttonClass: 'notebooklm-briefing-btn',
            icon: 'dashboard_customize',
            label: getMessage('briefingPortalBtn', undefined, 'Briefing'),
            handler: handleBriefingClick
        }));
    }

    if (!parent.querySelector('.notebooklm-number-wrapper')) {
        parent.appendChild(createActionButton({
            wrapperClass: 'notebooklm-number-wrapper',
            buttonClass: 'notebooklm-number-btn',
            icon: 'format_list_numbered',
            label: getMessage('numberAll', undefined, 'Number'),
            handler: handleNumberClick
        }));
    }

    if (!parent.querySelector('.notebooklm-delete-wrapper')) {
        parent.appendChild(createActionButton({
            wrapperClass: 'notebooklm-delete-wrapper',
            buttonClass: 'notebooklm-delete-btn',
            icon: 'delete',
            label: getMessage('deleteAll', undefined, 'Delete'),
            handler: handleDeleteClick
        }));
    }

    if (!parent.querySelector('.notebooklm-support-wrapper')) {
        parent.appendChild(createActionButton({
            wrapperClass: 'notebooklm-support-wrapper',
            buttonClass: 'notebooklm-support-btn',
            icon: 'local_cafe',
            label: getMessage('supportCtaShort', undefined, 'Support'),
            title: getMessage('supportCta', undefined, 'Buy me a coffee'),
            compact: true,
            handler: handleSupportClick
        }));
    }

}

function injectSourceButtons(parent) {
    const panel = parent.closest(SELECTORS.SOURCE_PANEL);
    if (!panel) return;

    panel.querySelectorAll('.notebooklm-source-support-wrapper').forEach((element) => element.remove());

    const existingToolbar = panel.querySelector('.notebooklm-source-toolbar');
    if (existingToolbar) {
        existingToolbar.querySelectorAll('.notebooklm-source-support-wrapper').forEach((element) => element.remove());
        return;
    }

    const sourceToolbar = document.createElement('div');
    sourceToolbar.className = 'notebooklm-source-toolbar';
    sourceToolbar.setAttribute('data-nblm-source-toolbar', 'true');

    sourceToolbar.appendChild(createSourceActionButton({
        wrapperClass: 'notebooklm-source-number-wrapper',
        buttonClass: 'notebooklm-source-number-btn',
        icon: 'format_list_numbered',
        label: getMessage('sourceNumberAll', undefined, 'Number sources'),
        handler: handleSourceNumberClick
    }));

    sourceToolbar.appendChild(createSourceActionButton({
        wrapperClass: 'notebooklm-source-sort-wrapper',
        buttonClass: 'notebooklm-source-sort-btn',
        icon: 'swap_vert',
        label: getMessage('sourceSortAll', undefined, 'Sort sources (temporary)'),
        handler: handleSourceSortClick
    }));

    sourceToolbar.appendChild(createSourceActionButton({
        wrapperClass: 'notebooklm-source-delete-wrapper',
        buttonClass: 'notebooklm-source-delete-btn',
        icon: 'delete',
        label: getMessage('sourceDeleteAll', undefined, 'Delete sources'),
        handler: handleSourceDeleteClick
    }));

    parent.insertAdjacentElement('afterend', sourceToolbar);
}

function enhanceVisibleArtifactViewers() {
    const viewers = document.querySelectorAll(SELECTORS.ARTIFACT_VIEWER);
    for (const viewer of viewers) {
        if (!isElementVisible(viewer)) continue;
        injectArtifactViewerExportButtons(viewer);
    }
}

function injectArtifactViewerExportButtons(viewer) {
    const header = viewer.querySelector(SELECTORS.ARTIFACT_VIEWER_HEADER);
    if (!header) return;

    const existing = header.querySelector('.nblm-report-export-actions');
    if (!isArtifactViewerDocumentExportable(viewer)) {
        existing?.remove();
        return;
    }

    if (existing) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'nblm-report-export-actions';
    wrapper.setAttribute('data-nblm-report-export', 'true');
    const viewerKind = getArtifactViewerKind(viewer);
    getArtifactViewerExportButtonDefinitions(viewerKind).forEach((definition) => {
        wrapper.appendChild(createArtifactViewerExportButton({
            ...definition,
            viewer
        }));
    });

    const firstHeaderButton = header.querySelector('button.mdc-icon-button, button[mat-icon-button]');
    if (firstHeaderButton) {
        header.insertBefore(wrapper, firstHeaderButton);
    } else {
        header.appendChild(wrapper);
    }
}

function createArtifactViewerExportButton({ format, icon, label, viewer }) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'nblm-report-export-btn';
    button.setAttribute('data-nblm-report-export-format', format);
    button.setAttribute('aria-label', label);
    button.innerHTML = `
        <span class="nblm-report-export-btn__icon mat-icon notranslate google-symbols">${escapeHtml(icon)}</span>
        <span class="nblm-report-export-btn__label">${escapeHtml(label)}</span>
    `;

    button.addEventListener('click', async (event) => {
        if (event.cancelable) event.preventDefault();
        event.stopPropagation();
        await handleArtifactViewerExportClick(format, viewer);
    }, true);

    return button;
}

function getArtifactViewerExportButtonDefinitions(viewerKind) {
    const definitions = [
        {
            format: EXPORT_FORMAT_PDF,
            icon: 'picture_as_pdf',
            label: getMessage('reportExportPdfBtn', undefined, 'PDF')
        },
        {
            format: EXPORT_FORMAT_DOC,
            icon: 'description',
            label: getMessage('reportExportDocBtn', undefined, 'DOC')
        }
    ];

    if (viewerKind === 'table') {
        definitions.push(
            {
                format: 'xls',
                icon: 'table_chart',
                label: getMessage('dataTableExportXlsBtn', undefined, 'XLS')
            },
            {
                format: 'csv',
                icon: 'view_list',
                label: getMessage('dataTableExportCsvBtn', undefined, 'CSV')
            }
        );
    }

    return definitions;
}

function isArtifactViewerDocumentExportable(viewer) {
    return Boolean(viewer?.querySelector(SELECTORS.ARTIFACT_DOCUMENT_VIEWER_ROOT));
}

async function handleArtifactViewerExportClick(format, viewer) {
    if (isProcessing) {
        showProcessingBusyToast();
        return;
    }

    isProcessing = true;
    try {
        const exportPayload = extractActiveArtifactViewerExportPayload(viewer);
        if (!exportPayload?.html) {
            throw new Error(getMessage('artifactExportUnavailable', undefined, 'The open artifact could not be exported.'));
        }

        updateStatusUI(
            getMessage('artifactExportStatusTitle', undefined, 'Exporting artifact'),
            false,
            getMessage('artifactExportPreparing', undefined, 'Preparing artifact content...')
        );

        await downloadArtifactExportPayload(exportPayload, format);
        showToast(`${getMessage('artifactExportSuccess', undefined, 'Artifact exported as')} ${format.toUpperCase()}`);
        void recordSuccessfulReviewAction('artifact_export');
    } catch (error) {
        console.error(error);
        showToast(error?.message || getMessage('artifactExportError', undefined, 'The artifact could not be exported.'));
    } finally {
        updateStatusUI(null);
        isProcessing = false;
    }
}

async function handleArtifactViewerMenuExportAction(format, viewer) {
    await closeExistingMenus();
    await waitForNoMenus();
    await handleArtifactViewerExportClick(format, viewer);
}

async function handleArtifactLibraryMenuExportAction(format, context) {
    if (!chrome.runtime?.id) {
        alert(getMessage('alertExtensionDisconnected', undefined, "Extension disconnected!\n\nPlease refresh this page (F5) and try again."));
        return;
    }

    if (isProcessing) {
        showProcessingBusyToast();
        return;
    }

    await closeExistingMenus();
    await waitForNoMenus();

    isProcessing = true;
    const beforeState = captureArtifactLibraryNavigationState(context?.title || '');

    try {
        updateStatusUI(
            getMessage('artifactExportStatusTitle', undefined, 'Exporting artifact'),
            false,
            getMessage('artifactExportOpening', undefined, 'Opening artifact...')
        );

        await openArtifactFromLibraryByTitle(context?.title || '');
        const exportPayload = await waitForArtifactViewerExportPayload(context?.title || '', 12000);
        if (!exportPayload?.html) {
            throw new Error(getMessage('artifactExportUnavailable', undefined, 'The open artifact could not be exported.'));
        }

        updateStatusUI(
            getMessage('artifactExportStatusTitle', undefined, 'Exporting artifact'),
            false,
            getMessage('artifactExportPreparing', undefined, 'Preparing artifact content...')
        );

        await downloadArtifactExportPayload(exportPayload, format);
        showToast(`${getMessage('artifactExportSuccess', undefined, 'Artifact exported as')} ${format.toUpperCase()}`);
        void recordSuccessfulReviewAction('artifact_export');
    } catch (error) {
        console.error('[NBLM-ARTIFACT] Menu export failed:', error);
        showToast(error?.message || getMessage('artifactExportError', undefined, 'The artifact could not be exported.'));
    } finally {
        updateStatusUI(null);
        isProcessing = false;
        try {
            await restoreArtifactLibraryNavigationState(beforeState, context?.title || '');
        } catch (restoreError) {
            console.warn('[NBLM-ARTIFACT] Could not fully restore library view:', restoreError);
        }
    }
}

async function downloadArtifactExportPayload(exportPayload, format) {
    const notebookFolder = sanitizeFilename(getNotebookTitle()) || 'NotebookLM';
    if (format === 'csv' || format === 'xls') {
        return downloadArtifactSpreadsheetExport(exportPayload, format, notebookFolder);
    }

    return requestDocumentExportDownload(
        exportPayload.html,
        `${GENERATED_EXPORT_FOLDER}/${notebookFolder}/${exportPayload.fileBaseName}.${format}`,
        format
    );
}

async function downloadArtifactSpreadsheetExport(exportPayload, format, notebookFolder) {
    const tableExport = exportPayload?.tableExport;
    if (!tableExport?.rows?.length) {
        throw new Error(getMessage('dataTableExportMissing', undefined, 'The data table could not be extracted for spreadsheet export.'));
    }

    const filename = `${GENERATED_EXPORT_FOLDER}/${notebookFolder}/${exportPayload.fileBaseName}.${format}`;
    if (format === 'csv') {
        return requestGeneratedFilesDownload([
            {
                filename,
                mimeType: 'text/csv;charset=utf-8',
                content: buildCsvContentFromRows(tableExport.rows)
            }
        ]);
    }

    return requestGeneratedFilesDownload([
        {
            filename,
            mimeType: 'application/vnd.ms-excel;charset=utf-8',
            content: buildExcelTableDocument({
                title: exportPayload.title,
                subtitle: exportPayload.subtitle,
                tableHtml: tableExport.tableHtml
            })
        }
    ]);
}

function extractActiveArtifactViewerExportPayload(viewer = null) {
    const activeViewer = viewer && document.body.contains(viewer)
        ? viewer
        : Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_VIEWER)).find(isElementVisible);

    if (!activeViewer || !isArtifactViewerDocumentExportable(activeViewer)) return null;

    const exportSource = activeViewer.querySelector(SELECTORS.ARTIFACT_DOCUMENT_VIEWER_DOC);
    if (!exportSource) return null;
    const viewerKind = getArtifactViewerKind(activeViewer);

    const titleInput = activeViewer.querySelector(SELECTORS.ARTIFACT_VIEWER_TITLE_INPUT);
    const artifactTitle = (
        titleInput?.value ||
        titleInput?.getAttribute?.('value') ||
        titleInput?.textContent ||
        ''
    ).trim() || getMessage('exportUntitledArtifact', undefined, 'Untitled artifact');
    const subtitle = activeViewer.querySelector(SELECTORS.ARTIFACT_VIEWER_SUBTITLE)?.innerText?.trim?.()
        || getDefaultArtifactViewerExportSubtitle(viewerKind);
    const notebookTitle = getNotebookTitle();

    const clonedSource = exportSource.cloneNode(true);
    syncClonedFormValues(exportSource, clonedSource);
    stripFrameworkAttributes(clonedSource);
    removeUnwantedExportNodes(clonedSource, [
        'button',
        'mat-icon',
        'popup-panel',
        'mat-menu',
        '.artifact-header-container',
        '.artifact-footer',
        '.feedback-button'
    ]);

    const bodyHtml = clonedSource.innerHTML.trim();
    if (!bodyHtml) return null;

    const safeArtifactTitle = sanitizeFilename(artifactTitle) || getDefaultArtifactViewerFileBaseName(viewerKind);
    const tableExport = viewerKind === 'table' ? extractTableExportData(clonedSource) : null;
    return {
        title: artifactTitle,
        subtitle,
        fileBaseName: safeArtifactTitle,
        tableExport,
        html: buildExportDocumentHtml({
            title: artifactTitle,
            subtitle,
            summaryHtml: buildArtifactViewerExportSummaryHtml({ notebookTitle, subtitle, viewerKind }),
            bodyHtml
        })
    };
}

function getArtifactViewerKind(viewer) {
    if (viewer?.querySelector(SELECTORS.TABLE_VIEWER_ROOT)) return 'table';
    if (viewer?.querySelector(SELECTORS.REPORT_VIEWER_ROOT)) return 'report';
    return 'artifact';
}

function getDefaultArtifactViewerExportSubtitle(viewerKind) {
    if (viewerKind === 'table') {
        return getMessage('dataTableExportSubtitle', undefined, 'NotebookLM data table export');
    }
    if (viewerKind === 'report') {
        return getMessage('reportExportSubtitle', undefined, 'NotebookLM report export');
    }
    return getMessage('artifactExportSubtitle', undefined, 'NotebookLM artifact export');
}

function getDefaultArtifactViewerFileBaseName(viewerKind) {
    if (viewerKind === 'table') return 'NotebookLM-data-table';
    if (viewerKind === 'report') return 'NotebookLM-report';
    return 'NotebookLM-artifact';
}

function buildArtifactViewerExportSummaryHtml({ notebookTitle, subtitle, viewerKind }) {
    const introKey = viewerKind === 'table' ? 'dataTableExportSummaryIntro' : 'artifactExportSummaryIntro';
    const blocks = [
        `<p>${escapeHtml(getMessage(introKey, undefined, viewerKind === 'table' ? 'Exported from the currently open NotebookLM data table viewer.' : 'Exported from the currently open NotebookLM artifact viewer.'))}</p>`
    ];

    if (subtitle) {
        blocks.push(`<p><strong>${escapeHtml(subtitle)}</strong></p>`);
    }

    if (notebookTitle) {
        blocks.push(`<p>${escapeHtml(getMessage('artifactExportSummaryNotebook', [notebookTitle], `Notebook: ${notebookTitle}`))}</p>`);
    }

    return blocks.join('');
}

function extractTableExportData(root) {
    const table = root?.querySelector?.('table');
    if (!table) return null;

    const rows = Array.from(table.querySelectorAll('tr'))
        .map((row) => Array.from(row.children)
            .filter((cell) => ['TH', 'TD'].includes(cell.tagName))
            .map((cell) => normalizeTableCellText(cell.innerText || cell.textContent || '')))
        .filter((row) => row.length > 0);

    if (rows.length === 0) return null;

    return {
        rows,
        tableHtml: table.outerHTML
    };
}

function normalizeTableCellText(value) {
    return String(value || '')
        .replace(/\u00a0/g, ' ')
        .replace(/\r\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function buildCsvContentFromRows(rows) {
    const lines = rows.map((row) => row.map(escapeCsvCell).join(','));
    return `\ufeff${lines.join('\r\n')}`;
}

function escapeCsvCell(value) {
    const text = String(value ?? '');
    if (/[",\r\n]/.test(text)) {
        return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
}

function buildExcelTableDocument({ title, subtitle, tableHtml }) {
    return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
<head>
    <meta charset="utf-8">
    <title>${escapeHtml(title || 'Data table')}</title>
    <style>
        body { font-family: Arial, sans-serif; color: #1f2937; }
        h1 { margin: 0 0 8px; font-size: 22px; }
        p { margin: 0 0 14px; color: #4b5563; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; vertical-align: top; }
        th { background: #eff6ff; color: #1d4ed8; }
    </style>
</head>
<body>
    <h1>${escapeHtml(title || 'Data table')}</h1>
    ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ''}
    ${tableHtml}
</body>
</html>`;
}

function createSourceActionButton({ wrapperClass, buttonClass, icon, label, handler }) {
    const wrapper = document.createElement('div');
    wrapper.className = `${wrapperClass} notebooklm-source-action-wrapper`;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = `notebooklm-source-btn ${buttonClass}`;
    button.setAttribute('aria-label', label);
    isolateNotebookLMAction(button, handler);
    button.innerHTML = `
    <span class="notebooklm-source-btn__content">
      <span class="notebooklm-source-btn__icon">
        <mat-icon role="img" class="mat-icon notranslate google-symbols mat-icon-no-color" data-mat-icon-type="font">${icon}</mat-icon>
      </span>
      <span class="notebooklm-source-btn__label">${label}</span>
    </span>`;

    wrapper.appendChild(button);
    return wrapper;
}

function createActionButton({ wrapperClass, buttonClass, icon, label, title = label, compact = false, handler }) {
    const wrapper = document.createElement('div');
    wrapper.className = `${wrapperClass} notebooklm-action-wrapper`;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = `notebooklm-custom-btn ${buttonClass}${compact ? ' notebooklm-custom-btn--compact' : ''}`;
    button.setAttribute('aria-label', label);
    button.setAttribute('title', title);
    isolateNotebookLMAction(button, handler);
    button.innerHTML = `
    <span class="default-container">
      <span class="icon-container">
        <span class="icon-container-row ng-star-inserted">
          <mat-icon role="img" class="mat-icon notranslate google-symbols mat-icon-no-color ng-star-inserted" data-mat-icon-type="font">${icon}</mat-icon>
        </span>
        <span class="create-label-container mat-label-medium ng-star-inserted">${label}</span>
      </span>
    </span>`;
    wrapper.appendChild(button);
    return wrapper;
}

function handleSupportClick() {
    const supportWindow = window.open(BUY_ME_A_COFFEE_URL, '_blank', 'noopener,noreferrer');
    if (!supportWindow) {
        showToast(getMessage('supportOpenFallback', undefined, 'The support page could not be opened.'));
    }
}

function buildSupportCardMarkup() {
    return `
    <div class="nblm-support-card">
        <div class="nblm-support-card__copy">
            <div class="nblm-support-card__title">
                <mat-icon class="mat-icon google-symbols nblm-support-card__icon">local_cafe</mat-icon>
                <span>${escapeHtml(getMessage('supportCardTitle', undefined, 'Finding the extension useful?'))}</span>
            </div>
            <div class="nblm-support-card__text">${escapeHtml(getMessage('supportCardText', undefined, 'Help keep NBLM Toolkit for NotebookLM maintained and fund new improvements without interrupting your workflow.'))}</div>
        </div>
        <button type="button" class="nblm-btn nblm-support-btn-inline" data-nblm-support-trigger="true">${escapeHtml(getMessage('supportCta', undefined, 'Buy me a coffee'))}</button>
    </div>`;
}

function buildPopupBlockerNoticeMarkup() {
    return `
    <div class="nblm-popup-warning" role="note">
        <mat-icon class="mat-icon google-symbols nblm-popup-warning__icon">open_in_new</mat-icon>
        <div class="nblm-popup-warning__copy">
            <div class="nblm-popup-warning__title">${escapeHtml(getMessage('popupBlockerNoticeTitle', undefined, 'Allow pop-ups for NotebookLM'))}</div>
            <div class="nblm-popup-warning__text">${escapeHtml(getMessage('popupBlockerNoticeBody', undefined, 'If you see a browser message like "Pop-ups blocked", allow pop-ups and redirects for https://notebooklm.google.com and try again. Some portal, export, and mindmap actions open helper tabs, so a browser block can look like an extension failure even when it is not.'))}</div>
        </div>
    </div>`;
}

function enhanceModalWithSupportCard(overlay) {
    const modalBody = overlay.querySelector('.nblm-modal-body');
    if (!modalBody || modalBody.querySelector('.nblm-support-card')) return;
    modalBody.insertAdjacentHTML('beforeend', buildSupportCardMarkup());
    attachSupportTriggers(overlay);
}

function highlightMenuAction(actionElement, mode = 'success') {
    if (!actionElement) return;
    const palette = mode === 'danger'
        ? { bg: 'rgba(242, 139, 130, 0.18)', border: '#f28b82', shadow: 'rgba(242, 139, 130, 0.22)' }
        : { bg: 'rgba(129, 201, 149, 0.18)', border: '#81c995', shadow: 'rgba(129, 201, 149, 0.22)' };

    actionElement.style.backgroundColor = palette.bg;
    actionElement.style.border = `2px solid ${palette.border}`;
    actionElement.style.boxShadow = `0 0 0 1px ${palette.shadow}`;
    actionElement.style.borderRadius = '10px';
}

function attachSupportTriggers(root = document) {
    root.querySelectorAll('[data-nblm-support-trigger]').forEach((button) => {
        if (button.dataset.nblmSupportBound === 'true') return;
        button.dataset.nblmSupportBound = 'true';
        button.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            handleSupportClick();
        });
    });
}

function isolateNotebookLMAction(button, handler) {
    const stopEvent = (event) => {
        if (event.cancelable) event.preventDefault();
        event.stopPropagation();
        if (typeof event.stopImmediatePropagation === 'function') {
            event.stopImmediatePropagation();
        }
    };

    for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'dblclick', 'contextmenu']) {
        button.addEventListener(type, stopEvent, true);
    }

    button.addEventListener('click', (event) => {
        stopEvent(event);
        handler(event);
    }, true);
}

function updateStatusUI(text, showSkip = false, subtext = "") {
    let bar = document.getElementById('notebooklm-status-bar');
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'notebooklm-status-bar';
        bar.style.cssText = `
      position: fixed; top: 16px; right: 16px; z-index: 99999;
      background: #323232; color: white; padding: 12px 16px;
      border-radius: 8px; font-family: Roboto, sans-serif; font-size: 14px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.3); display: flex; flex-direction:column; align-items: flex-start; gap: 4px;
    `;
        document.body.appendChild(bar);
    }
    if (text === null) {
        activeProcessingSummary = '';
        bar.remove();
        return;
    }
    activeProcessingSummary = String(subtext || text || '').trim();
    let html = `<div style="display:flex; align-items:center; gap:12px; width:100%; justify-content:space-between;">
                <strong>${text}</strong>`;
    if (showSkip) html += `<button id="notebooklm-skip-trigger" style="background:#e37400;color:white;border:none;border-radius:4px;padding:4px 8px;cursor:pointer;font-weight:bold;font-size:12px;">${escapeHtml(getMessage('skipBtn', undefined, 'Skip'))}</button>`;
    else html += `<button id="notebooklm-stop-trigger" style="background:#d93025;color:white;border:none;border-radius:4px;padding:4px 8px;cursor:pointer;font-weight:bold;font-size:12px;">${escapeHtml(getMessage('stopBtn', undefined, 'Stop'))}</button>`;
    html += `</div>`;
    if (subtext) html += `<div style="font-size:11px; opacity:0.8;">${subtext}</div>`;
    bar.innerHTML = html;
    const skipBtn = document.getElementById('notebooklm-skip-trigger');
    if (skipBtn) skipBtn.onclick = () => { if (downloadResolver) downloadResolver("skipped"); };
    const stopBtn = document.getElementById('notebooklm-stop-trigger');
    if (stopBtn) stopBtn.onclick = () => { stopRequested = true; if (downloadResolver) downloadResolver("stopped"); };
}

async function handleDownloadClick() {
    if (!chrome.runtime?.id) {
        alert(getMessage('alertExtensionDisconnected', undefined, "Extension disconnected!\n\nPlease refresh this page (F5) and try again."));
        return;
    }
    if (isProcessing) return;

    const allItems = document.querySelectorAll(SELECTORS.ARTIFACT_LIST);
    const allTitles = [];
    for (const item of allItems) {
        const titleEl = item.querySelector(SELECTORS.TITLE);
        if (titleEl) allTitles.push(titleEl.innerText.trim());
    }

    const config = await showConfigModal(allTitles);
    if (!config) return;

    startProcess(config.folderName, config.selectedTitles);
}

async function handleBriefingClick() {
    if (!chrome.runtime?.id) {
        alert(getMessage('alertExtensionDisconnected', undefined, "Extension disconnected!\n\nPlease refresh this page (F5) and try again."));
        return;
    }
    if (isProcessing) return;

    const allTitles = getAllArtifactTitles();
    const defaultFolder = sanitizeFilename(getNotebookTitle()) || 'NotebookLM-Briefing';
    const config = await showConfigModal(allTitles, {
        modalTitleKey: 'briefingModalTitle',
        modalTitleFallback: 'Create briefing portal',
        startBtnKey: 'briefingStartBtn',
        startBtnFallback: 'Create portal',
        previewLabelKey: 'briefingPreviewLabel',
        previewLabelFallback: 'Artifacts to include',
        folderPlaceholderKey: 'briefingFolderPlaceholder',
        folderPlaceholderFallback: 'Portal folder name...',
        folderHintFallback: 'Usa exactamente la misma carpeta destino donde ya están Audio, Video, Presentation e Infographic si quieres que Briefing los reutilice sin volver a descargarlos.',
        prefixLabelKey: 'briefingFilterLabel',
        prefixLabelFallback: 'Artifact prefix filter',
        prefixPlaceholderKey: 'briefingFilterPlaceholder',
        prefixPlaceholderFallback: 'Optional prefix to narrow the portal contents',
        prefixHintKey: 'briefingFilterHint',
        prefixHintFallback: 'Select the NotebookLM artifacts that should be downloaded and stitched into the portal.',
        defaultFolder,
        icon: 'dashboard_customize',
        iconColor: '#7c5cff',
        allowEmptySelection: true
    });
    if (!config) return;

    await startBriefingPortalProcess(config.folderName, config.selectedTitles);
}

async function handleExportClick() {
    if (!chrome.runtime?.id) {
        alert(getMessage('alertExtensionDisconnected', undefined, "Extension disconnected!\n\nPlease refresh this page (F5) and try again."));
        return;
    }

    if (isProcessing) return;

    const notebookTitle = getNotebookTitle();
    const savedNoteEntries = getSavedStudioNoteEntries();
    const exportConfig = await showDocumentExportModal(notebookTitle, savedNoteEntries);
    if (!exportConfig) return;

    isProcessing = true;
    stopRequested = false;

    try {
        if (exportConfig.scope === EXPORT_SCOPE_NOTEBOOK) {
            updateStatusUI(
                getMessage('exportNotebookStatusTitle', undefined, 'Exporting notebook'),
                false,
                getMessage('exportNotebookPreparing', undefined, 'Preparing conversation...')
            );

            const notebookExport = buildNotebookConversationExportPayload();
            await requestDocumentExportDownload(
                notebookExport.html,
                `${GENERATED_EXPORT_FOLDER}/${notebookExport.folderName}/${notebookExport.fileBaseName}.${exportConfig.format}`,
                exportConfig.format
            );

            showToast(`${getMessage('exportNotebookSuccess', undefined, 'Notebook exported as')} ${exportConfig.format.toUpperCase()}`);
            void recordSuccessfulReviewAction('notebook_export');
        } else {
            updateStatusUI(
                getMessage('exportNotesStatusTitle', undefined, 'Exporting saved notes'),
                false,
                getMessage('exportNotesCollecting', undefined, 'Collecting saved notes...')
            );

            const savedNotesExport = await buildSavedNotesExportPayload(exportConfig.noteIndices);
            await requestDocumentExportDownload(
                savedNotesExport.html,
                `${GENERATED_EXPORT_FOLDER}/${savedNotesExport.folderName}/${savedNotesExport.fileBaseName}.${exportConfig.format}`,
                exportConfig.format
            );

            showToast(`${getMessage('exportNotesSuccess', undefined, 'Saved notes exported as')} ${exportConfig.format.toUpperCase()}`);
            void recordSuccessfulReviewAction('saved_notes_export');
        }
    } catch (error) {
        console.error('[NBLM-EXPORT] Export failed:', error);
        const fallbackMessage = exportConfig.scope === EXPORT_SCOPE_NOTEBOOK
            ? getMessage('exportNotebookError', undefined, 'The notebook could not be exported.')
            : getMessage('exportNotesError', undefined, 'The saved notes could not be exported.');
        showToast(error?.message || fallbackMessage);
    } finally {
        updateStatusUI(null);
        isProcessing = false;
    }
}

async function startBriefingPortalProcess(folderName, selectedTitles) {
    isProcessing = true;
    stopRequested = false;

    try {
        const sourceEntries = getSourceEntries();
        const localeInfo = getUiLocaleInfo();
        const { downloadTitles, mindmapTargets } = splitSelectedArtifactTitlesForPortal(selectedTitles);
        let mindmapCollection = {
            totalCount: 0,
            successCount: 0,
            results: []
        };

        updateStatusUI(
            getMessage('briefingStatusCollecting', undefined, 'Collecting local NotebookLM assets'),
            true,
            getMessage('briefingStatusDownloading', undefined, 'Downloading selected artifacts...')
        );

        const artifactCollection = await collectArtifactsToFolder(folderName, downloadTitles, {
            downloadOnly: true,
            reuseExistingDownloads: true
        });
        const notebookPayload = buildNotebookConversationExportPayload();
        const notebookExport = await requestDocumentExportDownload(
            notebookPayload.html,
            `${folderName}/${BRIEFING_PORTAL_ASSETS_FOLDER}/notebook-briefing.html`,
            EXPORT_FORMAT_HTML
        );

        const savedNoteEntries = getSavedStudioNoteEntries();
        let savedNotesExport = null;
        if (savedNoteEntries.length > 0) {
            updateStatusUI(
                getMessage('briefingStatusCollecting', undefined, 'Collecting local NotebookLM assets'),
                true,
                getMessage('briefingStatusNotes', undefined, 'Exporting saved notes...')
            );

            const savedNotesPayload = await buildSavedNotesExportPayload(savedNoteEntries.map((entry) => entry.index));
            savedNotesExport = await requestDocumentExportDownload(
                savedNotesPayload.html,
                `${folderName}/${BRIEFING_PORTAL_ASSETS_FOLDER}/saved-notes.html`,
                EXPORT_FORMAT_HTML
            );
        }

        updateStatusUI(
            getMessage('briefingStatusBuilding', undefined, 'Building briefing portal'),
            true,
            getMessage('briefingStatusSourceDossier', undefined, 'Preparing source dossier...')
        );

        const sourceCatalogPayload = buildSourceCatalogExportPayload(sourceEntries, getNotebookTitle(), window.location.href.split('#')[0]);
        const sourceCatalogHtmlPath = `${folderName}/${BRIEFING_PORTAL_ASSETS_FOLDER}/sources-dossier.html`;
        const sourceCatalogDocPath = `${folderName}/${BRIEFING_PORTAL_ASSETS_FOLDER}/sources-dossier.doc`;
        const sourceCatalogPdfPath = `${folderName}/${BRIEFING_PORTAL_ASSETS_FOLDER}/sources-dossier.pdf`;

        await requestGeneratedFilesDownload([
            {
                filename: sourceCatalogHtmlPath,
                mimeType: 'text/html;charset=utf-8',
                content: sourceCatalogPayload.html
            }
        ]);
        await requestDocumentExportDownload(sourceCatalogPayload.html, sourceCatalogDocPath, EXPORT_FORMAT_DOC);
        await requestDocumentExportDownload(sourceCatalogPayload.html, sourceCatalogPdfPath, EXPORT_FORMAT_PDF);

        updateStatusUI(
            getMessage('briefingStatusBuilding', undefined, 'Building briefing portal'),
            true,
            getMessage('briefingStatusMindmapsFromJson', undefined, 'Building mindmaps from downloaded JSON...')
        );

        mindmapCollection = await collectMindmapPortalAssets(folderName, mindmapTargets);

        updateStatusUI(
            getMessage('briefingStatusBuilding', undefined, 'Building briefing portal'),
            true,
            getMessage('briefingStatusPortal', undefined, 'Creating portal pages...')
        );

        const manifest = buildBriefingPortalManifest({
            folderName,
            artifactCollection,
            mindmapCollection,
            notebookExport,
            savedNotesExport,
            sourceEntries,
            notebookTitle: getNotebookTitle(),
            notebookUrl: window.location.href.split('#')[0],
            localeInfo,
            sourceCatalog: {
                htmlFilename: sourceCatalogHtmlPath,
                docFilename: sourceCatalogDocPath,
                pdfFilename: sourceCatalogPdfPath,
                linkedSourceCount: sourceCatalogPayload.linkedSourceCount,
                activeSourceCount: sourceCatalogPayload.activeSourceCount
            }
        });

        const portalDownloads = await requestGeneratedFilesDownload([
            {
                filename: `${folderName}/index.html`,
                mimeType: 'text/html;charset=utf-8',
                content: buildBriefingPortalHtml(manifest)
            },
            {
                filename: `${folderName}/download-zip.html`,
                mimeType: 'text/html;charset=utf-8',
                content: buildBriefingZipLauncherHtml()
            },
            {
                filename: `${folderName}/briefing-manifest.json`,
                mimeType: 'application/json;charset=utf-8',
                content: JSON.stringify(manifest, null, 2)
            }
        ]);

        updateStatusUI(null);
        showToast(getMessage(
            'briefingSuccess',
            [String(manifest.assets.length)],
            `Briefing portal created (${manifest.assets.length} assets)`
        ));
        await showBriefingPortalResultModal({
            folderName,
            assetCount: manifest.assets.length,
            indexDownload: findGeneratedDownloadResult(portalDownloads, `${folderName}/index.html`),
            manifestDownload: findGeneratedDownloadResult(portalDownloads, `${folderName}/briefing-manifest.json`),
            zipLauncherDownload: findGeneratedDownloadResult(portalDownloads, `${folderName}/download-zip.html`)
        });
        void recordSuccessfulReviewAction('briefing_portal');
    } catch (error) {
        console.error('[NBLM-BRIEFING] Portal generation failed:', error);
        updateStatusUI(null);
        showToast(error?.message || getMessage('briefingError', undefined, 'The briefing portal could not be created.'));
    } finally {
        isProcessing = false;
    }
}

function showDocumentExportModal(notebookTitle, savedNoteEntries) {
    return new Promise((resolve) => {
        const existing = document.getElementById('nblm-config-overlay');
        if (existing) existing.remove();

        const i18n = (key, substitutions, fallback = key) => getMessage(key, substitutions, fallback);
        const overlay = document.createElement('div');
        overlay.id = 'nblm-config-overlay';
        overlay.className = 'nblm-modal-overlay';

        overlay.innerHTML = `
        <div class="nblm-modal nblm-modal-export">
            <div class="nblm-modal-header">
                <mat-icon class="mat-icon google-symbols nblm-export-modal-icon">save_alt</mat-icon>
                <h2>${escapeHtml(i18n('exportModalTitle', undefined, 'Export notebook content'))}</h2>
            </div>

            <div class="nblm-modal-body">
                <div class="nblm-export-section">
                    <label class="nblm-label">${escapeHtml(i18n('exportScopeLabel', undefined, 'What do you want to export?'))}</label>
                    <div id="nblm-export-scope-grid" class="nblm-export-grid">
                        <button type="button" class="nblm-export-choice is-active" data-export-scope="${EXPORT_SCOPE_NOTEBOOK}">
                            <span class="nblm-export-choice__title">${escapeHtml(i18n('exportScopeNotebook', undefined, 'Current notebook'))}</span>
                            <span class="nblm-export-choice__description">${escapeHtml(i18n('exportScopeNotebookHint', undefined, 'Exports the visible chat, summary, and conversation structure.'))}</span>
                        </button>
                        <button type="button" class="nblm-export-choice${savedNoteEntries.length === 0 ? ' is-disabled' : ''}" data-export-scope="${EXPORT_SCOPE_SAVED_NOTES}" ${savedNoteEntries.length === 0 ? 'disabled' : ''}>
                            <span class="nblm-export-choice__title">${escapeHtml(i18n('exportScopeNotes', undefined, 'Saved notes'))}</span>
                            <span class="nblm-export-choice__description">${escapeHtml(savedNoteEntries.length === 0
            ? i18n('exportNoSavedNotes', undefined, 'No saved notes are visible in Studio right now.')
            : i18n('exportScopeNotesHint', undefined, 'Collects the selected saved notes and merges them into one export.'))}</span>
                        </button>
                    </div>
                </div>

                <div class="nblm-export-section">
                    <label class="nblm-label">${escapeHtml(i18n('exportFormatLabel', undefined, 'Output format'))}</label>
                    <div id="nblm-export-format-grid" class="nblm-export-grid nblm-export-grid-formats">
                        <button type="button" class="nblm-export-choice is-active" data-export-format="${EXPORT_FORMAT_PDF}">
                            <span class="nblm-export-choice__title">${escapeHtml(i18n('exportFormatPdf', undefined, 'PDF'))}</span>
                            <span class="nblm-export-choice__description">${escapeHtml(i18n('exportFormatPdfHint', undefined, 'Best for printing, archiving, and sharing fixed layouts.'))}</span>
                        </button>
                        <button type="button" class="nblm-export-choice" data-export-format="${EXPORT_FORMAT_DOC}">
                            <span class="nblm-export-choice__title">${escapeHtml(i18n('exportFormatDoc', undefined, 'DOC'))}</span>
                            <span class="nblm-export-choice__description">${escapeHtml(i18n('exportFormatDocHint', undefined, 'Exports a Word-compatible document built from the generated HTML content.'))}</span>
                        </button>
                        <button type="button" class="nblm-export-choice" data-export-format="${EXPORT_FORMAT_HTML}">
                            <span class="nblm-export-choice__title">${escapeHtml(i18n('exportFormatHtml', undefined, 'HTML'))}</span>
                            <span class="nblm-export-choice__description">${escapeHtml(i18n('exportFormatHtmlHint', undefined, 'Creates a standalone briefing page with the visible summary, sources, Studio artifacts, and chat.'))}</span>
                        </button>
                    </div>
                </div>

                <div id="nblm-export-notes-section" class="nblm-export-section nblm-export-notes-section" hidden>
                    <div class="nblm-preview-header">
                        <div class="nblm-preview-header-left">
                            <span>${escapeHtml(i18n('exportNotesListLabel', undefined, 'Saved notes to include'))}</span>
                            <button id="nblm-export-toggle-all-notes" class="nblm-toggle-btn">${escapeHtml(i18n('selectAll', undefined, 'All'))}</button>
                        </div>
                        <span id="nblm-export-note-count" class="nblm-badge">0 / ${savedNoteEntries.length}</span>
                    </div>
                    <div id="nblm-export-notes-list" class="nblm-preview-list"></div>
                </div>

                ${buildPopupBlockerNoticeMarkup()}
                <div class="nblm-hint nblm-export-summary">
                    ${escapeHtml(i18n('exportModalHint', undefined, 'Generated exports are saved inside NotebookLM/Exports with the notebook title as folder name.'))}
                </div>
            </div>

            <div class="nblm-modal-footer">
                <button id="nblm-export-cancel-btn" class="nblm-btn nblm-btn-secondary">${escapeHtml(i18n('cancelBtn', undefined, 'Cancel'))}</button>
                <button id="nblm-export-start-btn" class="nblm-btn nblm-btn-primary">${escapeHtml(i18n('exportStartBtn', undefined, 'Export'))}</button>
            </div>
        </div>`;

        document.body.appendChild(overlay);
        enhanceModalWithSupportCard(overlay);

        let activeScope = EXPORT_SCOPE_NOTEBOOK;
        let activeFormat = EXPORT_FORMAT_PDF;
        const selectedNoteIndices = new Set(savedNoteEntries.map((entry) => entry.index));

        const scopeGrid = document.getElementById('nblm-export-scope-grid');
        const formatGrid = document.getElementById('nblm-export-format-grid');
        const notesSection = document.getElementById('nblm-export-notes-section');
        const notesList = document.getElementById('nblm-export-notes-list');
        const notesCount = document.getElementById('nblm-export-note-count');
        const toggleAllNotesButton = document.getElementById('nblm-export-toggle-all-notes');
        const cancelButton = document.getElementById('nblm-export-cancel-btn');
        const startButton = document.getElementById('nblm-export-start-btn');

        function updateChoiceState(container, attributeName, activeValue) {
            container.querySelectorAll('.nblm-export-choice').forEach((button) => {
                const value = button.getAttribute(attributeName);
                const isActive = value === activeValue;
                button.classList.toggle('is-active', isActive);
                button.setAttribute('aria-pressed', String(isActive));
            });
        }

        function renderNotesList() {
            notesSection.hidden = activeScope !== EXPORT_SCOPE_SAVED_NOTES;
            if (activeScope !== EXPORT_SCOPE_SAVED_NOTES) {
                return;
            }

            if (savedNoteEntries.length === 0) {
                notesList.innerHTML = `<div class="nblm-preview-empty">${escapeHtml(i18n('exportNoSavedNotes', undefined, 'No saved notes are visible in Studio right now.'))}</div>`;
                notesCount.textContent = `0 / 0`;
                startButton.disabled = true;
                return;
            }

            notesList.innerHTML = savedNoteEntries.map((entry, index) => {
                const checkboxId = `nblm-export-note-${index}`;
                const isChecked = selectedNoteIndices.has(entry.index) ? 'checked' : '';
                return `
                <label class="nblm-preview-item nblm-cb-row" for="${checkboxId}">
                    <input type="checkbox" id="${checkboxId}" class="nblm-cb" data-note-index="${entry.index}" ${isChecked} />
                    <span class="nblm-cb-label">${escapeHtml(entry.title)}</span>
                </label>`;
            }).join('');

            notesList.querySelectorAll('.nblm-cb').forEach((checkbox) => {
                checkbox.addEventListener('change', () => {
                    const noteIndex = Number(checkbox.dataset.noteIndex);
                    if (checkbox.checked) selectedNoteIndices.add(noteIndex);
                    else selectedNoteIndices.delete(noteIndex);
                    updateNoteSelectionState();
                });
            });

            updateNoteSelectionState();
        }

        function updateNoteSelectionState() {
            const selectedCount = selectedNoteIndices.size;
            notesCount.textContent = `${selectedCount} / ${savedNoteEntries.length}`;
            notesCount.className = selectedCount > 0 ? 'nblm-badge nblm-badge-ok' : 'nblm-badge nblm-badge-empty';
            toggleAllNotesButton.textContent = selectedCount === savedNoteEntries.length
                ? i18n('selectNone', undefined, 'None')
                : i18n('selectAll', undefined, 'All');
            updateActionButtonState();
        }

        function updateActionButtonState() {
            if (activeScope === EXPORT_SCOPE_SAVED_NOTES) {
                startButton.disabled = selectedNoteIndices.size === 0;
                startButton.textContent = `${i18n('exportStartBtn', undefined, 'Export')} (${selectedNoteIndices.size})`;
                return;
            }

            startButton.disabled = false;
            startButton.textContent = `${i18n('exportStartBtn', undefined, 'Export')} ${activeFormat.toUpperCase()}`;
        }

        scopeGrid.querySelectorAll('.nblm-export-choice').forEach((button) => {
            button.addEventListener('click', () => {
                if (button.disabled) return;
                activeScope = button.getAttribute('data-export-scope') || EXPORT_SCOPE_NOTEBOOK;
                updateChoiceState(scopeGrid, 'data-export-scope', activeScope);
                renderNotesList();
                updateActionButtonState();
            });
        });

        formatGrid.querySelectorAll('.nblm-export-choice').forEach((button) => {
            button.addEventListener('click', () => {
                activeFormat = button.getAttribute('data-export-format') || EXPORT_FORMAT_PDF;
                updateChoiceState(formatGrid, 'data-export-format', activeFormat);
                updateActionButtonState();
            });
        });

        toggleAllNotesButton.onclick = () => {
            if (selectedNoteIndices.size === savedNoteEntries.length) {
                selectedNoteIndices.clear();
            } else {
                savedNoteEntries.forEach((entry) => selectedNoteIndices.add(entry.index));
            }
            renderNotesList();
        };

        updateChoiceState(scopeGrid, 'data-export-scope', activeScope);
        updateChoiceState(formatGrid, 'data-export-format', activeFormat);
        renderNotesList();
        updateActionButtonState();

        function cleanup() {
            overlay.remove();
            document.removeEventListener('keydown', handleEscape, true);
        }

        function handleEscape(event) {
            if (event.key === 'Escape') {
                cleanup();
                resolve(null);
            }
        }

        cancelButton.onclick = () => {
            cleanup();
            resolve(null);
        };

        startButton.onclick = () => {
            if (activeScope === EXPORT_SCOPE_SAVED_NOTES && selectedNoteIndices.size === 0) return;
            cleanup();
            resolve({
                scope: activeScope,
                format: activeFormat,
                noteIndices: Array.from(selectedNoteIndices).sort((left, right) => left - right),
                notebookTitle
            });
        };

        overlay.onclick = (event) => {
            if (event.target === overlay) {
                cleanup();
                resolve(null);
            }
        };

        document.addEventListener('keydown', handleEscape, true);
    });
}

function getNotebookTitle() {
    const titleElement = document.querySelector('h1.notebook-title');
    if (titleElement?.innerText?.trim()) {
        return titleElement.innerText.trim();
    }

    const cleanDocumentTitle = String(document.title || '')
        .replace(/\s*-\s*NotebookLM\s*$/i, '')
        .trim();
    return cleanDocumentTitle || getMessage('exportNotebookFallbackTitle', undefined, 'NotebookLM notebook');
}

function getSavedStudioNoteEntries() {
    return getSavedStudioNoteItems().map((noteElement, index) => ({
        index,
        title: extractArtifactTitle(noteElement) || getMessage('exportUntitledNote', undefined, 'Untitled note')
    }));
}

function getSavedStudioNoteItems(root = document) {
    return Array.from(root.querySelectorAll(SELECTORS.NOTE_LIST)).filter(isSavedStudioNoteItem);
}

function isSavedStudioNoteItem(noteElement) {
    return getArtifactIconName(noteElement) === normalizeText(SAVED_NOTE_ICON_NAME);
}

function extractArtifactTitle(item) {
    return item?.querySelector?.(SELECTORS.TITLE)?.innerText?.trim?.() || '';
}

function isSavedNoteExportReady() {
    const studioPanel = document.querySelector(SELECTORS.STUDIO_PANEL);
    return Boolean(studioPanel && getSavedStudioNoteItems().length > 0);
}

function openSavedStudioNoteByIndex(noteIndex) {
    const noteItems = getSavedStudioNoteItems();
    const noteItem = noteItems[noteIndex];
    if (!noteItem) return false;

    const openButton = noteItem.querySelector(SELECTORS.ARTIFACT_OPEN_BUTTON)
        || noteItem.querySelector('.artifact-item-button button')
        || noteItem.querySelector('.artifact-primary-content')
        || noteItem;
    openButton.scrollIntoView({ behavior: 'auto', block: 'center' });
    openButton.click();
    return true;
}

function isSavedStudioNoteEditorReady() {
    const noteForm = document.querySelector(SELECTORS.NOTE_EDITOR_FORM);
    return Boolean(noteForm && isElementVisible(noteForm));
}

function extractSavedStudioNoteExportData() {
    const noteForm = document.querySelector(SELECTORS.NOTE_EDITOR_FORM);
    if (!noteForm) return null;

    const noteTitle = document.querySelector(SELECTORS.NOTE_TITLE_INPUT)?.value?.trim() || getMessage('exportUntitledNote', undefined, 'Untitled note');
    const exportSource = noteForm.querySelector('labs-tailwind-doc-viewer') || noteForm;
    const clonedSource = exportSource.cloneNode(true);

    syncClonedFormValues(exportSource, clonedSource);
    stripFrameworkAttributes(clonedSource);
    removeUnwantedExportNodes(clonedSource, [
        '.note-title-container',
        '[aria-label="Delete note"]',
        '.message-actions',
        'button',
        'mat-icon'
    ]);

    return {
        title: noteTitle,
        html: clonedSource.innerHTML.trim()
    };
}

function returnToSavedStudioLibrary() {
    const backButton = document.querySelector('note-editor .panel-header-clickable') || document.querySelector('.panel-header-clickable');
    if (!backButton) return false;
    backButton.click();
    return true;
}

async function buildSavedNotesExportPayload(noteIndices) {
    const response = await chrome.runtime.sendMessage({
        action: 'collectSavedNoteExports',
        sourceUrl: window.location.href,
        noteIndices
    });

    if (response?.error) {
        throw new Error(response.error);
    }

    const noteDocuments = Array.isArray(response?.notes) ? response.notes.filter((note) => note?.html) : [];
    if (noteDocuments.length === 0) {
        throw new Error(getMessage('exportNotesEmpty', undefined, 'No saved notes could be extracted.'));
    }

    const notebookTitle = getNotebookTitle();
    const safeNotebookTitle = sanitizeFilename(notebookTitle) || 'NotebookLM';
    const fileBaseName = noteDocuments.length === 1
        ? sanitizeFilename(noteDocuments[0].title) || `${safeNotebookTitle}-note`
        : `${safeNotebookTitle}-saved-notes`;

    const notesMarkup = noteDocuments.map((noteDocument) => `
        <section class="nblm-export-note-card">
            <header class="nblm-export-note-card__header">
                <h2>${escapeHtml(noteDocument.title || getMessage('exportUntitledNote', undefined, 'Untitled note'))}</h2>
            </header>
            <div class="nblm-export-note-card__body">${noteDocument.html}</div>
        </section>
    `).join('');

    return {
        folderName: safeNotebookTitle,
        fileBaseName,
        html: buildExportDocumentHtml({
            title: notebookTitle,
            subtitle: getMessage('exportNotesDocumentSubtitle', undefined, 'Saved notes export'),
            summaryHtml: '',
            bodyHtml: notesMarkup
        })
    };
}

function buildNotebookConversationExportPayload() {
    const chatContent = document.querySelector(SELECTORS.CHAT_PANEL_CONTENT);
    if (!chatContent) {
        throw new Error(getMessage('exportNotebookUnavailable', undefined, 'The notebook conversation panel is not visible.'));
    }

    const notebookTitle = getNotebookTitle();
    const safeNotebookTitle = sanitizeFilename(notebookTitle) || 'NotebookLM';
    const summaryHtml = cloneElementHtml(document.querySelector('.summary-content'));
    const conversationBlocks = extractNotebookConversationBlocks(chatContent);
    const sourceEntries = getSourceEntries();
    const artifactEntries = getNotebookBriefingArtifactEntries();
    const savedNoteEntries = getSavedStudioNoteEntries();

    if (conversationBlocks.length === 0 && !summaryHtml) {
        throw new Error(getMessage('exportNotebookEmpty', undefined, 'No visible notebook content could be exported.'));
    }

    const bodyHtml = buildNotebookBriefingBody({
        notebookUrl: window.location.href.split('#')[0],
        summaryAvailable: Boolean(summaryHtml),
        sourceEntries,
        artifactEntries,
        savedNoteEntries,
        conversationBlocks
    });

    return {
        folderName: safeNotebookTitle,
        fileBaseName: `${safeNotebookTitle}-briefing`,
        html: buildExportDocumentHtml({
            title: notebookTitle,
            subtitle: getMessage('exportNotebookBriefingSubtitle', undefined, 'Notebook briefing export'),
            summaryHtml,
            bodyHtml
        })
    };
}

function buildSourceCatalogExportPayload(sourceEntries, notebookTitle, notebookUrl = '') {
    const safeNotebookTitle = sanitizeFilename(notebookTitle) || 'NotebookLM';
    const linkedSourceCount = sourceEntries.filter((entry) => Boolean(entry.url)).length;
    const activeSourceCount = sourceEntries.filter((entry) => entry.isChecked).length;

    const summaryHtml = `
    <section class="nblm-export-overview-card">
        <div class="nblm-export-overview-copy">
            <div class="nblm-export-overview-eyebrow">${escapeHtml(getMessage('sourceDossierTitle', undefined, 'Source dossier'))}</div>
            <p class="nblm-export-overview-text">${escapeHtml(getMessage('sourceDossierIntro', undefined, 'Ordered export of visible NotebookLM sources, including status, type, date hints, and every direct URL the page exposed at export time.'))}</p>
            <div class="nblm-export-anchor-row">
                <a class="nblm-export-anchor" href="#source-catalog-list">${escapeHtml(getMessage('exportSectionSources', undefined, 'Sources'))}</a>
                <a class="nblm-export-anchor" href="#source-catalog-links">${escapeHtml(getMessage('sourceDossierDirectLinks', undefined, 'Direct links'))}</a>
            </div>
            ${notebookUrl
            ? `<a class="nblm-export-link-btn" href="${escapeHtml(notebookUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('exportOpenNotebook', undefined, 'Open notebook in NotebookLM'))}</a>`
            : ''}
        </div>
        <div class="nblm-export-metric-grid">
            ${[
            { value: sourceEntries.length, label: getMessage('exportMetricSources', undefined, 'Visible sources') },
            { value: activeSourceCount, label: getMessage('exportMetricSourcesIncluded', undefined, 'Sources in use') },
            { value: linkedSourceCount, label: getMessage('sourceDossierDetectedLinks', undefined, 'Detected links') },
            { value: sourceEntries.length - linkedSourceCount, label: getMessage('sourceDossierWithoutDirectUrl', undefined, 'Without direct URL') }
        ].map(renderNotebookMetricCard).join('')}
        </div>
    </section>`;

    const sourceCardsHtml = sourceEntries.length > 0
        ? `<div class="nblm-export-list-grid">${sourceEntries.map(renderSourceCatalogDocumentCard).join('')}</div>`
        : `<div class="nblm-export-empty-state">${escapeHtml(getMessage('exportNoSources', undefined, 'No visible sources were detected in the notebook.'))}</div>`;

    const linkedSources = sourceEntries.filter((entry) => entry.url);
    const linksHtml = linkedSources.length > 0
        ? `<div class="nblm-export-list-grid">${linkedSources.map(renderSourceCatalogLinkCard).join('')}</div>`
        : `<div class="nblm-export-empty-state">${escapeHtml(getMessage('sourceDossierNoLinks', undefined, 'No direct source links were exposed by the current NotebookLM view.'))}</div>`;

    const bodyHtml = `
    <section class="nblm-export-section-card" id="source-catalog-list">
        <div class="nblm-export-section-head">
            <div>
                <h2>${escapeHtml(getMessage('exportSectionSources', undefined, 'Sources'))}</h2>
                <p>${escapeHtml(getMessage('sourceDossierListHint', undefined, 'Readable source inventory with title, type, status, date hints, and origin host.'))}</p>
            </div>
            <span class="nblm-export-count-badge">${sourceEntries.length}</span>
        </div>
        ${sourceCardsHtml}
    </section>
    <section class="nblm-export-section-card" id="source-catalog-links">
        <div class="nblm-export-section-head">
            <div>
                <h2>${escapeHtml(getMessage('sourceDossierDirectLinks', undefined, 'Direct links'))}</h2>
                <p>${escapeHtml(getMessage('sourceDossierLinksHint', undefined, 'When NotebookLM exposes a source URL, it is listed here so you can open it again outside the notebook.'))}</p>
            </div>
            <span class="nblm-export-count-badge">${linkedSources.length}</span>
        </div>
        ${linksHtml}
    </section>`;

    return {
        folderName: safeNotebookTitle,
        fileBaseName: `${safeNotebookTitle}-sources`,
        linkedSourceCount,
        activeSourceCount,
        html: buildExportDocumentHtml({
            title: notebookTitle,
            subtitle: getMessage('sourceDossierSubtitle', undefined, 'NotebookLM source dossier'),
            summaryHtml,
            bodyHtml
        })
    };
}

function renderSourceCatalogDocumentCard(entry) {
    const includedLabel = entry.isChecked
        ? getMessage('exportSourceIncluded', undefined, 'Included')
        : getMessage('exportSourceExcluded', undefined, 'Excluded');

    return `
    <article class="nblm-export-mini-card">
        <div class="nblm-export-mini-card__meta">
            <span class="nblm-export-pill">${escapeHtml(entry.typeLabel)}</span>
            <span class="nblm-export-pill ${entry.isChecked ? 'is-active' : 'is-muted'}">${escapeHtml(includedLabel)}</span>
            ${entry.dateLabel ? `<span class="nblm-export-pill is-muted">${escapeHtml(entry.dateLabel)}</span>` : ''}
        </div>
        <h3>${escapeHtml(entry.title)}</h3>
        ${entry.hostLabel ? `<p>${escapeHtml(entry.hostLabel)}</p>` : ''}
        ${entry.url ? `<a class="nblm-export-link-btn" href="${escapeHtml(entry.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('sourceDossierOpenSourceLink', undefined, 'Open source link'))}</a>` : `<p>${escapeHtml(getMessage('sourceDossierNoDirectUrlCard', undefined, 'No direct URL detected in the visible NotebookLM source card.'))}</p>`}
    </article>`;
}

function renderSourceCatalogLinkCard(entry) {
    return `
    <article class="nblm-export-mini-card">
        <div class="nblm-export-mini-card__meta">
            <span class="nblm-export-pill">${escapeHtml(entry.typeLabel)}</span>
            ${entry.hostLabel ? `<span class="nblm-export-pill is-muted">${escapeHtml(entry.hostLabel)}</span>` : ''}
        </div>
        <h3>${escapeHtml(entry.title)}</h3>
        <p>${escapeHtml(entry.url)}</p>
        <a class="nblm-export-link-btn" href="${escapeHtml(entry.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('sourceDossierOpenSourceLink', undefined, 'Open source link'))}</a>
    </article>`;
}

function getNotebookBriefingArtifactEntries() {
    return Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_LIST))
        .map((item, index) => {
            if (isSavedStudioNoteItem(item)) return null;

            const title = extractArtifactTitle(item);
            if (!title) return null;

            const type = getArtifactType(item) || getMessage('exportArtifactOtherType', undefined, 'Other');
            const rawDetails = item.querySelector('.artifact-details')?.innerText?.trim?.() || '';
            const details = rawDetails && normalizeText(rawDetails) !== normalizeText(title)
                ? rawDetails
                : '';

            return {
                id: `artifact-${index}`,
                title,
                type,
                details
            };
        })
        .filter(Boolean);
}

function buildNotebookBriefingBody({
    notebookUrl,
    summaryAvailable,
    sourceEntries,
    artifactEntries,
    savedNoteEntries,
    conversationBlocks
}) {
    const questionCount = conversationBlocks.filter((block) => block.type === 'user').length;
    const answerCount = conversationBlocks.filter((block) => block.type === 'assistant').length;
    const includedSourceCount = sourceEntries.filter((entry) => entry.isChecked).length;

    const navigationLinks = [];
    if (summaryAvailable) {
        navigationLinks.push({
            href: '#summary',
            label: getMessage('exportSummaryLabel', undefined, 'Summary')
        });
    }
    navigationLinks.push(
        { href: '#sources', label: getMessage('exportSectionSources', undefined, 'Sources') },
        { href: '#artifacts', label: getMessage('exportSectionArtifacts', undefined, 'Studio artifacts') },
        { href: '#notes', label: getMessage('exportSectionNotes', undefined, 'Saved notes') },
        { href: '#conversation', label: getMessage('exportSectionConversation', undefined, 'Conversation') }
    );

    const overviewHtml = `
    <section class="nblm-export-overview-card">
        <div class="nblm-export-overview-copy">
            <div class="nblm-export-overview-eyebrow">${escapeHtml(getMessage('exportBriefingEyebrow', undefined, 'NotebookLM briefing'))}</div>
            <p class="nblm-export-overview-text">${escapeHtml(getMessage('exportBriefingIntro', undefined, 'Snapshot of the visible notebook at export time. The page reuses NotebookLM outputs instead of rebuilding the research outside the notebook.'))}</p>
            <div class="nblm-export-anchor-row">
                ${navigationLinks.map((link) => `<a class="nblm-export-anchor" href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`).join('')}
            </div>
            ${notebookUrl
            ? `<a class="nblm-export-link-btn" href="${escapeHtml(notebookUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('exportOpenNotebook', undefined, 'Open notebook in NotebookLM'))}</a>`
            : ''}
        </div>
        <div class="nblm-export-metric-grid">
            ${[
            { value: sourceEntries.length, label: getMessage('exportMetricSources', undefined, 'Visible sources') },
            { value: includedSourceCount, label: getMessage('exportMetricSourcesIncluded', undefined, 'Sources in use') },
            { value: artifactEntries.length, label: getMessage('exportMetricArtifacts', undefined, 'Studio artifacts') },
            { value: savedNoteEntries.length, label: getMessage('exportMetricNotes', undefined, 'Saved notes') },
            { value: questionCount, label: getMessage('exportMetricQuestions', undefined, 'Questions') },
            { value: answerCount, label: getMessage('exportMetricAnswers', undefined, 'Answers') }
        ].map(renderNotebookMetricCard).join('')}
        </div>
    </section>`;

    const sourcesHtml = `
    <section class="nblm-export-section-card" id="sources">
        <div class="nblm-export-section-head">
            <div>
                <h2>${escapeHtml(getMessage('exportSectionSources', undefined, 'Sources'))}</h2>
                <p>${escapeHtml(getMessage('exportSectionSourcesHint', undefined, 'Visible source panel snapshot, including whether each source was active when the briefing was exported.'))}</p>
            </div>
            <span class="nblm-export-count-badge">${sourceEntries.length}</span>
        </div>
        ${sourceEntries.length > 0
            ? `<div class="nblm-export-list-grid">${sourceEntries.map(renderNotebookSourceCard).join('')}</div>`
            : `<div class="nblm-export-empty-state">${escapeHtml(getMessage('exportNoSources', undefined, 'No visible sources were detected in the notebook.'))}</div>`}
    </section>`;

    const artifactsHtml = `
    <section class="nblm-export-section-card" id="artifacts">
        <div class="nblm-export-section-head">
            <div>
                <h2>${escapeHtml(getMessage('exportSectionArtifacts', undefined, 'Studio artifacts'))}</h2>
                <p>${escapeHtml(getMessage('exportSectionArtifactsHint', undefined, 'Artifacts already generated inside NotebookLM Studio, kept as a catalog so you do not need to duplicate the workflow elsewhere.'))}</p>
            </div>
            <span class="nblm-export-count-badge">${artifactEntries.length}</span>
        </div>
        ${artifactEntries.length > 0
            ? `<div class="nblm-export-list-grid">${artifactEntries.map(renderNotebookArtifactCard).join('')}</div>`
            : `<div class="nblm-export-empty-state">${escapeHtml(getMessage('exportNoArtifacts', undefined, 'No Studio artifacts were detected in the current notebook view.'))}</div>`}
    </section>`;

    const notesHtml = `
    <section class="nblm-export-section-card" id="notes">
        <div class="nblm-export-section-head">
            <div>
                <h2>${escapeHtml(getMessage('exportSectionNotes', undefined, 'Saved notes'))}</h2>
                <p>${escapeHtml(getMessage('exportSectionNotesHint', undefined, 'Saved notes are useful as the curated layer between the exploratory chat and the final briefing artifacts.'))}</p>
            </div>
            <span class="nblm-export-count-badge">${savedNoteEntries.length}</span>
        </div>
        ${savedNoteEntries.length > 0
            ? `<div class="nblm-export-list-grid">${savedNoteEntries.map(renderNotebookSavedNoteCard).join('')}</div>`
            : `<div class="nblm-export-empty-state">${escapeHtml(getMessage('exportNoNotes', undefined, 'No saved notes are visible in Studio right now.'))}</div>`}
    </section>`;

    const conversationHtml = `
    <section class="nblm-export-section-card" id="conversation">
        <div class="nblm-export-section-head">
            <div>
                <h2>${escapeHtml(getMessage('exportSectionConversation', undefined, 'Conversation'))}</h2>
                <p>${escapeHtml(getMessage('exportSectionConversationHint', undefined, 'Visible chat transcript captured at export time, preserving the working exchange with NotebookLM.'))}</p>
            </div>
            <span class="nblm-export-count-badge">${questionCount + answerCount}</span>
        </div>
        <div class="nblm-export-conversation-stack">
            ${conversationBlocks.length > 0
            ? conversationBlocks.map(renderNotebookConversationBlock).join('')
            : `<div class="nblm-export-empty-state">${escapeHtml(getMessage('exportNotebookEmpty', undefined, 'No visible notebook content could be exported.'))}</div>`}
        </div>
    </section>`;

    return [overviewHtml, sourcesHtml, artifactsHtml, notesHtml, conversationHtml].join('');
}

function renderNotebookMetricCard(metric) {
    return `
    <article class="nblm-export-metric-card">
        <div class="nblm-export-metric-card__value">${escapeHtml(String(metric.value))}</div>
        <div class="nblm-export-metric-card__label">${escapeHtml(metric.label)}</div>
    </article>`;
}

function renderNotebookSourceCard(entry) {
    const includedLabel = entry.isChecked
        ? getMessage('exportSourceIncluded', undefined, 'Included')
        : getMessage('exportSourceExcluded', undefined, 'Excluded');

    return `
    <article class="nblm-export-mini-card">
        <div class="nblm-export-mini-card__meta">
            <span class="nblm-export-pill">${escapeHtml(entry.typeLabel)}</span>
            <span class="nblm-export-pill ${entry.isChecked ? 'is-active' : 'is-muted'}">${escapeHtml(includedLabel)}</span>
        </div>
        <h3>${escapeHtml(entry.title)}</h3>
    </article>`;
}

function renderNotebookArtifactCard(entry) {
    return `
    <article class="nblm-export-mini-card">
        <div class="nblm-export-mini-card__meta">
            <span class="nblm-export-pill">${escapeHtml(entry.type)}</span>
        </div>
        <h3>${escapeHtml(entry.title)}</h3>
        ${entry.details ? `<p>${escapeHtml(entry.details)}</p>` : ''}
    </article>`;
}

function renderNotebookSavedNoteCard(entry) {
    return `
    <article class="nblm-export-mini-card">
        <div class="nblm-export-mini-card__meta">
            <span class="nblm-export-pill">${escapeHtml(getMessage('exportScopeNotes', undefined, 'Saved notes'))}</span>
        </div>
        <h3>${escapeHtml(entry.title)}</h3>
    </article>`;
}

function extractNotebookConversationBlocks(chatContent) {
    const clonedChat = chatContent.cloneNode(true);
    stripFrameworkAttributes(clonedChat);
    removeUnwantedExportNodes(clonedChat, [
        'button',
        'mat-icon',
        'xap-emoji-picker',
        'follow-up',
        '.citation-marker',
        '.suggestions-container',
        '.message-actions',
        '.chat-panel-empty-state-action-bar',
        '.notebooklm-action-wrapper'
    ]);

    const blocks = [];
    for (const child of Array.from(clonedChat.children)) {
        if (child.classList.contains('date-separator')) {
            blocks.push({
                type: 'date',
                html: child.innerHTML.trim()
            });
            continue;
        }

        if (!child.classList.contains('chat-message-pair')) continue;

        const userContent = child.querySelector('.from-user-container .from-user-message-card-content .message-text-content');
        const assistantContent = child.querySelector('.to-user-container .to-user-message-card-content .message-text-content');

        if (userContent) {
            blocks.push({
                type: 'user',
                html: userContent.innerHTML.trim()
            });
        }

        if (assistantContent) {
            blocks.push({
                type: 'assistant',
                html: assistantContent.innerHTML.trim()
            });
        }
    }

    return blocks;
}

function renderNotebookConversationBlock(block) {
    if (block.type === 'date') {
        return `
        <div class="nblm-export-date-separator">
            <span>${block.html}</span>
        </div>`;
    }

    const label = block.type === 'user'
        ? getMessage('exportSpeakerUser', undefined, 'You')
        : getMessage('exportSpeakerAssistant', undefined, 'NotebookLM');
    const toneClass = block.type === 'user' ? 'is-user' : 'is-assistant';

    return `
    <article class="nblm-export-message ${toneClass}">
        <header class="nblm-export-message__header">${escapeHtml(label)}</header>
        <div class="nblm-export-message__body">${block.html}</div>
    </article>`;
}

function buildExportDocumentHtml({ title, subtitle, summaryHtml, bodyHtml }) {
    const exportedAtLabel = `${getMessage('exportGeneratedAt', undefined, 'Exported on')} ${new Date().toLocaleString()}`;
    const summarySection = summaryHtml
        ? `
        <section class="nblm-export-summary-card" id="summary">
            <header>
                <span>${escapeHtml(getMessage('exportSummaryLabel', undefined, 'Summary'))}</span>
            </header>
            <div class="nblm-export-summary-card__body">${summaryHtml}</div>
        </section>`
        : '';

    return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>${escapeHtml(title)}</title>
    <style>${buildExportDocumentStyles()}</style>
</head>
<body class="nblm-export-document">
    <main class="nblm-export-shell">
        <header class="nblm-export-shell__header">
            <div class="nblm-export-shell__eyebrow">NBLM Toolkit for NotebookLM</div>
            <h1>${escapeHtml(title)}</h1>
            <div class="nblm-export-shell__subtitle">${escapeHtml(subtitle)}</div>
            <div class="nblm-export-shell__meta">${escapeHtml(exportedAtLabel)}</div>
        </header>
        ${summarySection}
        <section class="nblm-export-content">
            ${bodyHtml}
        </section>
    </main>
</body>
</html>`;
}

function buildExportDocumentStyles() {
    return `
body.nblm-export-document {
  margin: 0;
  background:
    radial-gradient(circle at top, rgba(255, 225, 129, 0.35), transparent 34%),
    linear-gradient(180deg, #f8f4eb 0%, #eef3fb 100%);
  color: #162137;
  font-family: "Segoe UI", Arial, sans-serif;
}

.nblm-export-shell {
  max-width: 1040px;
  margin: 0 auto;
  padding: 40px 42px 56px;
}

.nblm-export-shell__header {
  background: linear-gradient(135deg, #fff7da 0%, #fff3cb 42%, #e9f0ff 100%);
  border: 1px solid #e4d08d;
  border-radius: 28px;
  padding: 30px 32px;
  margin-bottom: 22px;
  box-shadow: 0 18px 46px rgba(16, 32, 61, 0.08);
}

.nblm-export-shell__eyebrow {
  display: inline-block;
  margin-bottom: 14px;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(255, 221, 0, 0.18);
  color: #7a5200;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.nblm-export-shell__header h1 {
  margin: 0 0 10px;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 38px;
  line-height: 1.15;
}

.nblm-export-shell__subtitle,
.nblm-export-shell__meta {
  color: #4b5b76;
  font-size: 14px;
}

.nblm-export-shell__meta {
  margin-top: 8px;
}

.nblm-export-content {
  display: grid;
  gap: 18px;
}

.nblm-export-overview-card,
.nblm-export-section-card,
.nblm-export-summary-card,
.nblm-export-note-card,
.nblm-export-message {
  background: #ffffff;
  border: 1px solid #dde4ef;
  border-radius: 20px;
  box-shadow: 0 10px 28px rgba(16, 32, 61, 0.07);
}

.nblm-export-overview-card {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(320px, 0.9fr);
  gap: 22px;
  padding: 24px;
}

.nblm-export-overview-eyebrow {
  display: inline-block;
  margin-bottom: 12px;
  padding: 7px 12px;
  border-radius: 999px;
  background: #eef3ff;
  color: #294f86;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.nblm-export-overview-text {
  margin: 0 0 18px;
  color: #41516c;
  font-size: 15px;
}

.nblm-export-anchor-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 18px;
}

.nblm-export-anchor,
.nblm-export-link-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  text-decoration: none;
  font-weight: 600;
}

.nblm-export-anchor {
  background: #f2f5fb;
  color: #31537d;
}

.nblm-export-link-btn {
  background: #173662;
  color: #ffffff;
  width: fit-content;
  white-space: normal;
  text-align: left;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.nblm-export-metric-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.nblm-export-metric-card {
  min-height: 104px;
  padding: 16px 18px;
  border-radius: 18px;
  background: linear-gradient(180deg, #fbfdff 0%, #eef4ff 100%);
  border: 1px solid #dbe5f2;
}

.nblm-export-metric-card__value {
  margin-bottom: 8px;
  color: #173662;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 30px;
  font-weight: 700;
  line-height: 1;
}

.nblm-export-metric-card__label {
  color: #52627b;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
}

.nblm-export-summary-card {
  margin-bottom: 24px;
  overflow: hidden;
}

.nblm-export-summary-card header {
  padding: 14px 18px;
  background: #d8e9ff;
  color: #20426c;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.nblm-export-summary-card__body {
  padding: 18px 20px 20px;
}

.nblm-export-section-card {
  padding: 22px;
}

.nblm-export-section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.nblm-export-section-head h2 {
  margin: 0 0 8px;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 28px;
  line-height: 1.15;
}

.nblm-export-section-head p {
  margin: 0;
  color: #53637c;
}

.nblm-export-count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 999px;
  background: #edf3ff;
  color: #21426b;
  font-size: 13px;
  font-weight: 700;
}

.nblm-export-list-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
}

.nblm-export-mini-card {
  min-width: 0;
  padding: 16px 16px 18px;
  border-radius: 18px;
  background: #f9fbff;
  border: 1px solid #dde7f4;
}

.nblm-export-mini-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.nblm-export-pill {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  background: #edf3ff;
  color: #28496f;
  font-size: 12px;
  font-weight: 700;
}

.nblm-export-pill.is-active {
  background: #e6f4ea;
  color: #19683a;
}

.nblm-export-pill.is-muted {
  background: #eef2f7;
  color: #5c697b;
}

.nblm-export-mini-card h3 {
  margin: 0;
  font-size: 17px;
  line-height: 1.45;
  word-break: break-word;
}

.nblm-export-mini-card p {
  margin: 10px 0 0;
  color: #5b6981;
  font-size: 14px;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.nblm-export-empty-state {
  padding: 18px;
  border-radius: 18px;
  background: #f5f7fb;
  color: #5b6981;
  border: 1px dashed #ccd8e7;
}

.nblm-export-conversation-stack {
  display: grid;
  gap: 18px;
}

.nblm-export-message {
  padding: 18px 20px 20px;
}

.nblm-export-message__header {
  margin-bottom: 12px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.nblm-export-message.is-user .nblm-export-message__header {
  color: #0d652d;
}

.nblm-export-message.is-assistant .nblm-export-message__header {
  color: #355b8c;
}

.nblm-export-date-separator {
  display: flex;
  justify-content: center;
  margin: 4px 0;
}

.nblm-export-date-separator span {
  display: inline-flex;
  padding: 8px 14px;
  border-radius: 999px;
  background: #eef2f7;
  color: #516073;
  font-size: 12px;
  font-weight: 700;
}

.nblm-export-note-card {
  overflow: hidden;
}

.nblm-export-note-card__header {
  padding: 16px 20px 0;
}

.nblm-export-note-card__header h2 {
  margin: 0;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 24px;
}

.nblm-export-note-card__body {
  padding: 16px 20px 22px;
}

.nblm-export-document p,
.nblm-export-document li {
  line-height: 1.7;
}

.nblm-export-document ul,
.nblm-export-document ol {
  padding-left: 24px;
}

.nblm-export-document table {
  width: 100%;
  border-collapse: collapse;
}

.nblm-export-document th,
.nblm-export-document td {
  border: 1px solid #d6deea;
  padding: 10px 12px;
  text-align: left;
  vertical-align: top;
}

.nblm-export-document th {
  background: #f2f6fc;
  color: #173662;
}

.nblm-export-document img {
  max-width: 100%;
}

.nblm-export-document labs-tailwind-doc-viewer,
.nblm-export-document element-list-renderer,
.nblm-export-document labs-tailwind-structural-element-view-v2,
.nblm-export-document report-viewer,
.nblm-export-document table-viewer {
  display: block;
}

.nblm-export-document .paragraph {
  margin: 0 0 16px;
  color: #273852;
  font-size: 16px;
  line-height: 1.75;
}

.nblm-export-document .table-paragraph {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
}

.nblm-export-document .paragraph.heading1 {
  margin: 0 0 18px;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
  color: #10213a;
}

.nblm-export-document .paragraph.heading2,
.nblm-export-document .paragraph.heading3 {
  margin: 28px 0 14px;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  color: #173662;
}

.nblm-export-document .paragraph.blockquote {
  margin: 22px 0;
  padding: 18px 20px;
  border-left: 4px solid #d4a63f;
  border-radius: 14px;
  background: #fff8e7;
  color: #654f18;
  font-style: italic;
}

.nblm-export-document li.paragraph {
  margin-bottom: 10px;
}

@media (max-width: 860px) {
  .nblm-export-shell {
    padding: 22px 18px 34px;
  }

  .nblm-export-overview-card {
    grid-template-columns: 1fr;
  }

  .nblm-export-metric-grid,
  .nblm-export-list-grid {
    grid-template-columns: 1fr;
  }

  .nblm-export-section-head {
    flex-direction: column;
  }
}
`;
}

async function requestDocumentExportDownload(htmlContent, filename, format) {
    const response = await chrome.runtime.sendMessage({
        action: 'exportGeneratedDocument',
        htmlContent,
        filename,
        format
    });

    if (response?.error) {
        throw new Error(response.error);
    }

    return response;
}

async function requestGeneratedFilesDownload(files) {
    const response = await chrome.runtime.sendMessage({
        action: 'downloadTextFiles',
        files
    });

    if (response?.error) {
        throw new Error(response.error);
    }

    return response;
}

async function requestDownloadMetadata(downloadId) {
    const response = await chrome.runtime.sendMessage({
        action: 'getDownloadMetadata',
        downloadId
    });

    if (response?.error) {
        throw new Error(response.error);
    }

    return response;
}

async function requestOpenDownloadFile(downloadId) {
    const response = await chrome.runtime.sendMessage({
        action: 'openDownloadFile',
        downloadId
    });

    if (response?.error) {
        throw new Error(response.error);
    }

    return response;
}

async function requestShowDownloadFile(downloadId) {
    const response = await chrome.runtime.sendMessage({
        action: 'showDownloadFile',
        downloadId
    });

    if (response?.error) {
        throw new Error(response.error);
    }

    return response;
}

async function requestOpenUrlInTab(url) {
    const response = await chrome.runtime.sendMessage({
        action: 'openUrlInTab',
        url
    });

    if (response?.error) {
        throw new Error(response.error);
    }

    return response;
}

function findGeneratedDownloadResult(downloadResponse, expectedSuffix) {
    const safeSuffix = String(expectedSuffix || '').replace(/\\/g, '/');
    return downloadResponse?.files?.find((file) => String(file?.filename || '').replace(/\\/g, '/').endsWith(safeSuffix)) || null;
}

function buildBriefingZipLauncherHtml() {
    const title = getMessage('briefingZipLauncherTitle', undefined, 'Preparing ZIP download');
    const intro = getMessage('briefingZipLauncherIntro', undefined, 'This helper page will open the local portal and start packaging the ZIP automatically.');
    const fallback = getMessage('briefingZipLauncherFallback', undefined, 'If nothing happens, use this link.');
    const linkLabel = getMessage('briefingZipLauncherOpenLink', undefined, 'Open portal ZIP workflow');

    return `<!DOCTYPE html>
<html lang="${escapeHtml(getUiLocaleInfo().locale)}" dir="${escapeHtml(getUiLocaleInfo().dir)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: linear-gradient(180deg, #fbf7ee 0%, #edf3ff 100%); color: #132238; font-family: "Aptos", "Segoe UI", sans-serif; }
    main { max-width: 720px; margin: 24px; padding: 32px; border-radius: 28px; background: rgba(255,255,255,0.92); border: 1px solid rgba(210,221,235,0.92); box-shadow: 0 20px 56px rgba(16,32,61,0.12); }
    h1 { margin: 0 0 14px; font-family: Georgia, "Times New Roman", serif; font-size: clamp(30px, 4vw, 48px); line-height: 1.05; }
    p { margin: 0 0 14px; color: #4b5d75; line-height: 1.7; }
    a { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 18px; border-radius: 999px; background: #173662; color: #fff; text-decoration: none; font-weight: 700; }
  </style>
</head>
<body>
  <main>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(intro)}</p>
    <p>${escapeHtml(fallback)}</p>
    <a id="nblm-zip-launch" href="index.html#download-zip">${escapeHtml(linkLabel)}</a>
  </main>
  <script>
    window.setTimeout(() => {
      try {
        window.location.replace('index.html#download-zip');
      } catch {
        document.getElementById('nblm-zip-launch')?.focus?.();
      }
    }, 120);
  </script>
</body>
</html>`;
}

async function showBriefingPortalResultModal({ folderName, indexDownload, manifestDownload, zipLauncherDownload, assetCount }) {
    const existing = document.getElementById('nblm-config-overlay');
    if (existing) existing.remove();

    const [indexMetadata, manifestMetadata, zipMetadata] = await Promise.all([
        indexDownload?.downloadId ? requestDownloadMetadata(indexDownload.downloadId).catch(() => null) : Promise.resolve(null),
        manifestDownload?.downloadId ? requestDownloadMetadata(manifestDownload.downloadId).catch(() => null) : Promise.resolve(null),
        zipLauncherDownload?.downloadId ? requestDownloadMetadata(zipLauncherDownload.downloadId).catch(() => null) : Promise.resolve(null)
    ]);

    const portalPath = indexMetadata?.filename || indexDownload?.filename || `${folderName}/index.html`;
    const portalFileUrl = indexMetadata?.fileUrl || '';
    const manifestPath = manifestMetadata?.filename || manifestDownload?.filename || `${folderName}/briefing-manifest.json`;
    const canOpenPortalFiles = Boolean(portalFileUrl) || (Number.isInteger(Number(indexDownload?.downloadId)) && Number(indexDownload?.downloadId) > 0);
    const zipLauncherPath = zipMetadata?.filename || zipLauncherDownload?.filename || `${folderName}/download-zip.html`;
    const zipLauncherFileUrl = zipMetadata?.fileUrl || '';
    const canDownloadZip = Boolean(zipLauncherFileUrl) || (Number.isInteger(Number(zipLauncherDownload?.downloadId)) && Number(zipLauncherDownload?.downloadId) > 0);

    return new Promise((resolve) => {
        const overlay = document.createElement('div');
        overlay.id = 'nblm-config-overlay';
        overlay.className = 'nblm-modal-overlay';

        overlay.innerHTML = `
        <div class="nblm-modal nblm-modal-briefing-result">
            <div class="nblm-modal-header">
                <mat-icon class="mat-icon google-symbols" style="font-size:28px;width:28px;height:28px;color:#81c995;">folder_managed</mat-icon>
                <h2>${escapeHtml(getMessage('briefingResultTitle', undefined, 'Briefing portal ready'))}</h2>
            </div>
            <div class="nblm-modal-body">
                <p class="nblm-briefing-result-intro">${escapeHtml(getMessage('briefingResultIntro', [String(assetCount)], `The portal was created successfully with ${assetCount} assets.`))}</p>
                <p class="nblm-briefing-result-intro">${escapeHtml(getMessage('briefingResultZipHint', undefined, 'Open the portal to browse it. Use ZIP to package the local briefing into one downloadable file.'))}</p>
                ${buildPopupBlockerNoticeMarkup()}
                <div class="nblm-briefing-result-grid">
                    <label class="nblm-briefing-result-field">
                        <span>${escapeHtml(getMessage('briefingResultPortalPathLabel', undefined, 'Portal file'))}</span>
                        <textarea class="nblm-input nblm-briefing-result-textarea" readonly>${escapeHtml(portalPath)}</textarea>
                    </label>
                    ${portalFileUrl ? `
                    <label class="nblm-briefing-result-field">
                        <span>${escapeHtml(getMessage('briefingResultPortalLinkLabel', undefined, 'Local link'))}</span>
                        <textarea class="nblm-input nblm-briefing-result-textarea" readonly>${escapeHtml(portalFileUrl)}</textarea>
                    </label>` : ''}
                    <label class="nblm-briefing-result-field">
                        <span>${escapeHtml(getMessage('briefingResultManifestPathLabel', undefined, 'Manifest file'))}</span>
                        <textarea class="nblm-input nblm-briefing-result-textarea" readonly>${escapeHtml(manifestPath)}</textarea>
                    </label>
                    <label class="nblm-briefing-result-field">
                        <span>${escapeHtml(getMessage('briefingResultZipHelperLabel', undefined, 'ZIP helper'))}</span>
                        <textarea class="nblm-input nblm-briefing-result-textarea" readonly>${escapeHtml(zipLauncherPath)}</textarea>
                    </label>
                </div>
            </div>
            <div class="nblm-modal-footer nblm-briefing-result-actions">
                <button id="nblm-briefing-close-btn" class="nblm-btn nblm-btn-secondary">${escapeHtml(getMessage('cancelBtn', undefined, 'Close'))}</button>
                <button id="nblm-briefing-zip-btn" class="nblm-btn nblm-btn-secondary"${canDownloadZip ? '' : ' disabled'}>${escapeHtml(getMessage('briefingPortalDownloadZip', undefined, 'Download ZIP'))}</button>
                <button id="nblm-briefing-show-btn" class="nblm-btn nblm-btn-secondary"${canOpenPortalFiles ? '' : ' disabled'}>${escapeHtml(getMessage('briefingResultShowFolderBtn', undefined, 'Show in folder'))}</button>
                <button id="nblm-briefing-open-btn" class="nblm-btn nblm-btn-primary"${canOpenPortalFiles ? '' : ' disabled'}>${escapeHtml(getMessage('briefingResultOpenPortalBtn', undefined, 'Open portal'))}</button>
            </div>
        </div>`;

        document.body.appendChild(overlay);

        let isClosed = false;
        const cleanup = () => overlay.remove();
        const closeButton = document.getElementById('nblm-briefing-close-btn');
        const zipButton = document.getElementById('nblm-briefing-zip-btn');
        const showButton = document.getElementById('nblm-briefing-show-btn');
        const openButton = document.getElementById('nblm-briefing-open-btn');
        const closeModal = (result = null) => {
            if (isClosed) return;
            isClosed = true;
            document.removeEventListener('keydown', handleEscape, true);
            cleanup();
            resolve(result);
        };
        const setActionButtonsDisabled = (disabled) => {
            [zipButton, showButton, openButton, closeButton].forEach((button) => {
                if (button) button.disabled = Boolean(disabled);
            });
        };
        const runPortalAction = async (requestFactory, fallbackMessage, isEnabled = true) => {
            if (!isEnabled) {
                showToast(fallbackMessage);
                return;
            }

            setActionButtonsDisabled(true);
            try {
                await requestFactory();
                closeModal('action');
            } catch (error) {
                setActionButtonsDisabled(false);
                showToast(error?.message || fallbackMessage);
            }
        };
        const handleEscape = (event) => {
            if (event.key !== 'Escape') return;
            closeModal(null);
        };

        closeButton.onclick = () => {
            closeModal(null);
        };

        overlay.onclick = (event) => {
            if (event.target !== overlay) return;
            closeModal(null);
        };

        const openDownloadedFileWithFallback = async (downloadId, fileUrl, missingMessage) => {
            if (Number.isInteger(Number(downloadId)) && Number(downloadId) > 0) {
                try {
                    return await requestOpenDownloadFile(downloadId);
                } catch (error) {
                    if (!fileUrl) throw error;
                }
            }
            if (!fileUrl) {
                throw new Error(missingMessage);
            }
            return requestOpenUrlInTab(fileUrl);
        };

        zipButton.onclick = () => {
            if (!canDownloadZip) {
                showToast(getMessage('briefingResultZipHelperMissing', undefined, 'The ZIP helper file is not available.'));
                return;
            }

            void runPortalAction(
                () => openDownloadedFileWithFallback(
                    zipLauncherDownload?.downloadId,
                    zipLauncherFileUrl,
                    getMessage('briefingResultZipHelperMissing', undefined, 'The ZIP helper file is not available.')
                ),
                getMessage('briefingResultZipOpenError', undefined, 'The ZIP workflow could not be opened.'),
                canDownloadZip
            );
        };

        showButton.onclick = () => {
            void runPortalAction(
                () => requestShowDownloadFile(indexDownload.downloadId),
                getMessage('briefingResultShowFolderError', undefined, 'The portal folder could not be opened.'),
                canOpenPortalFiles
            );
        };

        openButton.onclick = () => {
            void runPortalAction(
                () => openDownloadedFileWithFallback(
                    indexDownload?.downloadId,
                    portalFileUrl,
                    getMessage('briefingResultOpenPortalError', undefined, 'The portal file could not be opened.')
                ),
                getMessage('briefingResultOpenPortalError', undefined, 'The portal file could not be opened.'),
                canOpenPortalFiles
            );
        };

        document.addEventListener('keydown', handleEscape, true);
    });
}

function buildBriefingPortalManifest({
    folderName,
    artifactCollection,
    mindmapCollection,
    notebookExport,
    savedNotesExport,
    sourceCatalog,
    sourceEntries,
    notebookTitle,
    notebookUrl,
    localeInfo = getUiLocaleInfo()
}) {
    const rootPrefix = `${folderName}/`;
    const createdAt = new Date().toISOString();
    const assets = artifactCollection.results
        .filter((result) => result?.status === 'done' && result?.filename)
        .map((result) => buildBriefingPortalAsset(result, rootPrefix));
    const mindmaps = (mindmapCollection?.results || [])
        .filter((result) => result?.status === 'done' && result?.actionKind === 'mindmap_portal')
        .map((result) => ({
            title: result.title || '',
            type: result.type || 'Mindmap',
            nodeCount: Number(result.nodeCount) || 0,
            previewPath: stripRootFolderFromPath(result.previewFilename || '', rootPrefix),
            interactivePath: stripRootFolderFromPath(result.interactiveFilename || '', rootPrefix),
            dataPath: stripRootFolderFromPath(result.dataFilename || '', rootPrefix)
        }));

    const unavailableArtifacts = [
        ...(artifactCollection.results || [])
            .filter((result) => result?.status === 'unavailable' || (result?.actionKind && result?.status !== 'done')),
        ...((mindmapCollection?.results || []).filter((result) => result?.status !== 'done'))
    ]
        .map((result) => ({
            title: result.title || '',
            type: result.type || getMessage('exportArtifactOtherType', undefined, 'Other'),
            status: result.status || 'skip',
            actionKind: result.actionKind || 'none',
            error: result.error || ''
        }));

    const coreViews = [
        buildBriefingCoreView(
            getMessage('exportNotebookBriefingSubtitle', undefined, 'Notebook briefing export'),
            notebookExport?.filename,
            rootPrefix,
            'html'
        )
    ];

    if (savedNotesExport?.filename) {
        coreViews.push(buildBriefingCoreView(
            getMessage('exportNotesDocumentSubtitle', undefined, 'Saved notes export'),
            savedNotesExport.filename,
            rootPrefix,
            'html'
        ));
    }

    const zipEntries = buildBriefingPortalZipEntries({
        assets,
        coreViews,
        mindmaps,
        sourceCatalog: sourceCatalog
            ? {
                htmlPath: stripRootFolderFromPath(sourceCatalog.htmlFilename || '', rootPrefix),
                docPath: stripRootFolderFromPath(sourceCatalog.docFilename || '', rootPrefix),
                pdfPath: stripRootFolderFromPath(sourceCatalog.pdfFilename || '', rootPrefix)
            }
            : null
    });

    return {
        version: 2,
        title: notebookTitle,
        createdAt,
        notebookUrl,
        folderName,
        zipFilename: buildBriefingPortalZipFilename(folderName || notebookTitle),
        zipEntries,
        locale: localeInfo.locale,
        direction: localeInfo.dir,
        sourceCount: sourceEntries.length,
        activeSourceCount: sourceEntries.filter((entry) => entry.isChecked).length,
        linkedSourceCount: sourceEntries.filter((entry) => entry.url).length,
        assetCount: assets.length,
        mindmapCount: mindmaps.length,
        sources: sourceEntries.map((entry) => ({
            title: entry.title,
            type: entry.typeLabel,
            active: entry.isChecked,
            url: entry.url || '',
            hostLabel: entry.hostLabel || '',
            dateLabel: entry.dateLabel || ''
        })),
        coreViews,
        assets,
        mindmaps,
        sourceCatalog: sourceCatalog
            ? {
                htmlPath: stripRootFolderFromPath(sourceCatalog.htmlFilename || '', rootPrefix),
                docPath: stripRootFolderFromPath(sourceCatalog.docFilename || '', rootPrefix),
                pdfPath: stripRootFolderFromPath(sourceCatalog.pdfFilename || '', rootPrefix),
                linkedSourceCount: Number(sourceCatalog.linkedSourceCount) || 0,
                activeSourceCount: Number(sourceCatalog.activeSourceCount) || 0
            }
            : null,
        unavailableArtifacts
    };
}

function buildBriefingCoreView(title, filename, rootPrefix, type) {
    const relativePath = stripRootFolderFromPath(filename || '', rootPrefix);
    return {
        title,
        filename: filename || '',
        relativePath,
        viewKind: type,
        extension: getPathExtension(relativePath)
    };
}

function buildBriefingPortalAsset(result, rootPrefix) {
    const relativePath = stripRootFolderFromPath(result.filename || '', rootPrefix);
    const extension = getPathExtension(relativePath);
    return {
        title: result.title || '',
        type: result.type || getMessage('exportArtifactOtherType', undefined, 'Other'),
        filename: result.filename || '',
        relativePath,
        extension,
        viewKind: classifyPortalAssetViewKind(relativePath, result.type)
    };
}

function buildBriefingPortalZipFilename(folderName) {
    const safeBaseName = sanitizeFilename(folderName || 'NotebookLM-briefing') || 'NotebookLM-briefing';
    return `${safeBaseName}.zip`;
}

function buildBriefingPortalZipEntries({ assets = [], coreViews = [], mindmaps = [], sourceCatalog = null }) {
    const uniquePaths = new Set([
        'index.html',
        'briefing-manifest.json'
    ]);

    const addPath = (pathValue) => {
        const normalizedPath = String(pathValue || '').replace(/\\/g, '/').replace(/^\/+/, '').trim();
        if (!normalizedPath) return;
        uniquePaths.add(normalizedPath);
    };

    coreViews.forEach((view) => addPath(view.relativePath));
    assets.forEach((asset) => addPath(asset.relativePath));
    mindmaps.forEach((mindmap) => {
        addPath(mindmap.previewPath);
        addPath(mindmap.interactivePath);
        addPath(mindmap.dataPath);
    });

    if (sourceCatalog) {
        addPath(sourceCatalog.htmlPath);
        addPath(sourceCatalog.docPath);
        addPath(sourceCatalog.pdfPath);
    }

    return Array.from(uniquePaths).map((pathValue) => ({ path: pathValue }));
}

function stripRootFolderFromPath(pathValue, rootPrefix) {
    return String(pathValue || '').startsWith(rootPrefix)
        ? String(pathValue || '').slice(rootPrefix.length)
        : String(pathValue || '');
}

function getPathExtension(pathValue) {
    const cleanPath = String(pathValue || '').split(/[?#]/)[0];
    const lastSegment = cleanPath.split('/').pop() || '';
    const lastDot = lastSegment.lastIndexOf('.');
    return lastDot >= 0 ? lastSegment.slice(lastDot + 1).toLowerCase() : '';
}

function classifyPortalAssetViewKind(pathValue, artifactType = '') {
    const extension = getPathExtension(pathValue);
    if (['mp3', 'wav', 'm4a', 'aac', 'ogg', 'opus', 'flac'].includes(extension)) return 'audio';
    if (['mp4', 'webm', 'mov', 'm4v'].includes(extension)) return 'video';
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif'].includes(extension)) return 'image';
    if (extension === 'pdf') return 'pdf';
    if (extension === 'html' || extension === 'htm') return 'html';
    if (['md', 'markdown', 'txt', 'json', 'xml', 'opml', 'mm', 'csv'].includes(extension)) return 'text';
    if (normalizeText(artifactType) === 'presentation') return 'presentation';
    if (normalizeText(artifactType) === 'data table') return 'spreadsheet';
    return 'file';
}

function buildBriefingPortalHtml(manifest) {
    const embedAssets = manifest.assets.filter((asset) => ['audio', 'video', 'image', 'pdf', 'html'].includes(asset.viewKind));
    const libraryAssets = manifest.assets.filter((asset) => !['audio', 'video', 'image', 'pdf', 'html'].includes(asset.viewKind));
    const locale = manifest.locale || getUiLocaleInfo().locale;
    const direction = manifest.direction || getUiLocaleInfo().dir;
    const createdAtLabel = formatPortalDateTime(manifest.createdAt, locale);
    const zipFilename = escapeHtml(manifest.zipFilename || buildBriefingPortalZipFilename(manifest.folderName || manifest.title));
    const sourceCatalogHtml = manifest.sourceCatalog?.htmlPath ? escapeHtml(encodeURI(manifest.sourceCatalog.htmlPath)) : '';
    const sourceCatalogDoc = manifest.sourceCatalog?.docPath ? escapeHtml(encodeURI(manifest.sourceCatalog.docPath)) : '';
    const sourceCatalogPdf = manifest.sourceCatalog?.pdfPath ? escapeHtml(encodeURI(manifest.sourceCatalog.pdfPath)) : '';

    return `<!DOCTYPE html>
<html lang="${escapeHtml(locale)}" dir="${escapeHtml(direction)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(manifest.title)} - Briefing Portal</title>
  <style>${buildBriefingPortalStyles()}</style>
</head>
<body class="nblm-portal">
  <script id="nblm-portal-data" type="application/json">${serializeJsonForHtmlScript(manifest)}</script>
  <main class="nblm-portal-shell">
    <header class="nblm-portal-hero">
      <div class="nblm-portal-hero__copy">
        <div class="nblm-portal-eyebrow">${escapeHtml(getMessage('briefingPortalEyebrow', undefined, 'NotebookLM briefing portal'))}</div>
        <h1>${escapeHtml(manifest.title)}</h1>
        <p>${escapeHtml(getMessage('briefingPortalIntro', undefined, 'Local multimedia portal built from NotebookLM exports and downloaded artifacts. Open this page from the briefing folder to browse everything in one place.'))}</p>
        <div class="nblm-portal-hero__meta">${escapeHtml(getMessage('briefingPortalCreatedAt', [createdAtLabel], `Created ${createdAtLabel}`))}</div>
        <div class="nblm-portal-actions">
          ${manifest.notebookUrl ? `<a class="nblm-portal-btn is-primary" href="${escapeHtml(manifest.notebookUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('exportOpenNotebook', undefined, 'Open notebook in NotebookLM'))}</a>` : ''}
          <button class="nblm-portal-btn" type="button" data-portal-download="zip" data-zip-filename="${zipFilename}">${escapeHtml(getMessage('briefingPortalDownloadZip', undefined, 'Download ZIP'))}</button>
          ${sourceCatalogHtml ? `<a class="nblm-portal-btn" href="${sourceCatalogHtml}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('briefingPortalOpenSourceDossier', undefined, 'Open source dossier'))}</a>` : ''}
          ${sourceCatalogPdf ? `<a class="nblm-portal-btn" href="${sourceCatalogPdf}" target="_blank" rel="noopener noreferrer">${escapeHtml('PDF')}</a>` : ''}
          ${sourceCatalogDoc ? `<a class="nblm-portal-btn" href="${sourceCatalogDoc}" target="_blank" rel="noopener noreferrer">${escapeHtml('DOC')}</a>` : ''}
          <a class="nblm-portal-btn" href="${escapeHtml('briefing-manifest.json')}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('briefingPortalOpenManifest', undefined, 'Open manifest'))}</a>
        </div>
        <div class="nblm-portal-hero__meta" id="nblm-portal-zip-status" hidden></div>
      </div>
      <div class="nblm-portal-stats">
        ${renderBriefingPortalStat(manifest.assetCount, getMessage('briefingPortalStatDownloadedAssets', undefined, 'Downloaded assets'))}
        ${renderBriefingPortalStat(manifest.coreViews.length, getMessage('briefingPortalStatPortalViews', undefined, 'Portal views'))}
        ${renderBriefingPortalStat(manifest.mindmapCount || 0, getMessage('briefingPortalStatInteractiveMindmaps', undefined, 'Interactive mindmaps'))}
        ${renderBriefingPortalStat(manifest.sourceCount, getMessage('exportMetricSources', undefined, 'Visible sources'))}
        ${renderBriefingPortalStat(manifest.activeSourceCount, getMessage('briefingPortalStatActiveSources', undefined, 'Active sources'))}
        ${renderBriefingPortalStat(manifest.linkedSourceCount || 0, getMessage('briefingPortalStatLinkedSources', undefined, 'Linked sources'))}
      </div>
    </header>

    <section class="nblm-portal-toolbar">
      <label class="nblm-portal-search">
        <span>${escapeHtml(getMessage('briefingPortalSearchLabel', undefined, 'Search the portal'))}</span>
        <input id="nblm-portal-search-input" type="search" placeholder="${escapeHtml(getMessage('briefingPortalSearchPlaceholder', undefined, 'Filter by title, type, host, or file'))}" />
      </label>
      <div class="nblm-portal-filter-row">
        ${[
            ['all', getMessage('briefingPortalFilterAll', undefined, 'All')],
            ['mindmap', getMessage('briefingPortalFilterMindmaps', undefined, 'Mindmaps')],
            ['core', getMessage('briefingPortalFilterCore', undefined, 'Core views')],
            ['media', getMessage('briefingPortalFilterMedia', undefined, 'Media')],
            ['library', getMessage('briefingPortalFilterLibrary', undefined, 'Library')],
            ['source', getMessage('exportSectionSources', undefined, 'Sources')]
        ].map(([value, label], index) => `<button class="nblm-portal-filter${index === 0 ? ' is-active' : ''}" type="button" data-portal-filter="${escapeHtml(value)}">${escapeHtml(label)}</button>`).join('')}
      </div>
    </section>

    ${manifest.sourceCatalog ? `
    <section class="nblm-portal-section nblm-portal-section--compact">
      <div class="nblm-portal-section__head">
        <div>
          <h2>${escapeHtml(getMessage('sourceDossierTitle', undefined, 'Source dossier'))}</h2>
          <p>${escapeHtml(getMessage('briefingPortalSourceCatalogIntro', undefined, 'A clean HTML, DOC, and PDF export of the visible sources and their direct URLs when NotebookLM exposed them.'))}</p>
        </div>
        <div class="nblm-portal-inline-actions">
          ${sourceCatalogHtml ? `<a class="nblm-portal-link" href="${sourceCatalogHtml}" target="_blank" rel="noopener noreferrer">${escapeHtml('HTML')}</a>` : ''}
          ${sourceCatalogPdf ? `<a class="nblm-portal-link" href="${sourceCatalogPdf}" target="_blank" rel="noopener noreferrer">${escapeHtml('PDF')}</a>` : ''}
          ${sourceCatalogDoc ? `<a class="nblm-portal-link" href="${sourceCatalogDoc}" target="_blank" rel="noopener noreferrer">${escapeHtml('DOC')}</a>` : ''}
        </div>
      </div>
    </section>` : ''}

    ${manifest.mindmaps.length > 0 ? `
    <section class="nblm-portal-section" data-portal-section>
      <div class="nblm-portal-section__head">
        <div>
          <h2>${escapeHtml(getMessage('briefingPortalFilterMindmaps', undefined, 'Mindmaps'))}</h2>
          <p>${escapeHtml(getMessage('briefingPortalMindmapsIntro', undefined, 'Each mindmap includes a visual SVG preview, a local interactive explorer, and the raw structured data.'))}</p>
        </div>
      </div>
      <div class="nblm-portal-grid nblm-portal-grid--mindmaps">
        ${manifest.mindmaps.map(renderBriefingMindmapPortalCard).join('')}
      </div>
      <div class="nblm-portal-empty nblm-portal-empty-dynamic" hidden>${escapeHtml(getMessage('briefingPortalNoMindmapsMatch', undefined, 'No mindmaps match the current filter.'))}</div>
    </section>` : ''}

    <section class="nblm-portal-section" data-portal-section>
      <div class="nblm-portal-section__head">
        <h2>${escapeHtml(getMessage('briefingPortalCoreTitle', undefined, 'Core briefings'))}</h2>
        <p>${escapeHtml(getMessage('briefingPortalCoreIntro', undefined, 'These pages are generated directly from the notebook conversation and saved notes.'))}</p>
      </div>
      <div class="nblm-portal-grid nblm-portal-grid--wide">
        ${manifest.coreViews.map(renderBriefingCoreViewExperienceCard).join('')}
      </div>
      <div class="nblm-portal-empty nblm-portal-empty-dynamic" hidden>${escapeHtml(getMessage('briefingPortalNoCoreViewsMatch', undefined, 'No core views match the current filter.'))}</div>
    </section>

    <section class="nblm-portal-section" data-portal-section>
      <div class="nblm-portal-section__head">
        <h2>${escapeHtml(getMessage('briefingPortalMediaTitle', undefined, 'Embedded media and rich files'))}</h2>
        <p>${escapeHtml(getMessage('briefingPortalMediaIntro', undefined, 'Audio, video, PDFs and HTML exports that can be consumed directly from the portal.'))}</p>
      </div>
      ${embedAssets.length > 0 ? `<div class="nblm-portal-grid nblm-portal-grid--wide">${embedAssets.map(renderBriefingEmbeddedAssetExperienceCard).join('')}</div>` : `<div class="nblm-portal-empty">${escapeHtml(getMessage('briefingPortalNoEmbeddableAssets', undefined, 'No embeddable assets were downloaded for this portal.'))}</div>`}
      <div class="nblm-portal-empty nblm-portal-empty-dynamic" hidden>${escapeHtml(getMessage('briefingPortalNoMediaMatch', undefined, 'No media assets match the current filter.'))}</div>
    </section>

    <section class="nblm-portal-section" data-portal-section>
      <div class="nblm-portal-section__head">
        <h2>${escapeHtml(getMessage('briefingPortalLibraryTitle', undefined, 'Resource library'))}</h2>
        <p>${escapeHtml(getMessage('briefingPortalLibraryIntro', undefined, 'Files that are part of the briefing folder but need to be opened in their native app or browser tab.'))}</p>
      </div>
      ${libraryAssets.length > 0 ? `<div class="nblm-portal-grid">${libraryAssets.map(renderBriefingLibraryAssetExperienceCard).join('')}</div>` : `<div class="nblm-portal-empty">${escapeHtml(getMessage('briefingPortalNoLibraryFiles', undefined, 'No extra library files were collected.'))}</div>`}
      <div class="nblm-portal-empty nblm-portal-empty-dynamic" hidden>${escapeHtml(getMessage('briefingPortalNoLibraryMatch', undefined, 'No library files match the current filter.'))}</div>
    </section>

    <section class="nblm-portal-section" data-portal-section>
      <div class="nblm-portal-section__head">
        <h2>${escapeHtml(getMessage('exportSectionSources', undefined, 'Sources'))}</h2>
        <p>${escapeHtml(getMessage('briefingPortalSourcesIntro', undefined, 'Snapshot of the notebook sources at the time the local portal was generated.'))}</p>
      </div>
      ${manifest.sources.length > 0 ? `<div class="nblm-portal-grid">${manifest.sources.map(renderBriefingSourcePortalExperienceCard).join('')}</div>` : `<div class="nblm-portal-empty">${escapeHtml(getMessage('exportNoSources', undefined, 'No visible sources were detected in the notebook.'))}</div>`}
      <div class="nblm-portal-empty nblm-portal-empty-dynamic" hidden>${escapeHtml(getMessage('briefingPortalNoSourcesMatch', undefined, 'No sources match the current filter.'))}</div>
    </section>

    ${manifest.unavailableArtifacts.length > 0 ? `
    <section class="nblm-portal-section">
      <div class="nblm-portal-section__head">
        <h2>${escapeHtml(getMessage('briefingPortalUnavailableTitle', undefined, 'Artifacts not captured locally'))}</h2>
        <p>${escapeHtml(getMessage('briefingPortalUnavailableIntro', undefined, 'These artifacts only exposed external export actions or could not be saved as local files during portal generation.'))}</p>
      </div>
      <div class="nblm-portal-grid">
        ${manifest.unavailableArtifacts.map(renderBriefingUnavailableCard).join('')}
      </div>
    </section>` : ''}
  </main>
  <div class="nblm-portal-viewer" id="nblm-portal-viewer" hidden>
    <div class="nblm-portal-viewer__backdrop" data-viewer-close="true"></div>
    <div class="nblm-portal-viewer__dialog" role="dialog" aria-modal="true" aria-label="${escapeHtml(getMessage('briefingPortalViewerAria', undefined, 'Portal preview viewer'))}">
      <button class="nblm-portal-viewer__close" type="button" data-viewer-close="true">${escapeHtml(getMessage('commonClose', undefined, 'Close'))}</button>
      <div class="nblm-portal-viewer__meta">
        <div class="nblm-portal-viewer__eyebrow" id="nblm-portal-viewer-kind"></div>
        <h2 id="nblm-portal-viewer-title"></h2>
      </div>
      <div class="nblm-portal-viewer__body" id="nblm-portal-viewer-body"></div>
    </div>
  </div>
  <script>${buildBriefingPortalScript()}</script>
</body>
</html>`;
}

function formatPortalDateTime(value, locale = 'en') {
    if (!value) return '';

    try {
        return new Intl.DateTimeFormat(locale, {
            dateStyle: 'medium',
            timeStyle: 'short'
        }).format(new Date(value));
    } catch {
        return String(value);
    }
}

function buildPortalCardSearchValue(parts) {
    return escapeHtml(parts.filter(Boolean).join(' ').toLowerCase());
}

function renderBriefingCoreViewExperienceCard(view) {
    const href = escapeHtml(encodeURI(view.relativePath));
    return `
    <article class="nblm-portal-card nblm-portal-card--surface" data-portal-card="true" data-kind="core" data-search="${buildPortalCardSearchValue([view.title, view.relativePath, view.extension, 'core'])}">
      <div class="nblm-portal-card__head">
        <span class="nblm-portal-pill">${escapeHtml(view.extension.toUpperCase() || 'HTML')}</span>
        <a href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('briefingOpenAsset', undefined, 'Open file'))}</a>
      </div>
      <h3>${escapeHtml(view.title)}</h3>
      <a class="nblm-portal-preview-button is-external" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(getMessage('briefingOpenAsset', undefined, 'Open file'))}">
        <div class="nblm-portal-preview-placeholder">${escapeHtml(getMessage('briefingPortalOpenLocalView', undefined, 'Open this local view in a separate tab.'))}</div>
      </a>
    </article>`;
}

function renderBriefingEmbeddedAssetExperienceCard(asset) {
    const href = escapeHtml(encodeURI(asset.relativePath));
    const searchValue = buildPortalCardSearchValue([asset.title, asset.type, asset.relativePath, asset.viewKind]);

    return `
    <article class="nblm-portal-card nblm-portal-card--surface" data-portal-card="true" data-kind="media" data-search="${searchValue}">
      <div class="nblm-portal-card__head">
        <span class="nblm-portal-pill">${escapeHtml(asset.type)}</span>
        <a href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('briefingOpenAsset', undefined, 'Open file'))}</a>
      </div>
      <h3>${escapeHtml(asset.title)}</h3>
      ${renderBriefingAssetExperienceSurface(asset, href)}
    </article>`;
}

function renderBriefingLibraryAssetExperienceCard(asset) {
    const href = escapeHtml(encodeURI(asset.relativePath));
    return `
    <article class="nblm-portal-card" data-portal-card="true" data-kind="library" data-search="${buildPortalCardSearchValue([asset.title, asset.type, asset.relativePath, asset.extension])}">
      <div class="nblm-portal-card__head">
        <span class="nblm-portal-pill">${escapeHtml(asset.type)}</span>
        <span class="nblm-portal-pill is-subtle">${escapeHtml(asset.extension.toUpperCase() || 'FILE')}</span>
      </div>
      <h3>${escapeHtml(asset.title)}</h3>
      <p>${escapeHtml(asset.relativePath)}</p>
      <a class="nblm-portal-link" href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('briefingOpenAsset', undefined, 'Open file'))}</a>
    </article>`;
}

function renderBriefingSourcePortalExperienceCard(source) {
    const actionMarkup = source.url
        ? `<a class="nblm-portal-link" href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('briefingPortalOpenSource', undefined, 'Open source'))}</a>`
        : `<span class="nblm-portal-link is-muted">${escapeHtml(getMessage('briefingPortalNoDirectUrl', undefined, 'No direct URL detected'))}</span>`;

    return `
    <article class="nblm-portal-card" data-portal-card="true" data-kind="source" data-search="${buildPortalCardSearchValue([source.title, source.type, source.hostLabel, source.url, source.dateLabel])}">
      <div class="nblm-portal-card__head">
        <span class="nblm-portal-pill">${escapeHtml(source.type)}</span>
        <span class="nblm-portal-pill ${source.active ? 'is-active' : 'is-subtle'}">${escapeHtml(source.active ? getMessage('exportSourceIncluded', undefined, 'Included') : getMessage('exportSourceExcluded', undefined, 'Excluded'))}</span>
      </div>
      <h3>${escapeHtml(source.title)}</h3>
      ${source.hostLabel ? `<p>${escapeHtml(source.hostLabel)}</p>` : ''}
      ${source.dateLabel ? `<p>${escapeHtml(source.dateLabel)}</p>` : ''}
      ${actionMarkup}
    </article>`;
}

function renderBriefingMindmapPortalCard(mindmap) {
    const previewHref = mindmap.previewPath
        ? escapeHtml(encodeURI(mindmap.previewPath))
        : '';
    const interactiveHref = escapeHtml(encodeURI(mindmap.interactivePath));
    const dataHref = escapeHtml(encodeURI(mindmap.dataPath));
    const interactiveLabel = escapeHtml(getMessage('briefingPortalInteractiveMindmap', undefined, 'Interactive mindmap'));
    const openInteractiveLabel = escapeHtml(getMessage('briefingPortalOpenInteractive', undefined, 'Open interactive map'));
    const previewLinkLabel = escapeHtml(getMessage('briefingPortalOpenPreview', undefined, 'Open preview image'));
    const previewMarkup = `
      <a class="nblm-portal-preview-button is-mindmap" href="${interactiveHref}" target="_blank" rel="noopener noreferrer" aria-label="${openInteractiveLabel}">
        <span class="nblm-portal-preview-button__badge">${interactiveLabel}</span>
        ${previewHref
            ? `<img src="${previewHref}" loading="lazy" alt="${escapeHtml(`${mindmap.title} - ${getMessage('briefingPortalMindmapPreview', undefined, 'Mindmap preview')}`)}" />`
            : `<div class="nblm-portal-preview-placeholder">${escapeHtml(getMessage('briefingPortalMindmapOpenFullTab', undefined, 'Open the interactive map in a full page tab.'))}</div>`}
      </a>`;

    return `
    <article class="nblm-portal-card nblm-portal-card--surface" data-portal-card="true" data-kind="mindmap" data-search="${buildPortalCardSearchValue([mindmap.title, mindmap.type, mindmap.previewPath, mindmap.dataPath])}">
      <div class="nblm-portal-card__head">
        <span class="nblm-portal-pill">${escapeHtml(mindmap.type)}</span>
        <span class="nblm-portal-pill is-subtle">${escapeHtml(`${mindmap.nodeCount} ${getMessage('briefingPortalMindmapNodes', undefined, 'nodes')}`)}</span>
      </div>
      <h3>${escapeHtml(mindmap.title)}</h3>
      <p class="nblm-portal-card__hint">${escapeHtml(getMessage('briefingPortalMindmapHint', undefined, 'Use the visual preview as a reference and open the interactive version when you want to explore branches like in NotebookLM.'))}</p>
      ${previewMarkup}
      <div class="nblm-portal-inline-actions">
        <a class="nblm-portal-link" href="${interactiveHref}" target="_blank" rel="noopener noreferrer">${openInteractiveLabel}</a>
        ${previewHref ? `<a class="nblm-portal-link" href="${previewHref}" target="_blank" rel="noopener noreferrer">${previewLinkLabel}</a>` : ''}
        <a class="nblm-portal-link" href="${dataHref}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('briefingPortalOpenData', undefined, 'Open data'))}</a>
      </div>
    </article>`;
}

function renderBriefingAssetExperienceSurface(asset, href) {
    if (asset.viewKind === 'audio') {
        return `<audio controls preload="metadata" src="${href}"></audio>`;
    }
    if (asset.viewKind === 'video') {
        return `
        <button class="nblm-portal-preview-button" type="button" data-viewer-kind="video" data-viewer-src="${href}" data-viewer-title="${escapeHtml(asset.title)}" data-viewer-label="${escapeHtml(asset.type)}">
          <video controls preload="metadata" src="${href}"></video>
        </button>`;
    }
    if (asset.viewKind === 'image') {
        return `
        <button class="nblm-portal-preview-button" type="button" data-viewer-kind="image" data-viewer-src="${href}" data-viewer-title="${escapeHtml(asset.title)}" data-viewer-label="${escapeHtml(asset.type)}">
          <img src="${href}" alt="${escapeHtml(asset.title)}" loading="lazy" />
        </button>`;
    }
    if (['html', 'pdf', 'text', 'presentation', 'spreadsheet'].includes(asset.viewKind)) {
        return `
        <a class="nblm-portal-preview-button is-external" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(getMessage('briefingOpenAsset', undefined, 'Open file'))}">
          <div class="nblm-portal-preview-placeholder">${escapeHtml(getMessage('briefingPortalOpenLocalFileSeparateTab', undefined, 'Open this local file in a separate tab to avoid browser file restrictions.'))}</div>
        </a>`;
    }

    return `
    <a class="nblm-portal-preview-button is-external" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(getMessage('briefingOpenAsset', undefined, 'Open file'))}">
      <div class="nblm-portal-preview-placeholder">${escapeHtml(getMessage('briefingPortalOpenLocalFileSeparateTab', undefined, 'Open this local file in a separate tab to avoid browser file restrictions.'))}</div>
    </a>`;
}

function buildBriefingPortalScript() {
    const zipDefaultLabel = JSON.stringify(getMessage('briefingPortalDownloadZip', undefined, 'Download ZIP'));
    const zipPreparingLabel = JSON.stringify(getMessage('briefingPortalZipPreparing', undefined, 'Preparing ZIP...'));
    const zipScanningLabel = JSON.stringify(getMessage('briefingPortalZipScanning', undefined, 'Collecting portal files...'));
    const zipPackingLabel = JSON.stringify(getMessage('briefingPortalZipPacking', undefined, 'Packaging ZIP...'));
    const zipReadyLabel = JSON.stringify(getMessage('briefingPortalZipReady', undefined, 'ZIP ready. Your browser should start the download now.'));
    const zipPartialLabel = JSON.stringify(getMessage('briefingPortalZipPartial', undefined, 'ZIP created with some skipped local files due to browser security restrictions.'));
    const zipFailedLabel = JSON.stringify(getMessage('briefingPortalZipFailed', undefined, 'The ZIP could not be created from the local portal files.'));
    const zipFileProgressLabel = JSON.stringify(getMessage('briefingPortalZipAddingFile', undefined, 'Adding file'));

    return `
(() => {
  const manifest = JSON.parse(document.getElementById('nblm-portal-data')?.textContent || '{}');
  const searchInput = document.getElementById('nblm-portal-search-input');
  const filterButtons = Array.from(document.querySelectorAll('[data-portal-filter]'));
  const cards = Array.from(document.querySelectorAll('[data-portal-card="true"]'));
  const sections = Array.from(document.querySelectorAll('[data-portal-section]'));
  const viewer = document.getElementById('nblm-portal-viewer');
  const viewerBody = document.getElementById('nblm-portal-viewer-body');
  const viewerTitle = document.getElementById('nblm-portal-viewer-title');
  const viewerKind = document.getElementById('nblm-portal-viewer-kind');
  const zipButton = document.querySelector('[data-portal-download="zip"]');
  const zipStatus = document.getElementById('nblm-portal-zip-status');
  const textEncoder = new TextEncoder();
  let zipBusy = false;
  let activeFilter = 'all';
  const crcTable = (() => {
    const table = new Uint32Array(256);
    for (let index = 0; index < 256; index += 1) {
      let value = index;
      for (let bit = 0; bit < 8; bit += 1) {
        value = (value & 1) ? (0xedb88320 ^ (value >>> 1)) : (value >>> 1);
      }
      table[index] = value >>> 0;
    }
    return table;
  })();

  const normalize = (value) => String(value || '').toLowerCase().trim();

  function setZipStatus(message, state = '') {
    if (!zipStatus) return;
    zipStatus.textContent = message || '';
    zipStatus.hidden = !message;
    zipStatus.classList.remove('is-error', 'is-success');
    if (state === 'error') zipStatus.classList.add('is-error');
    if (state === 'success') zipStatus.classList.add('is-success');
  }

  function setZipButtonState(isBusy) {
    if (!zipButton) return;
    zipButton.disabled = isBusy;
    zipButton.classList.toggle('is-working', isBusy);
    zipButton.textContent = isBusy ? ${zipPreparingLabel} : (zipButton.dataset.defaultLabel || ${zipDefaultLabel});
  }

  function normalizeZipPath(pathValue) {
    return String(pathValue || '')
      .replace(/\\\\/g, '/')
      .replace(/^\\.\\//, '')
      .replace(/^\\/+/, '')
      .trim();
  }

  function getZipEntries() {
    const entries = Array.isArray(manifest.zipEntries)
      ? manifest.zipEntries
        .map((entry) => normalizeZipPath(entry && entry.path))
        .filter(Boolean)
      : [];

    if (entries.length > 0) return entries;
    return ['index.html', 'briefing-manifest.json'];
  }

  function buildCurrentDocumentHtml() {
    const doctype = document.doctype
      ? '<!DOCTYPE ' + document.doctype.name + '>'
      : '<!DOCTYPE html>';
    return doctype + '\\n' + document.documentElement.outerHTML;
  }

  function readEmbeddedPortalBytes(normalizedPath) {
    const currentFilename = normalizeZipPath((window.location.pathname.split('/').pop() || 'index.html'));
    if (normalizedPath === 'briefing-manifest.json') {
      return textEncoder.encode(JSON.stringify(manifest, null, 2));
    }
    if (normalizedPath === currentFilename || normalizedPath === 'index.html') {
      return textEncoder.encode(buildCurrentDocumentHtml());
    }
    return null;
  }

  async function readFileBytes(pathValue) {
    const normalizedPath = normalizeZipPath(pathValue);
    const embeddedBytes = readEmbeddedPortalBytes(normalizedPath);
    if (embeddedBytes) {
      return embeddedBytes;
    }
    const fileUrl = new URL(normalizedPath, window.location.href.split('#')[0]).href;

    try {
      const response = await fetch(fileUrl);
      if (!response.ok && response.status !== 0) {
        throw new Error('HTTP ' + response.status);
      }
      const buffer = await response.arrayBuffer();
      return new Uint8Array(buffer);
    } catch (fetchError) {
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('GET', fileUrl, true);
        xhr.responseType = 'arraybuffer';
        xhr.onload = () => {
          if ((xhr.status >= 200 && xhr.status < 300) || xhr.status === 0) {
            resolve(new Uint8Array(xhr.response || new ArrayBuffer(0)));
            return;
          }
          reject(new Error('Could not read ' + normalizedPath));
        };
        xhr.onerror = () => reject(new Error('Could not read ' + normalizedPath));
        xhr.send();
      });
    }
  }

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let index = 0; index < bytes.length; index += 1) {
      crc = crcTable[(crc ^ bytes[index]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function createDosTimestamp(date = new Date()) {
    const safeYear = Math.max(1980, date.getFullYear());
    const dosTime = ((date.getHours() & 0x1f) << 11) | ((date.getMinutes() & 0x3f) << 5) | Math.floor((date.getSeconds() & 0x3f) / 2);
    const dosDate = (((safeYear - 1980) & 0x7f) << 9) | (((date.getMonth() + 1) & 0x0f) << 5) | (date.getDate() & 0x1f);
    return { time: dosTime, date: dosDate };
  }

  function buildStoredZipBlob(fileEntries) {
    const timestamp = createDosTimestamp();
    const localParts = [];
    const centralParts = [];
    let localOffset = 0;

    fileEntries.forEach((entry) => {
      const nameBytes = textEncoder.encode(normalizeZipPath(entry.path));
      const dataBytes = entry.bytes instanceof Uint8Array ? entry.bytes : new Uint8Array(entry.bytes || []);
      const checksum = crc32(dataBytes);

      const localHeader = new Uint8Array(30 + nameBytes.length);
      const localView = new DataView(localHeader.buffer);
      localView.setUint32(0, 0x04034b50, true);
      localView.setUint16(4, 20, true);
      localView.setUint16(6, 0x0800, true);
      localView.setUint16(8, 0, true);
      localView.setUint16(10, timestamp.time, true);
      localView.setUint16(12, timestamp.date, true);
      localView.setUint32(14, checksum, true);
      localView.setUint32(18, dataBytes.length, true);
      localView.setUint32(22, dataBytes.length, true);
      localView.setUint16(26, nameBytes.length, true);
      localView.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const centralView = new DataView(centralHeader.buffer);
      centralView.setUint32(0, 0x02014b50, true);
      centralView.setUint16(4, 20, true);
      centralView.setUint16(6, 20, true);
      centralView.setUint16(8, 0x0800, true);
      centralView.setUint16(10, 0, true);
      centralView.setUint16(12, timestamp.time, true);
      centralView.setUint16(14, timestamp.date, true);
      centralView.setUint32(16, checksum, true);
      centralView.setUint32(20, dataBytes.length, true);
      centralView.setUint32(24, dataBytes.length, true);
      centralView.setUint16(28, nameBytes.length, true);
      centralView.setUint16(30, 0, true);
      centralView.setUint16(32, 0, true);
      centralView.setUint16(34, 0, true);
      centralView.setUint16(36, 0, true);
      centralView.setUint32(38, 0, true);
      centralView.setUint32(42, localOffset, true);
      centralHeader.set(nameBytes, 46);

      localParts.push(localHeader, dataBytes);
      centralParts.push(centralHeader);
      localOffset += localHeader.length + dataBytes.length;
    });

    const centralSize = centralParts.reduce((total, part) => total + part.length, 0);
    const endRecord = new Uint8Array(22);
    const endView = new DataView(endRecord.buffer);
    endView.setUint32(0, 0x06054b50, true);
    endView.setUint16(4, 0, true);
    endView.setUint16(6, 0, true);
    endView.setUint16(8, fileEntries.length, true);
    endView.setUint16(10, fileEntries.length, true);
    endView.setUint32(12, centralSize, true);
    endView.setUint32(16, localOffset, true);
    endView.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, endRecord], { type: 'application/zip' });
  }

  function triggerBlobDownload(blob, filename) {
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = filename || 'briefing.zip';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
  }

  async function downloadPortalZip(autoTriggered = false) {
    if (!zipButton || zipBusy) return;
    zipBusy = true;
    setZipButtonState(true);
    setZipStatus(${zipScanningLabel});

    try {
      const zipEntries = getZipEntries();
      const bundledFiles = [];
      const skippedEntries = [];

      for (let index = 0; index < zipEntries.length; index += 1) {
        const pathValue = zipEntries[index];
        setZipStatus(${zipFileProgressLabel} + ' ' + (index + 1) + ' / ' + zipEntries.length + ': ' + pathValue);
        try {
          const fileBytes = await readFileBytes(pathValue);
          bundledFiles.push({
            path: pathValue,
            bytes: fileBytes
          });
        } catch (fileError) {
          skippedEntries.push({
            path: pathValue,
            error: fileError && fileError.message ? fileError.message : 'read_error'
          });
        }
      }

      if (bundledFiles.length === 0) {
        throw new Error('Could not read any local file.');
      }

      setZipStatus(${zipPackingLabel});
      const zipBlob = buildStoredZipBlob(bundledFiles);
      triggerBlobDownload(zipBlob, String(zipButton.dataset.zipFilename || manifest.zipFilename || 'briefing.zip'));
      if (skippedEntries.length > 0) {
        setZipStatus(${zipPartialLabel} + ' ' + skippedEntries.length + ' / ' + zipEntries.length, 'success');
        console.warn('[NBLM-PORTAL] ZIP skipped files:', skippedEntries);
      } else {
        setZipStatus(${zipReadyLabel}, 'success');
      }
    } catch (error) {
      const errorMessage = error && error.message ? error.message : ${zipFailedLabel};
      setZipStatus(${zipFailedLabel} + ' ' + errorMessage, 'error');
      if (autoTriggered) {
        console.error('[NBLM-PORTAL] ZIP generation failed:', error);
      }
    } finally {
      zipBusy = false;
      setZipButtonState(false);
    }
  }

  function updateSections() {
    sections.forEach((section) => {
      const sectionCards = Array.from(section.querySelectorAll('[data-portal-card="true"]'));
      const hasVisibleCards = sectionCards.some((card) => !card.hidden);
      const emptyState = section.querySelector('.nblm-portal-empty-dynamic');
      if (emptyState) emptyState.hidden = hasVisibleCards;
    });
  }

  function applyFilters() {
    const query = normalize(searchInput ? searchInput.value : '');

    cards.forEach((card) => {
      const matchesFilter = activeFilter === 'all' || card.dataset.kind === activeFilter;
      const matchesQuery = !query || normalize(card.dataset.search).includes(query);
      card.hidden = !(matchesFilter && matchesQuery);
    });

    filterButtons.forEach((button) => {
      button.classList.toggle('is-active', button.dataset.portalFilter === activeFilter);
    });

    updateSections();
  }

  function closeViewer() {
    if (!viewer) return;
    viewer.hidden = true;
    viewerBody.innerHTML = '';
  }

  function openViewer(kind, src, title, label) {
    if (!viewer || !viewerBody) return;

    viewerTitle.textContent = title || '';
    viewerKind.textContent = label || '';

    viewerBody.innerHTML = '';
    let element = null;
    if (kind === 'image') {
      element = document.createElement('img');
      element.alt = title || '';
      element.src = src || '';
    } else if (kind === 'video') {
      element = document.createElement('video');
      element.controls = true;
      element.autoplay = true;
      element.preload = 'metadata';
      element.src = src || '';
    } else if (kind === 'audio') {
      element = document.createElement('audio');
      element.controls = true;
      element.autoplay = true;
      element.preload = 'metadata';
      element.src = src || '';
    } else {
      if (src) {
        window.open(src, '_blank', 'noopener,noreferrer');
      }
      return;
    }

    viewerBody.appendChild(element);

    viewer.hidden = false;
  }

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }

  if (zipButton) {
    if (!zipButton.dataset.defaultLabel) {
      zipButton.dataset.defaultLabel = zipButton.textContent || ${zipDefaultLabel};
    }
    zipButton.addEventListener('click', () => {
      downloadPortalZip(false);
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.portalFilter || 'all';
      applyFilters();
    });
  });

  Array.from(document.querySelectorAll('[data-viewer-kind]')).forEach((button) => {
    button.addEventListener('click', () => {
      openViewer(
        button.dataset.viewerKind,
        button.dataset.viewerSrc,
        button.dataset.viewerTitle,
        button.dataset.viewerLabel
      );
    });
  });

  Array.from(document.querySelectorAll('[data-viewer-close]')).forEach((button) => {
    button.addEventListener('click', closeViewer);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && viewer && !viewer.hidden) {
      closeViewer();
    }
  });

  applyFilters();

  if (window.location.hash === '#download-zip') {
    try {
      history.replaceState(null, '', window.location.href.split('#')[0]);
    } catch {}
    window.setTimeout(() => downloadPortalZip(true), 180);
  }
})();
    `;
}

function renderBriefingPortalStat(value, label) {
    return `
    <article class="nblm-portal-stat">
      <div class="nblm-portal-stat__value">${escapeHtml(String(value))}</div>
      <div class="nblm-portal-stat__label">${escapeHtml(label)}</div>
    </article>`;
}

function renderBriefingCoreViewCard(view) {
    const href = escapeHtml(encodeURI(view.relativePath));
    return `
    <article class="nblm-portal-card nblm-portal-card--embed">
      <div class="nblm-portal-card__head">
        <span class="nblm-portal-pill">${escapeHtml(view.extension.toUpperCase() || 'HTML')}</span>
        <a href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('briefingOpenAsset', undefined, 'Open file'))}</a>
      </div>
      <h3>${escapeHtml(view.title)}</h3>
      <iframe src="${href}" loading="lazy" title="${escapeHtml(view.title)}"></iframe>
    </article>`;
}

function renderBriefingEmbeddedAssetCard(asset) {
    const href = escapeHtml(encodeURI(asset.relativePath));
    return `
    <article class="nblm-portal-card nblm-portal-card--embed">
      <div class="nblm-portal-card__head">
        <span class="nblm-portal-pill">${escapeHtml(asset.type)}</span>
        <a href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('briefingOpenAsset', undefined, 'Open file'))}</a>
      </div>
      <h3>${escapeHtml(asset.title)}</h3>
      ${renderBriefingAssetEmbed(asset, href)}
    </article>`;
}

function renderBriefingLibraryAssetCard(asset) {
    const href = escapeHtml(encodeURI(asset.relativePath));
    return `
    <article class="nblm-portal-card">
      <div class="nblm-portal-card__head">
        <span class="nblm-portal-pill">${escapeHtml(asset.type)}</span>
        <span class="nblm-portal-pill is-subtle">${escapeHtml(asset.extension.toUpperCase() || 'FILE')}</span>
      </div>
      <h3>${escapeHtml(asset.title)}</h3>
      <p>${escapeHtml(asset.relativePath)}</p>
      <a class="nblm-portal-link" href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(getMessage('briefingOpenAsset', undefined, 'Open file'))}</a>
    </article>`;
}

function renderBriefingSourcePortalCard(source) {
    return `
    <article class="nblm-portal-card">
      <div class="nblm-portal-card__head">
        <span class="nblm-portal-pill">${escapeHtml(source.type)}</span>
        <span class="nblm-portal-pill ${source.active ? 'is-active' : 'is-subtle'}">${escapeHtml(source.active ? getMessage('exportSourceIncluded', undefined, 'Included') : getMessage('exportSourceExcluded', undefined, 'Excluded'))}</span>
      </div>
      <h3>${escapeHtml(source.title)}</h3>
    </article>`;
}

function renderBriefingUnavailableCard(asset) {
    return `
    <article class="nblm-portal-card">
      <div class="nblm-portal-card__head">
        <span class="nblm-portal-pill">${escapeHtml(asset.type)}</span>
        <span class="nblm-portal-pill is-subtle">${escapeHtml(asset.actionKind)}</span>
      </div>
      <h3>${escapeHtml(asset.title)}</h3>
      <p>${escapeHtml(asset.error || asset.status)}</p>
    </article>`;
}

function renderBriefingAssetEmbed(asset, href) {
    if (asset.viewKind === 'audio') {
        return `<audio controls preload="metadata" src="${href}"></audio>`;
    }
    if (asset.viewKind === 'video') {
        return `<video controls preload="metadata" src="${href}"></video>`;
    }
    if (asset.viewKind === 'image') {
        return `<img src="${href}" alt="${escapeHtml(asset.title)}" loading="lazy" />`;
    }
    return `<iframe src="${href}" loading="lazy" title="${escapeHtml(asset.title)}"></iframe>`;
}

function buildBriefingPortalStyles() {
    return `
:root {
  color-scheme: light;
  --nblm-bg: #f5efe2;
  --nblm-bg-soft: rgba(255, 255, 255, 0.74);
  --nblm-ink: #132238;
  --nblm-muted: #5a677d;
  --nblm-accent: #173662;
  --nblm-accent-soft: #eaf1ff;
  --nblm-border: rgba(210, 221, 235, 0.92);
  --nblm-line: #dbe5f2;
  --nblm-card: rgba(255, 255, 255, 0.92);
  --nblm-shadow: 0 16px 44px rgba(16, 32, 61, 0.08);
}

body.nblm-portal {
  margin: 0;
  background:
    radial-gradient(circle at top left, rgba(255, 214, 119, 0.34), transparent 28%),
    radial-gradient(circle at top right, rgba(119, 162, 255, 0.14), transparent 26%),
    linear-gradient(180deg, #fbf7ee 0%, #edf3ff 100%);
  color: var(--nblm-ink);
  font-family: "Aptos", "Segoe UI", "Helvetica Neue", sans-serif;
}

.nblm-portal-shell {
  max-width: 1240px;
  margin: 0 auto;
  padding: 28px 18px 56px;
}

.nblm-portal-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(320px, 0.95fr);
  gap: 22px;
  padding: 30px;
  margin-bottom: 18px;
  border-radius: 30px;
  background:
    linear-gradient(140deg, rgba(255, 248, 222, 0.96) 0%, rgba(255, 239, 196, 0.92) 32%, rgba(236, 243, 255, 0.98) 100%);
  border: 1px solid rgba(222, 208, 139, 0.82);
  box-shadow: 0 22px 58px rgba(16, 32, 61, 0.1);
}

.nblm-portal-eyebrow {
  display: inline-flex;
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(23, 54, 98, 0.09);
  color: #23436d;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.nblm-portal-hero__copy {
  min-width: 0;
}

.nblm-portal-hero h1 {
  margin: 16px 0 12px;
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(34px, 4vw, 54px);
  line-height: 1.02;
  letter-spacing: -0.03em;
}

.nblm-portal-hero p {
  margin: 0 0 18px;
  color: #485970;
  font-size: 15px;
  line-height: 1.75;
  max-width: 66ch;
}

.nblm-portal-hero__meta {
  margin-bottom: 18px;
  color: #5b6980;
  font-size: 13px;
  font-weight: 600;
}

.nblm-portal-hero__meta.is-success {
  color: #156736;
}

.nblm-portal-hero__meta.is-error {
  color: #9f1239;
}

.nblm-portal-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.nblm-portal-btn,
.nblm-portal-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  text-decoration: none;
  font-weight: 600;
  transition: transform 160ms ease, background 160ms ease, color 160ms ease, border-color 160ms ease;
}

.nblm-portal-btn {
  background: rgba(255, 255, 255, 0.86);
  color: #23436d;
  border: 1px solid rgba(186, 201, 223, 0.74);
  cursor: pointer;
}

.nblm-portal-btn.is-primary {
  background: var(--nblm-accent);
  color: #fff;
  border-color: transparent;
}

.nblm-portal-btn[disabled] {
  opacity: 0.6;
  cursor: default;
  transform: none !important;
}

.nblm-portal-btn:hover,
.nblm-portal-link:hover,
.nblm-portal-filter:hover,
.nblm-portal-preview-button:hover,
.nblm-portal-viewer__close:hover {
  transform: translateY(-1px);
}

.nblm-portal-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  align-content: start;
}

.nblm-portal-stat,
.nblm-portal-card {
  border-radius: 22px;
  background: var(--nblm-card);
  border: 1px solid var(--nblm-border);
  box-shadow: var(--nblm-shadow);
  backdrop-filter: blur(16px);
}

.nblm-portal-stat {
  min-height: 106px;
  padding: 16px 18px;
}

.nblm-portal-stat__value {
  margin-bottom: 8px;
  color: #173662;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 30px;
  font-weight: 700;
}

.nblm-portal-stat__label {
  color: #596982;
  font-size: 13px;
  font-weight: 600;
}

.nblm-portal-toolbar {
  position: sticky;
  top: 14px;
  z-index: 5;
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 14px;
  margin-bottom: 18px;
  padding: 14px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid var(--nblm-border);
  box-shadow: var(--nblm-shadow);
  backdrop-filter: blur(18px);
}

.nblm-portal-search {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.nblm-portal-search span {
  color: #56657e;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.nblm-portal-search input {
  width: 100%;
  min-width: 0;
  padding: 14px 16px;
  border-radius: 16px;
  border: 1px solid var(--nblm-line);
  background: #fff;
  color: var(--nblm-ink);
  font: inherit;
}

.nblm-portal-filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-content: center;
  justify-content: flex-end;
}

.nblm-portal-filter {
  min-height: 42px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(199, 210, 227, 0.84);
  background: rgba(255, 255, 255, 0.82);
  color: #244269;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.nblm-portal-filter.is-active {
  background: var(--nblm-accent);
  border-color: var(--nblm-accent);
  color: #fff;
}

.nblm-portal-section {
  margin-bottom: 18px;
  padding: 22px;
  border-radius: 26px;
  background: var(--nblm-bg-soft);
  border: 1px solid rgba(219, 229, 242, 0.9);
  backdrop-filter: blur(16px);
}

.nblm-portal-section--compact {
  padding-top: 18px;
  padding-bottom: 18px;
}

.nblm-portal-section__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.nblm-portal-section__head h2 {
  margin: 0 0 6px;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 30px;
}

.nblm-portal-section__head p {
  margin: 0;
  color: #56657e;
  max-width: 64ch;
}

.nblm-portal-inline-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.nblm-portal-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
}

.nblm-portal-grid--wide {
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
}

.nblm-portal-grid--mindmaps {
  grid-template-columns: 1fr;
}

.nblm-portal-card {
  min-width: 0;
  padding: 16px;
}

.nblm-portal-card[hidden] {
  display: none !important;
}

.nblm-portal-card--surface {
  overflow: hidden;
}

.nblm-portal-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.nblm-portal-card__head a {
  color: #23436d;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.nblm-portal-card h3 {
  margin: 0;
  font-size: 18px;
  line-height: 1.4;
  word-break: break-word;
}

.nblm-portal-card p {
  margin: 12px 0 0;
  color: #5b6981;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.nblm-portal-card__hint {
  font-size: 14px;
  line-height: 1.6;
}

.nblm-portal-mindmap-frame {
  margin-top: 14px;
  border-radius: 22px;
  overflow: hidden;
  border: 1px solid #d7e1ee;
  background:
    radial-gradient(circle at top left, rgba(255, 224, 145, 0.34), transparent 32%),
    linear-gradient(180deg, #fff7de 0%, #f1f6ff 100%);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.44);
}

.nblm-portal-mindmap-frame iframe {
  display: block;
  width: 100%;
  height: clamp(620px, 76vh, 980px);
  border: none;
  background: transparent;
}

.nblm-portal-preview-button {
  position: relative;
  display: block;
  width: 100%;
  margin-top: 14px;
  padding: 0;
  border: none;
  border-radius: 18px;
  overflow: hidden;
  background: linear-gradient(180deg, #f8fbff 0%, #edf3ff 100%);
  text-decoration: none;
  cursor: zoom-in;
}

.nblm-portal-preview-button iframe,
.nblm-portal-preview-button img,
.nblm-portal-preview-button video {
  display: block;
  width: 100%;
  min-height: 260px;
  border: 1px solid #d7e1ee;
  border-radius: 18px;
  background: #f6f9ff;
  object-fit: contain;
  pointer-events: none;
}

.nblm-portal-preview-button__badge {
  position: absolute;
  top: 14px;
  left: 14px;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  background: rgba(19, 34, 56, 0.82);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  box-shadow: 0 8px 24px rgba(9, 18, 32, 0.2);
}

.nblm-portal-preview-placeholder {
  display: grid;
  place-items: center;
  min-height: 260px;
  padding: 24px;
  border: 1px solid #d7e1ee;
  border-radius: 18px;
  background:
    radial-gradient(circle at top left, rgba(255, 224, 145, 0.34), transparent 32%),
    linear-gradient(180deg, #fff7de 0%, #f1f6ff 100%);
  color: #23436d;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.6;
  text-align: center;
}

.nblm-portal-preview-button.is-mindmap img {
  aspect-ratio: 1 / 1;
  min-height: 0;
  background:
    radial-gradient(circle at top left, rgba(255, 224, 145, 0.34), transparent 32%),
    linear-gradient(180deg, #fff7de 0%, #f1f6ff 100%);
}

.nblm-portal-preview-button.is-mindmap {
  cursor: pointer;
}

.nblm-portal-preview-button.is-external {
  cursor: pointer;
}

.nblm-portal-preview-button.is-mindmap .nblm-portal-preview-placeholder {
  aspect-ratio: 1 / 1;
  min-height: 0;
}

.nblm-portal-preview-button.is-mindmap::after {
  content: "";
  position: absolute;
  inset: auto 0 0 0;
  height: 36%;
  background: linear-gradient(180deg, rgba(19, 34, 56, 0) 0%, rgba(19, 34, 56, 0.18) 100%);
  pointer-events: none;
}

audio {
  width: 100%;
  margin-top: 14px;
}

.nblm-portal-pill {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  background: #edf3ff;
  color: #29486f;
  font-size: 12px;
  font-weight: 700;
}

.nblm-portal-pill.is-active {
  background: #e7f5eb;
  color: #156736;
}

.nblm-portal-pill.is-subtle {
  background: #eef2f7;
  color: #59677c;
}

.nblm-portal-link {
  border: 1px solid rgba(199, 210, 227, 0.84);
  background: #fff;
  color: #23436d;
  width: fit-content;
  white-space: normal;
  text-align: left;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.nblm-portal-link.is-muted {
  border-style: dashed;
  color: #6c788c;
}

.nblm-portal-empty {
  padding: 18px;
  border-radius: 18px;
  background: #f6f8fb;
  border: 1px dashed #cad7e7;
  color: #5b6981;
}

.nblm-portal-viewer[hidden] {
  display: none !important;
}

.nblm-portal-viewer {
  position: fixed;
  inset: 0;
  z-index: 9999;
}

.nblm-portal-viewer__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(9, 18, 32, 0.72);
  backdrop-filter: blur(8px);
}

.nblm-portal-viewer__dialog {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 14px;
  max-width: min(1100px, calc(100vw - 32px));
  max-height: calc(100vh - 32px);
  margin: 16px auto;
  padding: 18px;
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 28px 90px rgba(0, 0, 0, 0.34);
}

.nblm-portal-viewer__close {
  justify-self: end;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(199, 210, 227, 0.84);
  background: #fff;
  color: #23436d;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.nblm-portal-viewer__meta {
  display: grid;
  gap: 6px;
}

.nblm-portal-viewer__eyebrow {
  color: #5a6881;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.nblm-portal-viewer__meta h2 {
  margin: 0;
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(24px, 2.8vw, 36px);
  line-height: 1.08;
}

.nblm-portal-viewer__body {
  min-height: 320px;
  max-height: calc(100vh - 210px);
  overflow: auto;
  border-radius: 22px;
  background: #f4f7fd;
}

.nblm-portal-viewer__body iframe,
.nblm-portal-viewer__body img,
.nblm-portal-viewer__body video,
.nblm-portal-viewer__body audio {
  display: block;
  width: 100%;
  border: none;
  background: #fff;
}

.nblm-portal-viewer__body iframe {
  min-height: calc(100vh - 260px);
}

.nblm-portal-viewer__body img,
.nblm-portal-viewer__body video {
  max-height: calc(100vh - 260px);
  object-fit: contain;
}

@media (max-width: 860px) {
  .nblm-portal-hero {
    grid-template-columns: 1fr;
  }

  .nblm-portal-toolbar {
    grid-template-columns: 1fr;
  }

  .nblm-portal-filter-row {
    justify-content: flex-start;
  }

  .nblm-portal-section__head {
    flex-direction: column;
  }

  .nblm-portal-stats,
  .nblm-portal-grid,
  .nblm-portal-grid--wide {
    grid-template-columns: 1fr;
  }

  .nblm-portal-viewer__dialog {
    margin: 8px;
    max-width: calc(100vw - 16px);
    max-height: calc(100vh - 16px);
  }

  .nblm-portal-viewer__body iframe {
    min-height: 56vh;
  }

  .nblm-portal-mindmap-frame iframe {
    height: 72vh;
  }
}
`;
}

function cloneElementHtml(element) {
    if (!element) return '';
    const clonedElement = element.cloneNode(true);
    stripFrameworkAttributes(clonedElement);
    removeUnwantedExportNodes(clonedElement, ['button', 'mat-icon']);
    return clonedElement.innerHTML.trim();
}

function removeUnwantedExportNodes(root, selectors) {
    root.querySelectorAll(selectors.join(', ')).forEach((element) => element.remove());
}

function stripFrameworkAttributes(root) {
    root.querySelectorAll('*').forEach((element) => {
        Array.from(element.attributes).forEach((attribute) => {
            if (
                attribute.name.startsWith('_ngcontent-') ||
                attribute.name.startsWith('_nghost-') ||
                attribute.name === 'jslog' ||
                attribute.name === 'data-start-index'
            ) {
                element.removeAttribute(attribute.name);
            }
        });
    });
}

function syncClonedFormValues(sourceRoot, clonedRoot) {
    sourceRoot.querySelectorAll('textarea').forEach((textarea, index) => {
        const clonedTextarea = clonedRoot.querySelectorAll('textarea')[index];
        if (!clonedTextarea) return;
        clonedTextarea.textContent = textarea.value;
        clonedTextarea.setAttribute('readonly', 'true');
    });

    sourceRoot.querySelectorAll('input[type="checkbox"]').forEach((checkbox, index) => {
        const clonedCheckbox = clonedRoot.querySelectorAll('input[type="checkbox"]')[index];
        if (!clonedCheckbox) return;
        if (checkbox.checked) clonedCheckbox.setAttribute('checked', 'checked');
        else clonedCheckbox.removeAttribute('checked');
    });
}

/**
 * Shows a modal with folder input, prefix filter, and checkboxes for each item.
 * Returns { folderName, selectedTitles: Set<string> } or null if cancelled.
 */
function showConfigModal(allTitles, options = {}) {
    return new Promise((resolve) => {
        const existing = document.getElementById('nblm-config-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'nblm-config-overlay';
        overlay.className = 'nblm-modal-overlay';

        const i18n = (key, substitutions, fallback = key) => getMessage(key, substitutions, fallback);
        const modalTitle = i18n(options.modalTitleKey || 'modalTitle', undefined, options.modalTitleFallback || 'Configure download');
        const startBtnLabel = i18n(options.startBtnKey || 'startBtn', undefined, options.startBtnFallback || 'Download');
        const folderLabel = i18n(options.folderLabelKey || 'folderLabel', undefined, options.folderLabelFallback || 'Destination folder');
        const folderPlaceholder = i18n(options.folderPlaceholderKey || 'folderPlaceholder', undefined, options.folderPlaceholderFallback || 'Folder name...');
        const folderHint = options.folderHintKey
            ? i18n(options.folderHintKey, undefined, options.folderHintFallback || '')
            : (options.folderHintFallback || '');
        const prefixLabel = i18n(options.prefixLabelKey || 'prefixLabel', undefined, options.prefixLabelFallback || 'Prefix filter');
        const prefixPlaceholder = i18n(options.prefixPlaceholderKey || 'prefixPlaceholder', undefined, options.prefixPlaceholderFallback || 'E.g. M-1 (leave empty to download all)');
        const prefixHint = i18n(options.prefixHintKey || 'prefixHint', undefined, options.prefixHintFallback || 'Only files whose name starts with this text will be downloaded. Leave empty to download all.');
        const previewLabel = i18n(options.previewLabelKey || 'previewLabel', undefined, options.previewLabelFallback || 'Matching files');
        const defaultFolderValue = escapeHtml(options.defaultFolder || 'NotebookLM');
        const allowEmptySelection = Boolean(options.allowEmptySelection);

        // Track checked state per title
        const checked = new Set(allTitles);

        overlay.innerHTML = `
        <div class="nblm-modal">
            <div class="nblm-modal-header">
                <mat-icon class="mat-icon google-symbols" style="font-size:28px;width:28px;height:28px;color:${escapeHtml(options.iconColor || '#8ab4f8')};">${escapeHtml(options.icon || 'download')}</mat-icon>
                <h2>${modalTitle}</h2>
            </div>

            <div class="nblm-modal-body">
                <label class="nblm-label" for="nblm-folder-input">${folderLabel}</label>
                <input id="nblm-folder-input" class="nblm-input" type="text" value="${defaultFolderValue}" placeholder="${folderPlaceholder}" spellcheck="false" />
                ${folderHint ? `<div class="nblm-hint">${escapeHtml(folderHint)}</div>` : ''}

                <label class="nblm-label" for="nblm-prefix-input">${prefixLabel}</label>
                <input id="nblm-prefix-input" class="nblm-input" type="text" placeholder="${prefixPlaceholder}" spellcheck="false" />
                <div class="nblm-hint">${prefixHint}</div>

                <div class="nblm-preview-header">
                    <div class="nblm-preview-header-left">
                        <span>${previewLabel}</span>
                        <button id="nblm-toggle-all" class="nblm-toggle-btn">${i18n('selectAll')}</button>
                    </div>
                    <span id="nblm-match-count" class="nblm-badge">0 / ${allTitles.length}</span>
                </div>
                <div id="nblm-preview-list" class="nblm-preview-list"></div>
            </div>

            <div class="nblm-modal-footer">
                <button id="nblm-cancel-btn" class="nblm-btn nblm-btn-secondary">${i18n('cancelBtn')}</button>
                <button id="nblm-start-btn" class="nblm-btn nblm-btn-primary">${startBtnLabel}</button>
            </div>
        </div>`;

        document.body.appendChild(overlay);
        enhanceModalWithSupportCard(overlay);

        const folderInput = document.getElementById('nblm-folder-input');
        const prefixInput = document.getElementById('nblm-prefix-input');
        const previewList = document.getElementById('nblm-preview-list');
        const matchCount = document.getElementById('nblm-match-count');
        const toggleAllBtn = document.getElementById('nblm-toggle-all');
        const cancelBtn = document.getElementById('nblm-cancel-btn');
        const startBtn = document.getElementById('nblm-start-btn');

        function getVisibleTitles() {
            const prefix = prefixInput.value.trim();
            return getMatchingTitles(allTitles, prefix);
        }

        function updateBadge() {
            const visible = getVisibleTitles();
            const checkedVisible = visible.filter(t => checked.has(t));
            matchCount.textContent = `${checkedVisible.length} / ${visible.length}`;
            matchCount.className = checkedVisible.length > 0 ? 'nblm-badge nblm-badge-ok' : 'nblm-badge nblm-badge-empty';
            startBtn.textContent = `${startBtnLabel} (${checkedVisible.length})`;
            startBtn.disabled = !allowEmptySelection && checkedVisible.length === 0;

            // Toggle button text
            const allChecked = visible.every(t => checked.has(t));
            toggleAllBtn.textContent = allChecked ? i18n('selectNone') : i18n('selectAll');
        }

        function renderList() {
            const prefix = prefixInput.value.trim();
            const visible = getVisibleTitles();

            if (visible.length === 0 && prefix) {
                previewList.innerHTML = `<div class="nblm-preview-empty">${i18n('noMatches')}</div>`;
                updateBadge();
                return;
            }

            const items = visible.slice(0, 100);
            previewList.innerHTML = items.map((t, i) => {
                const id = `nblm-cb-dl-${i}`;
                const isChecked = checked.has(t) ? 'checked' : '';
                let display = escapeHtml(t);
                if (prefix) {
                    const safeP = escapeRegex(prefix);
                    display = display.replace(new RegExp(`^(${safeP})`, 'i'), '<mark>$1</mark>');
                }
                return `<label class="nblm-preview-item nblm-cb-row" for="${id}">
                    <input type="checkbox" id="${id}" class="nblm-cb" data-title="${escapeHtml(t)}" ${isChecked} />
                    <span class="nblm-cb-label">${display}</span>
                </label>`;
            }).join('');

            if (visible.length > 100) {
                previewList.innerHTML += `<div class="nblm-preview-more">... +${visible.length - 100} ${i18n('moreItems')}</div>`;
            }

            // Attach change listeners
            previewList.querySelectorAll('.nblm-cb').forEach(cb => {
                cb.addEventListener('change', () => {
                    const title = cb.dataset.title;
                    if (cb.checked) checked.add(title);
                    else checked.delete(title);
                    updateBadge();
                });
            });

            updateBadge();
        }

        // When prefix changes: update visible set, auto-check matching, render
        prefixInput.addEventListener('input', () => {
            const prefix = prefixInput.value.trim();
            if (prefix) {
                // Auto-check only matching titles, uncheck non-matching
                const matching = getMatchingTitles(allTitles, prefix);
                const matchSet = new Set(matching);
                for (const t of allTitles) {
                    if (matchSet.has(t)) checked.add(t);
                    else checked.delete(t);
                }
            } else {
                // No prefix: check all
                for (const t of allTitles) checked.add(t);
            }
            renderList();
        });

        // Toggle all/none
        toggleAllBtn.onclick = () => {
            const visible = getVisibleTitles();
            const allChecked = visible.every(t => checked.has(t));
            for (const t of visible) {
                if (allChecked) checked.delete(t);
                else checked.add(t);
            }
            renderList();
        };

        renderList();
        setTimeout(() => folderInput.select(), 100);

        function cleanup() { overlay.remove(); }

        cancelBtn.onclick = () => { cleanup(); resolve(null); };
        overlay.onclick = (e) => { if (e.target === overlay) { cleanup(); resolve(null); } };

        startBtn.onclick = () => {
            const folderName = folderInput.value.trim() || 'NotebookLM';
            const visible = getVisibleTitles();
            const selectedTitles = new Set(visible.filter(t => checked.has(t)));
            if (!allowEmptySelection && selectedTitles.size === 0) return;
            cleanup();
            resolve({ folderName, selectedTitles });
        };

        const handleEnter = (e) => { if (e.key === 'Enter') startBtn.click(); };
        folderInput.addEventListener('keydown', handleEnter);
        prefixInput.addEventListener('keydown', handleEnter);

        const handleEscape = (e) => { if (e.key === 'Escape') { cleanup(); resolve(null); } };
        document.addEventListener('keydown', handleEscape, { once: true });
    });
}

function getMatchingTitles(titles, prefix) {
    if (!prefix) return titles;
    try {
        const regex = new RegExp('^' + escapeRegex(prefix), 'i');
        return titles.filter(t => regex.test(t));
    } catch {
        return titles.filter(t => t.toLowerCase().startsWith(prefix.toLowerCase()));
    }
}

function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

async function handleSourceNumberClick() {
    if (!chrome.runtime?.id) {
        alert(getMessage('alertExtensionDisconnected', undefined, "Extension disconnected!\n\nPlease refresh this page (F5) and try again."));
        return;
    }
    if (isProcessing) return;

    const entries = getSourceEntries();
    if (entries.length === 0) {
        showToast(getMessage('sourceNoSources', undefined, 'No sources found.'));
        return;
    }

    const config = await showSourceActionModal(SOURCE_ACTION_NUMBER, entries);
    if (!config || config.selectedRows.length === 0) return;

    startSourceNumberingProcess(config.selectedRows, config.targetNumber, config.sortMode);
}

async function handleSourceDeleteClick() {
    if (!chrome.runtime?.id) {
        alert(getMessage('alertExtensionDisconnected', undefined, "Extension disconnected!\n\nPlease refresh this page (F5) and try again."));
        return;
    }
    if (isProcessing) return;

    const entries = getSourceEntries();
    if (entries.length === 0) {
        showToast(getMessage('sourceNoSources', undefined, 'No sources found.'));
        return;
    }

    const config = await showSourceActionModal(SOURCE_ACTION_DELETE, entries);
    if (!config || config.selectedRows.length === 0) return;

    const confirmed = await showSourceDeleteConfirmModal(config.selectedRows.length);
    if (!confirmed) return;

    startSourceDeleteProcess(config.selectedRows);
}

async function handleSourceSortClick() {
    if (!chrome.runtime?.id) {
        alert(getMessage('alertExtensionDisconnected', undefined, "Extension disconnected!\n\nPlease refresh this page (F5) and try again."));
        return;
    }
    if (isProcessing) return;

    const entries = getSourceEntries();
    if (entries.length === 0) {
        showToast(getMessage('sourceNoSources', undefined, 'No sources found.'));
        return;
    }

    showToast(getMessage('sourceSortTemporaryNotice', undefined, 'Temporary source order only: NotebookLM restores the original order after refresh.'));

    const config = await showSourceActionModal(SOURCE_ACTION_SORT, entries);
    if (!config || config.selectedRows.length === 0) return;

    applySourceSort(config.selectedRows);
}

function getSourceEntries() {
    return Array.from(document.querySelectorAll(SELECTORS.SOURCE_ITEM))
        .map((item, index) => buildSourceEntry(item, index))
        .filter(Boolean);
}

function buildSourceEntry(item, index) {
    const title = getSourceTitle(item);
    const moreButton = item.querySelector(SELECTORS.SOURCE_MORE_BUTTON);
    if (!title || !moreButton) return null;

    const typeKey = getSourceTypeKey(item, title);
    const dateInfo = getSourceDateInfo(item, title);
    const sourceUrl = getSourceUrl(item, title);

    return {
        id: getSourceItemId(item, index),
        title,
        typeKey,
        typeLabel: getSourceTypeLabel(typeKey),
        dateValue: dateInfo.value,
        dateLabel: dateInfo.label,
        datePrecision: dateInfo.precision,
        url: sourceUrl,
        hostLabel: getUrlHostLabel(sourceUrl),
        isChecked: Boolean(item.querySelector(SELECTORS.SOURCE_CHECKBOX)?.checked),
        currentIndex: index
    };
}

function getSourceTitle(item) {
    const candidates = getSourceTitleCandidates(item);
    const numberedCandidate = candidates.find(title => hasLeadingNumber(title));
    if (numberedCandidate) return numberedCandidate;
    return candidates[0] || '';
}

function getSourceTitleCandidates(item) {
    const titleElement = item?.querySelector?.(SELECTORS.SOURCE_TITLE);
    const titleSpan = titleElement?.querySelector?.('span');
    const stretchedButton = item?.querySelector?.(SELECTORS.SOURCE_STRETCHED_BUTTON);

    const candidates = [
        titleSpan?.innerText,
        titleElement?.innerText,
        stretchedButton?.getAttribute?.('aria-label'),
        titleElement?.getAttribute?.('aria-label')
    ]
        .map(value => (value || '').trim())
        .filter(Boolean);

    return [...new Set(candidates)];
}

function getSourceItemId(item, index) {
    const moreButton = item?.querySelector?.(SELECTORS.SOURCE_MORE_BUTTON);
    return moreButton?.id || `${getSourceTitle(item)}::${index}`;
}

function getSourceTypeKey(item, title = '') {
    const iconText = normalizeText(item?.querySelector?.(SELECTORS.SOURCE_ICON)?.innerText || item?.querySelector?.(SELECTORS.SOURCE_ICON)?.textContent || '');
    const titleText = String(title || '').toLowerCase();

    if (iconText === 'video_youtube' || iconText === 'subscriptions' || iconText === 'smart_display' || iconText === 'movie') return 'video';
    if (iconText === 'audio_file' || iconText === 'audiotrack' || iconText === 'headphones') return 'audio';
    if (item?.querySelector?.(SELECTORS.SOURCE_FAVICON)) return 'web';
    if (iconText === 'drive_pdf' || titleText.endsWith('.pdf')) return 'pdf';
    if (iconText === 'markdown' || titleText.endsWith('.md') || titleText.endsWith('.markdown')) return 'markdown';
    if (titleText.endsWith('.docx') || titleText.endsWith('.doc')) return 'word';
    if (titleText.endsWith('.xlsx') || titleText.endsWith('.xls') || titleText.endsWith('.csv')) return 'spreadsheet';
    if (titleText.endsWith('.pptx') || titleText.endsWith('.ppt')) return 'presentation';
    if (iconText === 'description' || iconText === 'article') return 'document';
    return 'file';
}

function getSourceTypeLabel(typeKey) {
    switch (typeKey) {
        case 'video': return getMessage('sourceTypeVideo', undefined, 'Video');
        case 'audio': return getMessage('sourceTypeAudio', undefined, 'Audio');
        case 'web': return getMessage('sourceTypeWeb', undefined, 'Web');
        case 'pdf': return getMessage('sourceTypePdf', undefined, 'PDF');
        case 'markdown': return getMessage('sourceTypeMarkdown', undefined, 'Markdown');
        case 'word': return getMessage('sourceTypeWord', undefined, 'Word');
        case 'spreadsheet': return getMessage('sourceTypeSpreadsheet', undefined, 'Spreadsheet');
        case 'presentation': return getMessage('sourceTypePresentation', undefined, 'Presentation');
        case 'document': return getMessage('sourceTypeDocument', undefined, 'Document');
        default: return getMessage('sourceTypeFile', undefined, 'File');
    }
}

function getSourceDateInfo(item, title = '') {
    const candidates = getSourceDateCandidates(item, title);
    let bestMatch = null;

    for (const candidate of candidates) {
        const matches = extractDateCandidatesFromText(candidate);
        for (const match of matches) {
            bestMatch = pickBetterSourceDateMatch(bestMatch, match);
        }
    }

    if (!bestMatch) {
        return {
            value: null,
            label: getMessage('sourceDateUnknown', undefined, 'Unknown date'),
            precision: 0
        };
    }

    return bestMatch;
}

function getSourceDateCandidates(item, title = '') {
    const stretchedButton = item?.querySelector?.(SELECTORS.SOURCE_STRETCHED_BUTTON);
    const moreButton = item?.querySelector?.(SELECTORS.SOURCE_MORE_BUTTON);
    const favicon = item?.querySelector?.(SELECTORS.SOURCE_FAVICON);
    const faviconSource = favicon?.getAttribute?.('src') || '';
    const underlyingUrl = extractUnderlyingUrlFromFavicon(faviconSource);

    const candidates = [
        title,
        ...getSourceTitleCandidates(item),
        stretchedButton?.getAttribute?.('aria-label'),
        moreButton?.getAttribute?.('aria-description'),
        item?.getAttribute?.('aria-label'),
        item?.innerText,
        underlyingUrl,
        faviconSource
    ]
        .map((value) => String(value || '').trim())
        .filter(Boolean);

    return [...new Set(candidates)];
}

function extractUnderlyingUrlFromFavicon(source = '') {
    if (!source) return '';

    try {
        const faviconUrl = new URL(source, window.location.origin);
        const params = faviconUrl.searchParams;
        const nestedUrl = params.get('domain') || params.get('url') || params.get('domain_url');
        if (nestedUrl) return decodeURIComponent(nestedUrl);
    } catch { }

    const match = source.match(/[?&](?:domain|url|domain_url)=([^&]+)/i);
    return match ? decodeURIComponent(match[1]) : '';
}

function getSourceUrl(item, title = '') {
    const stretchedButton = item?.querySelector?.(SELECTORS.SOURCE_STRETCHED_BUTTON);
    const moreButton = item?.querySelector?.(SELECTORS.SOURCE_MORE_BUTTON);
    const favicon = item?.querySelector?.(SELECTORS.SOURCE_FAVICON);
    const faviconSource = favicon?.getAttribute?.('src') || '';
    const underlyingUrl = extractUnderlyingUrlFromFavicon(faviconSource);

    const candidates = [
        underlyingUrl,
        stretchedButton?.getAttribute?.('href'),
        stretchedButton?.getAttribute?.('data-url'),
        stretchedButton?.getAttribute?.('aria-description'),
        stretchedButton?.getAttribute?.('aria-label'),
        moreButton?.getAttribute?.('aria-description'),
        moreButton?.getAttribute?.('aria-label'),
        item?.getAttribute?.('aria-description'),
        item?.getAttribute?.('aria-label'),
        title,
        item?.innerText,
        faviconSource
    ]
        .map((value) => String(value || '').trim())
        .filter(Boolean);

    for (const candidate of candidates) {
        const urls = extractHttpUrls(candidate);
        if (urls.length > 0) return urls[0];
    }

    return '';
}

function extractHttpUrls(value = '') {
    const matches = String(value || '').match(/https?:\/\/[^\s<>"'`)\]]+/gi) || [];
    return matches
        .map(cleanDetectedUrl)
        .filter(Boolean);
}

function cleanDetectedUrl(value = '') {
    return String(value || '')
        .trim()
        .replace(/[),.;:!?]+$/g, '');
}

function getUrlHostLabel(value = '') {
    if (!value) return '';

    try {
        return new URL(value).hostname.replace(/^www\./i, '');
    } catch {
        return '';
    }
}

function extractDateCandidatesFromText(value) {
    const normalizedValue = normalizeText(value);
    if (!normalizedValue) return [];

    const matches = [];
    let regexMatch = null;

    const yearMonthDayRegex = /\b((?:19|20)\d{2})[\/._-](0?[1-9]|1[0-2])[\/._-](0?[1-9]|[12]\d|3[01])\b/g;
    while ((regexMatch = yearMonthDayRegex.exec(normalizedValue))) {
        const match = createSourceDateMatch(regexMatch[1], regexMatch[2], regexMatch[3], 3);
        if (match) matches.push(match);
    }

    const dayMonthYearRegex = /\b(0?[1-9]|[12]\d|3[01])[\/._-](0?[1-9]|1[0-2])[\/._-]((?:19|20)\d{2})\b/g;
    while ((regexMatch = dayMonthYearRegex.exec(normalizedValue))) {
        const match = createSourceDateMatch(regexMatch[3], regexMatch[2], regexMatch[1], 3);
        if (match) matches.push(match);
    }

    const yearMonthRegex = /\b((?:19|20)\d{2})[\/._-](0?[1-9]|1[0-2])\b/g;
    while ((regexMatch = yearMonthRegex.exec(normalizedValue))) {
        const match = createSourceDateMatch(regexMatch[1], regexMatch[2], 1, 2);
        if (match) matches.push(match);
    }

    const monthYearRegex = new RegExp(`\\b(${SOURCE_MONTH_PATTERN})\\s+((?:19|20)\\d{2})\\b`, 'g');
    while ((regexMatch = monthYearRegex.exec(normalizedValue))) {
        const month = SOURCE_MONTH_ALIASES[regexMatch[1]];
        const match = createSourceDateMatch(regexMatch[2], month, 1, 2);
        if (match) matches.push(match);
    }

    const dayMonthNameYearRegex = new RegExp(`\\b(0?[1-9]|[12]\\d|3[01])\\s+(?:de\\s+)?(${SOURCE_MONTH_PATTERN})\\s+(?:de\\s+)?((?:19|20)\\d{2})\\b`, 'g');
    while ((regexMatch = dayMonthNameYearRegex.exec(normalizedValue))) {
        const month = SOURCE_MONTH_ALIASES[regexMatch[2]];
        const match = createSourceDateMatch(regexMatch[3], month, regexMatch[1], 3);
        if (match) matches.push(match);
    }

    const monthNameDayYearRegex = new RegExp(`\\b(${SOURCE_MONTH_PATTERN})\\s+(0?[1-9]|[12]\\d|3[01])(?:st|nd|rd|th)?(?:,)?\\s+((?:19|20)\\d{2})\\b`, 'g');
    while ((regexMatch = monthNameDayYearRegex.exec(normalizedValue))) {
        const month = SOURCE_MONTH_ALIASES[regexMatch[1]];
        const match = createSourceDateMatch(regexMatch[3], month, regexMatch[2], 3);
        if (match) matches.push(match);
    }

    const yearRegex = /\b((?:19|20)\d{2})\b/g;
    while ((regexMatch = yearRegex.exec(normalizedValue))) {
        const match = createSourceDateMatch(regexMatch[1], 1, 1, 1);
        if (match) matches.push(match);
    }

    return dedupeSourceDateMatches(matches);
}

function createSourceDateMatch(yearValue, monthValue, dayValue, precision) {
    const year = Number.parseInt(yearValue, 10);
    const month = Number.parseInt(monthValue, 10);
    const day = Number.parseInt(dayValue, 10);
    if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return null;
    if (year < 1900 || year > 2100) return null;

    const date = new Date(Date.UTC(year, month - 1, day));
    if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() + 1 !== month ||
        date.getUTCDate() !== day
    ) {
        return null;
    }

    return {
        value: date.getTime(),
        label: formatSourceDateLabel(year, month, day, precision),
        precision
    };
}

function formatSourceDateLabel(year, month, day, precision) {
    const paddedMonth = String(month).padStart(2, '0');
    const paddedDay = String(day).padStart(2, '0');
    if (precision >= 3) return `${year}-${paddedMonth}-${paddedDay}`;
    if (precision === 2) return `${year}-${paddedMonth}`;
    return String(year);
}

function dedupeSourceDateMatches(matches) {
    const seen = new Set();
    return matches.filter((match) => {
        const key = `${match.value}:${match.precision}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function pickBetterSourceDateMatch(currentMatch, candidateMatch) {
    if (!currentMatch) return candidateMatch;
    if (candidateMatch.precision !== currentMatch.precision) {
        return candidateMatch.precision > currentMatch.precision ? candidateMatch : currentMatch;
    }
    if (candidateMatch.value !== currentMatch.value) {
        return candidateMatch.value > currentMatch.value ? candidateMatch : currentMatch;
    }
    return currentMatch;
}

function findSourceItemById(targetId) {
    return Array.from(document.querySelectorAll(SELECTORS.SOURCE_ITEM))
        .find(item => getSourceItemId(item) === targetId) || null;
}

function normalizeSourceSortCriteria(criteria) {
    const uniqueCriteria = [];
    for (const criterion of criteria) {
        if (!criterion || criterion === SOURCE_SORT_CRITERION_NONE || uniqueCriteria.includes(criterion)) continue;
        uniqueCriteria.push(criterion);
    }
    return uniqueCriteria;
}

function compareSourceEntriesByCriteria(left, right, criteria) {
    for (const criterion of normalizeSourceSortCriteria(criteria)) {
        const comparison = compareSourceEntriesByCriterion(left, right, criterion);
        if (comparison !== 0) return comparison;
    }

    return left.currentIndex - right.currentIndex;
}

function compareSourceEntriesByCriterion(left, right, criterion) {
    if (criterion === SOURCE_SORT_CRITERION_NAME) {
        return stripLeadingNumber(left.title).localeCompare(stripLeadingNumber(right.title), undefined, { sensitivity: 'base' });
    }

    if (criterion === SOURCE_SORT_CRITERION_TYPE) {
        const typeComparison = left.typeLabel.localeCompare(right.typeLabel, undefined, { sensitivity: 'base' });
        if (typeComparison !== 0) return typeComparison;
        return stripLeadingNumber(left.title).localeCompare(stripLeadingNumber(right.title), undefined, { sensitivity: 'base' });
    }

    if (criterion === SOURCE_SORT_CRITERION_DATE) {
        const leftHasDate = Number.isFinite(left.dateValue);
        const rightHasDate = Number.isFinite(right.dateValue);
        if (leftHasDate && rightHasDate && left.dateValue !== right.dateValue) {
            return right.dateValue - left.dateValue;
        }
        if (leftHasDate && !rightHasDate) return -1;
        if (!leftHasDate && rightHasDate) return 1;

        const leftPrecision = Number(left.datePrecision || 0);
        const rightPrecision = Number(right.datePrecision || 0);
        if (leftPrecision !== rightPrecision) return rightPrecision - leftPrecision;

        return stripLeadingNumber(left.title).localeCompare(stripLeadingNumber(right.title), undefined, { sensitivity: 'base' });
    }

    return 0;
}

function getSourceListContainer() {
    const firstItem = document.querySelector(SELECTORS.SOURCE_ITEM);
    return firstItem?.parentElement || null;
}

function refreshSourceAnimationDelays(container) {
    const sourceItems = Array.from(container.children)
        .filter((child) => child?.classList?.contains('single-source-container'));

    sourceItems.forEach((item, index) => {
        item.style.animationDelay = `${(index * 0.05).toFixed(2).replace(/\.00$/, '')}s`;
    });
}

function applySourceSort(selectedRows) {
    const container = getSourceListContainer();
    if (!container) {
        showToast(getMessage('sourceSortUnavailable', undefined, 'The source list could not be reordered.'));
        return;
    }

    const sourceItems = Array.from(container.children)
        .filter((child) => child?.classList?.contains('single-source-container'));
    if (sourceItems.length === 0) {
        showToast(getMessage('sourceSortUnavailable', undefined, 'The source list could not be reordered.'));
        return;
    }

    const sortedNodes = selectedRows
        .map((row) => findSourceItemById(row.id))
        .filter(Boolean);
    if (sortedNodes.length === 0) return;

    const sortedNodeSet = new Set(sortedNodes);
    const remainingNodes = sourceItems.filter((item) => !sortedNodeSet.has(item));

    [...sortedNodes, ...remainingNodes].forEach((item) => container.appendChild(item));
    refreshSourceAnimationDelays(container);

    const sortedCount = sortedNodes.length;
    showToast(`${getMessage('sourceSortFinished', undefined, 'Source order updated')} (${sortedCount})`);
}

function showSourceActionModal(mode, entries) {
    return new Promise((resolve) => {
        const existing = document.getElementById('nblm-config-overlay');
        if (existing) existing.remove();

        const rows = entries.map((entry) => ({ ...entry }));
        const overlay = document.createElement('div');
        overlay.id = 'nblm-config-overlay';
        overlay.className = 'nblm-modal-overlay';

        const typeKeys = [...new Set(rows.map(row => row.typeKey))];
        const selectedTypes = new Set(typeKeys);
        const selectedRowIds = new Set();
        const isNumberMode = mode === SOURCE_ACTION_NUMBER;
        const isDeleteMode = mode === SOURCE_ACTION_DELETE;
        const isSortMode = mode === SOURCE_ACTION_SORT;
        let onlyChecked = false;
        let exactMatch = false;
        let includeNumbered = false;
        let nameFilter = '';
        let sortMode = 'current';
        let primarySort = SOURCE_SORT_CRITERION_NAME;
        let secondarySort = SOURCE_SORT_CRITERION_NONE;
        let tertiarySort = SOURCE_SORT_CRITERION_NONE;
        let startNumber = getNextAvailableNumber(rows.map(row => row.title));

        overlay.innerHTML = `
        <div class="nblm-modal nblm-modal-source">
            <div class="nblm-modal-header">
                <mat-icon class="mat-icon google-symbols" style="font-size:28px;width:28px;height:28px;color:${isNumberMode ? '#81c995' : isSortMode ? '#8ab4f8' : '#f28b82'};">${isNumberMode ? 'format_list_numbered' : isSortMode ? 'swap_vert' : 'delete'}</mat-icon>
                <h2>${escapeHtml(isNumberMode
                    ? getMessage('sourceNumberAll', undefined, 'Number sources')
                    : isSortMode
                        ? getMessage('sourceSortAll', undefined, 'Sort sources')
                        : getMessage('sourceDeleteAll', undefined, 'Delete sources'))}</h2>
            </div>

            <div class="nblm-modal-body">
                ${isNumberMode ? `
                <label class="nblm-label" for="nblm-source-number-input">${escapeHtml(getMessage('sourceNumberStartLabel', undefined, 'Starting number'))}</label>
                <input id="nblm-source-number-input" class="nblm-input" type="number" min="1" step="1" value="${startNumber}" />
                <div class="nblm-hint">${escapeHtml(getMessage('sourceNumberStartHint', String(startNumber), `Sequential numbering will begin at ${startNumber}.`))}</div>

                <label class="nblm-label">${escapeHtml(getMessage('sourceSortLabel', undefined, 'Sort numbering by'))}</label>
                <div class="nblm-source-radio-group">
                    <label class="nblm-source-radio-option"><input type="radio" name="nblm-source-sort" value="current" checked /> <span>${escapeHtml(getMessage('sourceSortCurrent', undefined, 'Current order'))}</span></label>
                    <label class="nblm-source-radio-option"><input type="radio" name="nblm-source-sort" value="series" /> <span>${escapeHtml(getMessage('sourceSortSeries', undefined, 'Series 1,2,3'))}</span></label>
                    <label class="nblm-source-radio-option"><input type="radio" name="nblm-source-sort" value="title" /> <span>${escapeHtml(getMessage('sourceSortTitle', undefined, 'Name'))}</span></label>
                    <label class="nblm-source-radio-option"><input type="radio" name="nblm-source-sort" value="type" /> <span>${escapeHtml(getMessage('sourceSortType', undefined, 'Type'))}</span></label>
                </div>` : ''}

                ${isSortMode ? `
                <label class="nblm-label">${escapeHtml(getMessage('sourceSortPanelLabel', undefined, 'Sort sources by'))}</label>
                <div class="nblm-source-sort-grid">
                    <label class="nblm-source-sort-field" for="nblm-source-sort-primary">
                        <span>${escapeHtml(getMessage('sourceSortPrimaryLabel', undefined, 'Primary criterion'))}</span>
                        <select id="nblm-source-sort-primary" class="nblm-input nblm-source-sort-select">
                            <option value="${SOURCE_SORT_CRITERION_NAME}" selected>${escapeHtml(getMessage('sourceSortTitle', undefined, 'Name'))}</option>
                            <option value="${SOURCE_SORT_CRITERION_TYPE}">${escapeHtml(getMessage('sourceSortType', undefined, 'Type'))}</option>
                            <option value="${SOURCE_SORT_CRITERION_DATE}">${escapeHtml(getMessage('sourceSortDate', undefined, 'Date (newest first)'))}</option>
                        </select>
                    </label>
                    <label class="nblm-source-sort-field" for="nblm-source-sort-secondary">
                        <span>${escapeHtml(getMessage('sourceSortSecondaryLabel', undefined, 'Secondary criterion'))}</span>
                        <select id="nblm-source-sort-secondary" class="nblm-input nblm-source-sort-select">
                            <option value="${SOURCE_SORT_CRITERION_NONE}" selected>${escapeHtml(getMessage('sourceSortNone', undefined, 'Do not use'))}</option>
                            <option value="${SOURCE_SORT_CRITERION_NAME}">${escapeHtml(getMessage('sourceSortTitle', undefined, 'Name'))}</option>
                            <option value="${SOURCE_SORT_CRITERION_TYPE}">${escapeHtml(getMessage('sourceSortType', undefined, 'Type'))}</option>
                            <option value="${SOURCE_SORT_CRITERION_DATE}">${escapeHtml(getMessage('sourceSortDate', undefined, 'Date (newest first)'))}</option>
                        </select>
                    </label>
                    <label class="nblm-source-sort-field" for="nblm-source-sort-tertiary">
                        <span>${escapeHtml(getMessage('sourceSortTertiaryLabel', undefined, 'Tertiary criterion'))}</span>
                        <select id="nblm-source-sort-tertiary" class="nblm-input nblm-source-sort-select">
                            <option value="${SOURCE_SORT_CRITERION_NONE}" selected>${escapeHtml(getMessage('sourceSortNone', undefined, 'Do not use'))}</option>
                            <option value="${SOURCE_SORT_CRITERION_NAME}">${escapeHtml(getMessage('sourceSortTitle', undefined, 'Name'))}</option>
                            <option value="${SOURCE_SORT_CRITERION_TYPE}">${escapeHtml(getMessage('sourceSortType', undefined, 'Type'))}</option>
                            <option value="${SOURCE_SORT_CRITERION_DATE}">${escapeHtml(getMessage('sourceSortDate', undefined, 'Date (newest first)'))}</option>
                        </select>
                    </label>
                </div>
                <div class="nblm-hint">${escapeHtml(getMessage('sourceSortHint', undefined, 'Matching selected sources move to the top in the order shown below. The rest stay underneath.'))}</div>` : ''}

                <label class="nblm-label" for="nblm-source-name-filter">${escapeHtml(getMessage('sourceNameFilterLabel', undefined, 'Name filter'))}</label>
                <input id="nblm-source-name-filter" class="nblm-input" type="text" placeholder="${escapeHtml(getMessage('sourceNameFilterPlaceholder', undefined, 'Contains text...'))}" spellcheck="false" />

                <label class="nblm-label">${escapeHtml(getMessage('sourceTypeFilterLabel', undefined, 'Source types'))}</label>
                <div id="nblm-source-type-list" class="nblm-source-type-grid">
                    ${typeKeys.map((typeKey, index) => `
                        <label class="nblm-source-flag-row" for="nblm-source-type-${index}">
                            <input type="checkbox" id="nblm-source-type-${index}" class="nblm-cb" data-type-key="${typeKey}" checked />
                            <span>${escapeHtml(getSourceTypeLabel(typeKey))}</span>
                        </label>
                    `).join('')}
                </div>

                <label class="nblm-label">${escapeHtml(getMessage('sourceBooleanLabel', undefined, 'Boolean filters'))}</label>
                <div class="nblm-source-flag-grid">
                    <label class="nblm-source-flag-row" for="nblm-source-only-checked">
                        <input type="checkbox" id="nblm-source-only-checked" class="nblm-cb" />
                        <span>${escapeHtml(getMessage('sourceOnlyChecked', undefined, 'Only currently selected'))}</span>
                    </label>
                    <label class="nblm-source-flag-row" for="nblm-source-exact-match">
                        <input type="checkbox" id="nblm-source-exact-match" class="nblm-cb" />
                        <span>${escapeHtml(getMessage('sourceExactMatch', undefined, 'Exact name match'))}</span>
                    </label>
                    ${isNumberMode ? `
                    <label class="nblm-source-flag-row" for="nblm-source-include-numbered">
                        <input type="checkbox" id="nblm-source-include-numbered" class="nblm-cb" />
                        <span>${escapeHtml(getMessage('sourceIncludeNumbered', undefined, 'Include already numbered'))}</span>
                    </label>` : ''}
                </div>

                <div class="nblm-preview-header">
                    <div class="nblm-preview-header-left">
                        <span>${escapeHtml(isSortMode ? getMessage('sourceSortPreviewLabel', undefined, 'Sources to reorder') : getMessage('sourcePreviewLabel', undefined, 'Matching sources'))}</span>
                        <button id="nblm-source-toggle-all" class="nblm-toggle-btn">${escapeHtml(getMessage('selectAll', undefined, 'All'))}</button>
                    </div>
                    <span id="nblm-source-match-count" class="nblm-badge">0 / ${rows.length}</span>
                </div>
                <div id="nblm-source-preview-list" class="nblm-preview-list"></div>
            </div>

            <div class="nblm-modal-footer">
                <button id="nblm-source-cancel-btn" class="nblm-btn nblm-btn-secondary">${escapeHtml(getMessage('cancelBtn', undefined, 'Cancel'))}</button>
                <button id="nblm-source-apply-btn" class="nblm-btn ${isDeleteMode ? 'nblm-btn-danger' : 'nblm-btn-primary'}">${escapeHtml(isNumberMode
                    ? getMessage('sourceNumberApplyBtn', undefined, 'Apply numbering')
                    : isSortMode
                        ? getMessage('sourceSortApplyBtn', undefined, 'Apply order')
                        : getMessage('sourceDeleteApplyBtn', undefined, 'Delete selected'))}</button>
            </div>
        </div>`;

        document.body.appendChild(overlay);
        enhanceModalWithSupportCard(overlay);

        const nameInput = document.getElementById('nblm-source-name-filter');
        const typeList = document.getElementById('nblm-source-type-list');
        const previewList = document.getElementById('nblm-source-preview-list');
        const matchCount = document.getElementById('nblm-source-match-count');
        const toggleAllButton = document.getElementById('nblm-source-toggle-all');
        const cancelButton = document.getElementById('nblm-source-cancel-btn');
        const applyButton = document.getElementById('nblm-source-apply-btn');
        const onlyCheckedInput = document.getElementById('nblm-source-only-checked');
        const exactMatchInput = document.getElementById('nblm-source-exact-match');
        const includeNumberedInput = document.getElementById('nblm-source-include-numbered');
        const numberInput = document.getElementById('nblm-source-number-input');
        const primarySortInput = document.getElementById('nblm-source-sort-primary');
        const secondarySortInput = document.getElementById('nblm-source-sort-secondary');
        const tertiarySortInput = document.getElementById('nblm-source-sort-tertiary');
        const handleEscape = (event) => {
            if (event.key !== 'Escape') return;
            cleanup();
            resolve(null);
        };

        const getVisibleRows = () => {
            return rows.filter((row) => {
                if (onlyChecked && !row.isChecked) return false;
                if (!selectedTypes.has(row.typeKey)) return false;

                const normalizedTitle = normalizeText(row.title);
                const normalizedFilter = normalizeText(nameFilter);
                if (normalizedFilter) {
                    const titleWithoutNumber = normalizeText(stripLeadingNumber(row.title));
                    const exactCandidate = exactMatch ? titleWithoutNumber : normalizedTitle;
                    if (exactMatch) {
                        if (exactCandidate !== normalizedFilter && normalizedTitle !== normalizedFilter) return false;
                    } else if (!normalizedTitle.includes(normalizedFilter) && !titleWithoutNumber.includes(normalizedFilter)) {
                        return false;
                    }
                }

                if (isNumberMode && !includeNumbered && hasLeadingNumber(row.title)) return false;
                return true;
            });
        };

        const syncSelectionToVisible = () => {
            selectedRowIds.clear();
            getVisibleRows().forEach((row) => selectedRowIds.add(row.id));
        };

        const sortPreviewRows = (visibleRows) => {
            if (isNumberMode && sortMode === 'series') {
                return [...visibleRows].sort((left, right) => {
                    const leftNumber = parseLeadingNumber(left.title);
                    const rightNumber = parseLeadingNumber(right.title);
                    if (leftNumber !== null && rightNumber !== null && leftNumber !== rightNumber) {
                        return leftNumber - rightNumber;
                    }
                    if (leftNumber !== null && rightNumber === null) return -1;
                    if (leftNumber === null && rightNumber !== null) return 1;
                    return left.currentIndex - right.currentIndex;
                });
            }
            if (isNumberMode && sortMode === 'title') {
                return [...visibleRows].sort((left, right) => stripLeadingNumber(left.title).localeCompare(stripLeadingNumber(right.title), undefined, { sensitivity: 'base' }));
            }
            if (isNumberMode && sortMode === 'type') {
                return [...visibleRows].sort((left, right) => {
                    const typeCompare = left.typeLabel.localeCompare(right.typeLabel, undefined, { sensitivity: 'base' });
                    if (typeCompare !== 0) return typeCompare;
                    return stripLeadingNumber(left.title).localeCompare(stripLeadingNumber(right.title), undefined, { sensitivity: 'base' });
                });
            }
            if (isSortMode) {
                return [...visibleRows].sort((left, right) => compareSourceEntriesByCriteria(left, right, [primarySort, secondarySort, tertiarySort]));
            }
            return [...visibleRows].sort((left, right) => left.currentIndex - right.currentIndex);
        };

        const renderList = () => {
            const visibleRows = sortPreviewRows(getVisibleRows());
            const visibleIds = new Set(visibleRows.map((row) => row.id));
            for (const rowId of [...selectedRowIds]) {
                if (!visibleIds.has(rowId)) selectedRowIds.delete(rowId);
            }
            if (selectedRowIds.size === 0) {
                visibleRows.forEach((row) => selectedRowIds.add(row.id));
            }

            if (visibleRows.length === 0) {
                previewList.innerHTML = `<div class="nblm-preview-empty">${escapeHtml(getMessage('noMatches', undefined, 'No matches found'))}</div>`;
            } else {
                let previewNumber = startNumber;
                previewList.innerHTML = visibleRows.map((row, index) => {
                    const plannedNumberMarkup = isNumberMode && selectedRowIds.has(row.id)
                        ? `<span class="nblm-source-chip nblm-source-chip-number">${previewNumber++}</span>`
                        : '';
                    const dateChipMarkup = isSortMode
                        ? `<span class="nblm-source-chip ${row.dateValue === null ? 'nblm-source-chip-date-empty' : 'nblm-source-chip-date'}">${escapeHtml(row.dateLabel || getMessage('sourceDateUnknown', undefined, 'Unknown date'))}</span>`
                        : '';

                    return `
                    <label class="nblm-preview-item nblm-cb-row nblm-source-preview-row" for="nblm-source-row-${index}">
                        <input type="checkbox" id="nblm-source-row-${index}" class="nblm-cb" data-row-id="${escapeHtml(row.id)}" ${selectedRowIds.has(row.id) ? 'checked' : ''} />
                        <span class="nblm-cb-label">${escapeHtml(row.title)}</span>
                        ${plannedNumberMarkup}
                        <span class="nblm-source-chip">${escapeHtml(row.typeLabel)}</span>
                        ${dateChipMarkup}
                        ${row.isChecked ? `<span class="nblm-source-chip nblm-source-chip-selected">${escapeHtml(getMessage('sourceCheckedChip', undefined, 'Selected'))}</span>` : ''}
                        ${isNumberMode && hasLeadingNumber(row.title) ? `<span class="nblm-source-chip">${escapeHtml(getMessage('numberAlreadyNumbered', undefined, 'Already numbered'))}</span>` : ''}
                    </label>
                `;
                }).join('');

                previewList.querySelectorAll('.nblm-cb[data-row-id]').forEach((checkbox) => {
                    checkbox.addEventListener('change', () => {
                        const rowId = checkbox.dataset.rowId;
                        if (checkbox.checked) selectedRowIds.add(rowId);
                        else selectedRowIds.delete(rowId);
                        updateSummary();
                    });
                });
            }

            updateSummary();
        };

        const updateSummary = () => {
            const visibleRows = getVisibleRows();
            const selectedVisibleCount = visibleRows.filter((row) => selectedRowIds.has(row.id)).length;
            matchCount.textContent = `${selectedVisibleCount} / ${visibleRows.length}`;
            matchCount.className = selectedVisibleCount > 0 ? 'nblm-badge nblm-badge-ok' : 'nblm-badge nblm-badge-empty';
            toggleAllButton.textContent = visibleRows.every((row) => selectedRowIds.has(row.id))
                ? getMessage('selectNone', undefined, 'None')
                : getMessage('selectAll', undefined, 'All');
            applyButton.disabled = selectedVisibleCount === 0;
            applyButton.textContent = `${isNumberMode
                ? getMessage('sourceNumberApplyBtn', undefined, 'Apply numbering')
                : isSortMode
                    ? getMessage('sourceSortApplyBtn', undefined, 'Apply order')
                    : getMessage('sourceDeleteApplyBtn', undefined, 'Delete selected')} (${selectedVisibleCount})`;
        };

        const applyFilters = () => {
            nameFilter = nameInput.value.trim();
            onlyChecked = Boolean(onlyCheckedInput?.checked);
            exactMatch = Boolean(exactMatchInput?.checked);
            includeNumbered = Boolean(includeNumberedInput?.checked);
            if (numberInput) {
                const parsed = Number.parseInt(numberInput.value, 10);
                if (Number.isFinite(parsed) && parsed > 0) startNumber = parsed;
            }
            if (isNumberMode) {
                sortMode = document.querySelector('input[name="nblm-source-sort"]:checked')?.value || 'current';
            }
            if (isSortMode) {
                primarySort = primarySortInput?.value || SOURCE_SORT_CRITERION_NAME;
                secondarySort = secondarySortInput?.value || SOURCE_SORT_CRITERION_NONE;
                tertiarySort = tertiarySortInput?.value || SOURCE_SORT_CRITERION_NONE;
            }

            selectedTypes.clear();
            typeList.querySelectorAll('input[data-type-key]').forEach((checkbox) => {
                if (checkbox.checked) selectedTypes.add(checkbox.dataset.typeKey);
            });

            syncSelectionToVisible();
            renderList();
        };

        const cleanup = () => {
            document.removeEventListener('keydown', handleEscape, true);
            overlay.remove();
        };

        nameInput.addEventListener('input', applyFilters);
        typeList.querySelectorAll('input[data-type-key]').forEach((checkbox) => {
            checkbox.addEventListener('change', applyFilters);
        });
        onlyCheckedInput?.addEventListener('change', applyFilters);
        exactMatchInput?.addEventListener('change', applyFilters);
        includeNumberedInput?.addEventListener('change', applyFilters);
        numberInput?.addEventListener('input', applyFilters);
        document.querySelectorAll('input[name="nblm-source-sort"]').forEach((radio) => {
            radio.addEventListener('change', applyFilters);
        });
        primarySortInput?.addEventListener('change', applyFilters);
        secondarySortInput?.addEventListener('change', applyFilters);
        tertiarySortInput?.addEventListener('change', applyFilters);

        toggleAllButton.onclick = () => {
            const visibleRows = getVisibleRows();
            const allSelected = visibleRows.every((row) => selectedRowIds.has(row.id));
            visibleRows.forEach((row) => {
                if (allSelected) selectedRowIds.delete(row.id);
                else selectedRowIds.add(row.id);
            });
            renderList();
        };

        cancelButton.onclick = () => {
            cleanup();
            resolve(null);
        };

        overlay.onclick = (event) => {
            if (event.target === overlay) {
                cleanup();
                resolve(null);
            }
        };

        applyButton.onclick = () => {
            const visibleRows = sortPreviewRows(getVisibleRows()).filter((row) => selectedRowIds.has(row.id));
            if (visibleRows.length === 0) return;
            cleanup();
            resolve({
                targetNumber: startNumber,
                sortMode,
                selectedRows: visibleRows
            });
        };

        document.addEventListener('keydown', handleEscape, true);
        syncSelectionToVisible();
        renderList();
        setTimeout(() => (numberInput || nameInput).focus(), 100);
    });
}

function showSourceDeleteConfirmModal(count) {
    return new Promise((resolve) => {
        const existing = document.getElementById('nblm-config-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'nblm-config-overlay';
        overlay.className = 'nblm-modal-overlay';

        overlay.innerHTML = `
        <div class="nblm-modal nblm-modal-delete nblm-modal-confirm">
            <div class="nblm-modal-header">
                <mat-icon class="mat-icon google-symbols" style="font-size:28px;width:28px;height:28px;color:#f28b82;">warning</mat-icon>
                <h2>${escapeHtml(getMessage('confirmTitle', undefined, 'Are you sure?'))}</h2>
            </div>

            <div class="nblm-modal-body">
                <div class="nblm-confirm-message">${escapeHtml(getMessage('sourceDeleteConfirmMessage', String(count), `You are about to delete ${count} selected sources.`))}</div>
                <div class="nblm-confirm-warning">${escapeHtml(getMessage('sourceDeleteConfirmWarning', undefined, 'This action cannot be undone.'))}</div>
            </div>

            <div class="nblm-modal-footer">
                <button id="nblm-source-confirm-cancel-btn" class="nblm-btn nblm-btn-secondary">${escapeHtml(getMessage('cancelBtn', undefined, 'Cancel'))}</button>
                <button id="nblm-source-confirm-delete-btn" class="nblm-btn nblm-btn-danger">${escapeHtml(getMessage('confirmDeleteBtn', undefined, 'Yes, delete'))}</button>
            </div>
        </div>`;

        document.body.appendChild(overlay);

        const cleanup = () => overlay.remove();
        document.getElementById('nblm-source-confirm-cancel-btn').onclick = () => { cleanup(); resolve(false); };
        document.getElementById('nblm-source-confirm-delete-btn').onclick = () => { cleanup(); resolve(true); };
        overlay.onclick = (event) => {
            if (event.target === overlay) {
                cleanup();
                resolve(false);
            }
        };
    });
}

async function startProcess(folderName, selectedTitles) {
    isProcessing = true;
    stopRequested = false;
    const collection = await collectArtifactsToFolder(folderName, selectedTitles);
    if (collection.totalCount === 0) {
        showToast(getMessage('artifactDownloadNoArtifacts', undefined, 'No downloadable artifacts found. Flashcards and quizzes are skipped.'));
        isProcessing = false;
        return;
    }
    updateStatusUI(null);
    showToast(`${getMessage('queueFinished', undefined, 'Queue finished')} (${collection.successCount}/${collection.totalCount})`);
    if (collection.successCount > 0 && !stopRequested) {
        void recordSuccessfulReviewAction('artifact_download_batch');
    }
    isProcessing = false;
}

function canReuseExistingArtifactDownload(type, options = {}) {
    if (!options?.reuseExistingDownloads) return false;
    return !['Report', 'Data Table'].includes(String(type || '').trim());
}

async function findExistingArtifactDownload(folderName, title, type) {
    if (!folderName || !title || !type) return null;

    try {
        const response = await chrome.runtime.sendMessage({
            action: 'findExistingDownload',
            folder: folderName,
            title,
            type
        });

        if (response?.status === 'found' && response?.filename) {
            return {
                filename: response.filename,
                absoluteFilename: response.absoluteFilename || ''
            };
        }
    } catch (error) {
        console.warn('[NBLM] Existing download lookup failed:', error);
    }

    return null;
}

async function collectArtifactsToFolder(folderName, selectedTitles, options = {}) {
    const allItems = document.querySelectorAll(SELECTORS.ARTIFACT_LIST);
    const targetsToCollect = [];
    for (const item of allItems) {
        const titleEl = item.querySelector(SELECTORS.TITLE);
        if (!titleEl) continue;
        const artifactType = getArtifactType(item);
        if (shouldSkipArtifactForDownloadAndPortal(artifactType)) continue;
        const title = titleEl.innerText.trim();
        if (!selectedTitles.has(title)) continue;
        targetsToCollect.push({
            title,
            type: artifactType || 'Other'
        });
    }

    console.log(`[NBLM] Found ${allItems.length} total items, ${targetsToCollect.length} selected for download`);

    const results = [];
    for (let offset = 0; offset < targetsToCollect.length; offset += 1) {
        const target = targetsToCollect[offset];
        const targetTitle = target.title;
        const index = offset + 1;
        if (stopRequested) break;
        if (!chrome.runtime?.id) {
            alert(getMessage('alertContextLost', undefined, 'Extension context lost. Refresh required.'));
            break;
        }

        if (canReuseExistingArtifactDownload(target.type, options)) {
            updateStatusUI(
                getProgressMessage('statusProcessingProgress', index, targetsToCollect.length, 'Processing'),
                true,
                getMessage('briefingReuseCheckingExisting', [targetTitle], `Checking existing local file: ${targetTitle}`)
            );

            const existingDownload = await findExistingArtifactDownload(folderName, targetTitle, target.type);
            if (existingDownload?.filename) {
                console.log(`[NBLM] Reusing existing file for ${targetTitle}: ${existingDownload.filename}`);
                results.push({
                    status: 'done',
                    title: targetTitle,
                    type: target.type,
                    actionKind: 'reuse_existing',
                    filename: existingDownload.filename
                });
                continue;
            }
        }

        updateStatusUI(
            getProgressMessage('statusProcessingProgress', index, targetsToCollect.length, 'Processing'),
            true,
            getMessage('statusCleaning', undefined, 'Cleaning...')
        );
        await closeExistingMenus();
        await waitForNoMenus();

        const item = await ensureArtifactLibraryVisible(targetTitle);
        if (!item) {
            console.warn(`[NBLM] Item not found in live library: ${targetTitle}`);
            results.push({ status: 'error', title: targetTitle, error: getMessage('artifactExportArtifactMissing', undefined, 'The artifact could not be found in the library.') });
            continue;
        }

        item.scrollIntoView({ behavior: 'smooth', block: 'center' });
        updateStatusUI(
            getProgressMessage('statusProcessingProgress', index, targetsToCollect.length, 'Processing'),
            true,
            getMessage('statusSelecting', undefined, 'Selecting...')
        );
        await delay(900);

        try {
            results.push(await processItemWithTimeout(item, index, targetsToCollect.length, folderName, options));
        } catch (err) {
            console.warn("[NBLM] Error:", err);
            results.push({ status: 'error', title: targetTitle, error: err?.message || String(err) });
        }

        updateStatusUI(
            getProgressMessage('statusProcessingProgress', index, targetsToCollect.length, 'Processing'),
            true,
            getMessage('statusCoolingDown', undefined, 'Cooling down...')
        );
        await delay(2000);
    }

    return {
        totalCount: targetsToCollect.length,
        successCount: results.filter((result) => result?.status === 'done').length,
        results
    };
}

function splitSelectedArtifactTitlesForPortal(selectedTitles) {
    const downloadTitles = new Set();
    const mindmapTargets = [];
    let mindmapOrder = 0;

    for (const item of Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_LIST))) {
        if (isSavedStudioNoteItem(item)) continue;

        const artifactType = getArtifactType(item);
        const currentMindmapOrder = artifactType === 'Mindmap' ? mindmapOrder : null;
        if (artifactType === 'Mindmap') {
            mindmapOrder += 1;
        }

        const title = extractArtifactTitle(item);
        if (!title || !selectedTitles.has(title)) continue;
        if (shouldSkipArtifactForDownloadAndPortal(artifactType)) continue;

        if (artifactType === 'Mindmap') {
            mindmapTargets.push({
                title,
                fallbackOrder: currentMindmapOrder
            });
        } else {
            downloadTitles.add(title);
        }
    }

    return { downloadTitles, mindmapTargets };
}

async function collectMindmapPortalAssets(folderName, selectedTargets) {
    const targets = Array.isArray(selectedTargets)
        ? selectedTargets
        : Array.from(selectedTargets || []).map((title) => ({ title }));
    if (targets.length === 0) {
        return {
            totalCount: 0,
            successCount: 0,
            results: []
        };
    }

    const results = [];
    const localeInfo = getUiLocaleInfo();

    for (let offset = 0; offset < targets.length; offset += 1) {
        if (stopRequested) break;

        const target = targets[offset] || {};
        const title = target.title || '';
        const index = offset + 1;
        const beforeState = captureMindmapNavigationState(title);

        try {
            updateStatusUI(
                getProgressMessage('statusProcessingProgress', index, targets.length, 'Processing'),
                true,
                getMessage('briefingMindmapPreparingInteractive', [title], `Preparing interactive mindmap: ${title}`)
            );

            const capture = await captureMindmapBundleForPortal(folderName, target, localeInfo);
            const { hierarchy, bundle } = capture;
            await requestGeneratedFilesDownload(bundle.files);

            results.push({
                status: 'done',
                title,
                type: 'Mindmap',
                actionKind: 'mindmap_portal',
                nodeCount: hierarchy.nodes.length,
                previewFilename: bundle.previewFilename,
                interactiveFilename: bundle.interactiveFilename,
                dataFilename: bundle.dataFilename
            });
        } catch (error) {
            console.warn('[NBLM-MINDMAP] Portal package failed:', error);
            results.push({
                status: 'error',
                title,
                type: 'Mindmap',
                actionKind: 'mindmap_portal',
                error: error?.message || String(error)
            });
        } finally {
            try {
                await restoreMindmapNavigationState(beforeState, title);
            } catch (restoreError) {
                console.warn('[NBLM-MINDMAP] Could not restore library view after portal export:', restoreError);
            }
        }
    }

    return {
        totalCount: targets.length,
        successCount: results.filter((result) => result?.status === 'done').length,
        results
    };
}

function isMindmapPreviewImageFilename(filename) {
    return ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'avif'].includes(getPathExtension(filename));
}

async function downloadVisibleMindmapPreviewForPortal(folderName, title) {
    const viewer = getVisibleMindmapViewer();
    if (!viewer) return null;

    const downloadButton = viewer.querySelector(SELECTORS.MINDMAP_DOWNLOAD_BUTTON);
    if (!downloadButton || !isElementVisible(downloadButton)) {
        return null;
    }

    const bundlePaths = buildMindmapPortalBundlePaths(folderName, title);
    const clickElements = [
        downloadButton,
        downloadButton.querySelector('mat-icon')
    ].filter(Boolean);

    const result = await triggerExpectedBrowserDownload({
        title: bundlePaths.bundleKey,
        folder: bundlePaths.baseFolder,
        clickElements,
        perClickTimeoutMs: 5000,
        onStart: () => {
            updateStatusUI(
                getMessage('mindmapExportStatusTitle', undefined, 'Exporting mindmap'),
                true,
                getMessage('briefingMindmapDownloadingPreview', undefined, 'Downloading NotebookLM preview...')
            );
        }
    });

    if (!isDownloadSuccessful(result) || !result.filename) {
        return null;
    }

    return result.filename;
}

async function captureMindmapBundleForPortal(folderName, target, localeInfo = getUiLocaleInfo()) {
    const safeTarget = typeof target === 'string' ? { title: target } : (target || {});
    const title = safeTarget.title || '';
    const bundlePaths = buildMindmapPortalBundlePaths(folderName, safeTarget);
    let lastError = null;

    for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
            await openMindmapArtifactFromLibrary(safeTarget);

            updateStatusUI(
                getMessage('mindmapExportStatusTitle', undefined, 'Exporting mindmap'),
                true,
                getMessage('mindmapExportExpanding', undefined, 'Expanding visible nodes...')
            );

            await expandVisibleMindmapForExtraction();

            let previewFilename = '';
            try {
                previewFilename = await downloadVisibleMindmapPreviewForPortal(folderName, safeTarget) || '';
            } catch (previewError) {
                console.warn('[NBLM-MINDMAP] NotebookLM preview download failed, using local SVG fallback:', previewError);
            }

            updateStatusUI(
                getMessage('mindmapExportStatusTitle', undefined, 'Exporting mindmap'),
                true,
                getMessage('mindmapExportExtracting', undefined, 'Extracting structure...')
            );

            const hierarchy = await waitForMindmapHierarchy(attempt === 0 ? 15000 : 18000);
            const bundle = buildMindmapPortalBundleFiles(bundlePaths, title, hierarchy, localeInfo, previewFilename);
            return {
                hierarchy,
                bundle
            };
        } catch (error) {
            lastError = error;
            await closeExistingMenus();
            await closeVisibleArtifactViewer();
            await delay(500);
            await ensureArtifactLibraryVisible(title);
            await delay(500);
        }
    }

    throw lastError || new Error(getMessage('mindmapExportNoSvg', undefined, 'No visible NotebookLM mindmap could be extracted.'));
}

function buildMindmapPortalBundleFiles(bundlePaths, title, hierarchy, localeInfo = getUiLocaleInfo(), previewFilenameOverride = '') {
    const generatedPreviewFilename = bundlePaths?.generatedPreviewFilename || '';
    const interactiveFilename = bundlePaths?.interactiveFilename || '';
    const dataFilename = bundlePaths?.dataFilename || '';
    const jsonPayload = buildMindmapJsonPayload(hierarchy, title);
    const previewFilename = isMindmapPreviewImageFilename(previewFilenameOverride)
        ? previewFilenameOverride
        : generatedPreviewFilename;
    const files = [];

    if (previewFilename === generatedPreviewFilename) {
        files.push({
            filename: generatedPreviewFilename,
            mimeType: 'image/svg+xml;charset=utf-8',
            content: buildMindmapPortalPreviewSvg(jsonPayload, title)
        });
    }

    files.push(
        {
            filename: interactiveFilename,
            mimeType: 'text/html;charset=utf-8',
            content: buildMindmapInteractiveHtml({
                jsonPayload,
                title,
                localeInfo
            })
        },
        {
            filename: dataFilename,
            mimeType: 'application/json;charset=utf-8',
            content: JSON.stringify(jsonPayload, null, 2)
        }
    );

    return {
        previewFilename,
        interactiveFilename,
        dataFilename,
        files
    };
}

async function processItemWithTimeout(item, index, total, folderName, options = {}) {
    const timeoutMs = 60000;
    updateStatusUI(
        getProgressMessage('statusProcessingProgress', index, total, 'Processing'),
        true,
        getMessage('statusOpeningMenu', undefined, 'Opening menu...')
    );
    const actionPromise = processItem(item, index, total, folderName, options);
    const timeoutPromise = new Promise(resolve => setTimeout(() => resolve({ status: 'timeout' }), timeoutMs));

    const result = await Promise.race([actionPromise, timeoutPromise]);

    if (result?.status === 'timeout') {
        if (downloadResolver) { downloadResolver("force_timeout"); downloadResolver = null; }
        await closeExistingMenus();
    }

    return result;
}

function normalizeDownloadResultPayload(payload) {
    if (typeof payload === 'string') {
        return { status: payload };
    }

    if (!payload || typeof payload !== 'object') {
        return { status: 'success' };
    }

    return {
        status: String(payload.status || 'success'),
        filename: String(payload.filename || '').trim()
    };
}

function isDownloadSuccessful(payload) {
    return ['success', 'done'].includes(String(payload?.status || ''));
}

async function triggerExpectedBrowserDownload({ title, folder, clickElements = [], perClickTimeoutMs = 4000, onStart = null }) {
    try {
        await chrome.runtime.sendMessage({
            action: 'expectDownload',
            data: { title, folder }
        });
    } catch (error) {
        console.error(error);
        return { status: 'timeout', filename: '' };
    }

    let downloadStartedFlag = false;
    const confirmStart = new Promise((resolve) => { extendWaitResolver = resolve; });
    const downloadFinish = new Promise((resolve) => { downloadResolver = resolve; });
    let startedDownloadInfo = null;
    let completedDownloadInfo = null;

    const originalConfirm = confirmStart.then((payload) => {
        startedDownloadInfo = normalizeDownloadResultPayload(payload);
        downloadStartedFlag = true;
        return 'started';
    });

    const uniqueTargets = clickElements.filter(Boolean)
        .filter((element, index, allElements) => allElements.indexOf(element) === index)
        .map((element) => ({ el: element, desc: element.getAttribute?.('aria-label') || element.tagName || `target-${index}` }));

    try {
        for (const target of uniqueTargets) {
            if (downloadStartedFlag) break;

            await softClick(target.el);

            const result = await Promise.race([
                originalConfirm,
                downloadFinish.then((payload) => {
                    completedDownloadInfo = normalizeDownloadResultPayload(payload);
                    return isDownloadSuccessful(completedDownloadInfo) ? 'done' : completedDownloadInfo.status;
                }),
                delay(perClickTimeoutMs).then(() => 'timeout')
            ]);

            if (result === 'started') {
                if (typeof onStart === 'function') onStart();
                completedDownloadInfo = normalizeDownloadResultPayload(await downloadFinish);
                return {
                    status: completedDownloadInfo.status || 'skip',
                    filename: completedDownloadInfo.filename || startedDownloadInfo?.filename || ''
                };
            }

            if (result === 'done') {
                return {
                    status: 'done',
                    filename: completedDownloadInfo?.filename || startedDownloadInfo?.filename || ''
                };
            }

            if (result !== 'timeout') {
                return {
                    status: result || 'skip',
                    filename: completedDownloadInfo?.filename || startedDownloadInfo?.filename || ''
                };
            }

            if (downloadStartedFlag) {
                if (typeof onStart === 'function') onStart();
                completedDownloadInfo = normalizeDownloadResultPayload(await downloadFinish);
                return {
                    status: completedDownloadInfo.status || 'skip',
                    filename: completedDownloadInfo.filename || startedDownloadInfo?.filename || ''
                };
            }
        }

        return { status: 'skip', filename: '' };
    } finally {
        downloadResolver = null;
        extendWaitResolver = null;
    }
}

async function processItem(item, index, total, folderName, options = {}) {
    const titleEl = item.querySelector(SELECTORS.TITLE);
    const iconEl = item.querySelector(SELECTORS.ICON);
    const moreBtn = item.querySelector(SELECTORS.MORE_BUTTON);
    if (!moreBtn || !titleEl) return { status: 'skip' };

    const title = titleEl.innerText.trim();
    let type = 'Other';
    if (iconEl) type = ICONS_TO_TYPE[iconEl.innerText.trim()] || 'Other';

    console.log(`[NBLM] Item: ${title}`);

    // OPEN MENU STRATEGY
    // 1. Soft attempt
    console.log(`[NBLM] Attempting Soft Click on Menu...`);
    moreBtn.style.border = "3px solid red";
    await softClick(moreBtn);
    await delay(300);

    let menuPanel = await waitForMenu(1000); // Short wait

    // 2. Hard attempt (fallback)
    if (!menuPanel) {
        console.warn(`[NBLM] Soft Click failed. Attempting Hard Click...`);
        moreBtn.style.border = "3px solid blue"; // Debug color change
        await hardClick(moreBtn);
        menuPanel = await waitForMenu(2000); // Longer wait
    }

    if (!menuPanel) {
        console.warn(`[NBLM] No Menu Opened for ${title} (after retry)`);
        moreBtn.style.border = "3px solid orange"; // Failed state
        return { status: 'skip', title, type }; // Truly failed
    }

    moreBtn.style.border = ""; // Reset styling

    console.log(`[NBLM] Menu Opened for ${title}`);
    updateStatusUI(
        getProgressMessage('statusProcessingProgress', index, total, 'Processing'),
        true,
        getMessage('statusFindingDownload', undefined, 'Finding download...')
    );

    const targetAction = await findPreferredArtifactActionRetry(menuPanel);

    if (targetAction) {
        const { element: menuItem, kind: actionKind, label: actionLabel } = targetAction;
        console.log(`[NBLM] Target Found: "${actionLabel}" (${actionKind})`);
        console.log(`[NBLM] Target HTML:`, menuItem.outerHTML);

        updateStatusUI(
            getProgressMessage('statusProcessingProgress', index, total, 'Processing'),
            true,
            getMessage('statusDownloading', undefined, 'Downloading...')
        );

        // VISUAL DEBUG: Found
        menuItem.style.backgroundColor = "rgba(0, 255, 0, 0.3)";
        menuItem.style.border = "3px solid green";
        await delay(300);

        if (actionKind !== 'download') {
            const exportSubtext = actionKind === 'export_docs'
                ? getMessage('statusExportDocs', undefined, 'Exporting to Google Docs...')
                : getMessage('statusExportSheets', undefined, 'Exporting to Google Sheets...');

            updateStatusUI(
                getProgressMessage('statusProcessingProgress', index, total, 'Processing'),
                true,
                exportSubtext
            );

            if (options.downloadOnly) {
                await closeExistingMenus();
                if (['Report', 'Data Table'].includes(type)) {
                    try {
                        updateStatusUI(
                            getProgressMessage('statusProcessingProgress', index, total, 'Processing'),
                            true,
                            getMessage('briefingArtifactCapturingLocalCopy', [title], `Capturing local copy: ${title}`)
                        );

                        const localCapture = await captureArtifactToPortalAssetFile(title, type, folderName);
                        return {
                            status: 'done',
                            title,
                            type,
                            actionKind: 'local_export',
                            filename: localCapture.filename
                        };
                    } catch (captureError) {
                        console.warn(`[NBLM] Local portal capture failed for ${title}:`, captureError);
                        return {
                            status: 'error',
                            title,
                            type,
                            actionKind: 'local_export',
                            error: captureError?.message || String(captureError)
                        };
                    }
                }

                return { status: 'unavailable', title, type, actionKind };
            }

            await softClick(menuItem);

            const acknowledged = await waitForMenuActionAcknowledgement(menuPanel);
            if (!acknowledged) {
                console.warn(`[NBLM] ${actionKind} click was not acknowledged by the UI.`);
                await closeExistingMenus();
                return { status: 'skip', title, type, actionKind };
            }

            await delay(EXPORT_ACTION_SETTLE_MS);
            await closeExistingMenus();
            return { status: 'done', title, type, actionKind };
        }

        try {
            await chrome.runtime.sendMessage({
                action: "expectDownload",
                data: { title: title, folder: `${folderName}/${type}` }
            });
        } catch (e) { console.error(e); return { status: 'timeout', title, type, actionKind }; }

        // SINGLE shared pair of promises for ALL click attempts.
        // This prevents duplicate downloads because once 'started' fires,
        // no more clicks are sent.
        let downloadStartedFlag = false;
        const confirmStart = new Promise((resolve) => { extendWaitResolver = resolve; });
        const downloadFinish = new Promise((resolve) => { downloadResolver = resolve; });
        let startedDownloadInfo = null;
        let completedDownloadInfo = null;

        // Mark as started whenever "downloadStarted" fires
        const originalConfirm = confirmStart.then((payload) => {
            startedDownloadInfo = normalizeDownloadResultPayload(payload);
            downloadStartedFlag = true;
            return 'started';
        });

        // Build the list of clickable elements (in priority order)
        const clickTargets = [];
        const textSpan = menuItem.querySelector('.mat-mdc-menu-item-text');
        if (textSpan) clickTargets.push({ el: textSpan, desc: "Text Span" });
        clickTargets.push({ el: menuItem, desc: "Button" });
        const icon = menuItem.querySelector('mat-icon');
        if (icon) clickTargets.push({ el: icon, desc: "Icon" });

        for (const target of clickTargets) {
            // GUARD: If a download already started from a previous click, do NOT click again
            if (downloadStartedFlag) break;

            console.log(`[NBLM] Clicking ${target.desc}...`);
            target.el.style.border = "2px solid blue";

            // Use ONLY softClick — avoids double-firing from hardClick
            await softClick(target.el);

            // Wait up to 4s for a signal
            const result = await Promise.race([
                originalConfirm,
                downloadFinish.then((payload) => {
                    completedDownloadInfo = normalizeDownloadResultPayload(payload);
                    return isDownloadSuccessful(completedDownloadInfo) ? 'done' : completedDownloadInfo.status;
                }),
                delay(4000).then(() => 'timeout')
            ]);

            if (result === 'started') {
                console.log(`[NBLM] Download CONFIRMED started via ${target.desc}. Waiting for completion...`);
                updateStatusUI(
                    getProgressMessage('statusDownloadingProgress', index, total, 'Downloading'),
                    true,
                    getMessage('statusDownloadingLargeFile', undefined, 'Downloading large file...')
                );
                completedDownloadInfo = normalizeDownloadResultPayload(await downloadFinish);
                if (!isDownloadSuccessful(completedDownloadInfo)) {
                    await closeExistingMenus();
                    return { status: completedDownloadInfo.status || 'skip', title, type, actionKind, filename: completedDownloadInfo.filename || startedDownloadInfo?.filename || '' };
                }
                console.log(`[NBLM] Success via ${target.desc}`);
                await closeExistingMenus();
                return { status: 'done', title, type, actionKind, filename: completedDownloadInfo.filename || startedDownloadInfo?.filename || '' };
            }
            if (result === 'done') {
                console.log(`[NBLM] Fast success via ${target.desc}`);
                await closeExistingMenus();
                return { status: 'done', title, type, actionKind, filename: completedDownloadInfo?.filename || startedDownloadInfo?.filename || '' };
            }
            if (result !== 'timeout') {
                await closeExistingMenus();
                return { status: result || 'skip', title, type, actionKind, filename: completedDownloadInfo?.filename || startedDownloadInfo?.filename || '' };
            }

            // Timeout — try next element, but check flag first (download could have started late)
            console.warn(`[NBLM] ${target.desc} click timed out (no start signal).`);
            if (downloadStartedFlag) {
                console.log(`[NBLM] Late start detected after ${target.desc}. Waiting for completion...`);
                updateStatusUI(
                    getProgressMessage('statusDownloadingProgress', index, total, 'Downloading'),
                    true,
                    getMessage('statusDownloadingLargeFile', undefined, 'Downloading large file...')
                );
                completedDownloadInfo = normalizeDownloadResultPayload(await downloadFinish);
                if (!isDownloadSuccessful(completedDownloadInfo)) {
                    await closeExistingMenus();
                    return { status: completedDownloadInfo.status || 'skip', title, type, actionKind, filename: completedDownloadInfo.filename || startedDownloadInfo?.filename || '' };
                }
                console.log(`[NBLM] Success (late) via ${target.desc}`);
                await closeExistingMenus();
                return { status: 'done', title, type, actionKind, filename: completedDownloadInfo.filename || startedDownloadInfo?.filename || '' };
            }
        }

        console.warn(`[NBLM] All clicks failed or no download started.`);
        // Clean up resolvers to avoid leaking
        downloadResolver = null;
        extendWaitResolver = null;
        await closeExistingMenus();
        return { status: 'skip', title, type, actionKind };

    } else {
        console.warn(`[NBLM] Download Not Found.`);
        await closeExistingMenus();
        return { status: 'skip', title, type };
    }
}

async function captureArtifactToPortalAssetFile(title, type, folderName) {
    const beforeState = captureArtifactLibraryNavigationState(title);

    try {
        updateStatusUI(
            getMessage('artifactExportStatusTitle', undefined, 'Exporting artifact'),
            true,
            getMessage('artifactExportOpening', undefined, 'Opening artifact...')
        );

        await openArtifactFromLibraryByTitle(title);
        const exportPayload = await waitForArtifactViewerExportPayload(title, 15000);
        if (!exportPayload?.html) {
            throw new Error(getMessage('artifactExportUnavailable', undefined, 'The open artifact could not be exported.'));
        }

        const safeTypeFolder = sanitizeFilename(type || getMessage('exportArtifactOtherType', undefined, 'Other')) || 'Other';
        const safeFileBaseName = sanitizeFilename(exportPayload.fileBaseName || title) || 'artifact';
        const filename = `${folderName}/${safeTypeFolder}/${safeFileBaseName}.html`;

        await requestGeneratedFilesDownload([
            {
                filename,
                mimeType: 'text/html;charset=utf-8',
                content: exportPayload.html
            }
        ]);

        return {
            filename,
            title: exportPayload.title || title
        };
    } finally {
        try {
            await restoreArtifactLibraryNavigationState(beforeState, title);
        } catch (restoreError) {
            console.warn('[NBLM-ARTIFACT] Could not fully restore library view after portal capture:', restoreError);
        }
    }
}

async function findPreferredArtifactActionRetry(panel) {
    for (let i = 0; i < 8; i++) {
        const action = findPreferredArtifactAction(panel);
        if (action) return action;
        await delay(250);
    }
    return null;
}

function findPreferredArtifactAction(panel) {
    const candidates = [];
    for (const action of getMenuActionElements(panel)) {
        const classification = classifyArtifactMenuAction(action);
        if (!classification) continue;
        candidates.push({
            element: action,
            ...classification
        });
    }

    if (candidates.length === 0) return null;

    candidates.sort((left, right) => right.priority - left.priority);
    return candidates[0];
}

function classifyArtifactMenuAction(button) {
    if (!button) return null;
    if (button.hasAttribute?.(ARTIFACT_EXPORT_MENU_ITEM_ATTRIBUTE) || button.hasAttribute?.(MINDMAP_MENU_ITEM_ATTRIBUTE)) {
        return null;
    }

    const label = readActionText(button);
    if (!label) return null;

    const iconTexts = Array.from(button.querySelectorAll('mat-icon'))
        .map(icon => normalizeText(icon.innerText))
        .filter(Boolean);

    const matches = (...keywords) => keywords.some(keyword => label.includes(normalizeText(keyword)));
    const hasIcon = (...icons) => icons.some(icon => iconTexts.includes(normalizeText(icon)));

    if (hasIcon('save_alt', 'download', 'file_download', 'download_2') ||
        matches('descargar', 'download', 'save file', 'guardar archivo')) {
        return { kind: 'download', priority: 30, label };
    }

    if (hasIcon('drive_document') ||
        matches('exportar a documentos', 'export to docs', 'export to google docs', 'google docs')) {
        return { kind: 'export_docs', priority: 20, label };
    }

    if (hasIcon('table_chart', 'grid_on', 'view_list', 'table_rows') ||
        matches('exportar a hojas de calculo', 'export to sheets', 'export to google sheets', 'google sheets')) {
        return { kind: 'export_sheets', priority: 10, label };
    }

    return null;
}

async function waitForMenuActionAcknowledgement(menuPanel, timeout = 2000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
        if (!document.body.contains(menuPanel)) return true;
        if (!isElementVisible(menuPanel)) return true;
        if (document.visibilityState === 'hidden' || !document.hasFocus()) return true;
        await delay(120);
    }
    return false;
}

async function handleMindmapExportMenuAction(context) {
    if (!chrome.runtime?.id) {
        alert(getMessage('alertExtensionDisconnected', undefined, "Extension disconnected!\n\nPlease refresh this page (F5) and try again."));
        return;
    }

    if (isProcessing) {
        showProcessingBusyToast();
        return;
    }

    await closeExistingMenus();
    await waitForNoMenus();

    const formatSelection = await showMindmapExportModal(context.title);
    if (!formatSelection) return;

    isProcessing = true;
    stopRequested = false;

    try {
        updateStatusUI(
            getMessage('mindmapExportStatusTitle', undefined, 'Exporting mindmap'),
            false,
            context.title
        );

        const result = await exportMindmapArtifact(context, formatSelection);
        updateStatusUI(null);
        showToast(getMessage('mindmapExportSuccess', [String(result.files.length)], `Mindmap exported (${result.files.length} files)`));
        void recordSuccessfulReviewAction('mindmap_export');
    } catch (error) {
        console.error('[NBLM-MINDMAP] Export failed:', error);
        updateStatusUI(null);
        showToast(error?.message || getMessage('mindmapExportError', undefined, 'Mindmap export failed.'));
    } finally {
        isProcessing = false;
    }
}

function showMindmapExportModal(title) {
    return new Promise((resolve) => {
        const existing = document.getElementById('nblm-config-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'nblm-config-overlay';
        overlay.className = 'nblm-modal-overlay';

        const formats = getMindmapFormatDefinitions().map(format => ({
            ...format,
            checked: ['json', 'mm', 'opml'].includes(format.id)
        }));

        overlay.innerHTML = `
        <div class="nblm-modal nblm-modal-mindmap">
            <div class="nblm-modal-header">
                <mat-icon class="mat-icon google-symbols nblm-mindmap-modal-icon">account_tree</mat-icon>
                <div class="nblm-mindmap-modal-titleblock">
                    <h2>${escapeHtml(getMessage('mindmapExportModalTitle', undefined, 'Export mindmap'))}</h2>
                    <div class="nblm-mindmap-modal-subtitle">${escapeHtml(title)}</div>
                </div>
            </div>

            <div class="nblm-modal-body">
                <div class="nblm-hint">${escapeHtml(getMessage('mindmapExportModalHint', undefined, 'Choose one or more open formats. The extension will open the mindmap, extract its structure, and download the exported files automatically.'))}</div>
                ${buildPopupBlockerNoticeMarkup()}
                <div id="nblm-mindmap-format-list" class="nblm-mindmap-format-list">
                    ${formats.map((format, index) => `
                        <label class="nblm-mindmap-format-card" for="nblm-mindmap-format-${index}">
                            <input type="checkbox" id="nblm-mindmap-format-${index}" class="nblm-cb" data-format-id="${format.id}" ${format.checked ? 'checked' : ''} />
                            <div class="nblm-mindmap-format-copy">
                                <div class="nblm-mindmap-format-name">${escapeHtml(format.label)}</div>
                                <div class="nblm-mindmap-format-description">${escapeHtml(format.description)}</div>
                            </div>
                        </label>
                    `).join('')}
                </div>
            </div>

            <div class="nblm-modal-footer">
                <button id="nblm-mindmap-cancel-btn" class="nblm-btn nblm-btn-secondary">${escapeHtml(getMessage('cancelBtn', undefined, 'Cancel'))}</button>
                <button id="nblm-mindmap-export-btn" class="nblm-btn nblm-btn-primary">${escapeHtml(getMessage('mindmapExportModalAction', undefined, 'Export selected'))}</button>
            </div>
        </div>`;

        document.body.appendChild(overlay);
        enhanceModalWithSupportCard(overlay);

        const exportButton = document.getElementById('nblm-mindmap-export-btn');
        const cancelButton = document.getElementById('nblm-mindmap-cancel-btn');
        const formatList = document.getElementById('nblm-mindmap-format-list');
        const handleEscape = (event) => {
            if (event.key !== 'Escape') return;
            cleanup();
            resolve(null);
        };

        const updateButton = () => {
            const selected = Array.from(formatList.querySelectorAll('input[type="checkbox"]:checked'))
                .map(input => input.dataset.formatId)
                .filter(Boolean);
            exportButton.disabled = selected.length === 0;
            exportButton.textContent = `${getMessage('mindmapExportModalAction', undefined, 'Export selected')} (${selected.length})`;
        };

        formatList.querySelectorAll('input[type="checkbox"]').forEach(input => {
            input.addEventListener('change', updateButton);
        });

        const cleanup = () => {
            document.removeEventListener('keydown', handleEscape, true);
            overlay.remove();
        };

        cancelButton.onclick = () => {
            cleanup();
            resolve(null);
        };

        overlay.onclick = (event) => {
            if (event.target === overlay) {
                cleanup();
                resolve(null);
            }
        };

        exportButton.onclick = () => {
            const selected = Array.from(formatList.querySelectorAll('input[type="checkbox"]:checked'))
                .map(input => input.dataset.formatId)
                .filter(Boolean);
            if (selected.length === 0) return;
            cleanup();
            resolve(selected);
        };

        document.addEventListener('keydown', handleEscape, true);

        updateButton();
        setTimeout(() => formatList.querySelector('input[type="checkbox"]')?.focus(), 100);
    });
}

function getMindmapFormatDefinitions() {
    return [
        {
            id: 'json',
            extension: 'json',
            mimeType: 'application/json;charset=utf-8',
            label: getMessage('mindmapFormatJsonLabel', undefined, 'JSON'),
            description: getMessage('mindmapFormatJsonDescription', undefined, 'Raw structured tree with metadata and parent-child links.')
        },
        {
            id: 'mm',
            extension: 'mm',
            mimeType: 'text/plain;charset=utf-8',
            label: getMessage('mindmapFormatMmLabel', undefined, 'FreeMind (.mm)'),
            description: getMessage('mindmapFormatMmDescription', undefined, 'Classic open mindmap format compatible with FreeMind and many importers.')
        },
        {
            id: 'opml',
            extension: 'opml',
            mimeType: 'text/x-opml;charset=utf-8',
            label: getMessage('mindmapFormatOpmlLabel', undefined, 'OPML (.opml)'),
            description: getMessage('mindmapFormatOpmlDescription', undefined, 'Open outline interchange format for note and mindmap tools.')
        },
        {
            id: 'xml',
            extension: 'xml',
            mimeType: 'application/xml;charset=utf-8',
            label: getMessage('mindmapFormatXmlLabel', undefined, 'Generic XML'),
            description: getMessage('mindmapFormatXmlDescription', undefined, 'Simple XML tree that keeps titles, levels, and relations.')
        },
        {
            id: 'md',
            extension: 'md',
            mimeType: 'text/markdown;charset=utf-8',
            label: getMessage('mindmapFormatMarkdownLabel', undefined, 'Markdown outline'),
            description: getMessage('mindmapFormatMarkdownDescription', undefined, 'Indented bullet outline for plain-text workflows and version control.')
        }
    ];
}

async function exportMindmapArtifact(context, selectedFormatIds) {
    const artifactTitle = context?.title || getMessage('mindmapExportDefaultTitle', undefined, 'mindmap');
    const beforeState = captureMindmapNavigationState(artifactTitle);

    try {
        updateStatusUI(
            getMessage('mindmapExportStatusTitle', undefined, 'Exporting mindmap'),
            false,
            getMessage('mindmapExportPreparing', undefined, 'Opening artifact...')
        );

        await openMindmapArtifactFromLibrary({ title: artifactTitle });

        updateStatusUI(
            getMessage('mindmapExportStatusTitle', undefined, 'Exporting mindmap'),
            false,
            getMessage('mindmapExportExpanding', undefined, 'Expanding visible nodes...')
        );

        await expandVisibleMindmapForExtraction();

        updateStatusUI(
            getMessage('mindmapExportStatusTitle', undefined, 'Exporting mindmap'),
            false,
            getMessage('mindmapExportExtracting', undefined, 'Extracting structure...')
        );

        const hierarchy = await waitForMindmapHierarchy();
        const files = buildMindmapDownloadFiles(hierarchy, artifactTitle, selectedFormatIds);

        updateStatusUI(
            getMessage('mindmapExportStatusTitle', undefined, 'Exporting mindmap'),
            false,
            getMessage('mindmapExportDownloading', undefined, 'Downloading files...')
        );

        const response = await chrome.runtime.sendMessage({
            action: 'downloadTextFiles',
            files
        });

        if (response?.error) {
            throw new Error(response.error);
        }

        return {
            files
        };
    } finally {
        try {
            await restoreMindmapNavigationState(beforeState, artifactTitle);
        } catch (restoreError) {
            console.warn('[NBLM-MINDMAP] Could not fully restore library view:', restoreError);
        }
    }
}

function captureMindmapNavigationState(title) {
    return {
        href: location.href,
        scrollY: window.scrollY,
        title
    };
}

async function openMindmapArtifactFromLibrary(target) {
    const targetConfig = typeof target === 'string' ? { title: target } : (target || {});
    const title = targetConfig.title || '';
    const currentViewerTitle = getVisibleMindmapViewerTitle();
    if (areArtifactTitlesEquivalent(currentViewerTitle, title) && getMindmapCandidateSvgElements().length > 0) {
        return;
    }

    if (hasVisibleMindmapViewer()) {
        await closeVisibleArtifactViewer();
        await delay(300);
    }

    const item = await ensureArtifactLibraryVisible(title, {
        preferMindmap: true,
        fallbackMindmapOrder: Number.isInteger(targetConfig.fallbackOrder) ? targetConfig.fallbackOrder : null
    });
    if (!item) {
        throw new Error(getMessage('mindmapExportArtifactMissing', undefined, 'The mindmap artifact could not be found in the library.'));
    }

    item.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await delay(500);

    const openButton = item.querySelector(SELECTORS.ARTIFACT_OPEN_BUTTON) || item.querySelector('.artifact-primary-content') || item;
    await softClick(openButton);
    const openedSoft = await waitForMindmapViewerReady(title, 3200);
    if (openedSoft) return;

    await hardClick(openButton);
    const openedHard = await waitForMindmapViewerReady(title, 5000);
    if (!openedHard) {
        throw new Error(getMessage('mindmapExportArtifactOpenFailed', undefined, 'The mindmap viewer could not be opened.'));
    }
}

async function restoreMindmapNavigationState(state, title) {
    if (!state) return;

    const hasVisibleViewer = Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_VIEWER)).some(isElementVisible)
        || hasVisibleMindmapViewer();
    const foundItem = !hasVisibleViewer ? findArtifactItemByExactTitle(title) : null;
    if (foundItem) {
        window.scrollTo({ top: state.scrollY, behavior: 'auto' });
        return;
    }

    if (hasVisibleViewer) {
        await closeVisibleArtifactViewer();
        await delay(300);
    }

    if (location.href !== state.href && window.history.length > 1) {
        history.back();
        await delay(900);
    }

    const item = await ensureArtifactLibraryVisible(title);
    if (item) {
        window.scrollTo({ top: state.scrollY, behavior: 'auto' });
    }
}

function captureArtifactLibraryNavigationState(title) {
    return captureMindmapNavigationState(title);
}

async function restoreArtifactLibraryNavigationState(state, title) {
    await restoreMindmapNavigationState(state, title);
}

async function openArtifactFromLibraryByTitle(title) {
    const currentViewerTitle = getVisibleArtifactViewerTitle();
    if (areArtifactTitlesEquivalent(currentViewerTitle, title)) {
        return;
    }

    const item = await ensureArtifactLibraryVisible(title);
    if (!item) {
        throw new Error(getMessage('artifactExportArtifactMissing', undefined, 'The artifact could not be found in the library.'));
    }

    item.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await delay(500);

    const openButton = item.querySelector(SELECTORS.ARTIFACT_OPEN_BUTTON) || item.querySelector('.artifact-primary-content') || item;
    await softClick(openButton);
    const openedSoft = await waitForArtifactViewerReady(title, 3200);
    if (openedSoft) return;

    await hardClick(openButton);
    const openedHard = await waitForArtifactViewerReady(title, 5000);
    if (!openedHard) {
        throw new Error(getMessage('artifactExportOpenFailed', undefined, 'The artifact viewer could not be opened.'));
    }
}

async function waitForArtifactViewerExportPayload(expectedTitle = '', timeout = 12000) {
    const normalizedTitle = normalizeArtifactTitle(expectedTitle);
    const start = Date.now();

    while (Date.now() - start < timeout) {
        const payload = extractActiveArtifactViewerExportPayload();
        if (payload?.html) {
            const payloadTitle = normalizeArtifactTitle(payload.title || '');
            const titlesMatch = doesArtifactTitleLooselyMatch(payloadTitle, normalizedTitle);
            if (titlesMatch) {
                return payload;
            }
        }

        await delay(250);
    }

    return null;
}

async function waitForArtifactViewerReady(expectedTitle = '', timeout = 3000) {
    const normalizedTitle = normalizeArtifactTitle(expectedTitle);
    const start = Date.now();

    while (Date.now() - start < timeout) {
        const currentTitle = normalizeArtifactTitle(getVisibleArtifactViewerTitle());
        const exportPayload = extractActiveArtifactViewerExportPayload();
        const payloadTitle = normalizeArtifactTitle(exportPayload?.title || '');
        const titleMatches = doesArtifactTitleLooselyMatch(currentTitle, normalizedTitle)
            || doesArtifactTitleLooselyMatch(payloadTitle, normalizedTitle);

        const hasVisibleViewer = Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_VIEWER)).some(isElementVisible);
        if (titleMatches && (Boolean(exportPayload?.html) || hasVisibleViewer)) {
            return true;
        }

        await delay(250);
    }

    return false;
}

async function waitForMindmapViewerReady(expectedTitle = '', timeout = 3000) {
    const normalizedTitle = normalizeArtifactTitle(expectedTitle);
    const start = Date.now();

    while (Date.now() - start < timeout) {
        const currentTitle = normalizeArtifactTitle(getVisibleMindmapViewerTitle());
        const titleMatches = doesArtifactTitleLooselyMatch(currentTitle, normalizedTitle);
        if (titleMatches && hasVisibleMindmapViewer() && getMindmapCandidateSvgElements().length > 0) {
            return true;
        }

        await delay(250);
    }

    return false;
}

function doesArtifactTitleLooselyMatch(candidateTitle, expectedTitle) {
    const candidate = normalizeArtifactTitle(candidateTitle);
    const expected = normalizeArtifactTitle(expectedTitle);
    if (!expected) return true;
    if (!candidate) return false;
    return candidate === expected || candidate.includes(expected) || expected.includes(candidate);
}

function findVisibleArtifactCloseButton() {
    const rootSelectors = [
        SELECTORS.ARTIFACT_VIEWER,
        SELECTORS.REPORT_VIEWER_ROOT,
        SELECTORS.TABLE_VIEWER_ROOT,
        SELECTORS.STUDIO_PANEL
    ].join(', ');
    const candidateRoots = Array.from(document.querySelectorAll(rootSelectors))
        .filter(isElementVisible);
    const scannedButtons = new Set();

    const getButtons = (root) => root.querySelectorAll([
        'button[aria-label]',
        'button[title]',
        '[role="button"][aria-label]',
        '[role="button"][title]'
    ].join(', '));

    for (const root of candidateRoots) {
        for (const button of getButtons(root)) {
            if (scannedButtons.has(button) || !isElementVisible(button)) continue;
            scannedButtons.add(button);

            const label = readActionText(button);
            const iconTexts = Array.from(button.querySelectorAll('mat-icon'))
                .map((icon) => normalizeText(icon.innerText))
                .filter(Boolean);
            const hasCloseText = label.includes('cerrar') || label.includes('close');
            const hasCloseIcon = iconTexts.some((iconText) => ['collapse_content', 'close', 'close_fullscreen'].includes(iconText));
            if (hasCloseText || hasCloseIcon) {
                return button;
            }
        }
    }

    return null;
}

function readMindmapCloseCandidateText(element) {
    if (!element) return '';

    const relatedElements = [
        element,
        element.closest?.('button, [role="button"]'),
        ...Array.from(element.querySelectorAll?.('[aria-label], [aria-description], [title], [mattooltip], mat-icon, span, div') || [])
    ].filter(Boolean);

    const parts = relatedElements
        .map((node) => readActionText(node))
        .filter(Boolean);

    return normalizeText(parts.join(' '));
}

function findVisibleMindmapCloseButton() {
    const viewer = getVisibleMindmapViewer();
    if (!viewer) return null;

    const exactButtons = Array.from(document.querySelectorAll(SELECTORS.MINDMAP_CLOSE_BUTTON))
        .filter((button) => isElementVisible(button));
    if (exactButtons.length > 0) {
        return exactButtons[0];
    }

    const iconCloseButtons = Array.from(document.querySelectorAll('button, [role="button"]'))
        .filter((button) => {
            if (!isElementVisible(button)) return false;
            const iconTexts = Array.from(button.querySelectorAll('mat-icon'))
                .map((icon) => normalizeText(icon.innerText))
                .filter(Boolean);
            return iconTexts.includes('collapse_content');
        });
    if (iconCloseButtons.length > 0) {
        return iconCloseButtons[0];
    }

    const candidateRoots = [
        viewer.closest('studio-panel'),
        viewer.closest('.studio-panel-modal'),
        viewer,
        document
    ].filter(Boolean);

    const prioritizedPredicates = [
        (label, iconTexts) => label.includes('cerrar vista del mapa mental') || label.includes('close mindmap view'),
        (label, iconTexts) => label.includes('contraer') || label.includes('collapse') || label.includes('close') || iconTexts.some((iconText) => iconText === 'collapse_content' || iconText === 'close')
    ];

    for (const predicate of prioritizedPredicates) {
        for (const root of candidateRoots) {
            const buttons = root.querySelectorAll([
                SELECTORS.MINDMAP_CLOSE_BUTTON,
                'button',
                '[role="button"]',
                '[mattooltip]',
                '[aria-label]',
                '[title]',
                '.mat-mdc-icon-button',
                '.mdc-icon-button',
                '.mat-mdc-button-persistent-ripple',
                '.mdc-icon-button__ripple'
            ].join(', '));

            for (const candidate of buttons) {
                if (!isElementVisible(candidate)) continue;
                const button = candidate.closest?.('button, [role="button"]') || candidate;
                if (!isElementVisible(button)) continue;

                const label = readMindmapCloseCandidateText(button);
                const iconTexts = Array.from(button.querySelectorAll('mat-icon'))
                    .map((icon) => normalizeText(icon.innerText))
                    .filter(Boolean);
                if (predicate(label, iconTexts)) {
                    return button;
                }
            }
        }
    }

    return null;
}

async function closeVisibleArtifactViewer() {
    for (let attempt = 0; attempt < 4; attempt += 1) {
        const hasVisibleArtifactViewer = Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_VIEWER)).some(isElementVisible);
        const hasVisibleMindmap = hasVisibleMindmapViewer();
        if (!hasVisibleArtifactViewer && !hasVisibleMindmap) return true;

        if (hasVisibleMindmap) {
            const mindmapCloseButton = findVisibleMindmapCloseButton();
            if (mindmapCloseButton) {
                await softClick(mindmapCloseButton);
                await delay(350);

                if (!hasVisibleMindmapViewer()) {
                    if (!Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_VIEWER)).some(isElementVisible)) {
                        return true;
                    }
                    continue;
                }

                await hardClick(mindmapCloseButton);
                await delay(500);
                if (!hasVisibleMindmapViewer() && !Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_VIEWER)).some(isElementVisible)) {
                    return true;
                }
            }
        }

        const closeButton = findVisibleArtifactCloseButton();
        if (closeButton && Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_VIEWER)).some(isElementVisible)) {
            await softClick(closeButton);
            await delay(350);

            const closedAfterSoftClick = !Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_VIEWER)).some(isElementVisible);
            if (closedAfterSoftClick && !hasVisibleMindmapViewer()) return true;

            await hardClick(closeButton);
        } else {
            const backButton = findVisibleBackButton();
            if (backButton) {
                await softClick(backButton);
            } else {
                document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));
            }
        }

        await delay(700);
    }

    return !Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_VIEWER)).some(isElementVisible)
        && !hasVisibleMindmapViewer();
}

function findVisibleBackButton() {
    const candidates = document.querySelectorAll([
        'button[aria-label]',
        'button[title]',
        '[role="button"][aria-label]',
        '[role="button"][title]'
    ].join(', '));

    for (const candidate of candidates) {
        if (!isElementVisible(candidate)) continue;
        const label = readActionText(candidate);
        if (!label) continue;
        const hasBackText = label.includes('back') || label.includes('volver') || label.includes('regresar');
        const hasBackIcon = Array.from(candidate.querySelectorAll('mat-icon'))
            .some(icon => normalizeText(icon.innerText) === 'arrow_back');
        if (hasBackText || hasBackIcon) return candidate;
    }

    return null;
}

function isMindmapCollapseAllLabel(label) {
    const normalizedLabel = normalizeText(label);
    if (!normalizedLabel) return false;
    return MINDMAP_COLLAPSE_ALL_LABELS.some(keyword => normalizedLabel.includes(normalizeText(keyword)));
}

function isMindmapExpandAllLabel(label) {
    const normalizedLabel = normalizeText(label);
    if (!normalizedLabel || isMindmapCollapseAllLabel(normalizedLabel)) return false;
    return MINDMAP_EXPAND_ALL_LABELS.some(keyword => normalizedLabel.includes(normalizeText(keyword)));
}

function readMindmapExpandCandidateText(element) {
    if (!element) return '';

    const relatedElements = [
        element,
        element.closest?.('button, [role="button"]'),
        ...Array.from(element.querySelectorAll?.('[aria-label], [aria-description], [title], [mattooltip], mat-icon, span, div') || [])
    ].filter(Boolean);

    const parts = relatedElements
        .map((node) => readActionText(node))
        .filter(Boolean);

    return normalizeText(parts.join(' '));
}

function findVisibleMindmapExpandAllButton() {
    const roots = [
        getVisibleMindmapViewer(),
        getVisibleMindmapViewer()?.closest?.(SELECTORS.ARTIFACT_VIEWER),
        document
    ].filter(Boolean);
    const candidates = new Set();

    roots.forEach((root) => {
        root.querySelectorAll?.('button, [role="button"], [mattooltip], [aria-label], [title], .mat-mdc-icon-button, .mdc-icon-button, .mat-mdc-button-persistent-ripple, .mdc-icon-button__ripple')
            .forEach((candidate) => candidates.add(candidate));
    });

    for (const candidate of candidates) {
        if (!(candidate instanceof Element) || !isElementVisible(candidate)) continue;
        const label = readMindmapExpandCandidateText(candidate);
        if (!isMindmapExpandAllLabel(label)) continue;
        return candidate.closest?.('button, [role="button"]') || candidate;
    }

    return null;
}

function countVisibleMindmapNodesForExtraction() {
    try {
        const svgElements = getMindmapCandidateSvgElements();
        if (svgElements.length === 0) return 0;
        return extractMindmapNodes(svgElements).length;
    } catch {
        return 0;
    }
}

async function waitForVisibleMindmapNodeCountToSettle(baselineCount = 0, timeout = 5000) {
    const start = Date.now();
    let lastCount = -1;
    let bestCount = baselineCount;
    let stableSamples = 0;

    while (Date.now() - start < timeout) {
        const currentCount = countVisibleMindmapNodesForExtraction();
        bestCount = Math.max(bestCount, currentCount);

        if (currentCount === lastCount) {
            stableSamples += 1;
        } else {
            stableSamples = 0;
        }

        if (bestCount > baselineCount && stableSamples >= 2) break;

        lastCount = currentCount;
        await delay(250);
    }

    return Math.max(bestCount, countVisibleMindmapNodesForExtraction());
}

async function expandVisibleMindmapForExtraction(timeout = 6000) {
    const start = Date.now();
    let expandButton = null;

    while (Date.now() - start < Math.min(timeout, 2500)) {
        expandButton = findVisibleMindmapExpandAllButton();
        if (expandButton) break;
        await delay(200);
    }

    if (!expandButton) return false;

    const beforeCount = countVisibleMindmapNodesForExtraction();
    const beforeLabel = readActionText(expandButton) || '<no-label>';
    console.log(`[NBLM-MINDMAP] Expand-all button detected: ${beforeLabel}. Visible nodes before expand: ${beforeCount}`);

    await hardClick(expandButton);
    await delay(180);

    const afterCount = await waitForVisibleMindmapNodeCountToSettle(beforeCount, Math.max(1800, timeout));
    console.log(`[NBLM-MINDMAP] Visible nodes after expand attempt: ${afterCount}`);
    return afterCount > beforeCount;
}

async function waitForMindmapHierarchy(timeout = 15000) {
    const start = Date.now();
    let lastError = null;

    while (Date.now() - start < timeout) {
        try {
            const hierarchy = extractVisibleMindmapHierarchy();
            if (hierarchy?.nodes?.length) return hierarchy;
        } catch (error) {
            lastError = error;
        }

        await delay(400);
    }

    throw lastError || new Error(getMessage('mindmapExportNoSvg', undefined, 'No visible NotebookLM mindmap could be extracted.'));
}

function buildMindmapDownloadFiles(hierarchy, artifactTitle, selectedFormatIds) {
    const formatMap = new Map(getMindmapFormatDefinitions().map(format => [format.id, format]));
    const safeBaseName = sanitizeFilename(artifactTitle) || 'mindmap';

    return selectedFormatIds
        .map(formatId => formatMap.get(formatId))
        .filter(Boolean)
        .map(format => ({
            filename: `${MINDMAP_EXPORT_FOLDER}/${safeBaseName}/${safeBaseName}.${format.extension}`,
            mimeType: format.mimeType,
            content: serializeMindmapForFormat(hierarchy, artifactTitle, format.id)
        }));
}

function serializeMindmapForFormat(hierarchy, artifactTitle, formatId) {
    switch (formatId) {
        case 'json':
            return JSON.stringify(buildMindmapJsonPayload(hierarchy, artifactTitle), null, 2);
        case 'mm':
            return convertMindmapToFreeMind(hierarchy);
        case 'opml':
            return convertMindmapToOPML(hierarchy, artifactTitle);
        case 'xml':
            return convertMindmapToGenericXml(hierarchy, artifactTitle);
        case 'md':
            return convertMindmapToMarkdown(hierarchy);
        default:
            throw new Error(`Unsupported format: ${formatId}`);
    }
}

function buildMindmapJsonPayload(hierarchy, artifactTitle) {
    return {
        version: 1,
        source: {
            application: 'NotebookLM',
            artifactTitle,
            exportedAt: new Date().toISOString(),
            pageUrl: location.href
        },
        rootNode: hierarchy.rootNode,
        nodes: hierarchy.nodes,
        tree: buildNestedMindmapTree(hierarchy.rootNode, hierarchy.nodes)
    };
}

function getMindmapTreeFromPayload(payload) {
    if (!payload || typeof payload !== 'object') return null;
    if (payload.tree && typeof payload.tree === 'object') {
        return payload.tree;
    }
    if (payload.rootNode && Array.isArray(payload.nodes)) {
        return buildNestedMindmapTree(payload.rootNode, payload.nodes);
    }
    return null;
}

function countMindmapTreeNodes(treeNode) {
    if (!treeNode || typeof treeNode !== 'object') return 0;
    return 1 + (Array.isArray(treeNode.children)
        ? treeNode.children.reduce((total, child) => total + countMindmapTreeNodes(child), 0)
        : 0);
}

function getMindmapNodeCountFromPayload(payload) {
    if (Array.isArray(payload?.nodes) && payload.nodes.length > 0) {
        return payload.nodes.length;
    }
    return countMindmapTreeNodes(getMindmapTreeFromPayload(payload));
}

function buildNestedMindmapTree(rootNode, allNodes) {
    if (!rootNode) return null;
    return {
        id: rootNode.id,
        text: rootNode.text,
        level: rootNode.level || 0,
        children: allNodes
            .filter(node => node.parentId === rootNode.id)
            .map(child => buildNestedMindmapTree(child, allNodes))
            .filter(Boolean)
    };
}

function buildMindmapPortalPreviewSvg(payload, title) {
    const layout = buildMindmapPortalLayout(payload);
    const nodesById = new Map(layout.nodes.map((node) => [node.id, node]));
    const previewPadding = 72;
    const squareSize = Math.max(layout.width, layout.height) + (previewPadding * 2);
    const offsetX = (squareSize - layout.width) / 2;
    const offsetY = (squareSize - layout.height) / 2;

    const connectors = layout.nodes.flatMap((node) => node.childIds.map((childId) => {
        const childNode = nodesById.get(childId);
        if (!childNode) return '';
        const startX = node.x + node.width;
        const startY = node.centerY;
        const endX = childNode.x;
        const endY = childNode.centerY;
        const midX = startX + (endX - startX) * 0.5;
        return `<path d="M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}" class="nblm-mindmap-edge" />`;
    })).join('');

    const nodeMarkup = layout.nodes.map((node) => {
        const textColor = node.level === 0 ? '#ffffff' : '#183055';
        const fill = node.level === 0 ? 'url(#nblmRootFill)' : '#ffffff';
        const stroke = node.level === 0 ? 'rgba(17, 47, 93, 0.82)' : 'rgba(179, 196, 222, 0.86)';
        const lineHeight = 18;
        const firstLineY = node.top + 24;
        const textMarkup = node.lines.map((line, index) => `<tspan x="${node.x + 18}" y="${firstLineY + (index * lineHeight)}">${escapeXml(line)}</tspan>`).join('');

        return `
        <g class="nblm-mindmap-node level-${node.level}" data-node-id="${escapeXml(node.id)}">
          <rect x="${node.x}" y="${node.top}" width="${node.width}" height="${node.height}" rx="18" ry="18" fill="${fill}" stroke="${stroke}" />
          <text fill="${textColor}" font-size="14" font-weight="${node.level === 0 ? '700' : '600'}">${textMarkup}</text>
        </g>`;
    }).join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${squareSize} ${squareSize}" role="img" aria-label="${escapeXml(title)}">
  <defs>
    <linearGradient id="nblmBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff8df" />
      <stop offset="100%" stop-color="#edf3ff" />
    </linearGradient>
    <linearGradient id="nblmRootFill" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#173662" />
      <stop offset="100%" stop-color="#395f97" />
    </linearGradient>
    <filter id="nblmShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#112546" flood-opacity="0.18" />
    </filter>
  </defs>
  <style>
    .nblm-mindmap-edge { fill: none; stroke: #8ea5c7; stroke-width: 3; stroke-linecap: round; }
    .nblm-mindmap-node rect { filter: url(#nblmShadow); }
    .nblm-mindmap-node.is-active rect { stroke: #d97706; stroke-width: 4; }
  </style>
  <rect width="${squareSize}" height="${squareSize}" rx="40" fill="url(#nblmBg)" />
  <g transform="translate(${offsetX}, ${offsetY})">
    ${connectors}
    ${nodeMarkup}
  </g>
</svg>`;
}

function buildMindmapPortalLayout(payload) {
    const tree = getMindmapTreeFromPayload(payload);
    const levelGap = 300;
    const leafGap = 108;
    const topPadding = 84;
    const leftPadding = 56;
    const nodes = [];
    let leafIndex = 0;
    let maxLevel = 0;

    const visit = (node, level = 0) => {
        maxLevel = Math.max(maxLevel, level);
        const childLayouts = (node.children || []).map((child) => visit(child, level + 1));
        const centerY = childLayouts.length > 0
            ? childLayouts.reduce((sum, child) => sum + child.centerY, 0) / childLayouts.length
            : topPadding + (leafIndex++ * leafGap);
        const lines = wrapMindmapPortalText(node.text, level === 0 ? 24 : 22);
        const width = level === 0 ? 272 : 228;
        const height = Math.max(level === 0 ? 72 : 62, 28 + (lines.length * 18));
        const positionedNode = {
            id: node.id,
            text: node.text,
            level,
            x: leftPadding + (level * levelGap),
            width,
            height,
            top: centerY - (height / 2),
            centerY,
            lines,
            childIds: childLayouts.map((child) => child.id)
        };

        nodes.push(positionedNode);
        return {
            id: node.id,
            centerY
        };
    };

    if (tree) visit(tree, 0);

    const safeLeafCount = Math.max(1, leafIndex || 1);
    return {
        tree,
        nodes,
        width: leftPadding + ((maxLevel + 1) * levelGap) + 260,
        height: topPadding + ((safeLeafCount - 1) * leafGap) + 120
    };
}

function wrapMindmapPortalText(text, maxCharsPerLine = 24) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return [''];

    const lines = [];
    let current = words.shift() || '';

    words.forEach((word) => {
        if ((`${current} ${word}`).trim().length <= maxCharsPerLine) {
            current = `${current} ${word}`.trim();
        } else {
            lines.push(current);
            current = word;
        }
    });

    if (current) lines.push(current);
    return lines.slice(0, 4);
}

function buildMindmapInteractiveHtml({ hierarchy = null, jsonPayload = null, title, localeInfo = getUiLocaleInfo() }) {
    const payload = jsonPayload || buildMindmapJsonPayload(hierarchy, title);
    const treePayload = getMindmapTreeFromPayload(payload);
    const nodeCount = getMindmapNodeCountFromPayload(payload);
    const copy = localeInfo.language === 'es'
        ? {
            eyebrow: 'Mapa mental local',
            intro: 'Vista interactiva generada desde el briefing local. Haz clic en cualquier nodo para expandir o colapsar ramas, arrastra el lienzo para desplazarte y explora el mapa como en una herramienta de mapas mentales.',
            searchLabel: 'Buscar nodo',
            searchPlaceholder: 'Filtrar por texto del nodo...',
            zoomIn: 'Acercar',
            zoomOut: 'Alejar',
            reset: 'Reset',
            expandAll: 'Expandir todo',
            collapseAll: 'Colapsar',
            centerRoot: 'Centrar raíz',
            outline: 'Estructura',
            canvas: 'Vista gráfica',
            nodes: 'nodos',
            noMatches: 'No hay nodos que coincidan con la búsqueda actual.',
            instructions: 'Haz clic en un nodo para abrir o cerrar sus ramas. Arrastra el lienzo para moverte y usa Ctrl + rueda o los botones para ajustar el zoom.',
            interactive: 'Interactivo',
            collapsed: 'Colapsado',
            expanded: 'Expandido'
        }
        : {
            eyebrow: 'Local mindmap',
            intro: 'Interactive view generated from the local briefing package. Click any node to expand or collapse branches, drag the canvas to pan around, and inspect the map like a dedicated mindmapping tool.',
            searchLabel: 'Search node',
            searchPlaceholder: 'Filter by node text...',
            zoomIn: 'Zoom in',
            zoomOut: 'Zoom out',
            reset: 'Reset',
            expandAll: 'Expand all',
            collapseAll: 'Collapse',
            centerRoot: 'Center root',
            outline: 'Outline',
            canvas: 'Diagram',
            nodes: 'nodes',
            noMatches: 'No nodes match the current search.',
            instructions: 'Click a node to open or close its branches. Drag the canvas to pan and use Ctrl + wheel or the buttons to adjust zoom.',
            interactive: 'Interactive',
            collapsed: 'Collapsed',
            expanded: 'Expanded'
        };

    return `<!DOCTYPE html>
<html lang="${escapeHtml(localeInfo.locale)}" dir="${escapeHtml(localeInfo.dir)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <style>
    body { margin: 0; background: linear-gradient(180deg, #fbf7ee 0%, #edf3ff 100%); color: #142338; font-family: "Aptos", "Segoe UI", sans-serif; }
    .nblm-mindmap-shell { max-width: 1320px; margin: 0 auto; padding: 24px 18px 36px; }
    .nblm-mindmap-hero { margin-bottom: 18px; padding: 28px; border-radius: 28px; background: linear-gradient(140deg, rgba(255,248,223,0.96) 0%, rgba(238,244,255,0.98) 100%); border: 1px solid rgba(220, 210, 176, 0.84); box-shadow: 0 18px 50px rgba(16, 32, 61, 0.08); }
    .nblm-mindmap-eyebrow { display: inline-flex; padding: 7px 12px; border-radius: 999px; background: rgba(23, 54, 98, 0.09); color: #23436d; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
    .nblm-mindmap-hero h1 { margin: 14px 0 12px; font-family: Georgia, "Times New Roman", serif; font-size: clamp(30px, 4vw, 52px); line-height: 1.04; }
    .nblm-mindmap-hero p { margin: 0 0 14px; max-width: 72ch; color: #51627a; line-height: 1.7; }
    .nblm-mindmap-hero__meta { color: #5d6b81; font-size: 13px; font-weight: 700; }
    .nblm-mindmap-layout { display: grid; grid-template-columns: minmax(300px, 0.9fr) minmax(0, 1.8fr); gap: 18px; }
    .nblm-mindmap-panel { padding: 18px; border-radius: 24px; background: rgba(255,255,255,0.88); border: 1px solid rgba(210, 221, 235, 0.92); box-shadow: 0 14px 36px rgba(16, 32, 61, 0.06); }
    .nblm-mindmap-panel h2 { margin: 0 0 12px; font-family: Georgia, "Times New Roman", serif; font-size: 28px; }
    .nblm-mindmap-search { display: grid; gap: 8px; margin-bottom: 16px; }
    .nblm-mindmap-search span { color: #56657e; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
    .nblm-mindmap-search input { width: 100%; padding: 13px 14px; border-radius: 14px; border: 1px solid #dbe5f2; font: inherit; }
    .nblm-mindmap-outline { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
    .nblm-mindmap-outline ul { list-style: none; margin: 10px 0 0 18px; padding: 0 0 0 14px; border-left: 1px solid #dbe5f2; display: grid; gap: 10px; }
    .nblm-mindmap-outline li[hidden] { display: none !important; }
    .nblm-mindmap-outline__row { display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 8px; align-items: start; }
    .nblm-mindmap-outline__toggle,
    .nblm-mindmap-outline__focus { border-radius: 14px; border: 1px solid #dbe5f2; background: #fff; color: #183055; font: inherit; font-weight: 700; cursor: pointer; transition: transform 140ms ease, border-color 140ms ease, background 140ms ease; }
    .nblm-mindmap-outline__toggle { min-height: 34px; }
    .nblm-mindmap-outline__focus { width: 100%; text-align: left; padding: 11px 12px; font-weight: 600; }
    .nblm-mindmap-outline__focus.is-active { border-color: #d97706; background: #fff5df; }
    .nblm-mindmap-outline__toggle[disabled] { opacity: 0.45; cursor: default; }
    .nblm-mindmap-no-results { padding: 14px; border-radius: 16px; background: #f7f9fd; border: 1px dashed #cfdbeb; color: #5d6a80; }
    .nblm-mindmap-toolbar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; }
    .nblm-mindmap-toolbar button { min-height: 40px; padding: 0 14px; border-radius: 999px; border: 1px solid #dbe5f2; background: #fff; color: #1b355b; font: inherit; font-weight: 700; cursor: pointer; }
    .nblm-mindmap-toolbar__hint { color: #56657e; font-size: 13px; font-weight: 600; }
    .nblm-mindmap-canvas-wrap { overflow: auto; border-radius: 20px; background: linear-gradient(180deg, #fffdf6 0%, #f2f7ff 100%); border: 1px solid #dbe5f2; cursor: grab; touch-action: none; overscroll-behavior: contain; }
    .nblm-mindmap-canvas-wrap.is-dragging { cursor: grabbing; }
    .nblm-mindmap-canvas { min-height: 480px; }
    .nblm-mindmap-canvas svg { display: block; user-select: none; -webkit-user-select: none; }
    .nblm-mindmap-panel--canvas { min-width: 0; }
    .nblm-mindmap-node { cursor: pointer; }
    .nblm-mindmap-node rect { fill: #ffffff; stroke: rgba(178, 196, 223, 0.9); stroke-width: 1.5; transition: fill 160ms ease, stroke 160ms ease; }
    .nblm-mindmap-node text { fill: #183055; font-family: "Aptos", "Segoe UI", sans-serif; font-size: 14px; font-weight: 600; pointer-events: none; }
    .nblm-mindmap-node__toggle circle { fill: #d9e7ff; }
    .nblm-mindmap-node__toggle text { font-size: 16px; font-weight: 700; text-anchor: middle; dominant-baseline: middle; }
    .nblm-mindmap-node.is-root rect { fill: url(#nblmRootFill); stroke: rgba(17, 47, 93, 0.82); }
    .nblm-mindmap-node.is-root text { fill: #ffffff; }
    .nblm-mindmap-node.is-active rect { stroke: #d97706; stroke-width: 3; }
    .nblm-mindmap-node.is-match rect { stroke: #2f6feb; stroke-width: 3; }
    .nblm-mindmap-edge { fill: none; stroke: #90a8cb; stroke-width: 3; stroke-linecap: round; }
    @media (max-width: 940px) { .nblm-mindmap-layout { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <script id="nblm-mindmap-data" type="application/json">${serializeJsonForHtmlScript({ tree: treePayload, nodeCount })}</script>
  <script id="nblm-mindmap-copy" type="application/json">${serializeJsonForHtmlScript(copy)}</script>
  <main class="nblm-mindmap-shell">
    <header class="nblm-mindmap-hero">
      <div class="nblm-mindmap-eyebrow">${escapeHtml(copy.eyebrow)}</div>
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(copy.intro)}</p>
      <div class="nblm-mindmap-hero__meta">${escapeHtml(`${nodeCount} ${copy.nodes}`)}</div>
    </header>
    <section class="nblm-mindmap-layout">
      <aside class="nblm-mindmap-panel">
        <h2>${escapeHtml(copy.outline)}</h2>
        <label class="nblm-mindmap-search">
          <span>${escapeHtml(copy.searchLabel)}</span>
          <input id="nblm-mindmap-search" type="search" placeholder="${escapeHtml(copy.searchPlaceholder)}" />
        </label>
        <div class="nblm-mindmap-toolbar">
          <button type="button" data-graph-action="expand-all">${escapeHtml(copy.expandAll)}</button>
          <button type="button" data-graph-action="collapse-all">${escapeHtml(copy.collapseAll)}</button>
        </div>
        <div class="nblm-mindmap-no-results" id="nblm-mindmap-empty" hidden>${escapeHtml(copy.noMatches)}</div>
        <div id="nblm-mindmap-outline"></div>
      </aside>
      <section class="nblm-mindmap-panel nblm-mindmap-panel--canvas">
        <h2>${escapeHtml(copy.canvas)}</h2>
        <div class="nblm-mindmap-toolbar">
          <button type="button" data-zoom="in">${escapeHtml(copy.zoomIn)}</button>
          <button type="button" data-zoom="out">${escapeHtml(copy.zoomOut)}</button>
          <button type="button" data-zoom="reset">${escapeHtml(copy.reset)}</button>
          <button type="button" data-graph-action="center-root">${escapeHtml(copy.centerRoot)}</button>
          <div class="nblm-mindmap-toolbar__hint">${escapeHtml(copy.instructions)}</div>
        </div>
        <div class="nblm-mindmap-canvas-wrap" id="nblm-mindmap-wrap">
          <div class="nblm-mindmap-canvas" id="nblm-mindmap-canvas">
            <svg id="nblm-mindmap-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(title)}"></svg>
          </div>
        </div>
      </section>
    </section>
  </main>
  <script>
    (() => {
      const data = JSON.parse(document.getElementById('nblm-mindmap-data').textContent);
      const copy = JSON.parse(document.getElementById('nblm-mindmap-copy').textContent);
      const searchInput = document.getElementById('nblm-mindmap-search');
      const emptyState = document.getElementById('nblm-mindmap-empty');
      const outlineRoot = document.getElementById('nblm-mindmap-outline');
      const wrap = document.getElementById('nblm-mindmap-wrap');
      const svg = document.getElementById('nblm-mindmap-svg');
      const state = {
        scale: 1,
        activeId: data.tree ? data.tree.id : '',
        expanded: new Set(),
        query: '',
        matches: new Set(),
        pointerBlockUntil: 0
      };
      const interaction = {
        active: false,
        dragging: false,
        pointerId: null,
        startX: 0,
        startY: 0,
        startLeft: 0,
        startTop: 0
      };
      const nodeMap = new Map();
      let lastLayout = null;

      const esc = (value) => String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

      const normalize = (value) => String(value || '').toLowerCase().trim();

      function clampScale(value) {
        return Math.max(0.55, Math.min(3.2, Number(value) || 1));
      }

      function setDraggingState(isDragging) {
        if (!wrap) return;
        wrap.classList.toggle('is-dragging', Boolean(isDragging));
      }

      function indexTree(node, parentId, ancestors) {
        if (!node) return;
        node.parentId = parentId || null;
        node.ancestors = Array.isArray(ancestors) ? ancestors.slice() : [];
        node.children = Array.isArray(node.children) ? node.children : [];
        nodeMap.set(node.id, node);
        node.children.forEach((child) => indexTree(child, node.id, node.ancestors.concat(node.id)));
      }

      function seedExpanded(node, maxDepth) {
        if (!node) return;
        if (Array.isArray(node.children) && node.children.length > 0 && Number(node.level || 0) < maxDepth) {
          state.expanded.add(node.id);
        }
        node.children.forEach((child) => seedExpanded(child, maxDepth));
      }

      function ensureAncestorsExpanded(nodeId) {
        const node = nodeMap.get(nodeId);
        if (!node) return;
        (node.ancestors || []).forEach((ancestorId) => state.expanded.add(ancestorId));
      }

      function wrapText(text, maxChars) {
        const words = String(text || '').trim().split(/\\s+/).filter(Boolean);
        if (words.length === 0) return [''];
        const lines = [];
        let current = words.shift() || '';
        words.forEach((word) => {
          if ((current + ' ' + word).trim().length <= maxChars) {
            current = (current + ' ' + word).trim();
          } else {
            lines.push(current);
            current = word;
          }
        });
        if (current) lines.push(current);
        return lines.slice(0, 4);
      }

      function measureNode(node) {
        const lines = wrapText(node.text, Number(node.level || 0) === 0 ? 28 : 22);
        const longest = lines.reduce((max, line) => Math.max(max, line.length), 0);
        const width = Math.min(Number(node.level || 0) === 0 ? 410 : 340, Math.max(Number(node.level || 0) === 0 ? 230 : 190, 56 + (longest * 8.5)));
        const height = Math.max(Number(node.level || 0) === 0 ? 84 : 66, 30 + (lines.length * 20));
        return { lines, width, height };
      }

      function buildLayout() {
        const leftPadding = 48;
        const topPadding = 70;
        const horizontalGap = 320;
        const verticalGap = 112;
        let leafIndex = 0;
        let maxDepth = 0;
        const nodes = [];
        const edges = [];

        function visit(node, depth) {
          maxDepth = Math.max(maxDepth, depth);
          const metrics = measureNode(node);
          const expanded = state.expanded.has(node.id);
          const children = expanded ? node.children : [];
          const childLayouts = children.map((child) => visit(child, depth + 1));
          const centerY = childLayouts.length > 0
            ? childLayouts.reduce((sum, child) => sum + child.centerY, 0) / childLayouts.length
            : topPadding + (leafIndex++ * verticalGap);
          const layoutNode = {
            id: node.id,
            text: node.text,
            level: Number(node.level || 0),
            x: leftPadding + (depth * horizontalGap),
            top: centerY - (metrics.height / 2),
            width: metrics.width,
            height: metrics.height,
            centerY,
            lines: metrics.lines,
            hasChildren: node.children.length > 0,
            expanded: expanded,
            childIds: children.map((child) => child.id)
          };
          nodes.push(layoutNode);
          childLayouts.forEach((child) => {
            edges.push({ from: node.id, to: child.id });
          });
          return { id: node.id, centerY: centerY };
        }

        if (data.tree) visit(data.tree, 0);

        return {
          nodes: nodes,
          edges: edges,
          width: leftPadding + ((maxDepth + 1) * horizontalGap) + 420,
          height: topPadding + (Math.max(1, leafIndex) * verticalGap)
        };
      }

      function renderOutlineNode(node) {
        const query = normalize(state.query);
        const isMatch = !query || normalize(node.text).includes(query);
        const childHtml = (node.children || []).map(renderOutlineNode).join('');
        const hasChildren = Array.isArray(node.children) && node.children.length > 0;
        const isExpanded = state.expanded.has(node.id);
        const shouldShowChildren = hasChildren && (isExpanded || query);
        return '<li data-outline-node="' + esc(node.id) + '">' +
          '<div class="nblm-mindmap-outline__row">' +
            '<button class="nblm-mindmap-outline__toggle" type="button" data-outline-toggle="' + esc(node.id) + '"' + (hasChildren ? '' : ' disabled') + '>' + (hasChildren ? (isExpanded ? '−' : '+') : '•') + '</button>' +
            '<button class="nblm-mindmap-outline__focus' + (state.activeId === node.id ? ' is-active' : '') + '" type="button" data-node-jump="' + esc(node.id) + '">' + esc(node.text) + '</button>' +
          '</div>' +
          (hasChildren ? '<ul' + (shouldShowChildren ? '' : ' hidden') + '>' + childHtml + '</ul>' : '') +
        '</li>';
      }

      function applyOutlineSearchVisibility() {
        const query = normalize(state.query);
        let visibleCount = 0;

        function evaluate(item) {
          const focusButton = item.querySelector(':scope > .nblm-mindmap-outline__row > [data-node-jump]');
          const ownMatch = !query || normalize(focusButton ? focusButton.textContent : '').includes(query);
          const childItems = Array.from(item.querySelectorAll(':scope > ul > li'));
          const childMatch = childItems.some((child) => evaluate(child));
          const visible = ownMatch || childMatch;
          item.hidden = !visible;
          if (ownMatch) visibleCount += 1;
          return visible;
        }

        Array.from(outlineRoot.querySelectorAll('.nblm-mindmap-outline > li')).forEach((item) => evaluate(item));
        if (emptyState) emptyState.hidden = visibleCount > 0;
      }

      function updateMatches() {
        const query = normalize(state.query);
        state.matches = new Set();
        if (!query) return;
        nodeMap.forEach((node) => {
          if (normalize(node.text).includes(query)) {
            state.matches.add(node.id);
            ensureAncestorsExpanded(node.id);
          }
        });
        if (state.matches.size > 0 && !state.matches.has(state.activeId)) {
          state.activeId = Array.from(state.matches)[0];
        }
      }

      function renderSvg(layout) {
        const byId = new Map(layout.nodes.map((node) => [node.id, node]));
        svg.setAttribute('viewBox', '0 0 ' + layout.width + ' ' + layout.height);
        svg.setAttribute('width', String(Math.round(layout.width * state.scale)));
        svg.setAttribute('height', String(Math.round(layout.height * state.scale)));

        const parts = [];
        parts.push('<defs>');
        parts.push('<linearGradient id="nblmBg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fff8df"></stop><stop offset="100%" stop-color="#edf3ff"></stop></linearGradient>');
        parts.push('<linearGradient id="nblmRootFill" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#173662"></stop><stop offset="100%" stop-color="#395f97"></stop></linearGradient>');
        parts.push('<filter id="nblmShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#112546" flood-opacity="0.18"></feDropShadow></filter>');
        parts.push('</defs>');
        parts.push('<rect width="' + layout.width + '" height="' + layout.height + '" rx="32" fill="url(#nblmBg)"></rect>');

        layout.edges.forEach((edge) => {
          const fromNode = byId.get(edge.from);
          const toNode = byId.get(edge.to);
          if (!fromNode || !toNode) return;
          const startX = fromNode.x + fromNode.width;
          const startY = fromNode.centerY;
          const endX = toNode.x;
          const endY = toNode.centerY;
          const midX = startX + ((endX - startX) * 0.5);
          parts.push('<path class="nblm-mindmap-edge" d="M ' + startX + ' ' + startY + ' C ' + midX + ' ' + startY + ', ' + midX + ' ' + endY + ', ' + endX + ' ' + endY + '"></path>');
        });

        layout.nodes.forEach((node) => {
          const classes = ['nblm-mindmap-node'];
          if (node.level === 0) classes.push('is-root');
          if (state.activeId === node.id) classes.push('is-active');
          if (state.matches.has(node.id)) classes.push('is-match');
          const firstLineY = node.top + 26;
          const lineMarkup = node.lines.map((line, index) => '<tspan x="' + (node.x + 18) + '" y="' + (firstLineY + (index * 18)) + '">' + esc(line) + '</tspan>').join('');
          parts.push('<g class="' + classes.join(' ') + '" data-node-id="' + esc(node.id) + '">');
          parts.push('<rect x="' + node.x + '" y="' + node.top + '" width="' + node.width + '" height="' + node.height + '" rx="18" ry="18" filter="url(#nblmShadow)"></rect>');
          parts.push('<text>' + lineMarkup + '</text>');
          if (node.hasChildren) {
            const toggleX = node.x + node.width - 18;
            const toggleY = node.centerY;
            parts.push('<g class="nblm-mindmap-node__toggle">');
            parts.push('<circle cx="' + toggleX + '" cy="' + toggleY + '" r="14"></circle>');
            parts.push('<text x="' + toggleX + '" y="' + (toggleY + 1) + '">' + (node.expanded ? '−' : '+') + '</text>');
            parts.push('</g>');
          }
          parts.push('</g>');
        });

        svg.innerHTML = parts.join('');
      }

      function scrollCanvasTo(targetLeft, targetTop, behavior = 'smooth') {
        if (!wrap) return;
        const maxLeft = Math.max(0, wrap.scrollWidth - wrap.clientWidth);
        const maxTop = Math.max(0, wrap.scrollHeight - wrap.clientHeight);
        const safeLeft = Math.max(0, Math.min(targetLeft, maxLeft));
        const safeTop = Math.max(0, Math.min(targetTop, maxTop));
        if (behavior === 'auto') {
          wrap.scrollLeft = safeLeft;
          wrap.scrollTop = safeTop;
          return;
        }
        wrap.scrollTo({
          left: safeLeft,
          top: safeTop,
          behavior
        });
      }

      function applyScale(nextScale, anchorClientX, anchorClientY) {
        if (!wrap) return;
        const clampedScale = clampScale(nextScale);
        const previousScale = clampScale(state.scale);
        if (Math.abs(clampedScale - previousScale) < 0.001) return;
        const rect = wrap.getBoundingClientRect();
        const anchorOffsetX = typeof anchorClientX === 'number'
          ? anchorClientX - rect.left
          : wrap.clientWidth / 2;
        const anchorOffsetY = typeof anchorClientY === 'number'
          ? anchorClientY - rect.top
          : wrap.clientHeight / 2;
        const contentX = (wrap.scrollLeft + anchorOffsetX) / previousScale;
        const contentY = (wrap.scrollTop + anchorOffsetY) / previousScale;
        state.scale = clampedScale;
        renderSvg(lastLayout || buildLayout());
        scrollCanvasTo(
          (contentX * clampedScale) - anchorOffsetX,
          (contentY * clampedScale) - anchorOffsetY,
          'auto'
        );
      }

      function centerNode(nodeId) {
        if (!lastLayout) return;
        const layoutNode = lastLayout.nodes.find((node) => node.id === nodeId);
        if (!layoutNode) return;
        const scaledCenterX = (layoutNode.x + (layoutNode.width / 2)) * state.scale;
        const scaledCenterY = layoutNode.centerY * state.scale;
        scrollCanvasTo(
          scaledCenterX - (wrap.clientWidth / 2),
          scaledCenterY - (wrap.clientHeight / 2)
        );
      }

      function render() {
        updateMatches();
        lastLayout = buildLayout();
        outlineRoot.innerHTML = '<ul class="nblm-mindmap-outline">' + (data.tree ? renderOutlineNode(data.tree) : '') + '</ul>';
        renderSvg(lastLayout);
        applyOutlineSearchVisibility();
      }

      function toggleNode(nodeId) {
        const node = nodeMap.get(nodeId);
        if (!node || !Array.isArray(node.children) || node.children.length === 0) {
          state.activeId = nodeId;
          render();
          centerNode(nodeId);
          return;
        }
        if (state.expanded.has(nodeId)) {
          state.expanded.delete(nodeId);
        } else {
          state.expanded.add(nodeId);
        }
        state.activeId = nodeId;
        render();
        centerNode(nodeId);
      }

      function focusNode(nodeId) {
        ensureAncestorsExpanded(nodeId);
        state.activeId = nodeId;
        render();
        centerNode(nodeId);
      }

      outlineRoot.addEventListener('click', (event) => {
        const toggleButton = event.target.closest('[data-outline-toggle]');
        if (toggleButton) {
          toggleNode(toggleButton.getAttribute('data-outline-toggle'));
          return;
        }
        const jumpButton = event.target.closest('[data-node-jump]');
        if (jumpButton) {
          focusNode(jumpButton.getAttribute('data-node-jump'));
        }
      });

      svg.addEventListener('click', (event) => {
        if (Date.now() < state.pointerBlockUntil) return;
        const node = event.target.closest('[data-node-id]');
        if (!node) return;
        toggleNode(node.getAttribute('data-node-id'));
      });

      if (wrap) {
        const finishDrag = (event) => {
          if (!interaction.active) return;
          if (event && interaction.pointerId !== null && event.pointerId !== interaction.pointerId) return;
          if (interaction.dragging && interaction.pointerId !== null && wrap.hasPointerCapture && wrap.hasPointerCapture(interaction.pointerId)) {
            try {
              wrap.releasePointerCapture(interaction.pointerId);
            } catch {}
          }
          interaction.active = false;
          interaction.dragging = false;
          interaction.pointerId = null;
          setDraggingState(false);
        };

        wrap.addEventListener('pointerdown', (event) => {
          if (event.pointerType === 'mouse' && event.button !== 0) return;
          if (event.target.closest('button, input, textarea, select, a')) return;
          interaction.active = true;
          interaction.dragging = false;
          interaction.pointerId = event.pointerId;
          interaction.startX = event.clientX;
          interaction.startY = event.clientY;
          interaction.startLeft = wrap.scrollLeft;
          interaction.startTop = wrap.scrollTop;
        });

        wrap.addEventListener('pointermove', (event) => {
          if (!interaction.active || interaction.pointerId !== event.pointerId) return;
          const deltaX = event.clientX - interaction.startX;
          const deltaY = event.clientY - interaction.startY;
          if (!interaction.dragging && (Math.abs(deltaX) + Math.abs(deltaY) > 4)) {
            interaction.dragging = true;
            state.pointerBlockUntil = Date.now() + 180;
            if (wrap.setPointerCapture) {
              try {
                wrap.setPointerCapture(event.pointerId);
              } catch {}
            }
            setDraggingState(true);
          }
          if (!interaction.dragging) return;
          scrollCanvasTo(
            interaction.startLeft - deltaX,
            interaction.startTop - deltaY,
            'auto'
          );
        });

        wrap.addEventListener('pointerup', finishDrag);
        wrap.addEventListener('pointercancel', finishDrag);
        wrap.addEventListener('lostpointercapture', finishDrag);
        wrap.addEventListener('wheel', (event) => {
          if (!(event.ctrlKey || event.metaKey)) return;
          event.preventDefault();
          const delta = event.deltaY < 0 ? 0.16 : -0.16;
          applyScale(state.scale + delta, event.clientX, event.clientY);
        }, { passive: false });
      }

      if (searchInput) {
        searchInput.addEventListener('input', () => {
          state.query = searchInput.value || '';
          render();
        });
      }

      Array.from(document.querySelectorAll('[data-zoom]')).forEach((button) => {
        button.addEventListener('click', () => {
          const mode = button.getAttribute('data-zoom');
          if (mode === 'in') applyScale(state.scale + 0.16);
          if (mode === 'out') applyScale(state.scale - 0.16);
          if (mode === 'reset') applyScale(1);
        });
      });

      Array.from(document.querySelectorAll('[data-graph-action]')).forEach((button) => {
        button.addEventListener('click', () => {
          const action = button.getAttribute('data-graph-action');
          if (action === 'expand-all') {
            nodeMap.forEach((node) => {
              if (node.children && node.children.length > 0) state.expanded.add(node.id);
            });
          } else if (action === 'collapse-all') {
            state.expanded.clear();
            if (data.tree) state.expanded.add(data.tree.id);
          } else if (action === 'center-root' && data.tree) {
            focusNode(data.tree.id);
            return;
          }
          render();
          centerNode(state.activeId || (data.tree ? data.tree.id : ''));
        });
      });

      indexTree(data.tree, null, []);
      seedExpanded(data.tree, 2);
      if (data.tree && !state.expanded.has(data.tree.id) && data.tree.children && data.tree.children.length > 0) {
        state.expanded.add(data.tree.id);
      }
      render();
      if (data.tree) centerNode(data.tree.id);
    })();
  </script>
</body>
</html>`;
}

function convertMindmapToFreeMind(hierarchy) {
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<map version="1.0.1">\n`;
    xml += `<!-- Generated by NBLM Toolkit for NotebookLM -->\n`;
    xml += renderFreeMindNode(hierarchy.rootNode, hierarchy.nodes, 1);
    xml += `</map>\n`;
    return xml;
}

function renderFreeMindNode(node, allNodes, depth) {
    const indent = '  '.repeat(depth);
    const children = allNodes.filter(child => child.parentId === node.id);
    if (children.length === 0) {
        return `${indent}<node ID="${escapeXml(node.id)}" TEXT="${escapeXml(node.text)}" />\n`;
    }

    let xml = `${indent}<node ID="${escapeXml(node.id)}" TEXT="${escapeXml(node.text)}">\n`;
    for (const child of children) {
        xml += renderFreeMindNode(child, allNodes, depth + 1);
    }
    xml += `${indent}</node>\n`;
    return xml;
}

function convertMindmapToGenericXml(hierarchy, artifactTitle = '') {
    const documentTitle = artifactTitle || hierarchy.rootNode?.text || 'Mindmap';
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<mindmap title="${escapeXml(documentTitle)}" source="NotebookLM" exportedAt="${escapeXml(new Date().toISOString())}">\n`;
    xml += renderGenericXmlNode(hierarchy.rootNode, hierarchy.nodes, 1);
    xml += `</mindmap>\n`;
    return xml;
}

function renderGenericXmlNode(node, allNodes, depth) {
    const indent = '  '.repeat(depth);
    const children = allNodes.filter(child => child.parentId === node.id);
    if (children.length === 0) {
        return `${indent}<node id="${escapeXml(node.id)}" text="${escapeXml(node.text)}" level="${node.level || 0}" />\n`;
    }

    let xml = `${indent}<node id="${escapeXml(node.id)}" text="${escapeXml(node.text)}" level="${node.level || 0}">\n`;
    for (const child of children) {
        xml += renderGenericXmlNode(child, allNodes, depth + 1);
    }
    xml += `${indent}</node>\n`;
    return xml;
}

function convertMindmapToOPML(hierarchy, artifactTitle = '') {
    const documentTitle = artifactTitle || hierarchy.rootNode?.text || 'Mindmap';
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<opml version="2.0">\n`;
    xml += `  <head>\n`;
    xml += `    <title>${escapeXml(documentTitle)}</title>\n`;
    xml += `    <dateCreated>${escapeXml(new Date().toUTCString())}</dateCreated>\n`;
    xml += `    <generator>NBLM Toolkit for NotebookLM</generator>\n`;
    xml += `  </head>\n`;
    xml += `  <body>\n`;
    xml += renderOpmlNode(hierarchy.rootNode, hierarchy.nodes, 2);
    xml += `  </body>\n`;
    xml += `</opml>\n`;
    return xml;
}

function renderOpmlNode(node, allNodes, depth) {
    const indent = '  '.repeat(depth);
    const children = allNodes.filter(child => child.parentId === node.id);
    if (children.length === 0) {
        return `${indent}<outline text="${escapeXml(node.text)}" />\n`;
    }

    let xml = `${indent}<outline text="${escapeXml(node.text)}">\n`;
    for (const child of children) {
        xml += renderOpmlNode(child, allNodes, depth + 1);
    }
    xml += `${indent}</outline>\n`;
    return xml;
}

function convertMindmapToMarkdown(hierarchy) {
    const lines = [];

    const visit = (node, depth) => {
        if (!node) return;
        const indent = depth > 0 ? `${'  '.repeat(depth - 1)}- ` : '';
        lines.push(`${indent}${node.text}`);
        const children = hierarchy.nodes.filter(child => child.parentId === node.id);
        for (const child of children) {
            visit(child, depth + 1);
        }
    };

    visit(hierarchy.rootNode, 0);
    return `${lines.join('\n')}\n`;
}

function sanitizeFilename(value) {
    return String(value || '')
        .trim()
        .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '-')
        .replace(/\s+/g, ' ')
        .replace(/\.+$/g, '')
        .substring(0, 120);
}

function createStableShortHash(value) {
    let hash = 2166136261;
    const input = String(value || '');

    for (let index = 0; index < input.length; index += 1) {
        hash ^= input.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
    }

    return (hash >>> 0).toString(36).padStart(7, '0').slice(0, 7);
}

function createCompactAsciiSlug(value, fallback = 'item', maxLength = 32) {
    const normalized = normalizeText(value)
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, Math.max(8, maxLength))
        .replace(/-+$/g, '');

    return normalized || fallback;
}

// Keep local mindmap bundle paths short so Windows file:// previews stay under browser path limits.
function buildMindmapPortalBundlePaths(folderName, target) {
    const safeTarget = typeof target === 'string' ? { title: target } : (target || {});
    const title = String(safeTarget.title || '');
    const fallbackOrder = Number.isInteger(safeTarget.fallbackOrder)
        ? safeTarget.fallbackOrder + 1
        : null;
    const bundlePrefix = fallbackOrder !== null
        ? `m${String(fallbackOrder).padStart(2, '0')}`
        : 'mindmap';
    const bundleSlug = createCompactAsciiSlug(title, 'mindmap', 28);
    const bundleHash = createStableShortHash(`${fallbackOrder ?? ''}|${title}`);
    const bundleKey = `${bundlePrefix}-${bundleSlug}-${bundleHash}`;
    const baseFolder = `${folderName}/${BRIEFING_PORTAL_ASSETS_FOLDER}/mindmaps/${bundleKey}`;

    return {
        bundleKey,
        baseFolder,
        generatedPreviewFilename: `${baseFolder}/${bundleKey}.svg`,
        interactiveFilename: `${baseFolder}/${bundleKey}.html`,
        dataFilename: `${baseFolder}/${bundleKey}.json`
    };
}

function escapeXml(text) {
    return String(text || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function serializeJsonForHtmlScript(value) {
    return JSON.stringify(value ?? null)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/<\/script/gi, '<\\/script');
}

function extractVisibleMindmapHierarchy() {
    const svgElements = getMindmapCandidateSvgElements();
    if (svgElements.length === 0) {
        throw new Error(getMessage('mindmapExportNoSvg', undefined, 'No visible NotebookLM mindmap could be extracted.'));
    }

    const allNodes = extractMindmapNodes(svgElements);
    if (allNodes.length === 0) {
        throw new Error(getMessage('mindmapExportNoNodes', undefined, 'The visible SVG does not contain recognizable mindmap nodes yet.'));
    }

    const nodesByLevel = groupMindmapNodesByXLevel(allNodes);
    const connections = extractMindmapConnections(svgElements, allNodes);

    let hierarchy;
    if (connections.length > 0) {
        const parentChildMap = buildMindmapParentChildMap(connections, nodesByLevel, allNodes);
        hierarchy = buildMindmapHierarchy(allNodes, parentChildMap, nodesByLevel);
    } else {
        hierarchy = buildMindmapHierarchyFromLevels(allNodes, nodesByLevel);
    }

    validateMindmapHierarchy(hierarchy.nodes);
    return hierarchy;
}

function getMindmapCandidateSvgElements() {
    const mindmapViewer = getVisibleMindmapViewer();
    const svgCandidates = mindmapViewer
        ? Array.from(mindmapViewer.querySelectorAll('svg'))
        : Array.from(document.querySelectorAll('svg'));

    return svgCandidates.filter(svg => {
        if (!isElementVisible(svg)) return false;
        if (svg.querySelector('g.node, g[class*="node"], text.node-name')) return true;
        const textCount = svg.querySelectorAll('text').length;
        const edgeCount = svg.querySelectorAll('path, line, polyline').length;
        return textCount >= 3 && edgeCount >= 2;
    });
}

function extractMindmapNodes(svgElements) {
    const allNodes = [];
    const seenKeys = new Set();
    let nodeIndex = 0;

    svgElements.forEach((svg) => {
        const candidates = new Set([
            ...svg.querySelectorAll('g.node'),
            ...svg.querySelectorAll('g[class*="node"]'),
            ...svg.querySelectorAll('g[transform] text'),
            ...svg.querySelectorAll('text.node-name'),
            ...svg.querySelectorAll('g[transform] foreignObject'),
            ...svg.querySelectorAll('foreignObject')
        ]);

        candidates.forEach((candidate) => {
            const node = extractMindmapNode(candidate, nodeIndex);
            if (!node) return;

            const key = `${normalizeText(node.text)}|${Math.round(node.position.x / MINDMAP_NODE_KEY_GRANULARITY_PX)}|${Math.round(node.position.y / MINDMAP_NODE_KEY_GRANULARITY_PX)}`;
            if (seenKeys.has(key)) return;

            seenKeys.add(key);
            allNodes.push(node);
            nodeIndex += 1;
        });
    });

    return allNodes;
}

function extractMindmapNodeText(element) {
    if (!element) return '';

    const directText = (element.textContent || '').replace(/\s+/g, ' ').trim();
    if (isValidMindmapText(directText)) return directText;

    const textCandidateSelectors = [
        'text.node-name',
        'text',
        'foreignObject',
        'foreignObject *',
        '[data-node-label]',
        '[aria-label]'
    ];

    for (const selector of textCandidateSelectors) {
        const candidate = element.querySelector?.(selector);
        if (!candidate) continue;
        const candidateText = (candidate.textContent || candidate.getAttribute?.('aria-label') || '')
            .replace(/\s+/g, ' ')
            .trim();
        if (isValidMindmapText(candidateText)) {
            return candidateText;
        }
    }

    return directText;
}

function extractMindmapNode(element, nodeIndex) {
    let text = '';
    let actualElement = element;
    const tagName = element.tagName?.toLowerCase();

    if (tagName === 'text' || tagName === 'tspan' || tagName === 'foreignobject') {
        text = extractMindmapNodeText(element);
        actualElement = element.closest('g.node')
            || element.closest('g[class*="node"]')
            || element.closest('g[transform]')
            || element.parentElement
            || element;
    } else {
        text = extractMindmapNodeText(element);
    }

    if (!isValidMindmapText(text)) return null;

    const position = getMindmapNodePosition(actualElement);
    const bounds = getMindmapNodeBounds(actualElement, position);

    return {
        id: `mindmap_node_${nodeIndex}`,
        text,
        position,
        bounds,
        connectionPoints: getMindmapConnectionPoints(bounds),
        originalIndex: nodeIndex
    };
}

function buildMindmapBoundsFromRect(rect) {
    if (!rect) return null;
    const width = Number.isFinite(rect.width) ? rect.width : Math.max(0, (rect.right || 0) - (rect.left || 0));
    const height = Number.isFinite(rect.height) ? rect.height : Math.max(0, (rect.bottom || 0) - (rect.top || 0));
    const left = Number.isFinite(rect.left) ? rect.left : 0;
    const top = Number.isFinite(rect.top) ? rect.top : 0;
    const right = Number.isFinite(rect.right) ? rect.right : left + width;
    const bottom = Number.isFinite(rect.bottom) ? rect.bottom : top + height;
    return {
        left,
        top,
        right,
        bottom,
        width,
        height,
        centerX: left + width / 2,
        centerY: top + height / 2
    };
}

function getSvgViewportPoint(element, x, y) {
    if (!element) return { x, y };

    try {
        const matrix = typeof element.getScreenCTM === 'function' ? element.getScreenCTM() : null;
        if (!matrix) return { x, y };

        if (typeof DOMPoint === 'function') {
            const point = new DOMPoint(x, y).matrixTransform(matrix);
            return { x: point.x, y: point.y };
        }

        const ownerSvg = element.ownerSVGElement || (element.tagName?.toLowerCase() === 'svg' ? element : element.closest?.('svg'));
        if (ownerSvg && typeof ownerSvg.createSVGPoint === 'function') {
            const point = ownerSvg.createSVGPoint();
            point.x = x;
            point.y = y;
            const transformed = point.matrixTransform(matrix);
            return { x: transformed.x, y: transformed.y };
        }
    } catch { }

    return { x, y };
}

function getMindmapElementViewportBounds(element) {
    if (!element) return null;

    try {
        const rect = element.getBoundingClientRect?.();
        if (rect && (rect.width > 0 || rect.height > 0)) {
            return buildMindmapBoundsFromRect(rect);
        }
    } catch { }

    try {
        if (typeof element.getBBox === 'function') {
            const bbox = element.getBBox();
            const corners = [
                getSvgViewportPoint(element, bbox.x, bbox.y),
                getSvgViewportPoint(element, bbox.x + bbox.width, bbox.y),
                getSvgViewportPoint(element, bbox.x, bbox.y + bbox.height),
                getSvgViewportPoint(element, bbox.x + bbox.width, bbox.y + bbox.height)
            ];
            const xs = corners.map((point) => point.x).filter(Number.isFinite);
            const ys = corners.map((point) => point.y).filter(Number.isFinite);
            if (xs.length && ys.length) {
                return buildMindmapBoundsFromRect({
                    left: Math.min(...xs),
                    top: Math.min(...ys),
                    right: Math.max(...xs),
                    bottom: Math.max(...ys)
                });
            }
        }
    } catch { }

    return null;
}

function getMindmapNodePosition(element) {
    const viewportBounds = getMindmapElementViewportBounds(element);
    if (viewportBounds) {
        return {
            x: viewportBounds.left,
            y: viewportBounds.top
        };
    }

    const x = Number.parseFloat(element?.getAttribute?.('x') || '0') || 0;
    const y = Number.parseFloat(element?.getAttribute?.('y') || '0') || 0;
    return { x, y };
}

function getMindmapNodeBounds(element, position) {
    const preciseBounds = getMindmapElementViewportBounds(element.querySelector?.('rect')) || getMindmapElementViewportBounds(element);
    if (preciseBounds) return preciseBounds;

    return {
        left: position.x - 20,
        top: position.y - 14,
        right: position.x + 20,
        bottom: position.y + 14,
        width: 40,
        height: 28,
        centerX: position.x,
        centerY: position.y
    };
}

function getMindmapConnectionPoints(bounds) {
    return [
        { side: 'left', x: bounds.left, y: bounds.centerY },
        { side: 'right', x: bounds.right, y: bounds.centerY }
    ];
}

function groupMindmapNodesByXLevel(nodes) {
    const groupedLevels = [];

    nodes
        .slice()
        .sort((left, right) => left.position.x - right.position.x)
        .forEach((node) => {
            let level = groupedLevels.find((candidate) => Math.abs(candidate.centerX - node.position.x) <= MINDMAP_LEVEL_TOLERANCE_PX);
            if (!level) {
                level = {
                    centerX: node.position.x,
                    nodes: []
                };
                groupedLevels.push(level);
            }

            level.nodes.push(node);
            const totalX = level.nodes.reduce((sum, currentNode) => sum + currentNode.position.x, 0);
            level.centerX = totalX / level.nodes.length;
        });

    return Object.fromEntries(
        groupedLevels
            .sort((left, right) => left.centerX - right.centerX)
            .map((level) => [
                Math.round(level.centerX),
                level.nodes.slice().sort((left, right) => left.position.y - right.position.y)
            ])
    );
}

function findMindmapLevelIndex(xLevels, x) {
    return xLevels.findIndex((levelX) => Math.abs(levelX - x) <= MINDMAP_LEVEL_TOLERANCE_PX);
}

function isMindmapNodeAtLevel(nodeX, levelX) {
    return Math.abs(nodeX - levelX) <= MINDMAP_LEVEL_TOLERANCE_PX;
}

function extractMindmapConnections(svgElements, allNodes) {
    const connections = [];

    svgElements.forEach((svg) => {
        const elements = [
            ...svg.querySelectorAll('path.link'),
            ...svg.querySelectorAll('path'),
            ...svg.querySelectorAll('line'),
            ...svg.querySelectorAll('polyline')
        ];

        elements.forEach((element) => {
            const connection = parseMindmapConnection(element, allNodes);
            if (connection) connections.push(connection);
        });
    });

    return connections;
}

function normalizeMindmapConnectionPoint(element, point) {
    if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return null;
    return getSvgViewportPoint(element, point.x, point.y);
}

function parseMindmapConnection(element, allNodes) {
    const tagName = element.tagName?.toLowerCase();
    let startPoint = null;
    let endPoint = null;

    if (tagName === 'path') {
        const points = parseMindmapPathData(element.getAttribute('d'));
        if (points.length >= 2) {
            startPoint = normalizeMindmapConnectionPoint(element, points[0]);
            endPoint = normalizeMindmapConnectionPoint(element, points[points.length - 1]);
        }
    } else if (tagName === 'line') {
        startPoint = normalizeMindmapConnectionPoint(element, {
            x: Number.parseFloat(element.getAttribute('x1') || '0') || 0,
            y: Number.parseFloat(element.getAttribute('y1') || '0') || 0
        });
        endPoint = normalizeMindmapConnectionPoint(element, {
            x: Number.parseFloat(element.getAttribute('x2') || '0') || 0,
            y: Number.parseFloat(element.getAttribute('y2') || '0') || 0
        });
    } else if (tagName === 'polyline') {
        const points = parseMindmapPolylinePoints(element.getAttribute('points'));
        if (points.length >= 2) {
            startPoint = normalizeMindmapConnectionPoint(element, points[0]);
            endPoint = normalizeMindmapConnectionPoint(element, points[points.length - 1]);
        }
    }

    if (!startPoint || !endPoint) return null;

    const parentNode = findClosestNodeByConnectionPoint(startPoint, allNodes, 'right');
    const childNode = findClosestNodeByConnectionPoint(endPoint, allNodes, 'left');
    if (!parentNode || !childNode || parentNode.id === childNode.id) return null;
    if (childNode.position.x <= parentNode.position.x) return null;

    return {
        parentNode,
        childNode
    };
}

function findClosestNodeByConnectionPoint(point, allNodes, side, tolerance = 28) {
    let bestMatch = null;
    let bestDistance = Number.POSITIVE_INFINITY;

    allNodes.forEach((node) => {
        const candidatePoint = node.connectionPoints.find(connectionPoint => connectionPoint.side === side);
        if (!candidatePoint) return;

        const distance = Math.hypot(point.x - candidatePoint.x, point.y - candidatePoint.y);
        if (distance <= tolerance && distance < bestDistance) {
            bestDistance = distance;
            bestMatch = node;
        }
    });

    return bestMatch;
}

function parseMindmapPathData(pathData) {
    if (!pathData) return [];

    const points = [];
    const commands = pathData.match(/[MmLlHhVvCcSsQqTtAaZz][^MmLlHhVvCcSsQqTtAaZz]*/g) || [];
    let currentX = 0;
    let currentY = 0;

    commands.forEach((command) => {
        const type = command[0];
        const values = command
            .slice(1)
            .trim()
            .split(/[\s,]+/)
            .map(Number.parseFloat)
            .filter(value => Number.isFinite(value));

        switch (type.toUpperCase()) {
            case 'M':
            case 'L':
                if (values.length >= 2) {
                    currentX = type === type.toUpperCase() ? values[0] : currentX + values[0];
                    currentY = type === type.toUpperCase() ? values[1] : currentY + values[1];
                    points.push({ x: currentX, y: currentY });
                }
                break;
            case 'C':
                if (values.length >= 6) {
                    currentX = type === type.toUpperCase() ? values[4] : currentX + values[4];
                    currentY = type === type.toUpperCase() ? values[5] : currentY + values[5];
                    points.push({ x: currentX, y: currentY });
                }
                break;
            case 'H':
                if (values.length >= 1) {
                    currentX = type === type.toUpperCase() ? values[0] : currentX + values[0];
                    points.push({ x: currentX, y: currentY });
                }
                break;
            case 'V':
                if (values.length >= 1) {
                    currentY = type === type.toUpperCase() ? values[0] : currentY + values[0];
                    points.push({ x: currentX, y: currentY });
                }
                break;
            default:
                break;
        }
    });

    return points;
}

function parseMindmapPolylinePoints(pointsAttr) {
    if (!pointsAttr) return [];

    const values = pointsAttr
        .trim()
        .split(/[\s,]+/)
        .map(Number.parseFloat)
        .filter(value => Number.isFinite(value));

    const points = [];
    for (let index = 0; index < values.length; index += 2) {
        if (values[index + 1] === undefined) continue;
        points.push({ x: values[index], y: values[index + 1] });
    }

    return points;
}

function buildMindmapParentChildMap(connections, nodesByLevel, allNodes) {
    const parentChildMap = {};
    const childToParentMap = new Map();
    const xLevels = Object.keys(nodesByLevel).map(Number).sort((left, right) => left - right);

    connections.forEach(({ parentNode, childNode }) => {
        const parentLevelIndex = findMindmapLevelIndex(xLevels, parentNode.position.x);
        const childLevelIndex = findMindmapLevelIndex(xLevels, childNode.position.x);
        if (parentLevelIndex === -1 || childLevelIndex !== parentLevelIndex + 1) return;

        const existingParentId = childToParentMap.get(childNode.id);
        if (existingParentId) {
            const existingParent = allNodes.find(node => node.id === existingParentId);
            if (!shouldReplaceMindmapParent(existingParent, parentNode, childNode)) return;

            parentChildMap[existingParentId] = (parentChildMap[existingParentId] || []).filter(childId => childId !== childNode.id);
        }

        parentChildMap[parentNode.id] ||= [];
        if (!parentChildMap[parentNode.id].includes(childNode.id)) {
            parentChildMap[parentNode.id].push(childNode.id);
        }
        childToParentMap.set(childNode.id, parentNode.id);
    });

    return parentChildMap;
}

function shouldReplaceMindmapParent(existingParent, newParent, childNode) {
    if (!existingParent) return true;

    const existingYDistance = Math.abs(childNode.position.y - existingParent.position.y);
    const newYDistance = Math.abs(childNode.position.y - newParent.position.y);
    if (Math.abs(existingYDistance - newYDistance) > 20) {
        return newYDistance < existingYDistance;
    }

    const existingXDistance = Math.abs(childNode.position.x - existingParent.position.x);
    const newXDistance = Math.abs(childNode.position.x - newParent.position.x);
    return newXDistance < existingXDistance;
}

function buildMindmapHierarchy(allNodes, parentChildMap, nodesByLevel) {
    const rootNode = findMindmapRootNode(nodesByLevel);
    const xLevels = Object.keys(nodesByLevel).map(Number).sort((left, right) => left - right);
    const queue = [{ nodeId: rootNode.id, level: 0 }];
    const hierarchyNodes = [{
        id: rootNode.id,
        text: rootNode.text,
        parentId: null,
        level: 0,
        originalIndex: rootNode.originalIndex
    }];
    const processedNodeIds = new Set([rootNode.id]);

    while (queue.length > 0) {
        const current = queue.shift();
        const childIds = parentChildMap[current.nodeId] || [];

        childIds.forEach((childId) => {
            if (processedNodeIds.has(childId)) return;

            const parentNode = allNodes.find(node => node.id === current.nodeId);
            const childNode = allNodes.find(node => node.id === childId);
            if (!parentNode || !childNode) return;

            const parentLevelIndex = findMindmapLevelIndex(xLevels, parentNode.position.x);
            const childLevelIndex = findMindmapLevelIndex(xLevels, childNode.position.x);
            if (childLevelIndex !== parentLevelIndex + 1) return;

            hierarchyNodes.push({
                id: childNode.id,
                text: childNode.text,
                parentId: current.nodeId,
                level: current.level + 1,
                originalIndex: childNode.originalIndex
            });
            processedNodeIds.add(childId);
            queue.push({ nodeId: childId, level: current.level + 1 });
        });
    }

    allNodes.forEach((node) => {
        if (processedNodeIds.has(node.id)) return;
        const parent = findMindmapParentByLevel(node, hierarchyNodes, allNodes, xLevels);
        hierarchyNodes.push({
            id: node.id,
            text: node.text,
            parentId: parent?.id || rootNode.id,
            level: parent ? parent.level + 1 : 1,
            originalIndex: node.originalIndex
        });
        processedNodeIds.add(node.id);
    });

    return {
        rootNode: hierarchyNodes[0],
        nodes: hierarchyNodes
    };
}

function buildMindmapHierarchyFromLevels(allNodes, nodesByLevel) {
    const rootNode = findMindmapRootNode(nodesByLevel);
    const xLevels = Object.keys(nodesByLevel).map(Number).sort((left, right) => left - right);
    const hierarchyNodes = [{
        id: rootNode.id,
        text: rootNode.text,
        parentId: null,
        level: 0,
        originalIndex: rootNode.originalIndex
    }];
    const processedNodeIds = new Set([rootNode.id]);

    for (let index = 1; index < xLevels.length; index += 1) {
        const currentNodes = nodesByLevel[xLevels[index]] || [];
        const previousNodes = nodesByLevel[xLevels[index - 1]] || [];

        currentNodes.forEach((node) => {
            if (processedNodeIds.has(node.id)) return;
            const parentNode = findClosestMindmapParentByY(node, previousNodes);
            const hierarchyParent = hierarchyNodes.find(candidate => candidate.id === parentNode?.id) || hierarchyNodes[0];

            hierarchyNodes.push({
                id: node.id,
                text: node.text,
                parentId: hierarchyParent.id,
                level: hierarchyParent.level + 1,
                originalIndex: node.originalIndex
            });
            processedNodeIds.add(node.id);
        });
    }

    return {
        rootNode: hierarchyNodes[0],
        nodes: hierarchyNodes
    };
}

function findMindmapRootNode(nodesByLevel) {
    const xLevels = Object.keys(nodesByLevel).map(Number).sort((left, right) => left - right);
    const rootCandidates = nodesByLevel[xLevels[0]] || [];
    if (rootCandidates.length === 0) {
        throw new Error(getMessage('mindmapExportNoNodes', undefined, 'The visible SVG does not contain recognizable mindmap nodes yet.'));
    }
    if (rootCandidates.length === 1) return rootCandidates[0];

    const averageY = rootCandidates.reduce((sum, candidate) => sum + candidate.position.y, 0) / rootCandidates.length;
    return rootCandidates.reduce((best, candidate) => {
        const bestDistance = Math.abs(best.position.y - averageY);
        const candidateDistance = Math.abs(candidate.position.y - averageY);
        return candidateDistance < bestDistance ? candidate : best;
    });
}

function findMindmapParentByLevel(orphanNode, hierarchyNodes, allNodes, xLevels) {
    const orphanLevelIndex = findMindmapLevelIndex(xLevels, orphanNode.position.x);
    if (orphanLevelIndex <= 0) return hierarchyNodes[0];

    const candidateX = xLevels[orphanLevelIndex - 1];
    const candidateParents = hierarchyNodes.filter((hierarchyNode) => {
        const originalNode = allNodes.find(node => node.id === hierarchyNode.id);
        return originalNode && isMindmapNodeAtLevel(originalNode.position.x, candidateX);
    });

    if (candidateParents.length === 0) return hierarchyNodes[0];

    return candidateParents.reduce((best, candidate) => {
        const bestNode = allNodes.find(node => node.id === best.id);
        const candidateNode = allNodes.find(node => node.id === candidate.id);
        const bestDistance = Math.abs(orphanNode.position.y - (bestNode?.position.y || 0));
        const candidateDistance = Math.abs(orphanNode.position.y - (candidateNode?.position.y || 0));
        return candidateDistance < bestDistance ? candidate : best;
    });
}

function findClosestMindmapParentByY(childNode, candidateParents) {
    return candidateParents.reduce((best, candidate) => {
        if (!best) return candidate;
        const bestDistance = Math.abs(childNode.position.y - best.position.y);
        const candidateDistance = Math.abs(childNode.position.y - candidate.position.y);
        return candidateDistance < bestDistance ? candidate : best;
    }, null);
}

function validateMindmapHierarchy(nodes) {
    const seenIds = new Set();
    nodes.forEach((node) => {
        if (seenIds.has(node.id)) {
            throw new Error(getMessage('mindmapExportDuplicateNode', undefined, 'The extracted hierarchy contains duplicate nodes.'));
        }
        seenIds.add(node.id);
    });
}

function isValidMindmapText(text) {
    if (!text || text.trim().length < 2) return false;

    const value = text.trim();
    const noisePatterns = [
        /^(lock|settings|sources|chat|studio|arrow_back)$/i,
        /^(collapse|expand|add|remove|thumb_up|thumb_down)$/i,
        /^(copy|good response|bad response|light mode|dark mode)$/i,
        /^(google apps|google account|gmail)$/i,
        /^\d+$/,
        /^[^\w\s]*$/,
        /@\w+\.com$/i,
        /^https?:\/\//i
    ];

    return !noisePatterns.some(pattern => pattern.test(value));
}

async function startSourceNumberingProcess(selectedRows, targetNumber) {
    isProcessing = true;
    stopRequested = false;
    let nextNumber = targetNumber;
    let totalRenamed = 0;

    for (let index = 0; index < selectedRows.length; index += 1) {
        if (stopRequested) break;
        if (!chrome.runtime?.id) {
            alert(getMessage('alertContextLost', undefined, 'Extension context lost. Refresh required.'));
            break;
        }

        const sourceRow = selectedRows[index];
        const sourceItem = findSourceItemById(sourceRow.id);
        if (!sourceItem) continue;

        updateStatusUI(
            getProgressMessage('statusNumberingProgress', index + 1, selectedRows.length, 'Numbering'),
            false,
            getSourceTitle(sourceItem)
        );

        await closeExistingMenus();
        await waitForNoMenus();

        const result = await renumberSourceItemWithTimeout(sourceItem, index + 1, selectedRows.length, nextNumber);
        if (result === 'done') {
            totalRenamed += 1;
            nextNumber += 1;
        }

        await delay(900);
    }

    updateStatusUI(null);
    showToast(`${getMessage('sourceNumberFinished', undefined, 'Source numbering finished')} (${totalRenamed}/${selectedRows.length})`);
    isProcessing = false;
}

async function renumberSourceItemWithTimeout(item, index, total, targetNumber) {
    const timeoutMs = 30000;
    const actionPromise = renumberSourceItem(item, index, total, targetNumber);
    const timeoutPromise = new Promise(resolve => setTimeout(() => resolve('timeout'), timeoutMs));
    const result = await Promise.race([actionPromise, timeoutPromise]);

    if (result === 'timeout') {
        console.warn(`[NBLM-SRC-NUM] Timeout on source ${index}`);
        await closeExistingMenus();
    }

    return result;
}

async function renumberSourceItem(item, index, total, targetNumber) {
    const titleEl = item.querySelector(SELECTORS.SOURCE_TITLE);
    const moreBtn = item.querySelector(SELECTORS.SOURCE_MORE_BUTTON);
    if (!titleEl || !moreBtn) return 'skip';

    const currentTitle = getSourceTitle(item);
    const newTitle = `${targetNumber}-${stripLeadingNumber(currentTitle)}`;

    item.scrollIntoView({ behavior: 'smooth', block: 'center' });
    updateStatusUI(getProgressMessage('statusNumberingProgress', index, total, 'Numbering'), false, currentTitle);
    await delay(700);

    const menuPanel = await openMenuForButton(moreBtn, 1500, 2000);
    if (!menuPanel) {
        console.warn(`[NBLM-SRC-NUM] No menu for: ${currentTitle}`);
        return 'skip';
    }

    const renameMenuItem = await findRenameMenuItemRetry(menuPanel);
    if (!renameMenuItem) {
        console.warn(`[NBLM-SRC-NUM] Rename action not found for: ${currentTitle}`);
        await closeExistingMenus();
        return 'skip';
    }

    highlightMenuAction(renameMenuItem, 'success');
    await delay(180);

    const editor = await activateSourceRenameAction(renameMenuItem, item, currentTitle, titleEl);
    if (!editor) {
        console.warn(`[NBLM-SRC-NUM] Rename editor not found for: ${currentTitle}`);
        await closeExistingMenus();
        return 'skip';
    }

    await confirmRename(editor, newTitle);
    const outcome = await waitForSourceRenameOutcome(item, currentTitle, newTitle, 6000);
    await closeExistingMenus();
    return outcome === 'done' ? 'done' : 'skip';
}

async function startSourceDeleteProcess(selectedRows) {
    isProcessing = true;
    stopRequested = false;
    let totalDeleted = 0;

    for (let index = 0; index < selectedRows.length; index += 1) {
        if (stopRequested) break;
        if (!chrome.runtime?.id) {
            alert(getMessage('alertContextLost', undefined, 'Extension context lost. Refresh required.'));
            break;
        }

        const sourceRow = selectedRows[index];
        const sourceItem = findSourceItemById(sourceRow.id);
        if (!sourceItem) continue;

        updateStatusUI(
            getProgressMessage('statusDeletingProgress', index + 1, selectedRows.length, 'Deleting'),
            false,
            getSourceTitle(sourceItem)
        );

        await closeExistingMenus();
        await waitForNoMenus();

        const result = await deleteSourceItemWithTimeout(sourceItem, index + 1, selectedRows.length);
        if (result === 'done') totalDeleted += 1;

        await delay(900);
    }

    updateStatusUI(null);
    showToast(`${getMessage('sourceDeleteFinished', undefined, 'Source deletion finished')} (${totalDeleted}/${selectedRows.length})`);
    isProcessing = false;
}

async function deleteSourceItemWithTimeout(item, index, total) {
    const timeoutMs = 30000;
    const actionPromise = deleteSourceItem(item, index, total);
    const timeoutPromise = new Promise(resolve => setTimeout(() => resolve('timeout'), timeoutMs));
    const result = await Promise.race([actionPromise, timeoutPromise]);

    if (result === 'timeout') {
        console.warn(`[NBLM-SRC-DEL] Timeout on source ${index}`);
        await closeExistingMenus();
    }

    return result;
}

async function deleteSourceItem(item, index, total) {
    const title = getSourceTitle(item);
    const moreBtn = item.querySelector(SELECTORS.SOURCE_MORE_BUTTON);
    if (!moreBtn || !title) return 'skip';

    const menuPanel = await openMenuForButton(moreBtn, 1500, 2000);
    if (!menuPanel) {
        console.warn(`[NBLM-SRC-DEL] No menu for: ${title}`);
        return 'skip';
    }

    let deleteMenuItem = await findDeleteMenuItemXPathRetry(menuPanel);
    if (!deleteMenuItem) {
        const buttons = menuPanel.querySelectorAll('button[role="menuitem"]');
        for (const button of buttons) {
            const text = readActionText(button);
            if (text.includes('delete') || text.includes('eliminar') || text.includes('borrar') || text.includes('remove') || text.includes('quitar')) {
                deleteMenuItem = button;
                break;
            }
        }
    }

    if (!deleteMenuItem) {
        console.warn(`[NBLM-SRC-DEL] Delete action not found for: ${title}`);
        await closeExistingMenus();
        return 'skip';
    }

    updateStatusUI(getProgressMessage('statusDeletingProgress', index, total, 'Deleting'), false, title);
    await softClick(deleteMenuItem);
    await delay(400);
    await handleNativeConfirmDialog();
    await waitForItemRemoval(item, 5000);
    return 'done';
}

async function openMenuForButton(button, softTimeout = 1500, hardTimeout = 2000) {
    await softClick(button);
    await delay(250);
    let menuPanel = await waitForMenu(softTimeout);

    if (!menuPanel) {
        await hardClick(button);
        menuPanel = await waitForMenu(hardTimeout);
    }

    return menuPanel;
}

async function activateSourceRenameAction(renameMenuItem, item, currentTitle, titleEl) {
    const actionTargets = [];
    const textTarget = renameMenuItem.querySelector('.mat-mdc-menu-item-text, .mdc-list-item__primary-text, span');
    if (textTarget) actionTargets.push({ el: textTarget, desc: 'Rename Text' });
    actionTargets.push({ el: renameMenuItem, desc: 'Rename Action' });
    const iconTarget = renameMenuItem.querySelector('mat-icon');
    if (iconTarget) actionTargets.push({ el: iconTarget, desc: 'Rename Icon' });

    for (const target of actionTargets) {
        await softClick(target.el);
        let editor = await waitForRenameEditor(item, currentTitle, 1200);
        if (editor) return editor;

        await hardClick(target.el);
        editor = await waitForRenameEditor(item, currentTitle, 1200);
        if (editor) return editor;
    }

    if (titleEl) {
        const titleTargets = [titleEl, titleEl.closest(SELECTORS.SOURCE_TITLE_COLUMN)].filter(Boolean);
        const seen = new Set();
        for (const target of titleTargets) {
            if (seen.has(target)) continue;
            seen.add(target);

            await softClick(target);
            let editor = await waitForRenameEditor(item, currentTitle, 1000);
            if (editor) return editor;

            await hardClick(target);
            editor = await waitForRenameEditor(item, currentTitle, 1000);
            if (editor) return editor;
        }
    }

    return null;
}

function sourceTitlesMatch(candidateTitle, expectedTitle) {
    if (!candidateTitle || !expectedTitle) return false;
    if (candidateTitle === expectedTitle) return true;

    const candidateNumber = parseLeadingNumber(candidateTitle);
    const expectedNumber = parseLeadingNumber(expectedTitle);
    if (candidateNumber !== expectedNumber) return false;

    return normalizeText(stripLeadingNumber(candidateTitle)) === normalizeText(stripLeadingNumber(expectedTitle));
}

async function waitForSourceRenameOutcome(item, previousTitle, expectedTitle, timeout = 5000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
        const currentTitles = getSourceTitleCandidates(item);
        if (currentTitles.some(title => sourceTitlesMatch(title, expectedTitle))) return 'done';
        if (currentTitles.some(title => title !== previousTitle && parseLeadingNumber(title) === parseLeadingNumber(expectedTitle))) {
            return 'done';
        }
        await delay(200);
    }

    const fallbackTitles = getSourceTitleCandidates(item);
    if (fallbackTitles.some(title => sourceTitlesMatch(title, expectedTitle))) return 'done';
    return 'timeout';
}

// ═══════════════════════════════════════════
// DELETE FEATURE
// ═══════════════════════════════════════════

// NUMBERING FEATURE
// ===========================================
async function handleNumberClick() {
    if (!chrome.runtime?.id) {
        alert(getMessage('alertExtensionDisconnected', undefined, "Extension disconnected!\n\nPlease refresh this page (F5) and try again."));
        return;
    }
    if (isProcessing) return;

    const numberableEntries = getNumberableArtifactEntries();
    const allTitles = numberableEntries.map(entry => entry.title);
    if (allTitles.length === 0) {
        showToast(getMessage('noArtifacts', undefined, 'No artifacts found!'));
        return;
    }

    const availableTitles = allTitles.filter(title => !hasLeadingNumber(title));
    if (availableTitles.length === 0) {
        showToast(getMessage('numberNoPending', undefined, 'No unnumbered artifacts found'));
        return;
    }

    const config = await showNumberModal(allTitles, getNextAvailableNumber(allTitles));
    if (!config) return;

    console.log(`[NBLM-NUM] Starting numbering for ${config.selectedTitles.length} items from base number ${config.targetNumber}`);
    startNumberingProcess(config.selectedTitles, config.targetNumber);
}

function showNumberModal(allTitles, suggestedNumber) {
    return new Promise((resolve) => {
        const existing = document.getElementById('nblm-config-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'nblm-config-overlay';
        overlay.className = 'nblm-modal-overlay';

        const i18n = (key, substitutions, fallback = key) => getMessage(key, substitutions, fallback);

        const rows = allTitles.map((title, index) => ({
            id: `nblm-number-${index}`,
            title,
            locked: hasLeadingNumber(title)
        }));
        const checked = new Set(rows.filter(row => !row.locked).map(row => row.id));
        const selectableCount = rows.filter(row => !row.locked).length;

        overlay.innerHTML = `
        <div class="nblm-modal nblm-modal-number">
            <div class="nblm-modal-header">
                <mat-icon class="mat-icon google-symbols" style="font-size:28px;width:28px;height:28px;color:#81c995;">format_list_numbered</mat-icon>
                <h2>${i18n('numberModalTitle')}</h2>
            </div>

            <div class="nblm-modal-body">
                <label class="nblm-label" for="nblm-number-input">${i18n('numberLabel')}</label>
                <input id="nblm-number-input" class="nblm-input" type="number" min="1" step="1" value="${suggestedNumber}" />
                <div class="nblm-hint">${i18n('numberHint', String(suggestedNumber))}</div>
                <div class="nblm-hint nblm-number-note">${i18n('numberSelectionHint')}</div>

                <div class="nblm-preview-header">
                    <div class="nblm-preview-header-left">
                        <span>${i18n('numberPreviewLabel')}</span>
                        <button id="nblm-number-toggle-all" class="nblm-toggle-btn">${i18n('selectAll')}</button>
                    </div>
                    <span id="nblm-number-match-count" class="nblm-badge">0 / ${selectableCount}</span>
                </div>
                <div id="nblm-number-preview-list" class="nblm-preview-list"></div>
            </div>

            <div class="nblm-modal-footer">
                <button id="nblm-number-cancel-btn" class="nblm-btn nblm-btn-secondary">${i18n('cancelBtn')}</button>
                <button id="nblm-number-start-btn" class="nblm-btn nblm-btn-primary">${i18n('numberStartBtn')}</button>
            </div>
        </div>`;

        document.body.appendChild(overlay);
        enhanceModalWithSupportCard(overlay);

        const numberInput = document.getElementById('nblm-number-input');
        const previewList = document.getElementById('nblm-number-preview-list');
        const matchCount = document.getElementById('nblm-number-match-count');
        const toggleAllBtn = document.getElementById('nblm-number-toggle-all');
        const cancelBtn = document.getElementById('nblm-number-cancel-btn');
        const startBtn = document.getElementById('nblm-number-start-btn');

        function updateBadge() {
            const checkedCount = rows.filter(row => checked.has(row.id)).length;
            matchCount.textContent = `${checkedCount} / ${selectableCount}`;
            matchCount.className = checkedCount > 0 ? 'nblm-badge nblm-badge-ok' : 'nblm-badge nblm-badge-empty';
            startBtn.textContent = `${i18n('numberStartBtn')} (${checkedCount})`;
            startBtn.disabled = checkedCount === 0;

            const allChecked = rows.filter(row => !row.locked).every(row => checked.has(row.id));
            toggleAllBtn.textContent = allChecked ? i18n('selectNone') : i18n('selectAll');
        }

        function renderList() {
            previewList.innerHTML = rows.map((row) => {
                const disabled = row.locked ? 'disabled' : '';
                const isChecked = checked.has(row.id) ? 'checked' : '';
                const rowClass = row.locked ? 'nblm-preview-item-disabled' : '';
                const statusChip = row.locked
                    ? `<span class="nblm-row-chip">${i18n('numberAlreadyNumbered')}</span>`
                    : '';

                return `<label class="nblm-preview-item nblm-cb-row ${rowClass}" for="${row.id}">
                    <input type="checkbox" id="${row.id}" class="nblm-cb" data-row-id="${row.id}" ${isChecked} ${disabled} />
                    <span class="nblm-cb-label">${escapeHtml(row.title)}</span>
                    ${statusChip}
                </label>`;
            }).join('');

            previewList.querySelectorAll('.nblm-cb').forEach(cb => {
                cb.addEventListener('change', () => {
                    const rowId = cb.dataset.rowId;
                    if (cb.checked) checked.add(rowId);
                    else checked.delete(rowId);
                    updateBadge();
                });
            });

            updateBadge();
        }

        toggleAllBtn.onclick = () => {
            const unlockedRows = rows.filter(row => !row.locked);
            const allChecked = unlockedRows.every(row => checked.has(row.id));
            for (const row of unlockedRows) {
                if (allChecked) checked.delete(row.id);
                else checked.add(row.id);
            }
            renderList();
        };

        renderList();
        setTimeout(() => numberInput.select(), 100);

        function cleanup() { overlay.remove(); }

        cancelBtn.onclick = () => { cleanup(); resolve(null); };
        overlay.onclick = (e) => { if (e.target === overlay) { cleanup(); resolve(null); } };

        startBtn.onclick = () => {
            const parsedNumber = Number.parseInt(numberInput.value, 10);
            if (!Number.isFinite(parsedNumber) || parsedNumber < 1) {
                numberInput.focus();
                numberInput.select();
                return;
            }

            const selectedTitles = rows.filter(row => checked.has(row.id)).map(row => row.title);
            if (selectedTitles.length === 0) return;

            cleanup();
            resolve({ targetNumber: parsedNumber, selectedTitles });
        };

        const handleEnter = (e) => { if (e.key === 'Enter') startBtn.click(); };
        numberInput.addEventListener('keydown', handleEnter);

        const handleEscape = (e) => { if (e.key === 'Escape') { cleanup(); resolve(null); } };
        document.addEventListener('keydown', handleEscape, { once: true });
    });
}

async function startNumberingProcess(selectedTitles, targetNumber) {
    isProcessing = true;
    stopRequested = false;
    const totalTarget = selectedTitles.length;
    let totalRenamed = 0;

    for (let index = 0; index < selectedTitles.length; index++) {
        if (stopRequested) break;
        if (!chrome.runtime?.id) { alert(getMessage('alertContextLost', undefined, 'Extension context lost. Refresh required.')); break; }

        updateStatusUI(
            getProgressMessage('statusNumberingProgress', index + 1, totalTarget, 'Numbering'),
            false,
            getMessage('statusCleaning', undefined, 'Cleaning...')
        );
        await closeExistingMenus();
        await waitForNoMenus();

        const targetTitle = selectedTitles[index];
        const targetItem = findNumberableArtifactByExactTitle(targetTitle);
        if (!targetItem) {
            console.warn(`[NBLM-NUM] Item not found: ${targetTitle}`);
            continue;
        }

        try {
            const result = await renumberItemWithTimeout(targetItem, index + 1, totalTarget, targetNumber);
            if (result === 'done') totalRenamed++;
        } catch (err) {
            console.warn("[NBLM-NUM] Error:", err);
        }

        await delay(1200);
    }

    updateStatusUI(null);
    showToast(`${getMessage('numberFinished', undefined, 'Numbering finished')} (${totalRenamed}/${totalTarget})`);
    isProcessing = false;
}

function getMindmapArtifactItems(root = document) {
    return Array.from(root.querySelectorAll(SELECTORS.ARTIFACT_LIST)).filter((item) => getArtifactType(item) === 'Mindmap');
}

function findMindmapArtifactByOrder(order) {
    const safeOrder = Number.parseInt(order, 10);
    if (!Number.isInteger(safeOrder) || safeOrder < 0) return null;
    return getMindmapArtifactItems()[safeOrder] || null;
}

function findArtifactItemByExactTitle(targetTitle, options = {}) {
    const safeOptions = options && typeof options === 'object' ? options : {};
    const normalizedTarget = normalizeArtifactTitle(targetTitle);
    const allItems = safeOptions.preferMindmap
        ? getMindmapArtifactItems()
        : Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_LIST));
    let fuzzyMatch = null;
    for (const item of allItems) {
        const titleEl = item.querySelector(SELECTORS.TITLE);
        const currentTitle = titleEl?.innerText?.trim?.() || extractArtifactTitle(item);
        if (!currentTitle) continue;
        if (areArtifactTitlesEquivalent(currentTitle, targetTitle)) return item;

        const normalizedCurrent = normalizeArtifactTitle(currentTitle);
        if (!fuzzyMatch && normalizedCurrent && normalizedTarget && (normalizedCurrent.includes(normalizedTarget) || normalizedTarget.includes(normalizedCurrent))) {
            fuzzyMatch = item;
        }
    }
    if (fuzzyMatch) return fuzzyMatch;
    if (safeOptions.preferMindmap && Number.isInteger(safeOptions.fallbackMindmapOrder)) {
        return findMindmapArtifactByOrder(safeOptions.fallbackMindmapOrder);
    }
    return null;
}

function areArtifactTitlesEquivalent(leftTitle, rightTitle) {
    const left = normalizeArtifactTitle(leftTitle);
    const right = normalizeArtifactTitle(rightTitle);
    if (!left || !right) return false;
    return left === right;
}

function normalizeArtifactTitle(value) {
    return normalizeText(stripLeadingNumber(String(value || '')))
        .replace(/\s+/g, ' ')
        .trim();
}

function getVisibleArtifactViewerTitle() {
    const visibleViewers = Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_VIEWER)).filter(isElementVisible);
    const activeViewer = visibleViewers[visibleViewers.length - 1];
    if (!activeViewer) return '';

    const titleInput = activeViewer.querySelector(SELECTORS.ARTIFACT_VIEWER_TITLE_INPUT);
    const fallbackHeading = activeViewer.querySelector('h1, h2, .artifact-title, .artifact-title-form');
    return (
        titleInput?.value ||
        titleInput?.getAttribute?.('value') ||
        titleInput?.textContent ||
        fallbackHeading?.textContent ||
        ''
    ).trim();
}

function getVisibleMindmapViewer() {
    const visibleViewers = Array.from(document.querySelectorAll(SELECTORS.MINDMAP_VIEWER)).filter((viewer) => {
        if (!isElementVisible(viewer)) return false;
        return Boolean(viewer.querySelector('svg, .mindmap-container, .mindmap'));
    });
    return visibleViewers[visibleViewers.length - 1] || null;
}

function hasVisibleMindmapViewer() {
    return Boolean(getVisibleMindmapViewer());
}

function getVisibleMindmapViewerTitle() {
    const viewer = getVisibleMindmapViewer();
    if (!viewer) return '';
    return (viewer.querySelector(SELECTORS.MINDMAP_TITLE)?.textContent || '').trim();
}

async function ensureArtifactLibraryVisible(targetTitle = '', options = {}) {
    const safeOptions = options && typeof options === 'object' ? options : {};
    for (let attempt = 0; attempt < 6; attempt += 1) {
        const hasVisibleViewer = Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_VIEWER)).some(isElementVisible)
            || hasVisibleMindmapViewer();
        const foundItem = !hasVisibleViewer ? findArtifactItemByExactTitle(targetTitle, safeOptions) : null;
        if (foundItem) return foundItem;

        const scrolledItem = !hasVisibleViewer ? await scrollArtifactLibraryUntilFound(targetTitle, 1, safeOptions) : null;
        if (scrolledItem) return scrolledItem;

        const hasAnyArtifactItems = document.querySelectorAll(SELECTORS.ARTIFACT_LIST).length > 0;
        if (!targetTitle && hasAnyArtifactItems && !hasVisibleViewer) return null;

        await closeVisibleArtifactViewer();
        await delay(250);
        await closeExistingMenus();
        await delay(250);
    }

    const hasVisibleViewer = Array.from(document.querySelectorAll(SELECTORS.ARTIFACT_VIEWER)).some(isElementVisible)
        || hasVisibleMindmapViewer();
    if (hasVisibleViewer) return null;
    return (await scrollArtifactLibraryUntilFound(targetTitle, 2, safeOptions)) || findArtifactItemByExactTitle(targetTitle, safeOptions);
}

function getArtifactLibraryScrollContainers() {
    const containers = [];
    const artifactItem = document.querySelector(SELECTORS.ARTIFACT_LIST);
    const studioPanel = document.querySelector(SELECTORS.STUDIO_PANEL);
    const seeds = [artifactItem, studioPanel].filter(Boolean);

    const addContainer = (element) => {
        if (!element || containers.includes(element)) return;
        const styles = getComputedStyle(element);
        const overflowY = styles.overflowY || styles.overflow || '';
        if (!/(auto|scroll|overlay)/i.test(overflowY)) return;
        if (element.scrollHeight <= element.clientHeight + 40) return;
        containers.push(element);
    };

    seeds.forEach((seed) => {
        let current = seed;
        while (current && current !== document.body) {
            addContainer(current);
            current = current.parentElement;
        }
    });

    const scrollingElement = document.scrollingElement || document.documentElement;
    if (scrollingElement && scrollingElement.scrollHeight > scrollingElement.clientHeight + 40) {
        containers.push(scrollingElement);
    }

    return containers;
}

async function scrollArtifactLibraryUntilFound(targetTitle, passes = 1, options = {}) {
    const safeOptions = options && typeof options === 'object' ? options : {};
    if (!targetTitle && !Number.isInteger(safeOptions.fallbackMindmapOrder)) return null;

    const immediateMatch = findArtifactItemByExactTitle(targetTitle, safeOptions);
    if (immediateMatch) return immediateMatch;

    const containers = getArtifactLibraryScrollContainers();
    if (containers.length === 0) return null;

    for (const container of containers) {
        const originalScrollTop = Number(container.scrollTop) || 0;
        const maxScrollTop = Math.max(0, container.scrollHeight - container.clientHeight);
        const step = Math.max(220, Math.floor(container.clientHeight * 0.8));

        for (let pass = 0; pass < passes; pass += 1) {
            for (let position = 0; position <= maxScrollTop; position += step) {
                container.scrollTop = position;
                await delay(220);
                const foundItem = findArtifactItemByExactTitle(targetTitle, safeOptions);
                if (foundItem) return foundItem;
            }
        }

        container.scrollTop = originalScrollTop;
        await delay(120);
    }

    return findArtifactItemByExactTitle(targetTitle, safeOptions);
}

async function renumberItemWithTimeout(item, index, total, targetNumber) {
    const timeoutMs = 30000;
    const actionPromise = renumberItem(item, index, total, targetNumber);
    const timeoutPromise = new Promise(resolve => setTimeout(() => resolve('timeout'), timeoutMs));
    const result = await Promise.race([actionPromise, timeoutPromise]);

    if (result === 'timeout') {
        console.warn(`[NBLM-NUM] Timeout on item ${index}`);
        await closeExistingMenus();
        return 'timeout';
    }

    return result;
}

async function renumberItem(item, index, total, targetNumber) {
    const titleEl = item.querySelector(SELECTORS.TITLE);
    const moreBtn = item.querySelector(SELECTORS.MORE_BUTTON);
    if (!moreBtn || !titleEl) return 'skip';
    if (!isNumberableArtifact(item)) return 'skip';

    const currentTitle = titleEl.innerText.trim();
    if (hasLeadingNumber(currentTitle)) {
        console.log(`[NBLM-NUM] Skipping already numbered item: ${currentTitle}`);
        return 'skip';
    }

    const newTitle = `${targetNumber}-${stripLeadingNumber(currentTitle)}`;
    console.log(`[NBLM-NUM] Renaming "${currentTitle}" -> "${newTitle}"`);
    const noteSnapshot = getArtifactNoteTitles();

    item.scrollIntoView({ behavior: 'smooth', block: 'center' });
    updateStatusUI(getProgressMessage('statusNumberingProgress', index, total, 'Numbering'), false, currentTitle);
    await delay(1200);

    await softClick(moreBtn);
    await delay(300);
    let menuPanel = await waitForMenu(1500);

    if (!menuPanel) {
        await hardClick(moreBtn);
        menuPanel = await waitForMenu(2000);
    }

    if (!menuPanel) {
        console.warn(`[NBLM-NUM] No menu for: ${currentTitle}`);
        return 'skip';
    }

    const renameMenuItem = await findRenameMenuItemRetry(menuPanel);
    if (!renameMenuItem) {
        console.warn(`[NBLM-NUM] Rename action not found for: ${currentTitle}`);
        console.warn(`[NBLM-NUM] Available menu actions:\n${describeMenuActions(menuPanel).join('\n')}`);
        await closeExistingMenus();
        return 'skip';
    }
    console.log(`[NBLM-NUM] Rename action matched: ${readActionText(renameMenuItem)}`);
    highlightMenuAction(renameMenuItem, 'success');
    await delay(200);
    const editor = await activateRenameAction(renameMenuItem, item, currentTitle, titleEl);
    if (!editor) {
        console.warn(`[NBLM-NUM] Rename editor not found for: ${currentTitle}`);
        console.warn(`[NBLM-NUM] Available rename editors:\n${describeRenameEditors(item, currentTitle).join('\n')}`);
        await closeExistingMenus();
        return 'skip';
    }
    console.log(`[NBLM-NUM] Rename editor matched: ${describeRenameEditor(editor)}`);

    await confirmRename(editor, newTitle);

    const outcome = await waitForRenameOutcome(item, newTitle, noteSnapshot, 6000);
    if (outcome.status === 'unexpected_note') {
        console.warn(`[NBLM-NUM] Unexpected note created while renaming "${currentTitle}": ${outcome.createdNotes.join(' | ')}`);
        stopRequested = true;
        showToast(getMessage('numberUnexpectedNote', undefined, 'Unexpected note created. Numbering stopped.'));
        await closeExistingMenus();
        return 'error';
    }

    if (outcome.status !== 'done') {
        console.warn(`[NBLM-NUM] Title did not update for: ${currentTitle}`);
        await closeExistingMenus();
        return 'skip';
    }

    await closeExistingMenus();
    return 'done';
}

async function findRenameMenuItemRetry(panel) {
    for (let i = 0; i < 8; i++) {
        const item = findRenameMenuItem(panel);
        if (item) return item;
        await delay(250);
    }
    return null;
}

function findRenameMenuItem(panel) {
    const actions = getMenuActionElements(panel);
    for (const action of actions) {
        if (isRenameMenuAction(action)) return action;
    }

    return null;
}

async function activateRenameAction(renameMenuItem, item, currentTitle, titleEl) {
    const actionTargets = [];
    const textTarget = renameMenuItem.querySelector('.mat-mdc-menu-item-text, .mdc-list-item__primary-text, span');
    if (textTarget) actionTargets.push({ el: textTarget, desc: 'Rename Text' });
    actionTargets.push({ el: renameMenuItem, desc: 'Rename Action' });
    const iconTarget = renameMenuItem.querySelector('mat-icon');
    if (iconTarget) actionTargets.push({ el: iconTarget, desc: 'Rename Icon' });

    for (const target of actionTargets) {
        console.log(`[NBLM-NUM] Activating rename via ${target.desc}`);
        await softClick(target.el);
        let editor = await waitForRenameEditor(item, currentTitle, 1200);
        if (editor) return editor;

        await hardClick(target.el);
        editor = await waitForRenameEditor(item, currentTitle, 1200);
        if (editor) return editor;

        target.el.focus?.();
        const enterOptions = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true };
        target.el.dispatchEvent(new KeyboardEvent('keydown', enterOptions));
        target.el.dispatchEvent(new KeyboardEvent('keyup', enterOptions));
        editor = await waitForRenameEditor(item, currentTitle, 1200);
        if (editor) return editor;
    }

    if (titleEl) {
        const titleTargets = [titleEl, titleEl.closest('.title-container')].filter(Boolean);
        const seen = new Set();
        for (const target of titleTargets) {
            if (seen.has(target)) continue;
            seen.add(target);

            console.log('[NBLM-NUM] Activating inline rename via title element');
            await softClick(target);
            let editor = await waitForRenameEditor(item, currentTitle, 1000);
            if (editor) return editor;

            await hardClick(target);
            editor = await waitForRenameEditor(item, currentTitle, 1000);
            if (editor) return editor;

            const f2Options = { key: 'F2', code: 'F2', keyCode: 113, which: 113, bubbles: true };
            target.dispatchEvent(new KeyboardEvent('keydown', f2Options));
            target.dispatchEvent(new KeyboardEvent('keyup', f2Options));
            editor = await waitForRenameEditor(item, currentTitle, 1000);
            if (editor) return editor;
        }
    }

    return null;
}

function isRenameMenuAction(button) {
    const label = readActionText(button);
    if (!label || isBlockedRenameLabel(label)) return false;

    const keywords = [
        'rename',
        'renombrar',
        'change name',
        'cambiar nombre',
        'edit name',
        'editar nombre',
        'name',
        'nombre',
        'edit title',
        'editar titulo',
        'editar titulo del artefacto',
        'change title',
        'cambiar titulo',
        'artifact title',
        'titulo del artefacto'
    ];
    if (keywords.some(keyword => label.includes(normalizeText(keyword)))) return true;

    const iconTexts = Array.from(button.querySelectorAll('mat-icon'))
        .map(icon => normalizeText(icon.innerText))
        .filter(Boolean);

    if (iconTexts.includes('drive_file_rename_outline')) return true;

    const hasGenericEditIcon = iconTexts.some(icon => ['edit', 'edit_note', 'stylus'].includes(icon));
    if (!hasGenericEditIcon) return false;

    return label.includes('title') ||
        label.includes('titulo') ||
        label.includes('name') ||
        label.includes('nombre') ||
        label.includes('rename') ||
        label.includes('renombrar');
}

function getMenuActionElements(panel) {
    if (!panel) return [];

    const candidates = panel.querySelectorAll([
        'button',
        '[role="menuitem"]',
        '[role="menuitemradio"]',
        '[role="menuitemcheckbox"]'
    ].join(', '));

    const seen = new Set();
    const actions = [];
    for (const candidate of candidates) {
        if (seen.has(candidate) || !isElementVisible(candidate)) continue;
        seen.add(candidate);
        actions.push(candidate);
    }

    return actions;
}

function describeMenuActions(panel) {
    return getMenuActionElements(panel).map((action, index) => {
        const label = readActionText(action) || '<no-text>';
        const icons = Array.from(action.querySelectorAll('mat-icon'))
            .map(icon => normalizeText(icon.innerText))
            .filter(Boolean)
            .join(',') || '<no-icon>';
        const tag = action.tagName?.toLowerCase() || '<unknown>';
        return `${index + 1}. ${tag} | label=${label} | icons=${icons}`;
    });
}

async function waitForRenameEditor(item, currentTitle, timeout = 5000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
        const activeElement = document.activeElement;
        if (isRenameEditorCandidate(activeElement, item, currentTitle)) {
            return activeElement;
        }

        const editors = findVisibleRenameEditors(item, currentTitle);
        const bestMatch = editors.find(editor => isLikelyRenameEditor(editor, currentTitle));
        if (bestMatch) return bestMatch;

        await delay(200);
    }
    return null;
}

function isRenameEditorCandidate(element, item, currentTitle) {
    if (!isEditableElement(element) || !isElementVisible(element)) return false;
    if (item.contains(element)) return isLikelyRenameEditor(element, currentTitle);

    const overlayRoot = element.closest('mat-dialog-container, .mat-mdc-dialog-container, .cdk-overlay-pane');
    if (!overlayRoot || !isLikelyRenameRoot(overlayRoot, currentTitle)) return false;

    return isLikelyRenameEditor(element, currentTitle);
}

function findVisibleRenameEditors(item, currentTitle) {
    const roots = getRenameEditorRoots(item, currentTitle);
    const editors = [];
    const seen = new Set();

    for (const root of roots) {
        if (!root) continue;
        const candidates = root.querySelectorAll([
            'input:not([type="button"]):not([type="checkbox"]):not([type="radio"]):not([type="hidden"])',
            'textarea',
            '[contenteditable="true"]',
            '[contenteditable=""]',
            '[contenteditable="plaintext-only"]',
            '[role="textbox"]'
        ].join(', '));
        for (const editor of candidates) {
            if (seen.has(editor) || !isElementVisible(editor) || !isEditableElement(editor)) continue;
            seen.add(editor);
            editors.push(editor);
        }
    }

    return editors;
}

function getRenameEditorRoots(item, currentTitle) {
    const roots = [item];
    const overlayRoots = document.querySelectorAll('mat-dialog-container, .mat-mdc-dialog-container, .cdk-overlay-pane');
    for (const root of overlayRoots) {
        if (isLikelyRenameRoot(root, currentTitle)) roots.push(root);
    }
    return roots;
}

function isEditableElement(element) {
    if (!element) return false;
    if (element instanceof HTMLInputElement) {
        const type = (element.type || 'text').toLowerCase();
        return !element.disabled &&
            !element.readOnly &&
            !['button', 'submit', 'reset', 'checkbox', 'radio', 'hidden'].includes(type);
    }
    if (element instanceof HTMLTextAreaElement) {
        return !element.disabled && !element.readOnly;
    }
    if ((element.getAttribute?.('role') || '').toLowerCase() === 'textbox') return true;
    return element.isContentEditable === true;
}

function isElementVisible(element) {
    if (!element || !document.body.contains(element)) return false;
    const rect = element.getBoundingClientRect();
    const styles = getComputedStyle(element);
    return rect.width > 0 && rect.height > 0 && styles.visibility !== 'hidden' && styles.display !== 'none';
}

function isLikelyRenameEditor(element, currentTitle) {
    const value = normalizeText(readEditableValue(element));
    const aria = normalizeText(element.getAttribute('aria-label') || '');
    const placeholder = normalizeText(element.getAttribute('placeholder') || '');
    const root = element.closest('mat-dialog-container, .mat-mdc-dialog-container, .cdk-overlay-pane, form');
    const rootLabel = readActionText(root);
    const targetTitle = normalizeText(currentTitle);

    if (isBlockedRenameLabel(`${aria} ${placeholder} ${rootLabel}`)) return false;

    return value === targetTitle ||
        aria.includes('title') ||
        aria.includes('titulo') ||
        aria.includes('name') ||
        aria.includes('nombre') ||
        aria.includes('rename') ||
        aria.includes('renombrar') ||
        placeholder.includes('title') ||
        placeholder.includes('titulo') ||
        placeholder.includes('name') ||
        placeholder.includes('nombre');
}

function isLikelyRenameRoot(root, currentTitle = '') {
    if (!root || !isElementVisible(root)) return false;

    const label = readActionText(root);
    if (!label || isBlockedRenameLabel(label)) return false;

    const keywords = [
        'rename',
        'renombrar',
        'change name',
        'cambiar nombre',
        'edit name',
        'editar nombre',
        'name',
        'nombre',
        'edit title',
        'change title',
        'title',
        'titulo'
    ];
    if (keywords.some(keyword => label.includes(normalizeText(keyword)))) return true;

    const normalizedTitle = normalizeText(currentTitle);
    return Boolean(normalizedTitle) && label.includes(normalizedTitle);
}

function readEditableValue(element) {
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
        return element.value || '';
    }
    if ((element.getAttribute?.('role') || '').toLowerCase() === 'textbox') {
        return element.innerText || element.textContent || '';
    }
    return element.innerText || element.textContent || '';
}

function readActionText(element) {
    if (!element) return '';

    const parts = [
        element.innerText,
        element.textContent,
        element.getAttribute?.('aria-label'),
        element.getAttribute?.('aria-description'),
        element.getAttribute?.('title'),
        element.getAttribute?.('mattooltip')
    ].filter(Boolean);

    return normalizeText(parts.join(' '));
}

function isBlockedRenameLabel(label) {
    const blockedKeywords = [
        'delete',
        'eliminar',
        'borrar',
        'download',
        'descargar',
        'customize',
        'personalizar',
        'prompt',
        'play',
        'reproducir',
        'add note',
        'anadir nota',
        'sticky_note_2'
    ];
    return blockedKeywords.some(keyword => label.includes(normalizeText(keyword)));
}

function setEditableText(element, value) {
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
        const prototype = Object.getPrototypeOf(element);
        const descriptor = Object.getOwnPropertyDescriptor(prototype, 'value');
        if (descriptor?.set) descriptor.set.call(element, value);
        else element.value = value;
        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
        return;
    }

    element.focus();
    const selection = window.getSelection?.();
    const range = document.createRange();
    range.selectNodeContents(element);
    selection?.removeAllRanges?.();
    selection?.addRange?.(range);

    let insertedByBrowser = false;
    if (typeof document.execCommand === 'function') {
        try {
            document.execCommand('delete', false);
            insertedByBrowser = document.execCommand('insertText', false, value);
        } catch {
            insertedByBrowser = false;
        }
    }

    if (!insertedByBrowser) {
        element.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, inputType: 'insertReplacementText', data: value }));
        element.textContent = value;
    }

    element.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: value }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
}

async function confirmRename(editor, newTitle) {
    editor.focus();
    if (typeof editor.select === 'function') editor.select();
    setEditableText(editor, newTitle);
    await delay(150);

    const enterOptions = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true };
    editor.dispatchEvent(new KeyboardEvent('keydown', enterOptions));
    editor.dispatchEvent(new KeyboardEvent('keypress', enterOptions));
    editor.dispatchEvent(new KeyboardEvent('keyup', enterOptions));
    await delay(350);

    const confirmButton = findVisibleButtonByText(editor, ['rename', 'renombrar', 'change name', 'cambiar nombre', 'save', 'guardar', 'done', 'listo', 'apply', 'ok']);
    if (confirmButton) {
        await softClick(confirmButton);
        await delay(350);
    }

    if (typeof editor.blur === 'function') editor.blur();
}

function findVisibleButtonByText(anchorElement, keywords) {
    const roots = [];
    const scopedRoot = anchorElement?.closest(`${SELECTORS.ARTIFACT_LIST}, ${SELECTORS.SOURCE_ITEM}, mat-dialog-container, .mat-mdc-dialog-container, .cdk-overlay-pane, form`);
    if (scopedRoot) roots.push(scopedRoot);
    if (roots.length === 0 && anchorElement?.parentElement) roots.push(anchorElement.parentElement);

    const blockedKeywords = ['cancel', 'cancelar', 'close', 'cerrar', 'customize', 'personalizar', 'add note', 'anadir nota'];

    for (const root of roots) {
        const buttons = root.querySelectorAll('button');
        for (const button of buttons) {
            const text = readActionText(button);
            if (!text || !isElementVisible(button)) continue;
            if (blockedKeywords.some(keyword => text.includes(keyword))) continue;
            if (keywords.some(keyword => text.includes(normalizeText(keyword)))) return button;
        }
    }

    return null;
}

function describeRenameEditors(item, currentTitle) {
    return findVisibleRenameEditors(item, currentTitle).map(describeRenameEditor);
}

function describeRenameEditor(editor) {
    const tag = editor?.tagName?.toLowerCase() || '<unknown>';
    const role = editor?.getAttribute?.('role') || '<none>';
    const aria = normalizeText(editor?.getAttribute?.('aria-label') || '');
    const placeholder = normalizeText(editor?.getAttribute?.('placeholder') || '');
    const value = normalizeText(readEditableValue(editor));
    return `${tag} | role=${role} | aria=${aria || '<none>'} | placeholder=${placeholder || '<none>'} | value=${value || '<empty>'}`;
}

async function waitForRenameOutcome(item, expectedTitle, noteSnapshot, timeout = 5000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
        const createdNotes = getAddedTitles(noteSnapshot, getArtifactNoteTitles());
        if (createdNotes.length > 0) {
            return { status: 'unexpected_note', createdNotes };
        }

        const titleEl = item.querySelector(SELECTORS.TITLE);
        if (titleEl && titleEl.innerText.trim() === expectedTitle) return { status: 'done', createdNotes: [] };
        if (findNumberableArtifactByExactTitle(expectedTitle)) return { status: 'done', createdNotes: [] };
        await delay(200);
    }

    return {
        status: 'timeout',
        createdNotes: getAddedTitles(noteSnapshot, getArtifactNoteTitles())
    };
}

function getArtifactNoteTitles() {
    const notes = document.querySelectorAll(SELECTORS.NOTE_LIST);
    const titles = [];
    for (const note of notes) {
        const titleEl = note.querySelector(SELECTORS.TITLE);
        if (titleEl) titles.push(titleEl.innerText.trim());
    }
    return titles;
}

function getAddedTitles(beforeTitles, afterTitles) {
    const beforeCounts = createTitleCountMap(beforeTitles);
    const afterCounts = createTitleCountMap(afterTitles);
    const added = [];

    for (const [title, count] of afterCounts.entries()) {
        const previousCount = beforeCounts.get(title) || 0;
        for (let i = 0; i < count - previousCount; i++) {
            added.push(title);
        }
    }

    return added;
}

function createTitleCountMap(titles) {
    const counts = new Map();
    for (const title of titles) {
        counts.set(title, (counts.get(title) || 0) + 1);
    }
    return counts;
}

function getNumberableArtifactEntries() {
    const allItems = document.querySelectorAll(SELECTORS.ARTIFACT_LIST);
    const entries = [];

    for (const item of allItems) {
        const titleEl = item.querySelector(SELECTORS.TITLE);
        const moreBtn = item.querySelector(SELECTORS.MORE_BUTTON);
        if (!titleEl || !moreBtn || !isNumberableArtifact(item)) continue;

        entries.push({
            item,
            title: titleEl.innerText.trim()
        });
    }

    return entries;
}

function findNumberableArtifactByExactTitle(targetTitle) {
    for (const entry of getNumberableArtifactEntries()) {
        if (entry.title === targetTitle) return entry.item;
    }
    return null;
}

function isNumberableArtifact(item) {
    const artifactType = getArtifactType(item);
    if (!artifactType) return false;
    if (artifactType === 'Mindmap') return false;
    if (item?.closest?.(SELECTORS.NOTE_LIST)) return false;
    return true;
}

function getArtifactType(item) {
    const iconName = getArtifactIconName(item);
    if (iconName && ICONS_TO_TYPE[iconName]) {
        return ICONS_TO_TYPE[iconName];
    }

    const openButton = item?.querySelector?.(SELECTORS.ARTIFACT_OPEN_BUTTON);
    const descriptorText = normalizeText([
        openButton?.getAttribute?.('aria-description') || '',
        openButton?.getAttribute?.('aria-label') || '',
        item?.getAttribute?.('aria-description') || '',
        item?.getAttribute?.('aria-label') || ''
    ].join(' '));
    const detailsText = normalizeText(item?.querySelector?.('.artifact-details')?.innerText || '');

    if (descriptorText.includes('data table') || descriptorText.includes('tabla de datos')) return 'Data Table';
    if (descriptorText.includes('report') || descriptorText.includes('informe')) return 'Report';
    if (descriptorText.includes('quiz') || descriptorText.includes('cuestionario')) return 'Quiz';
    if (descriptorText.includes('flashcard') || descriptorText.includes('flashcards') || descriptorText.includes('tarjeta') || descriptorText.includes('tarjetas')) return 'Flashcards';

    if (detailsText.includes('data table') || detailsText.includes('tabla de datos')) return 'Data Table';
    if (detailsText.includes('briefing doc') || detailsText.includes('report') || detailsText.includes('informe')) return 'Report';
    if (detailsText.includes('quiz') || detailsText.includes('cuestionario')) return 'Quiz';
    if (detailsText.includes('flashcard') || detailsText.includes('flashcards') || detailsText.includes('tarjeta') || detailsText.includes('tarjetas')) return 'Flashcards';

    return null;
}

function getAllArtifactTitles() {
    const allItems = document.querySelectorAll(SELECTORS.ARTIFACT_LIST);
    const titles = [];
    for (const item of allItems) {
        const titleEl = item.querySelector(SELECTORS.TITLE);
        if (titleEl) titles.push(titleEl.innerText.trim());
    }
    return titles;
}

function hasLeadingNumber(title) {
    return parseLeadingNumber(title) !== null;
}

function parseLeadingNumber(title) {
    const match = title.match(NUMBER_PREFIX_REGEX);
    return match ? Number.parseInt(match[1], 10) : null;
}

function stripLeadingNumber(title) {
    return title.replace(NUMBER_PREFIX_REGEX, '').trim();
}

function getNextAvailableNumber(titles) {
    let maxNumber = 0;
    for (const title of titles) {
        const parsed = parseLeadingNumber(title);
        if (parsed && parsed > maxNumber) maxNumber = parsed;
    }
    return maxNumber + 1;
}

function normalizeText(value) {
    return (value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
}

// DELETE FEATURE
// ===========================================
async function handleDeleteClick() {
    if (!chrome.runtime?.id) {
        alert(getMessage('alertExtensionDisconnected', undefined, "Extension disconnected!\n\nPlease refresh this page (F5) and try again."));
        return;
    }
    if (isProcessing) return;

    const allItems = document.querySelectorAll(SELECTORS.ARTIFACT_LIST);
    const allTitles = [];
    for (const item of allItems) {
        const titleEl = item.querySelector(SELECTORS.TITLE);
        if (titleEl) allTitles.push(titleEl.innerText.trim());
    }

    if (allTitles.length === 0) {
        showToast(getMessage('noArtifacts', undefined, 'No artifacts found!'));
        return;
    }

    const config = await showDeleteModal(allTitles);
    if (!config) return;

    const isDeleteAll = config.selectedTitles.size === allTitles.length;

    const confirmed = await showDeleteConfirmModal(config.selectedTitles.size, isDeleteAll);
    if (!confirmed) return;

    startDeleteProcess(config.selectedTitles);
}

/**
 * Shows a delete modal with prefix filter and checkboxes.
 * Returns { selectedTitles: Set<string> } or null if cancelled.
 */
function showDeleteModal(allTitles) {
    return new Promise((resolve) => {
        const existing = document.getElementById('nblm-config-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'nblm-config-overlay';
        overlay.className = 'nblm-modal-overlay';

        const i18n = (key, substitutions, fallback = key) => getMessage(key, substitutions, fallback);

        // Track checked state — start with all checked
        const checked = new Set(allTitles);

        overlay.innerHTML = `
        <div class="nblm-modal nblm-modal-delete">
            <div class="nblm-modal-header">
                <mat-icon class="mat-icon google-symbols" style="font-size:28px;width:28px;height:28px;color:#f28b82;">delete</mat-icon>
                <h2>${i18n('deleteModalTitle')}</h2>
            </div>

            <div class="nblm-modal-body">
                <label class="nblm-label" for="nblm-del-prefix-input">${i18n('deletePrefixLabel')}</label>
                <input id="nblm-del-prefix-input" class="nblm-input" type="text" placeholder="${i18n('deletePrefixPlaceholder')}" spellcheck="false" />
                <div class="nblm-hint">${i18n('deletePrefixHint')}</div>

                <div class="nblm-preview-header">
                    <div class="nblm-preview-header-left">
                        <span>${i18n('deletePreviewLabel')}</span>
                        <button id="nblm-del-toggle-all" class="nblm-toggle-btn nblm-toggle-btn-danger">${i18n('selectAll')}</button>
                    </div>
                    <span id="nblm-del-match-count" class="nblm-badge">0 / ${allTitles.length}</span>
                </div>
                <div id="nblm-del-preview-list" class="nblm-preview-list"></div>
            </div>

            <div class="nblm-modal-footer">
                <button id="nblm-del-cancel-btn" class="nblm-btn nblm-btn-secondary">${i18n('cancelBtn')}</button>
                <button id="nblm-del-next-btn" class="nblm-btn nblm-btn-danger">${i18n('deleteNextBtn')}</button>
            </div>
        </div>`;

        document.body.appendChild(overlay);
        enhanceModalWithSupportCard(overlay);

        const prefixInput = document.getElementById('nblm-del-prefix-input');
        const previewList = document.getElementById('nblm-del-preview-list');
        const matchCount = document.getElementById('nblm-del-match-count');
        const toggleAllBtn = document.getElementById('nblm-del-toggle-all');
        const cancelBtn = document.getElementById('nblm-del-cancel-btn');
        const nextBtn = document.getElementById('nblm-del-next-btn');

        function getVisibleTitles() {
            const prefix = prefixInput.value.trim();
            return getMatchingTitles(allTitles, prefix);
        }

        function updateBadge() {
            const visible = getVisibleTitles();
            const checkedVisible = visible.filter(t => checked.has(t));
            matchCount.textContent = `${checkedVisible.length} / ${visible.length}`;
            matchCount.className = checkedVisible.length > 0 ? 'nblm-badge nblm-badge-danger' : 'nblm-badge nblm-badge-empty';

            if (checkedVisible.length === allTitles.length) {
                nextBtn.textContent = i18n('deleteAllBtn');
            } else {
                nextBtn.textContent = `${i18n('deleteNextBtn')} (${checkedVisible.length})`;
            }
            nextBtn.disabled = checkedVisible.length === 0;

            const allChecked = visible.every(t => checked.has(t));
            toggleAllBtn.textContent = allChecked ? i18n('selectNone') : i18n('selectAll');
        }

        function renderList() {
            const prefix = prefixInput.value.trim();
            const visible = getVisibleTitles();

            if (visible.length === 0 && prefix) {
                previewList.innerHTML = `<div class="nblm-preview-empty">${i18n('noMatches')}</div>`;
                updateBadge();
                return;
            }

            const items = visible.slice(0, 100);
            previewList.innerHTML = items.map((t, i) => {
                const id = `nblm-cb-del-${i}`;
                const isChecked = checked.has(t) ? 'checked' : '';
                let display = escapeHtml(t);
                if (prefix) {
                    const safeP = escapeRegex(prefix);
                    display = display.replace(new RegExp(`^(${safeP})`, 'i'), '<mark class="nblm-mark-delete">$1</mark>');
                }
                return `<label class="nblm-preview-item nblm-preview-item-delete nblm-cb-row" for="${id}">
                    <input type="checkbox" id="${id}" class="nblm-cb nblm-cb-danger" data-title="${escapeHtml(t)}" ${isChecked} />
                    <span class="nblm-cb-label">${display}</span>
                </label>`;
            }).join('');

            if (visible.length > 100) {
                previewList.innerHTML += `<div class="nblm-preview-more">... +${visible.length - 100} ${i18n('moreItems')}</div>`;
            }

            previewList.querySelectorAll('.nblm-cb').forEach(cb => {
                cb.addEventListener('change', () => {
                    const title = cb.dataset.title;
                    if (cb.checked) checked.add(title);
                    else checked.delete(title);
                    updateBadge();
                });
            });

            updateBadge();
        }

        prefixInput.addEventListener('input', () => {
            const prefix = prefixInput.value.trim();
            if (prefix) {
                const matching = getMatchingTitles(allTitles, prefix);
                const matchSet = new Set(matching);
                for (const t of allTitles) {
                    if (matchSet.has(t)) checked.add(t);
                    else checked.delete(t);
                }
            } else {
                for (const t of allTitles) checked.add(t);
            }
            renderList();
        });

        toggleAllBtn.onclick = () => {
            const visible = getVisibleTitles();
            const allChecked = visible.every(t => checked.has(t));
            for (const t of visible) {
                if (allChecked) checked.delete(t);
                else checked.add(t);
            }
            renderList();
        };

        renderList();
        setTimeout(() => prefixInput.focus(), 100);

        function cleanup() { overlay.remove(); }

        cancelBtn.onclick = () => { cleanup(); resolve(null); };
        overlay.onclick = (e) => { if (e.target === overlay) { cleanup(); resolve(null); } };

        nextBtn.onclick = () => {
            const visible = getVisibleTitles();
            const selectedTitles = new Set(visible.filter(t => checked.has(t)));
            if (selectedTitles.size === 0) return;
            cleanup();
            resolve({ selectedTitles });
        };

        const handleEnter = (e) => { if (e.key === 'Enter') nextBtn.click(); };
        prefixInput.addEventListener('keydown', handleEnter);

        const handleEscape = (e) => { if (e.key === 'Escape') { cleanup(); resolve(null); } };
        document.addEventListener('keydown', handleEscape, { once: true });
    });
}

/**
 * Shows a confirmation modal: "¿Estás seguro?"
 * Returns true if confirmed, false if cancelled.
 */
function showDeleteConfirmModal(count, isDeleteAll) {
    return new Promise((resolve) => {
        const existing = document.getElementById('nblm-config-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'nblm-config-overlay';
        overlay.className = 'nblm-modal-overlay';

        const i18n = (key, substitutions, fallback = key) => getMessage(key, substitutions, fallback);

        const warningMsg = isDeleteAll
            ? i18n('confirmDeleteAll', String(count))
            : i18n('confirmDeleteSelected', String(count));

        overlay.innerHTML = `
        <div class="nblm-modal nblm-modal-delete nblm-modal-confirm">
            <div class="nblm-modal-header">
                <mat-icon class="mat-icon google-symbols" style="font-size:28px;width:28px;height:28px;color:#f28b82;">warning</mat-icon>
                <h2>${i18n('confirmTitle')}</h2>
            </div>

            <div class="nblm-modal-body">
                <div class="nblm-confirm-message">${warningMsg}</div>
                <div class="nblm-confirm-warning">${i18n('confirmWarning')}</div>
            </div>

            <div class="nblm-modal-footer">
                <button id="nblm-confirm-cancel-btn" class="nblm-btn nblm-btn-secondary">${i18n('cancelBtn')}</button>
                <button id="nblm-confirm-delete-btn" class="nblm-btn nblm-btn-danger">${i18n('confirmDeleteBtn')}</button>
            </div>
        </div>`;

        document.body.appendChild(overlay);

        const cancelBtn = document.getElementById('nblm-confirm-cancel-btn');
        const deleteBtn = document.getElementById('nblm-confirm-delete-btn');

        function cleanup() { overlay.remove(); }

        cancelBtn.onclick = () => { cleanup(); resolve(false); };
        overlay.onclick = (e) => { if (e.target === overlay) { cleanup(); resolve(false); } };
        deleteBtn.onclick = () => { cleanup(); resolve(true); };

        const handleEscape = (e) => { if (e.key === 'Escape') { cleanup(); resolve(false); } };
        document.addEventListener('keydown', handleEscape, { once: true });

        setTimeout(() => cancelBtn.focus(), 100);
    });
}

async function startDeleteProcess(selectedTitles) {
    isProcessing = true;
    stopRequested = false;

    const totalTarget = selectedTitles.size;
    let totalDeleted = 0;

    console.log(`[NBLM-DEL] Starting delete. Target: ${totalTarget} selected items`);

    while (!stopRequested && selectedTitles.size > 0) {
        // Re-query DOM each iteration (items disappear after deletion)
        const allItems = document.querySelectorAll(SELECTORS.ARTIFACT_LIST);
        let targetItem = null;
        let targetTitle = null;

        for (const item of allItems) {
            const titleEl = item.querySelector(SELECTORS.TITLE);
            if (!titleEl) continue;
            const title = titleEl.innerText.trim();
            if (selectedTitles.has(title)) {
                targetItem = item;
                targetTitle = title;
                break;
            }
        }

        if (!targetItem) break;

        totalDeleted++;
        if (!chrome.runtime?.id) { alert(getMessage('alertContextLost', undefined, 'Extension context lost. Refresh required.')); break; }

        updateStatusUI(getProgressMessage('statusDeletingProgress', totalDeleted, totalTarget, 'Deleting'), false, "");
        await closeExistingMenus();
        await waitForNoMenus();

        targetItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
        await delay(800);

        try {
            await deleteItemWithTimeout(targetItem, totalDeleted, totalTarget);
            // Remove from set so we don't try again if DOM glitch
            selectedTitles.delete(targetTitle);
        } catch (err) {
            console.warn("[NBLM-DEL] Error:", err);
            break;
        }

        await delay(1000);
    }

    updateStatusUI(null);
    showToast(`${getMessage('deleteFinished', undefined, 'Delete finished')} (${totalDeleted}/${totalTarget})`);
    isProcessing = false;
}

function matchesPrefix(title, prefix) {
    if (!prefix) return true;
    try {
        const regex = new RegExp('^' + escapeRegex(prefix), 'i');
        return regex.test(title);
    } catch {
        return title.toLowerCase().startsWith(prefix.toLowerCase());
    }
}

async function deleteItemWithTimeout(item, index, total) {
    const timeoutMs = 30000;
    const actionPromise = deleteItem(item, index, total);
    const timeoutPromise = new Promise(resolve => setTimeout(() => resolve('timeout'), timeoutMs));
    const result = await Promise.race([actionPromise, timeoutPromise]);
    if (result === 'timeout') {
        console.warn(`[NBLM-DEL] Timeout on item ${index}`);
        await closeExistingMenus();
    }
}

async function deleteItem(item, index, total) {
    const titleEl = item.querySelector(SELECTORS.TITLE);
    const moreBtn = item.querySelector(SELECTORS.MORE_BUTTON);
    if (!moreBtn || !titleEl) return 'skip';

    const title = titleEl.innerText.trim();
    console.log(`[NBLM-DEL] Deleting: ${title}`);

    // Open menu
    updateStatusUI(getProgressMessage('statusDeletingProgress', index, total, 'Deleting'), false, title);
    await softClick(moreBtn);
    await delay(300);
    let menuPanel = await waitForMenu(1500);

    if (!menuPanel) {
        await hardClick(moreBtn);
        menuPanel = await waitForMenu(2000);
    }

    if (!menuPanel) {
        console.warn(`[NBLM-DEL] No menu for: ${title}`);
        return 'skip';
    }

    // Find Delete/Eliminar menu item
    let deleteMenuItem = await findDeleteMenuItemXPathRetry(menuPanel);

    // Fallback: last button in menu is usually Delete
    if (!deleteMenuItem) {
        const buttons = menuPanel.querySelectorAll('button[role="menuitem"]');
        if (buttons.length > 0) {
            const lastBtn = buttons[buttons.length - 1];
            const lastText = lastBtn.innerText.toLowerCase();
            if (lastText.includes('delete') || lastText.includes('eliminar') || lastText.includes('borrar')) {
                deleteMenuItem = lastBtn;
                console.log(`[NBLM-DEL] Fallback found: ${lastBtn.innerText}`);
            }
        }
    }

    if (!deleteMenuItem) {
        console.warn(`[NBLM-DEL] Delete button not found for: ${title}`);
        await closeExistingMenus();
        return 'skip';
    }

    console.log(`[NBLM-DEL] Clicking delete: "${deleteMenuItem.innerText}"`);
    deleteMenuItem.style.backgroundColor = "rgba(255, 0, 0, 0.2)";
    deleteMenuItem.style.border = "2px solid #f28b82";
    await delay(200);

    await softClick(deleteMenuItem);
    await delay(500);

    // NotebookLM may show a confirmation dialog — look for it and confirm
    await handleNativeConfirmDialog();

    // Wait for the item to disappear from DOM
    await waitForItemRemoval(item, 5000);

    console.log(`[NBLM-DEL] Deleted: ${title}`);
    return 'done';
}

async function findDeleteMenuItemXPathRetry(panel) {
    for (let i = 0; i < 8; i++) {
        const item = findDeleteWithXPath(panel);
        if (item) return item;
        await delay(250);
    }
    return null;
}

function findDeleteWithXPath(panel) {
    const xpath = `.//button[@role='menuitem' and (.//mat-icon[text()='delete' or text()='delete_outline' or text()='delete_forever'] or .//span[contains(text(), 'Eliminar') or contains(text(), 'Delete') or contains(text(), 'Borrar')])]`;
    const res = document.evaluate(xpath, panel, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null);
    return res.singleNodeValue;
}

async function handleNativeConfirmDialog() {
    // Wait for a potential confirmation dialog (mat-dialog or CDK dialog)
    for (let i = 0; i < 10; i++) {
        await delay(300);

        // Look for Angular Material dialogs
        const dialog = document.querySelector('mat-dialog-container, .mat-mdc-dialog-container, .cdk-overlay-pane mat-dialog-container');
        if (dialog) {
            console.log(`[NBLM-DEL] Confirmation dialog found`);

            // Find the confirm/delete button in the dialog
            const buttons = dialog.querySelectorAll('button');
            for (const btn of buttons) {
                const text = btn.innerText.toLowerCase().trim();
                if (text.includes('delete') || text.includes('eliminar') || text.includes('borrar') ||
                    text.includes('confirm') || text.includes('confirmar') || text.includes('aceptar') ||
                    text.includes('ok') || text.includes('sí') || text.includes('yes')) {
                    console.log(`[NBLM-DEL] Clicking confirm: "${btn.innerText}"`);
                    await softClick(btn);
                    await delay(500);
                    return;
                }
            }

            // If no obvious confirm button, try the last button (usually the action button)
            if (buttons.length > 0) {
                const lastBtn = buttons[buttons.length - 1];
                console.log(`[NBLM-DEL] Clicking last dialog button: "${lastBtn.innerText}"`);
                await softClick(lastBtn);
                await delay(500);
                return;
            }
        }

        // Also check for overlay-based menus that might need dismissal
        const overlays = document.querySelectorAll('.cdk-overlay-pane');
        for (const pane of overlays) {
            const btns = pane.querySelectorAll('button');
            for (const btn of btns) {
                const text = btn.innerText.toLowerCase().trim();
                if (text.includes('delete') || text.includes('eliminar') || text.includes('borrar')) {
                    console.log(`[NBLM-DEL] Overlay confirm: "${btn.innerText}"`);
                    await softClick(btn);
                    await delay(500);
                    return;
                }
            }
        }
    }

    // No dialog appeared — some items might delete directly without confirmation
    console.log(`[NBLM-DEL] No confirmation dialog detected (direct delete)`);
}

async function waitForItemRemoval(item, timeout) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
        if (!document.body.contains(item)) return true;
        await delay(200);
    }
    console.warn(`[NBLM-DEL] Item did not disappear within ${timeout}ms`);
    return false;
}

// ROBUST CLICKER
// 1. Soft Click: Best for opening interaction menus
async function softClick(element) {
    if (!element) return;
    const opts = { bubbles: true, cancelable: true, view: window };
    element.dispatchEvent(new PointerEvent('pointerdown', opts));
    element.dispatchEvent(new MouseEvent('mousedown', opts));
    await delay(80);
    element.dispatchEvent(new PointerEvent('pointerup', opts));
    element.dispatchEvent(new MouseEvent('mouseup', opts));
    element.dispatchEvent(new MouseEvent('click', opts));
}

// 2. Hard Click: Best for triggering downloads (Native events)
async function hardClick(element) {
    if (!element) return;

    // Try soft first
    await softClick(element);

    // Then FORCE native click
    await delay(50);
    if (typeof element.click === 'function') {
        try { element.click(); } catch (e) { }
    }

    // Then accessibility (Enter key)
    await delay(50);
    const keyOpts = { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true };
    element.dispatchEvent(new KeyboardEvent('keydown', keyOpts));
    element.dispatchEvent(new KeyboardEvent('keyup', keyOpts));
}



async function closeExistingMenus() {
    console.log('[NBLM] Closing Menus...');
    const MAX_RETRIES = 3;
    for (let i = 0; i < MAX_RETRIES; i++) {
        const backdrop = document.querySelector(SELECTORS.CDK_OVERLAY_BACKDROP);
        if (backdrop) backdrop.click();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));

        await delay(300);
        if (document.querySelectorAll(SELECTORS.MENU_PANEL).length === 0) return;
    }
}

function waitForNoMenus() {
    return new Promise(resolve => {
        const interval = setInterval(() => {
            const menus = document.querySelectorAll(SELECTORS.MENU_PANEL);
            if (menus.length === 0) {
                clearInterval(interval);
                resolve();
            } else {
                // If stuck, try closing again
                const backdrop = document.querySelector(SELECTORS.CDK_OVERLAY_BACKDROP);
                if (backdrop) backdrop.click();
            }
        }, 500);
    });
}

function waitForMenu(timeout = 5000) {
    return new Promise((resolve) => {
        const startTime = Date.now();
        const interval = setInterval(() => {
            const panels = document.querySelectorAll(SELECTORS.MENU_PANEL);
            for (const p of panels) {
                // Must be visible
                if (p.offsetWidth > 0 && p.offsetHeight > 0 && getComputedStyle(p).opacity !== '0') {
                    clearInterval(interval); resolve(p); return;
                }
            }
            if (Date.now() - startTime > timeout) {
                clearInterval(interval); resolve(null);
            }
        }, 100);
    });
}

function racePromise(promise, ms) {
    let timer = null;
    const time = new Promise(r => { timer = setTimeout(() => r('timeout'), ms); });
    return Promise.race([promise.then(v => { clearTimeout(timer); return 'done'; }), time]);
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }
function showToast(msg) {
    if (!msg) return;

    let toast = document.getElementById('notebooklm-download-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'notebooklm-download-toast';
        toast.className = 'download-status-toast';
        document.body.appendChild(toast);
    }

    toast.textContent = msg;
    toast.classList.add('show');

    if (activeToastTimer) clearTimeout(activeToastTimer);
    activeToastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 3200);
}

function getProcessingBusyMessage() {
    const baseMessage = getMessage('mindmapExportBusy', undefined, 'Another action is already running.');
    const detail = String(activeProcessingSummary || '').trim();
    return detail ? `${baseMessage} ${detail}` : baseMessage;
}

function showProcessingBusyToast() {
    showToast(getProcessingBusyMessage());
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { void init(); });
else void init();
