const MESSAGE_TYPE_SCAN = 'SCAN_AND_COPY';

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === MESSAGE_TYPE_SCAN) {
        handleScanAndCopy(msg.data, sendResponse);
        return true; // Keep channel open for async response
    }
});

async function handleScanAndCopy(dataUrl, sendResponse) {
    try {
        // 1. Scan the QR Code
        const resultText = await scanQRCode(dataUrl);

        if (resultText) {
            // 2. If found, Copy to Clipboard immediately
            const textArea = document.getElementById('clipboard-area');
            if (!textArea) {
                throw new Error('Clipboard element not found.');
            }
            textArea.value = resultText;
            textArea.select();
            document.execCommand('copy'); // This works in offscreen docs

            sendResponse({ status: 'success', text: resultText });
        } else {
            sendResponse({ status: 'not-found' });
        }
    } catch (err) {
        sendResponse({ status: 'error', message: err.toString() });
    }
}

async function scanQRCode(dataUrl) {
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob);

    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext('2d');
    if (!context) {
        throw new Error('Canvas context unavailable.');
    }
    context.drawImage(bitmap, 0, 0);

    const imageData = context.getImageData(0, 0, bitmap.width, bitmap.height);
    const code = self.jsQR(imageData.data, imageData.width, imageData.height);

    return code ? code.data : null;
}