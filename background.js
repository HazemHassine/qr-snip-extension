const ICON_URL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+P+/HgAFhAJ/wlseKgAAAABJRU5ErkJggg==';
const OFFSCREEN_URL = 'offscreen.html';
const COMMAND_SCAN = 'scan-qr';
const MESSAGE_TYPE_SCAN = 'SCAN_AND_COPY';
const RETRY_DELAY_MS = 200;
const MAX_RETRIES = 10;

// --- Offscreen Management ---
let creatingOffscreen;
async function ensureOffscreenDocument(path) {
    const existingContexts = await chrome.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'] });
    if (existingContexts.length > 0) return;

    if (creatingOffscreen) {
        await creatingOffscreen;
        return;
    }

    creatingOffscreen = chrome.offscreen.createDocument({
        url: path,
        reasons: ['BLOBS', 'CLIPBOARD'], // Added CLIPBOARD reason
        justification: 'Parse QR code and copy result to clipboard',
    });

    try {
        await creatingOffscreen;
    } catch (err) {
        if (!err.message.startsWith('Only a single offscreen')) throw err;
    }
    creatingOffscreen = null;
}

// --- Robust Message Sender ---
async function sendMessageUntilResponse(message, maxRetries = MAX_RETRIES) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await chrome.runtime.sendMessage(message);
        } catch (e) {
            if (e.message && e.message.includes('Receiving end does not exist')) {
                await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
            } else {
                throw e;
            }
        }
    }
    throw new Error("Offscreen document failed to respond.");
}

// --- Notification Helper ---
function notify(title, message) {
    chrome.notifications.create({
        type: 'basic',
        iconUrl: ICON_URL,
        title: title,
        message: message,
        priority: 2
    });
}

// --- Main Listener ---
chrome.commands.onCommand.addListener(async (command) => {
    if (command === COMMAND_SCAN) {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (!tab || !tab.windowId) {
                notify('QR Scanner', 'No active tab found.');
                return;
            }

            // 1. Capture
            const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'png' });

            // 2. Setup Offscreen
            await ensureOffscreenDocument(OFFSCREEN_URL);

            // 3. Send SCAN_AND_COPY command
            // We delegate the copying to the offscreen doc entirely
            const response = await sendMessageUntilResponse({
                type: MESSAGE_TYPE_SCAN,
                data: dataUrl
            });

            // 4. Notify User
            if (response.status === 'success') {
                notify('QR Copied!', response.text);
            } else if (response.status === 'not-found') {
                notify('QR Scanner', 'No QR code found.');
            } else {
                console.error(response.message);
                notify('Error', 'Scan error occurred.');
            }

        } catch (err) {
            console.error("Extension Error:", err);
            notify('Error', 'Failed to operate. Check console.');
        }
    }
});