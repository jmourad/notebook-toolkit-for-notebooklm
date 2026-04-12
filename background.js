const DEBUGGER_PROTOCOL_VERSION = '1.3';
const HIDDEN_EXPORT_PAGE_URL = 'about:blank';

let pendingArtifactDownload = null;
let trackedArtifactDownloadId = null;
let trackedArtifactTabId = null;
let trackedArtifactFilename = null;
let queuedGeneratedFilenames = [];

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'expectDownload') {
        pendingArtifactDownload = {
            ...request.data,
            tabId: sender.tab?.id || null
        };
        trackedArtifactDownloadId = null;
        sendResponse({ status: 'ready' });
        return;
    }

    if (request.action === 'downloadTextFiles') {
        downloadGeneratedTextFiles(request.files)
            .then((result) => sendResponse(result))
            .catch((error) => sendResponse({ error: error.message }));
        return true;
    }

    if (request.action === 'exportGeneratedDocument') {
        exportGeneratedDocumentFile(request)
            .then((result) => sendResponse(result))
            .catch((error) => sendResponse({ error: error.message }));
        return true;
    }

    if (request.action === 'collectSavedNoteExports') {
        collectSavedNoteExportsFromNotebook(request)
            .then((result) => sendResponse(result))
            .catch((error) => sendResponse({ error: error.message }));
        return true;
    }

    if (request.action === 'findExistingDownload') {
        findExistingDownloadForArtifact(request)
            .then((result) => sendResponse(result))
            .catch((error) => sendResponse({ error: error.message }));
        return true;
    }

    if (request.action === 'getDownloadMetadata') {
        getDownloadMetadata(request.downloadId)
            .then((result) => sendResponse(result))
            .catch((error) => sendResponse({ error: error.message }));
        return true;
    }

    if (request.action === 'openDownloadFile') {
        openDownloadFile(request.downloadId)
            .then((result) => sendResponse(result))
            .catch((error) => sendResponse({ error: error.message }));
        return true;
    }

    if (request.action === 'showDownloadFile') {
        showDownloadFile(request.downloadId)
            .then((result) => sendResponse(result))
            .catch((error) => sendResponse({ error: error.message }));
        return true;
    }

    if (request.action === 'openUrlInTab') {
        openUrlInTab(request.url)
            .then((result) => sendResponse(result))
            .catch((error) => sendResponse({ error: error.message }));
        return true;
    }
});

chrome.downloads.onDeterminingFilename.addListener((downloadItem, suggest) => {
    if (pendingArtifactDownload && trackedArtifactDownloadId !== null) {
        return false;
    }

    if (pendingArtifactDownload) {
        trackedArtifactDownloadId = downloadItem.id;

        const { folder, title, tabId } = pendingArtifactDownload;
        trackedArtifactTabId = tabId;
        pendingArtifactDownload = null;

        const extension = getFilenameExtension(downloadItem.filename);
        const cleanTitle = sanitizePathSegment(title || 'artifact');
        const targetFilename = `${folder}/${cleanTitle}.${extension}`;
        trackedArtifactFilename = targetFilename;

        suggest({
            filename: targetFilename,
            conflictAction: 'uniquify'
        });

        if (trackedArtifactTabId) {
            chrome.tabs.sendMessage(trackedArtifactTabId, {
                action: 'downloadStarted',
                filename: targetFilename
            }).catch(() => { });
        }
        return true;
    }

    if (isExtensionGeneratedDataDownload(downloadItem) && queuedGeneratedFilenames.length > 0) {
        const queuedFilename = queuedGeneratedFilenames.shift();
        const safeFilename = sanitizeDownloadPath(queuedFilename || downloadItem.filename || 'NotebookLM/generated-file.txt');
        const ensuredFilename = ensureFilenameExtension(safeFilename, downloadItem.filename);

        suggest({
            filename: ensuredFilename,
            conflictAction: 'uniquify'
        });
        return true;
    }

    return false;
});

chrome.downloads.onChanged.addListener((delta) => {
    if (!trackedArtifactDownloadId || delta.id !== trackedArtifactDownloadId || !delta.state) return;

    if (delta.state.current === 'complete') {
        notifyArtifactDownloadStatus('success');
    } else if (delta.state.current === 'interrupted') {
        notifyArtifactDownloadStatus('error');
    }
});

