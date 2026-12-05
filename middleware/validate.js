// Server-side validation middleware. Each validator checks req.body and either
// attaches cleaned data to req.valid or re-renders the form with field errors.
const { stations } = require('../data/store');

const isBlank = (v) => v === undefined || v === null || String(v).trim() === '';

function numberInRange(value, label, min, max, errors, key) {
  if (isBlank(value)) { errors[key] = `${label} is required.`; return null; }
  const n = Number(value);
  if (Number.isNaN(n)) { errors[key] = `${label} must be a number.`; return null; }
  if (n < min || n > max) { errors[key] = `${label} must be between ${min} and ${max}.`; return null; }
  return n;
}

function validateStation(req, res, next) {
  const errors = {};
  const selfId = req.station ? req.station.id : null; // set by router.param when editing
  const name = String(req.body.name || '').trim();
  const city = String(req.body.city || '').trim();

  if (name.length < 3 || name.length > 50) errors.name = 'Station name must be 3–50 characters.';
  else if (stations.some((s) => s.id !== selfId && s.name.toLowerCase() === name.toLowerCase())) {
    errors.name = 'A station with this name already exists.';
  }

  if (city.length < 2 || city.length > 50) errors.city = 'City must be 2–50 characters.';

  const elevation = numberInRange(req.body.elevation, 'Elevation (m)', -400, 9000, errors, 'elevation');

  if (Object.keys(errors).length) {
    if (req.is('json')) return res.status(400).json({ errors });
    return res.status(400).render('station-form', {
      title: selfId ? 'Edit station' : 'Add station',
      errors, values: req.body, editing: req.station || null
    });
  }
  req.valid = { name, city, elevation };
  next();
}

function validateReading(req, res, next) {
  const errors = {};
  const stationId = Number(req.body.stationId);

  if (!stations.some((s) => s.id === stationId)) errors.stationId = 'Choose a valid station.';

  const temperature = numberInRange(req.body.temperature, 'Temperature (°C)', -90, 60, errors, 'temperature');
  const humidity = numberInRange(req.body.humidity, 'Humidity (%)', 0, 100, errors, 'humidity');
  const pressure = numberInRange(req.body.pressure, 'Pressure (hPa)', 870, 1085, errors, 'pressure');
  const windSpeed = numberInRange(req.body.windSpeed, 'Wind speed (km/h)', 0, 400, errors, 'windSpeed');

  if (Object.keys(errors).length) {
    if (req.is('json')) return res.status(400).json({ errors });
    return res.status(400).render('reading-form', {
      title: 'Log a reading', errors, values: req.body, stations
    });
  }
  req.valid = { stationId, temperature, humidity, pressure, windSpeed };
  next();
}

module.exports = { validateStation, validateReading };