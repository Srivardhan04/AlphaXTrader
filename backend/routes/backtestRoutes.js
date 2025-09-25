const express = require('express');
const router = express.Router();
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, '../data/trading.db');
const db = new sqlite3.Database(dbPath);

// Get all backtest results
router.get('/', (req, res) => {
  db.all('SELECT * FROM backtest_results ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Create new backtest result
router.post('/', (req, res) => {
  const { algorithm_name, symbol, start_date, end_date, initial_capital, final_capital, total_return, sharpe_ratio, max_drawdown, total_trades, win_rate, parameters, created_at } = req.body;
  db.run('INSERT INTO backtest_results (algorithm_name, symbol, start_date, end_date, initial_capital, final_capital, total_return, sharpe_ratio, max_drawdown, total_trades, win_rate, parameters, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [algorithm_name, symbol, start_date, end_date, initial_capital, final_capital, total_return, sharpe_ratio, max_drawdown, total_trades, win_rate, parameters, created_at],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID });
    });
});

module.exports = router;
