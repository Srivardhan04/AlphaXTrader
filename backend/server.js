
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Database setup
const dbPath = path.join(__dirname, 'data', 'trading.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to connect to database:', err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Health check
app.get('/health', (req, res) => {
  db.get('SELECT 1', [], (err) => {
    if (err) {
      return res.status(500).json({ status: 'unhealthy', error: err.message });
    }
    res.json({ status: 'healthy', timestamp: new Date() });
  });
});

// Import routes
app.use('/api/trades', require('./routes/tradeRoutes'));
app.use('/api/prices', require('./routes/priceRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/algorithms', require('./routes/algorithmRoutes'));
app.use('/api/backtests', require('./routes/backtestRoutes'));

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;


      // Setup routes
