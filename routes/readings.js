const express = require('express');
const { stations, readings, newReadingId } = require('../data/store');
const { validateReading } = require('../middleware/validate');
const router = express.Router();

const PAGE_SIZE = 10;
const SORTS = {
  recordedAt: (r) => new Date(r.recordedAt).getTime(),
  station: (r) => r.station.name.toLowerCase(),
  temperature: (r) => r.temperature,
  humidity: (r) => r.humidity,
  pressure: (r) => r.pressure,
  windSpeed: (r) => r.windSpeed
};

function readParams(req) {
  const sortKey = String(req.query.sort || '');
  return {
    station: Number(req.query.station) || null,
    sort: Object.prototype.hasOwnProperty.call(SORTS, sortKey) ? sortKey : 'recordedAt',
    dir: req.query.dir === 'asc' ? 'asc' : 'desc',
    page: Math.max(1, parseInt(req.query.page, 10) || 1)
  };
}

function getRows({ station, sort, dir }) {
  const key = SORTS[sort];
  const sign = dir === 'asc' ? 1 : -1;
  return readings
    .filter((r) => !station || r.stationId === station)
    .map((r) => ({ ...r, station: stations.find((s) => s.id === r.stationId) }))
    .sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0) * sign);
}

// Only allow redirects back to a path on this site.
function safeReturn(value) {
  const ok = typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') && !value.includes('\\');
  return ok ? value : '/readings';
}
const withMsg = (url, msg) => `${url}${url.includes('?') ? '&' : '?'}msg=${msg}`;

router.get('/', (req, res) => {
  const p = readParams(req);
  const rows = getRows(p);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(p.page, pages);

  const link = (o = {}) => {
    const merged = { station: p.station || '', sort: p.sort, dir: p.dir, page, ...o };
    const qs = new URLSearchParams();
    Object.entries(merged).forEach(([k, v]) => { if (v !== '' && v != null) qs.set(k, v); });
    return `/readings?${qs.toString()}`;
  };

  res.render('readings', {
    title: 'Readings',
    list: rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    stations, filter: p.station, sort: p.sort, dir: p.dir,
    page, pages, total: rows.length, pageSize: PAGE_SIZE, link,
    returnTo: link()
  });
});

// CSV download of the current filter (opens in Excel / Google Sheets)
router.get('/export.csv', (req, res) => {
  const rows = getRows(readParams(req));
  const lines = ['recorded_at,station,temperature_c,humidity_pct,pressure_hpa,wind_kmh'];
  rows.forEach((r) => {
    lines.push([r.recordedAt, `"${r.station.name.replace(/"/g, '""')}"`, r.temperature, r.humidity, r.pressure, r.windSpeed].join(','));
  });
  res.set('Content-Type', 'text/csv; charset=utf-8');
  res.set('Content-Disposition', 'attachment; filename="weather-readings.csv"');
  res.send(lines.join('\n'));
});

router.get('/new', (req, res) => {
  res.render('reading-form', {
    title: 'Log a reading', errors: {}, values: { stationId: req.query.station || '' }, stations
  });
});

router.post('/', validateReading, (req, res) => {
  readings.push({ id: newReadingId(), ...req.valid, recordedAt: new Date().toISOString() });
  res.redirect(`/stations/${req.valid.stationId}?msg=reading-added`);
});

router.post('/:id/delete', (req, res, next) => {
  const index = readings.findIndex((r) => r.id === Number(req.params.id));
  if (index === -1) {
    const err = new Error('Reading not found');
    err.status = 404;
    return next(err);
  }
  readings.splice(index, 1);
  res.redirect(withMsg(safeReturn(req.body.returnTo), 'reading-deleted'));
});

module.exports = router;