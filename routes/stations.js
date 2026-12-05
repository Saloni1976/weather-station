const express = require('express');
const { stations, readings, newStationId } = require('../data/store');
const { validateStation } = require('../middleware/validate');
const w = require('../helpers/weather');
const router = express.Router();

// router.param runs for every route containing :id and loads the station once.
router.param('id', (req, res, next, id) => {
  const station = stations.find((s) => s.id === Number(id));
  if (!station) {
    const err = new Error('Station not found');
    err.status = 404;
    return next(err);
  }
  req.station = station;
  next();
});

router.get('/new', (req, res) => {
  res.render('station-form', { title: 'Add station', errors: {}, values: {}, editing: null });
});

router.post('/', validateStation, (req, res) => {
  stations.push({ id: newStationId(), ...req.valid });
  res.redirect('/?msg=station-added');
});

router.get('/:id/edit', (req, res) => {
  res.render('station-form', {
    title: 'Edit station', errors: {}, values: req.station, editing: req.station
  });
});

router.post('/:id/edit', validateStation, (req, res) => {
  Object.assign(req.station, req.valid);
  res.redirect(`/stations/${req.station.id}?msg=station-updated`);
});

router.post('/:id/delete', (req, res) => {
  for (let i = readings.length - 1; i >= 0; i--) {
    if (readings[i].stationId === req.station.id) readings.splice(i, 1);
  }
  stations.splice(stations.indexOf(req.station), 1);
  res.redirect('/?msg=station-deleted');
});

router.get('/:id', (req, res) => {
  const station = req.station;
  const list = readings.filter((r) => r.stationId === station.id).sort(w.byTimeDesc);
  const latest = list[0] || null;

  const recentAsc = list.slice(0, 24).reverse();
  const charts = list.length >= 2
    ? w.METRICS.map((m) => ({ key: m.key, label: m.label, svg: w.lineChart(recentAsc, m) }))
    : [];

  const summary = list.length
    ? w.METRICS.map((m) => ({ ...m, ...w.summarize(list, m.key) }))
    : [];

  res.render('station', {
    title: station.name,
    station, latest, charts, summary,
    total: list.length,
    recent: list.slice(0, 15),
    cond: latest ? w.describe(latest.temperature) : { label: 'No data', tone: 'none' },
    alerts: latest ? w.alertsFor(latest) : [],
    trend: w.trendOf(list)
  });
});

module.exports = router;