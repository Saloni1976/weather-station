const express = require('express');
const { stations, readings, newReadingId } = require('../data/store');
const { validateReading } = require('../middleware/validate');
const w = require('../helpers/weather');
const router = express.Router();

router.get('/summary', (req, res) => res.json(w.networkStats(stations, readings)));
router.get('/stations', (req, res) => res.json(stations));

router.get('/stations/:id/readings', (req, res, next) => {
  const station = stations.find((s) => s.id === Number(req.params.id));
  if (!station) {
    const err = new Error('Station not found');
    err.status = 404;
    return next(err);
  }
  res.json(readings.filter((r) => r.stationId === station.id).sort(w.byTimeDesc));
});

router.get('/readings', (req, res) => {
  const id = Number(req.query.station);
  res.json(id ? readings.filter((r) => r.stationId === id) : readings);
});

router.post('/readings', validateReading, (req, res) => {
  const reading = { id: newReadingId(), ...req.valid, recordedAt: new Date().toISOString() };
  readings.push(reading);
  res.status(201).json(reading);
});

router.delete('/readings/:id', (req, res, next) => {
  const index = readings.findIndex((r) => r.id === Number(req.params.id));
  if (index === -1) {
    const err = new Error('Reading not found');
    err.status = 404;
    return next(err);
  }
  readings.splice(index, 1);
  res.status(204).end();
});

module.exports = router;