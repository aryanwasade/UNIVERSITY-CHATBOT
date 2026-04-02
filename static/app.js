document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatWindow = document.getElementById('chat-window');
    const typingIndicator = document.getElementById('typing-indicator');

    function formatTime(date) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function scrollToBottom() {
        chatWindow.scrollTo({
            top: chatWindow.scrollHeight,
            behavior: 'smooth'
        });
    }

    function appendUserMessage(message) {
        const time = formatTime(new Date());
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message user-message';
        msgDiv.innerHTML = `
            <div class="message-wrapper">
                <div class="message-content">${escapeHTML(message)}</div>
                <div class="message-meta">
                    <span class="message-time">${time}</span>
                </div>
            </div>
        `;
        chatWindow.appendChild(msgDiv);
        scrollToBottom();
    }

    function appendBotMessage(response, category) {
        const time = formatTime(new Date());
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message bot-message';
        
        let categoryHtml = `<span class="message-category">${category}</span>`;
        if(category === "Unknown") {
            categoryHtml = `<span class="message-category category-unknown"><i class="fas fa-exclamation-circle"></i> Uncategorized</span>`;
        }

        msgDiv.innerHTML = `
            <div class="avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="message-wrapper">
                <div class="message-content">${response}</div>
                <div class="message-meta">
                    ${categoryHtml}
                    <span class="message-time">${time}</span>
                </div>
            </div>
        `;
        chatWindow.appendChild(msgDiv);
        scrollToBottom();
    }

    // Helper to escape HTML and prevent XSS
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag])
        );
    }

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const message = userInput.value.trim();
        if (!message) return;

        // 1. Show user message
        appendUserMessage(message);
        userInput.value = '';
        
        // 2. Show typing indicator
        typingIndicator.classList.remove('hidden');
        chatWindow.appendChild(typingIndicator); // Move to bottom
        scrollToBottom();

        try {
            // 3. Send request to Flask API
            const response = await fetch('/api/message', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ message: message })
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();
            
            // Artificial delay to make feeling of typing realistically
            setTimeout(() => {
                typingIndicator.classList.add('hidden');
                appendBotMessage(data.response, data.category);
            }, 500 + Math.random() * 500);

        } catch (error) {
            console.error('Error:', error);
            typingIndicator.classList.add('hidden');
            appendBotMessage("Sorry, I'm having trouble connecting to the server. Please try again later.", "Unknown");
        }
    });

    // Initial greeting delay effect
    setTimeout(scrollToBottom, 100);
});
