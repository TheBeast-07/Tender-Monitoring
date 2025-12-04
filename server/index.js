const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const dotenv = require('dotenv');
const { initDatabase } = require('./database');
const tenderRoutes = require('./routes/tenders');
const notificationRoutes = require('./routes/notifications');
const { startScraper } = require('./services/scraper');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Make io available to routes
app.set('io', io);

// Routes
app.use('/api/tenders', tenderRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/debug', require('./routes/debug'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'PPRA Tender Monitor API is running' });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Initialize database and start server
initDatabase().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`API available at http://localhost:${PORT}/api`);
    
    // Start the scraper service
    startScraper(io);
  });
}).catch((error) => {
  console.error('Failed to initialize database:', error);
  process.exit(1);
});

module.exports = { app, io };