function notifyArtifactDownloadStatus(status) {
    if (trackedArtifactTabId) {
        chrome.tabs.sendMessage(trackedArtifactTabId, {
            action: 'downloadComplete',
            status,
            filename: trackedArtifactFilename
        }).catch(() => { });
    }

    pendingArtifactDownload = null;
    trackedArtifactDownloadId = null;
    trackedArtifactTabId = null;
    trackedArtifactFilename = null;
}

async function downloadGeneratedTextFiles(files) {
    if (!Array.isArray(files) || files.length === 0) {
        throw new Error('No files were provided for download.');
    }

    const results = [];
    for (const file of files) {
        const filename = sanitizeDownloadPath(file.filename || 'NotebookLM/generated-file.txt');
        const mimeType = String(file.mimeType || 'text/plain;charset=utf-8');
        const content = typeof file.content === 'string'
            ? file.content
            : JSON.stringify(file.content ?? {}, null, 2);

        const downloadId = await queueGeneratedDownload(
            createTextDataUrl(content, mimeType),
            filename
        );

        results.push({ downloadId, filename });
    }

    return {
        status: 'ok',
        files: results
    };
}

async function exportGeneratedDocumentFile(request) {
    const format = String(request.format || 'pdf').toLowerCase();
    const htmlContent = String(request.htmlContent || '');
    const requestedFilename = sanitizeDownloadPath(request.filename || `NotebookLM/export.${format}`);

    if (!htmlContent.trim()) {
        throw new Error('No HTML content was provided for export.');
    }

    if (format === 'pdf') {
        const pdfBuffer = await renderHtmlDocumentToPdfBuffer(htmlContent);
        const pdfDataUrl = arrayBufferToDataUrl(pdfBuffer, 'application/pdf');
        const downloadId = await queueGeneratedDownload(pdfDataUrl, ensureFilenameExtension(requestedFilename, 'export.pdf'));
        return {
            status: 'ok',
            format,
            downloadId,
            filename: ensureFilenameExtension(requestedFilename, 'export.pdf')
        };
    }

    if (format === 'doc') {
        const wordHtml = buildWordCompatibleHtmlDocument(htmlContent);
        const docFilename = ensureFilenameExtension(requestedFilename, 'export.doc');
        const downloadId = await queueGeneratedDownload(
            createTextDataUrl(wordHtml, 'application/msword;charset=utf-8'),
            docFilename
        );
        return {
            status: 'ok',
            format,
            downloadId,
            filename: docFilename
        };
    }

    if (format === 'html') {
        const htmlFilename = ensureFilenameExtension(requestedFilename, 'export.html');
        const downloadId = await queueGeneratedDownload(
            createTextDataUrl(htmlContent, 'text/html;charset=utf-8'),
            htmlFilename
        );
        return {
            status: 'ok',
            format,
            downloadId,
            filename: htmlFilename
        };
    }

    throw new Error(`Unsupported export format: ${format}`);
}

async function collectSavedNoteExportsFromNotebook(request) {
    const noteIndices = Array.isArray(request.noteIndices)
        ? request.noteIndices.filter((value) => Number.isInteger(value) && value >= 0)
        : [];
    const sourceUrl = String(request.sourceUrl || '').trim();

    if (!sourceUrl) {
        throw new Error('A NotebookLM source URL is required.');
    }

    if (noteIndices.length === 0) {
        throw new Error('No saved notes were selected.');
    }

    let hiddenTabId = null;
    try {
        const tab = await chrome.tabs.create({
            url: buildHiddenNotebookUrl(sourceUrl),
            active: false
        });
        hiddenTabId = tab.id;

        const ready = await waitForTabSignal(hiddenTabId, 'isSavedNoteExportReady', true, 60000, 500);
        if (!ready) {
            throw new Error('NotebookLM did not finish loading the saved notes view in time.');
        }

        const collectedNotes = [];
        for (const noteIndex of noteIndices) {
            const opened = await sendMessageToTab(hiddenTabId, {
                action: 'openSavedStudioNoteByIndex',
                noteIndex
            });

            if (!opened) {
                continue;
            }

            const editorReady = await waitForTabSignal(hiddenTabId, 'isSavedStudioNoteEditorReady', true, 20000, 200);
            if (!editorReady) {
                await sendMessageToTab(hiddenTabId, { action: 'returnToSavedStudioLibrary' }).catch(() => false);
                continue;
            }

            const notePayload = await sendMessageToTab(hiddenTabId, {
                action: 'extractSavedStudioNoteExportData'
            });

            if (notePayload?.html) {
                collectedNotes.push(notePayload);
            }

            await sendMessageToTab(hiddenTabId, { action: 'returnToSavedStudioLibrary' }).catch(() => false);
            await delay(300);
        }

        return {
            status: 'ok',
            notes: collectedNotes
        };
    } finally {
        if (hiddenTabId !== null) {
            await chrome.tabs.remove(hiddenTabId).catch(() => { });
        }
    }
}

