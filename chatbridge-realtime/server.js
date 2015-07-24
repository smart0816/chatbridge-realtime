const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const moment = require('moment');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;

// Store connected users and chat rooms
const users = new Map();
const rooms = new Map();

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log('New user connected:', socket.id);

    // Handle user joining
    socket.on('join', (userData) => {
        const user = {
            id: socket.id,
            username: userData.username,
            room: userData.room || 'general',
            joinedAt: moment().format('YYYY-MM-DD HH:mm:ss')
        };

        users.set(socket.id, user);
        socket.join(user.room);

        // Add user to room
        if (!rooms.has(user.room)) {
            rooms.set(user.room, new Set());
        }
        rooms.get(user.room).add(socket.id);

        // Notify user joined
        socket.to(user.room).emit('userJoined', {
            username: user.username,
            message: `${user.username} joined the chat`,
            timestamp: moment().format('HH:mm')
        });

        // Send current room users to the new user
        const roomUsers = Array.from(rooms.get(user.room) || [])
            .map(id => users.get(id))
            .filter(u => u)
            .map(u => ({ username: u.username, id: u.id }));

        socket.emit('roomUsers', roomUsers);
        socket.emit('joinedRoom', { room: user.room });

        console.log(`${user.username} joined room: ${user.room}`);
    });

    // Handle chat messages
    socket.on('chatMessage', (messageData) => {
        const user = users.get(socket.id);
        if (!user) return;

        const message = {
            id: Date.now(),
            username: user.username,
            message: messageData.message,
            timestamp: moment().format('HH:mm'),
            room: user.room
        };

        // Broadcast message to room
        io.to(user.room).emit('message', message);
        console.log(`Message in ${user.room}: ${user.username}: ${message.message}`);
    });

    // Handle typing indicators
    socket.on('typing', (data) => {
        const user = users.get(socket.id);
        if (!user) return;

        socket.to(user.room).emit('userTyping', {
            username: user.username,
            isTyping: data.isTyping
        });
    });

    // Handle room switching
    socket.on('switchRoom', (newRoom) => {
        const user = users.get(socket.id);
        if (!user) return;

        const oldRoom = user.room;

        // Leave old room
        socket.leave(oldRoom);
        if (rooms.has(oldRoom)) {
            rooms.get(oldRoom).delete(socket.id);
            if (rooms.get(oldRoom).size === 0) {
                rooms.delete(oldRoom);
            }
        }

        // Join new room
        user.room = newRoom;
        socket.join(newRoom);
        if (!rooms.has(newRoom)) {
            rooms.set(newRoom, new Set());
        }
        rooms.get(newRoom).add(socket.id);

        // Notify rooms
        socket.to(oldRoom).emit('userLeft', {
            username: user.username,
            message: `${user.username} left the chat`
        });

        socket.to(newRoom).emit('userJoined', {
            username: user.username,
            message: `${user.username} joined the chat`
        });

        // Send updated user lists
        const newRoomUsers = Array.from(rooms.get(newRoom) || [])
            .map(id => users.get(id))
            .filter(u => u)
            .map(u => ({ username: u.username, id: u.id }));

        socket.emit('roomUsers', newRoomUsers);
        socket.emit('joinedRoom', { room: newRoom });

        console.log(`${user.username} switched from ${oldRoom} to ${newRoom}`);
    });

    // Handle private messages
    socket.on('privateMessage', (data) => {
        const sender = users.get(socket.id);
        if (!sender) return;

        const recipient = Array.from(users.values()).find(u => u.username === data.recipient);
        if (!recipient) {
            socket.emit('error', { message: 'User not found' });
            return;
        }

        const message = {
            id: Date.now(),
            from: sender.username,
            to: data.recipient,
            message: data.message,
            timestamp: moment().format('HH:mm'),
            isPrivate: true
        };

        // Send to recipient and sender
        io.to(recipient.id).emit('privateMessage', message);
        socket.emit('privateMessage', message);

        console.log(`Private message: ${sender.username} -> ${data.recipient}: ${data.message}`);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        const user = users.get(socket.id);
        if (user) {
            // Remove from room
            if (rooms.has(user.room)) {
                rooms.get(user.room).delete(socket.id);
                if (rooms.get(user.room).size === 0) {
                    rooms.delete(user.room);
                }
            }

            // Notify room
            socket.to(user.room).emit('userLeft', {
                username: user.username,
                message: `${user.username} left the chat`,
                timestamp: moment().format('HH:mm')
            });

            users.delete(socket.id);
            console.log(`${user.username} disconnected`);
        }
    });

    // Handle getting online users
    socket.on('getOnlineUsers', () => {
        const onlineUsers = Array.from(users.values()).map(u => ({
            username: u.username,
            room: u.room,
            joinedAt: u.joinedAt
        }));
        socket.emit('onlineUsers', onlineUsers);
    });
});

// Start server
server.listen(PORT, () => {
    console.log(`ChatBridge server running on port ${PORT}`);
    console.log(`Visit http://localhost:${PORT} to start chatting`);
});
// Performance monitoring
