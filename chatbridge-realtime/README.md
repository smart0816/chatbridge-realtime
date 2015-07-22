# ChatBridge Realtime

A modern, real-time chat platform built with Node.js, Express, and Socket.io. Connect with people instantly across multiple chat rooms with a sleek, responsive interface.

## Features

### Core Functionality
- 💬 **Real-time Messaging**: Instant message delivery using WebSockets
- 🏠 **Multiple Rooms**: Join different themed chat rooms
- 👥 **User Management**: See who's online and active
- 📱 **Responsive Design**: Works perfectly on all devices
- 🔒 **Private Messages**: Send direct messages to other users

### Advanced Features
- ⌨️ **Typing Indicators**: See when someone is typing
- 🔄 **Room Switching**: Seamlessly move between chat rooms
- 📝 **Message History**: Persistent chat history during session
- 🎨 **Modern UI**: Clean, professional interface
- 🔔 **System Notifications**: Join/leave notifications

## Technologies Used

### Backend
- **Node.js**: Server runtime environment
- **Express.js**: Web application framework
- **Socket.io**: Real-time bidirectional communication
- **Moment.js**: Date and time formatting

### Frontend
- **HTML5**: Semantic markup structure
- **CSS3**: Modern styling with Flexbox and Grid
- **Vanilla JavaScript**: Client-side functionality
- **Socket.io Client**: Real-time communication
- **Font Awesome**: Professional icons

## Getting Started

### Prerequisites
- Node.js (v0.12.0 or higher)
- npm (Node Package Manager)
- Modern web browser with WebSocket support

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd chatbridge-realtime
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Development Mode

For development with auto-restart:
```bash
npm run dev
```

## Usage

### Getting Started
1. **Enter Username**: Choose a unique username
2. **Select Room**: Pick from available chat rooms
3. **Join Chat**: Click "Join Chat" to enter
4. **Start Chatting**: Type messages and press Enter

### Chat Rooms
- **General**: Main discussion room
- **Technology**: Tech-focused conversations
- **Random**: Casual, off-topic discussions
- **Gaming**: Gaming-related chat

### Features Guide
- **Send Messages**: Type and press Enter or click send button
- **Switch Rooms**: Click room names in the sidebar
- **Private Messages**: Click on usernames to send private messages
- **View Users**: See online users in the sidebar
- **Typing Indicators**: Others see when you're typing

## Architecture

### Server Structure
```
server.js           # Main server file with Socket.io logic
├── Express setup   # Static file serving
├── Socket events   # Real-time communication handling
└── Room management # User and room state management
```

### Client Structure
```
public/
├── index.html      # Main HTML structure
├── styles.css      # CSS styling and responsive design
└── script.js       # Client-side JavaScript and Socket.io
```

### Socket Events

**Client to Server:**
- `join` - User joins a room
- `chatMessage` - Send a chat message
- `typing` - Typing indicator
- `switchRoom` - Change chat rooms
- `privateMessage` - Send private message

**Server to Client:**
- `message` - Receive chat message
- `userJoined` - User joined notification
- `userLeft` - User left notification
- `roomUsers` - Updated user list
- `userTyping` - Typing indicator
- `privateMessage` - Receive private message

## Customization

### Adding New Rooms
1. Update the room list in `index.html`
2. Add corresponding room handling in `server.js`
3. Style new rooms in `styles.css`

### Styling
- Modify `public/styles.css` for visual changes
- Update color scheme by changing CSS variables
- Customize responsive breakpoints

### Features
- Add emoji support in message handling
- Implement file sharing capabilities
- Add user authentication system
- Create admin moderation tools

## Browser Support

- Chrome 50+
- Firefox 45+
- Safari 10+
- Edge 12+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Deployment

### Environment Variables
```bash
PORT=3000  # Server port (default: 3000)
```

### Production Deployment
1. Set NODE_ENV to production
2. Configure reverse proxy (nginx)
3. Use process manager (PM2)
4. Set up SSL certificate

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this code for your own projects!

---

*Built with ❤️ for real-time communication*