async function renderHtmlDocumentToPdfBuffer(htmlContent) {
    let hiddenTabId = null;
    try {
        const tab = await chrome.tabs.create({ url: HIDDEN_EXPORT_PAGE_URL, active: false });
        hiddenTabId = tab.id;

        const debuggerTarget = { tabId: hiddenTabId };
        await attachDebugger(debuggerTarget);

        try {
            await sendDebuggerCommand(debuggerTarget, 'Page.enable');
            await sendDebuggerCommand(debuggerTarget, 'Runtime.enable');
            await sendDebuggerCommand(debuggerTarget, 'Page.navigate', { url: HIDDEN_EXPORT_PAGE_URL });
            await delay(300);

            const frameTree = await sendDebuggerCommand(debuggerTarget, 'Page.getFrameTree');
            await sendDebuggerCommand(debuggerTarget, 'Page.setDocumentContent', {
                frameId: frameTree.frameTree.frame.id,
                html: htmlContent
            });

            const pdfResult = await sendDebuggerCommand(debuggerTarget, 'Page.printToPDF', {
                printBackground: true,
                displayHeaderFooter: false,
                paperWidth: 8.27,
                paperHeight: 11.69,
                marginTop: 0.4,
                marginBottom: 0.4,
                marginLeft: 0.4,
                marginRight: 0.4,
                scale: 1
            });

            return decodeBase64Pdf(pdfResult.data);
        } finally {
            await detachDebugger(debuggerTarget);
        }
    } finally {
        if (hiddenTabId !== null) {
            await chrome.tabs.remove(hiddenTabId).catch(() => { });
        }
    }
}

function buildWordCompatibleHtmlDocument(htmlContent) {
    const normalizedHtml = String(htmlContent || '').trim();
    if (!normalizedHtml) {
        return '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body></body></html>';
    }

    if (!normalizedHtml.includes('<html')) {
        return [
            '<!DOCTYPE html>',
            '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">',
            '<head><meta charset="utf-8"></head>',
            `<body>${normalizedHtml}</body>`,
            '</html>'
        ].join('');
    }

    return normalizedHtml.replace(
        /<html([^>]*)>/i,
        '<html$1 xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">'
    );
}

function createTextDataUrl(content, mimeType) {
    return `data:${mimeType},${encodeURIComponent(content)}`;
}

function arrayBufferToDataUrl(arrayBuffer, mimeType) {
    const bytes = new Uint8Array(arrayBuffer);
    let binary = '';
    for (let index = 0; index < bytes.byteLength; index += 1) {
        binary += String.fromCharCode(bytes[index]);
    }
    return `data:${mimeType};base64,${btoa(binary)}`;
}

function decodeBase64Pdf(base64Data) {
    const decodedString = atob(base64Data);
    const bytes = new Uint8Array(decodedString.length);
    for (let index = 0; index < decodedString.length; index += 1) {
        bytes[index] = decodedString.charCodeAt(index);
    }
    return bytes.buffer;
}

async function attachDebugger(target) {
    await new Promise((resolve, reject) => {
        chrome.debugger.attach(target, DEBUGGER_PROTOCOL_VERSION, () => {
            if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
                return;
            }
            resolve();
        });
    });
}

