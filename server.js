require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// Middleware
app.use(cors());
app.use(express.json({ limit: '20mb' })); // Increased for document uploads

// Load Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const rfqRoutes = require('./routes/rfq');
const chatRoutes = require('./routes/chat');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/rfqs', rfqRoutes);
app.use('/api/chat', chatRoutes);

// Socket.io integration
io.on('connection', (socket) => {
  console.log('User connected to socket:', socket.id);
  
  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined room`);
  });

  socket.on('send_message', (data) => {
    // data: { sender_id, receiver_id, message }
    io.to(data.receiver_id).emit('receive_message', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected', socket.id);
  });
});

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'API is running' });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/genuinetrade';

mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('✅ Connected to MongoDB');
    server.listen(PORT, () => {
      console.log(`🚀 Server + WebSockets running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Database connection error (Mongoose):', err.message);
    process.exit(1); // Real backend should crash if DB dies since we said "NO Fake Data"
  });
