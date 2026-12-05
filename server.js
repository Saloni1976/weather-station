const path = require('path');
const express = require('express');

const logger = require('./middleware/logger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { fmtTime } = require('./helpers/weather');
const pageRoutes = require('./routes/pages');
const stationRoutes = require('./routes/stations');
const readingRoutes = require('./routes/readings');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Short success messages shown after an action (?msg=key). Fixed list, so nothing user-supplied is printed.
const MESSAGES = {
  'reading-added': 'Reading saved.',
  'reading-deleted': 'Reading deleted.',
  'station-added': 'Station added.',
  'station-updated': 'Station updated.',
  'station-deleted': 'Station and its readings deleted.'
};

// ---- Middleware ----
app.use(logger);                                    // custom: logs every request

app.use((req, res, next) => {                       // custom: values available in every view
  const key = typeof req.query.msg === 'string' ? req.query.msg : '';
  res.locals.flash = Object.prototype.hasOwnProperty.call(MESSAGES, key) ? MESSAGES[key] : null;
  res.locals.fmtTime = fmtTime;
  res.locals.currentPath = req.path;
  next();
});

app.use(express.urlencoded({ extended: false }));   // built-in: HTML form bodies
app.use(express.json());                            // built-in: JSON bodies
app.use(express.static(path.join(__dirname, 'public'))); // static files

// ---- Routes ----
app.get('/healthz', (req, res) => res.send('ok'));  // handy for hosting health checks
app.use('/', pageRoutes);
app.use('/stations', stationRoutes);
app.use('/readings', readingRoutes);
app.use('/api', apiRoutes);

// ---- Error handling (must be last) ----
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Weather Station System running on port ${PORT}`);
});

module.exports = app;