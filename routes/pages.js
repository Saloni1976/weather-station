const express = require('express');
const { stations, readings } = require('../data/store');
const w = require('../helpers/weather');
const router = express.Router();

// Dashboard: latest reading, trend and sparkline per station, with optional search (?q=)
router.get('/', (req, res) => {
  const q = String(req.query.q || '').trim();
  const needle = q.toLowerCase();

  const cards = stations
    .filter((s) => !needle || s.name.toLowerCase().includes(needle) || s.city.toLowerCase().includes(needle))
    .map((station) => {
      const list = readings.filter((r) => r.stationId === station.id).sort(w.byTimeDesc);
      const latest = list[0] || null;
      return {
        station,
        latest,
        cond: latest ? w.describe(latest.temperature) : { label: 'No data', tone: 'none' },
        alerts: latest ? w.alertsFor(latest) : [],
        trend: w.trendOf(list),
        spark: w.sparkline(list.slice(0, 12).reverse().map((r) => r.temperature))
      };
    });

  res.render('index', { title: 'Dashboard', cards, q, stats: w.networkStats(stations, readings) });
});

router.get('/about', (req, res) => res.render('about', { title: 'About' }));

// Deliberate route to demonstrate error handling (visit /crash)
router.get('/crash', (req, res, next) => next(new Error('Demo crash')));

module.exports = router;