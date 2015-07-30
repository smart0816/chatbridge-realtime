// ChatBridge Real-time Chat Application
class ChatBridge {
    constructor() {
        this.socket = io();
        this.currentUser = null;
        this.currentRoom = 'general';
        this.typingTimer = null;
        this.isTyping = false;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupSocketListeners();
    }

    bindEvents() {
        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.joinChat();
        });

        // Message sending
        document.getElementById('sendButton').addEventListener('click', () => this.sendMessage());
        document.getElementById('messageInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            } else {
                this.handleTyping();
            }
        });

        // Room switching
        document.querySelectorAll('.room-item').forEach(item => {
            item.addEventListener('click', () => {
                const room = item.dataset.room;
                this.switchRoom(room);
            });
        });

        // UI controls
        document.getElementById('toggleUsers').addEventListener('click', () => this.toggleSidebar());
        document.getElementById('leaveChat').addEventListener('click', () => this.leaveChat());

        // Private message modal
        document.getElementById('closeModal').addEventListener('click', () => this.closePrivateModal());
        document.getElementById('cancelPrivateMessage').addEventListener('click', () => this.closePrivateModal());
        document.getElementById('sendPrivateMessage').addEventListener('click', () => this.sendPrivateMessage());
    }

    setupSocketListeners() {
        // Connection events
        this.socket.on('connect', () => {
            console.log('Connected to ChatBridge server');
        });

        this.socket.on('disconnect', () => {
            console.log('Disconnected from server');
            this.showSystemMessage('Disconnected from server. Trying to reconnect...');
        });

        // Chat events
        this.socket.on('message', (message) => {
            this.displayMessage(message);
        });

        this.socket.on('userJoined', (data) => {
            this.showSystemMessage(data.message);
        });

        this.socket.on('userLeft', (data) => {
            this.showSystemMessage(data.message);
        });

        this.socket.on('roomUsers', (users) => {
            this.updateUsersList(users);
        });

        this.socket.on('joinedRoom', (data) => {
            this.currentRoom = data.room;
            this.updateCurrentRoom();
            this.clearMessages();
        });

        // Typing indicators
        this.socket.on('userTyping', (data) => {
            this.showTypingIndicator(data);
        });

        // Private messages
        this.socket.on('privateMessage', (message) => {
            this.displayPrivateMessage(message);
        });

        // Error handling
        this.socket.on('error', (error) => {
            alert(error.message);
        });
    }

    joinChat() {
        const username = document.getElementById('usernameInput').value.trim();
        const room = document.getElementById('roomSelect').value;

        if (!username) {
            alert('Please enter a username');
            return;
        }

        this.currentUser = username;
        this.currentRoom = room;

        this.socket.emit('join', {
            username: username,
            room: room
        });

        // Switch to chat interface
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('chatInterface').style.display = 'flex';
        
        this.updateCurrentRoom();
        document.getElementById('messageInput').focus();
    }

    sendMessage() {
        const messageInput = document.getElementById('messageInput');
        const message = messageInput.value.trim();

        if (!message) return;

        this.socket.emit('chatMessage', {
            message: message
        });

        messageInput.value = '';
        this.stopTyping();
    }

    displayMessage(message) {
        const messagesContainer = document.getElementById('messagesContainer');
        const messageElement = document.createElement('div');
        
        const isOwnMessage = message.username === this.currentUser;
        messageElement.className = `message ${isOwnMessage ? 'own' : 'other'}`;

        messageElement.innerHTML = `
            <div class="message-header">
                <span class="message-username">${message.username}</span>
                <span class="message-time">${message.timestamp}</span>
            </div>
            <div class="message-content">${this.escapeHtml(message.message)}</div>
        `;

        messagesContainer.appendChild(messageElement);
        this.scrollToBottom();
    }

    displayPrivateMessage(message) {
        const messagesContainer = document.getElementById('messagesContainer');
        const messageElement = document.createElement('div');
        
        messageElement.className = 'message private';
        
        const isFromMe = message.from === this.currentUser;
        const displayName = isFromMe ? `To ${message.to}` : `From ${message.from}`;

        messageElement.innerHTML = `
            <div class="message-header">
                <span class="message-username">${displayName} (Private)</span>
                <span class="message-time">${message.timestamp}</span>
            </div>
            <div class="message-content">${this.escapeHtml(message.message)}</div>
        `;

        messagesContainer.appendChild(messageElement);
        this.scrollToBottom();
    }

    showSystemMessage(message) {
        const messagesContainer = document.getElementById('messagesContainer');
        const messageElement = document.createElement('div');
        
        messageElement.className = 'message system';
        messageElement.innerHTML = `<div class="message-content">${message}</div>`;

        messagesContainer.appendChild(messageElement);
        this.scrollToBottom();
    }

    switchRoom(newRoom) {
        if (newRoom === this.currentRoom) return;

        this.socket.emit('switchRoom', newRoom);
        
        // Update UI
        document.querySelectorAll('.room-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-room="${newRoom}"]`).classList.add('active');
    }

    updateCurrentRoom() {
        document.getElementById('currentRoom').textContent = this.currentRoom.charAt(0).toUpperCase() + this.currentRoom.slice(1);
    }

    updateUsersList(users) {
        const usersList = document.getElementById('usersList');
        
        if (users.length === 0) {
            usersList.innerHTML = '<div class="user-item">No users online</div>';
            return;
        }

        usersList.innerHTML = users.map(user => `
            <div class="user-item" onclick="chatBridge.openPrivateMessage('${user.username}')">
                <div class="user-status"></div>
                <span>${user.username}</span>
            </div>
        `).join('');
    }

    handleTyping() {
        if (!this.isTyping) {
            this.isTyping = true;
            this.socket.emit('typing', { isTyping: true });
        }

        clearTimeout(this.typingTimer);
        this.typingTimer = setTimeout(() => {
            this.stopTyping();
        }, 1000);
    }

    stopTyping() {
        if (this.isTyping) {
            this.isTyping = false;
            this.socket.emit('typing', { isTyping: false });
        }
        clearTimeout(this.typingTimer);
    }

    showTypingIndicator(data) {
        const typingIndicator = document.getElementById('typingIndicator');
        const typingText = document.getElementById('typingText');

        if (data.isTyping) {
            typingText.textContent = `${data.username} is typing...`;
            typingIndicator.style.display = 'block';
        } else {
            typingIndicator.style.display = 'none';
        }
    }

    openPrivateMessage(username) {
        if (username === this.currentUser) return;

        document.getElementById('privateRecipient').value = username;
        document.getElementById('privateMessage').value = '';
        document.getElementById('privateMessageModal').style.display = 'flex';
        document.getElementById('privateMessage').focus();
    }

    sendPrivateMessage() {
        const recipient = document.getElementById('privateRecipient').value;
        const message = document.getElementById('privateMessage').value.trim();

        if (!message) return;

        this.socket.emit('privateMessage', {
            recipient: recipient,
            message: message
        });

        this.closePrivateModal();
    }

    closePrivateModal() {
        document.getElementById('privateMessageModal').style.display = 'none';
    }

    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.toggle('show');
    }

    leaveChat() {
        if (confirm('Are you sure you want to leave the chat?')) {
            this.socket.disconnect();
            location.reload();
        }
    }

    clearMessages() {
        document.getElementById('messagesContainer').innerHTML = '';
    }

    scrollToBottom() {
        const messagesContainer = document.getElementById('messagesContainer');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize ChatBridge when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.chatBridge = new ChatBridge();
});
// User status indicators