async function detachDebugger(target) {
    await new Promise((resolve) => {
        chrome.debugger.detach(target, () => resolve());
    });
}

async function sendDebuggerCommand(target, method, params = {}) {
    return new Promise((resolve, reject) => {
        chrome.debugger.sendCommand(target, method, params, (response) => {
            if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
                return;
            }
            resolve(response);
        });
    });
}

async function queueGeneratedDownload(downloadUrl, filename) {
    const safeFilename = sanitizeDownloadPath(filename || 'NotebookLM/generated-file.txt');
    queuedGeneratedFilenames.push(safeFilename);

    return new Promise((resolve, reject) => {
        chrome.downloads.download(
            {
                url: downloadUrl,
                filename: safeFilename,
                conflictAction: 'uniquify',
                saveAs: false
            },
            (downloadId) => {
                if (chrome.runtime.lastError) {
                    removeQueuedGeneratedFilename(safeFilename);
                    reject(new Error(chrome.runtime.lastError.message));
                    return;
                }
                resolve(downloadId);
            }
        );
    });
}

async function getDownloadMetadata(downloadId) {
    const safeDownloadId = normalizeDownloadId(downloadId);
    const [downloadItem] = await searchDownloadsById(safeDownloadId);
    if (!downloadItem) {
        throw new Error('The generated file could not be found.');
    }

    return {
        status: 'ok',
        downloadId: downloadItem.id,
        filename: downloadItem.filename || '',
        state: downloadItem.state || '',
        exists: downloadItem.exists !== false,
        fileUrl: buildFileUrlFromPath(downloadItem.filename || '')
    };
}

async function openDownloadFile(downloadId) {
    const safeDownloadId = normalizeDownloadId(downloadId);
    return invokeDownloadsUiAction('open', safeDownloadId);
}

async function showDownloadFile(downloadId) {
    const safeDownloadId = normalizeDownloadId(downloadId);
    return invokeDownloadsUiAction('show', safeDownloadId);
}

async function openUrlInTab(url) {
    const safeUrl = String(url || '').trim();
    if (!safeUrl) {
        throw new Error('No URL was provided.');
    }

    await new Promise((resolve, reject) => {
        chrome.tabs.create({ url: safeUrl, active: true }, (tab) => {
            if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
                return;
            }
            resolve(tab);
        });
    });

    return { status: 'ok', url: safeUrl };
}

async function invokeDownloadsUiAction(actionName, downloadId) {
    const action = chrome.downloads?.[actionName];
    if (typeof action !== 'function') {
        throw new Error(`Downloads API action "${actionName}" is not available.`);
    }

    try {
        const result = action.call(chrome.downloads, downloadId);
        if (result && typeof result.then === 'function') {
            await result;
        }
    } catch (error) {
        throw new Error(error?.message || `The download action "${actionName}" could not be completed.`);
    }

    return { status: 'ok' };
}

function normalizeDownloadId(downloadId) {
    const safeDownloadId = Number.parseInt(downloadId, 10);
    if (!Number.isInteger(safeDownloadId) || safeDownloadId <= 0) {
        throw new Error('Invalid download identifier.');
    }
    return safeDownloadId;
}

async function searchDownloadsById(downloadId) {
    return searchDownloads({ id: downloadId });
}

async function searchDownloads(query = {}) {
    return new Promise((resolve, reject) => {
        chrome.downloads.search(query, (results) => {
            if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
                return;
            }
            resolve(Array.isArray(results) ? results : []);
        });
    });
}

async function findExistingDownloadForArtifact(request) {
    const folder = sanitizeDownloadPath(request.folder || '');
    const type = sanitizePathSegment(request.type || '');
    const title = sanitizePathSegment(request.title || '');
    if (!folder || !type || !title) {
        return { status: 'missing' };
    }

    const escapedFolder = folder
        .split('/')
        .filter(Boolean)
        .map((segment) => escapeRegex(segment))
        .join('[\\\\/]');
    const escapedType = escapeRegex(type);
    const escapedTitle = escapeRegex(title);
    const filenameRegex = `[\\\\/]${escapedFolder}[\\\\/]${escapedType}[\\\\/]${escapedTitle}( \\(\\d+\\))?\\.[^\\\\/.]+$`;

    const results = await searchDownloads({
        state: 'complete',
        exists: true,
        filenameRegex,
        orderBy: ['-startTime'],
        limit: 20
    });

    const match = results.find((item) => String(item?.filename || '').trim());
    if (!match?.filename) {
        return { status: 'missing' };
    }

    return {
        status: 'found',
        downloadId: match.id || null,
        filename: buildRelativeDownloadFilename(match.filename, folder),
        absoluteFilename: match.filename
    };
}

