document.addEventListener('DOMContentLoaded', () => {
    const widget = document.getElementById('ai-chat-widget');
    if (!widget) {
        return;
    }

    const toggleButton = document.getElementById('ai-chat-toggle');
    const closeButton = document.getElementById('ai-chat-close');
    const panel = document.getElementById('ai-chat-panel');
    const inputStr = document.getElementById('chat-input');
    const chatBox = document.getElementById('chat-box');
    const sendButton = document.getElementById('chat-send-btn');

    if (!toggleButton || !panel || !inputStr || !chatBox || !sendButton) {
        return;
    }

    const setPanelOpen = (isOpen) => {
        panel.style.display = isOpen ? 'block' : 'none';
        toggleButton.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        if (isOpen) {
            inputStr.focus();
        }
    };

    toggleButton.addEventListener('click', () => {
        const isOpen = panel.style.display === 'block';
        setPanelOpen(!isOpen);
    });

    if (closeButton) {
        closeButton.addEventListener('click', () => {
            setPanelOpen(false);
            toggleButton.focus();
        });
    }

    const escapeHtml = (value) => {
        return String(value)
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#39;');
    };

    async function sendToAi() {
        const question = inputStr.value.trim();
        if (!question) return;

        chatBox.innerHTML += `<div style="background: #2563eb; color: white; padding: 10px; border-radius: 10px; align-self: flex-end; max-width: 80%;">${escapeHtml(question)}</div>`;
        inputStr.value = '';

        const typingId = `typing-${Date.now()}`;
        chatBox.innerHTML += `<div id="${typingId}" style="color: #64748b; font-size: 12px; align-self: flex-start; margin-left: 5px;">🤖 Đang tìm kiếm trong kho...</div>`;
        chatBox.scrollTop = chatBox.scrollHeight;

        try {
            const response = await fetch('/api/AiChat/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question })
            });

            const result = await response.json();
            document.getElementById(typingId)?.remove();

            let aiReplyHTML = `<div style="background: #e2e8f0; padding: 10px; border-radius: 10px; align-self: flex-start; max-width: 90%;">`;
            aiReplyHTML += `<p style="margin: 0 0 10px 0; font-weight: bold;">${escapeHtml(result.message || 'Đã tìm thấy kết quả phù hợp.')}</p>`;

            if (Array.isArray(result.products) && result.products.length > 0) {
                result.products.forEach(product => {
                    const imageSrc = product.image || 'https://via.placeholder.com/50';
                    const details = [];
                    if (product.code) details.push(`Code: ${escapeHtml(product.code)}`);
                    if (product.category) details.push(`Category: ${escapeHtml(product.category)}`);
                    if (typeof product.stock !== 'undefined') details.push(`Stock: ${escapeHtml(product.stock)}`);
                    if (product.sku) details.push(`SKU: ${escapeHtml(product.sku)}`);
                    if (typeof product.qty !== 'undefined') details.push(`Qty: ${escapeHtml(product.qty)}`);
                    if (product.status) details.push(`Status: ${escapeHtml(product.status)}`);
                    aiReplyHTML += `
                        <div style="background: white; border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px; margin-bottom: 8px; display: flex; align-items: center; gap: 10px;">
                            <img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(product.name || '')}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;">
                            <div>
                                <p style="margin: 0; font-size: 13px; font-weight: bold;">${escapeHtml(product.name || '')}</p>
                                <p style="margin: 0; font-size: 12px; color: #dc2626; font-weight: bold;">$${escapeHtml(Number(product.price || 0).toFixed(2))}</p>
                                ${details.length ? `<p style="margin: 4px 0 0; font-size: 11px; color: #64748b;">${details.join(' | ')}</p>` : ''}
                            </div>
                        </div>`;
                });
            }

            aiReplyHTML += `</div>`;
            chatBox.innerHTML += aiReplyHTML;
            chatBox.scrollTop = chatBox.scrollHeight;
        } catch {
            document.getElementById(typingId)?.remove();
            chatBox.innerHTML += `<div style="background: #fee2e2; color: #dc2626; padding: 10px; border-radius: 10px; align-self: flex-start; font-size: 13px;">Lỗi kết nối máy chủ!</div>`;
        }
    }

    sendButton.addEventListener('click', sendToAi);
    inputStr.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            sendToAi();
        }
    });
});