function buildFileUrlFromPath(filename) {
    const normalizedPath = String(filename || '').trim();
    if (!normalizedPath) return '';

    let slashPath = normalizedPath.replace(/\\/g, '/');
    if (/^[A-Za-z]:\//.test(slashPath)) {
        slashPath = `/${slashPath}`;
    }

    return encodeURI(`file://${slashPath}`);
}

function buildRelativeDownloadFilename(absoluteFilename, folder) {
    const normalizedAbsolute = String(absoluteFilename || '').replace(/\\/g, '/');
    const normalizedFolder = sanitizeDownloadPath(folder || '');
    if (!normalizedAbsolute || !normalizedFolder) return '';

    const marker = `/${normalizedFolder.toLowerCase()}/`;
    const matchIndex = normalizedAbsolute.toLowerCase().lastIndexOf(marker);
    if (matchIndex >= 0) {
        return normalizedAbsolute.slice(matchIndex + 1);
    }

    return '';
}

function removeQueuedGeneratedFilename(filename) {
    const index = queuedGeneratedFilenames.lastIndexOf(filename);
    if (index >= 0) {
        queuedGeneratedFilenames.splice(index, 1);
    }
}

async function waitForTabSignal(tabId, action, expectedValue, timeoutMs, intervalMs) {
    const startedAt = Date.now();
    while (Date.now() - startedAt < timeoutMs) {
        const response = await sendMessageToTab(tabId, { action }).catch(() => undefined);
        if (response === expectedValue) {
            return true;
        }
        await delay(intervalMs);
    }
    return false;
}

async function sendMessageToTab(tabId, message) {
    return chrome.tabs.sendMessage(tabId, message);
}

function buildHiddenNotebookUrl(sourceUrl) {
    const cleanUrl = sourceUrl.split('#')[0];
    return `${cleanUrl}#nblm-hidden-export=1`;
}

function isExtensionGeneratedDataDownload(downloadItem) {
    const url = String(downloadItem?.url || '');
    const ownerExtensionId = downloadItem?.byExtensionId || '';
    return url.startsWith('data:') && (!ownerExtensionId || ownerExtensionId === chrome.runtime.id);
}

function ensureFilenameExtension(targetFilename, sourceFilename) {
    const cleanTargetFilename = sanitizeDownloadPath(targetFilename);
    if (!cleanTargetFilename) {
        const extension = getFilenameExtension(sourceFilename);
        return `NotebookLM/generated-file.${extension}`;
    }

    const lastSegment = cleanTargetFilename.split('/').pop() || '';
    if (lastSegment.includes('.')) {
        return cleanTargetFilename;
    }

    const extension = getFilenameExtension(sourceFilename);
    return `${cleanTargetFilename}.${extension}`;
}

function getFilenameExtension(filename) {
    const cleanName = String(filename || '').split('?')[0].split('#')[0];
    const lastDotIndex = cleanName.lastIndexOf('.');
    if (lastDotIndex === -1 || lastDotIndex === cleanName.length - 1) {
        return 'bin';
    }
    return sanitizePathSegment(cleanName.slice(lastDotIndex + 1)).toLowerCase() || 'bin';
}

function sanitizeDownloadPath(pathValue) {
    return String(pathValue || '')
        .split(/[\\/]+/)
        .map((segment) => sanitizePathSegment(segment))
        .filter(Boolean)
        .join('/');
}

function sanitizePathSegment(value) {
    return String(value || '')
        .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '-')
        .trim();
}

function escapeRegex(value) {
    return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function delay(timeoutMs) {
    return new Promise((resolve) => setTimeout(resolve, timeoutMs));
}
