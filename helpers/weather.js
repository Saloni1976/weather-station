// Helper functions: formatting, condition labels, alerts, trends, stats and SVG charts.
const TZ = 'Asia/Kolkata';

function fmtTime(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    timeZone: TZ, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true
  });
}

const byTimeDesc = (a, b) => new Date(b.recordedAt) - new Date(a.recordedAt);

function describe(temp) {
  if (temp >= 38) return { label: 'Extreme heat', tone: 'hot' };
  if (temp >= 32) return { label: 'Hot', tone: 'hot' };
  if (temp >= 25) return { label: 'Warm', tone: 'warm' };
  if (temp >= 15) return { label: 'Pleasant', tone: 'mild' };
  if (temp >= 5) return { label: 'Cool', tone: 'cool' };
  return { label: 'Cold', tone: 'cold' };
}

function alertsFor(r) {
  const out = [];
  if (r.temperature >= 38) out.push('Heat alert: stay hydrated');
  if (r.temperature <= 0) out.push('Freezing temperatures');
  if (r.windSpeed >= 40) out.push('Strong wind');
  if (r.humidity >= 85) out.push('Very humid');
  if (r.pressure < 1000) out.push('Low pressure: rain likely');
  return out;
}

// listDesc = readings of one station, newest first
function trendOf(listDesc) {
  const flat = { dir: 'flat', text: 'Steady', delta: 0, deltaText: '' };
  if (listDesc.length < 2) return flat;
  const d = +(listDesc[0].temperature - listDesc[1].temperature).toFixed(1);
  if (Math.abs(d) < 0.3) return flat;
  return {
    dir: d > 0 ? 'up' : 'down',
    text: d > 0 ? 'Warming' : 'Cooling',
    delta: d,
    deltaText: (d > 0 ? '+' : '') + d.toFixed(1) + '°C'
  };
}

function latestReading(readings, stationId) {
  return readings.filter((r) => r.stationId === stationId).sort(byTimeDesc)[0] || null;
}

function networkStats(stations, readings) {
  const latest = stations
    .map((station) => ({ station, r: latestReading(readings, station.id) }))
    .filter((x) => x.r);
  const avgTemp = latest.length
    ? +(latest.reduce((a, x) => a + x.r.temperature, 0) / latest.length).toFixed(1)
    : null;
  const warmest = latest.length
    ? latest.reduce((a, b) => (b.r.temperature > a.r.temperature ? b : a))
    : null;
  return { stationCount: stations.length, readingCount: readings.length, avgTemp, warmest };
}

function summarize(list, key) {
  const v = list.map((r) => r[key]);
  return {
    min: Math.min(...v),
    max: Math.max(...v),
    avg: +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)
  };
}

// Small trend line for dashboard cards
function sparkline(values) {
  if (values.length < 2) return '';
  const W = 120, H = 40, P = 4;
  let min = Math.min(...values), max = Math.max(...values);
  if (min === max) { min -= 1; max += 1; }
  const pts = values.map((v, i) => [
    (P + ((W - 2 * P) * i) / (values.length - 1)).toFixed(1),
    (P + (H - 2 * P) * (1 - (v - min) / (max - min))).toFixed(1)
  ]);
  const last = pts[pts.length - 1];
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="Temperature trend">` +
    `<polyline points="${pts.map((p) => p.join(',')).join(' ')}"/>` +
    `<circle cx="${last[0]}" cy="${last[1]}" r="3"/></svg>`;
}

// Full line chart (pointsAsc = readings oldest -> newest)
function lineChart(pointsAsc, m) {
  const W = 640, H = 230, L = 52, R = 18, T = 16, B = 36;
  const vals = pointsAsc.map((p) => p[m.key]);
  let min = Math.min(...vals), max = Math.max(...vals);
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * 0.12;
  min -= pad; max += pad;
  const n = pointsAsc.length;
  const x = (i) => L + ((W - L - R) * i) / (n - 1);
  const y = (v) => T + (H - T - B) * (1 - (v - min) / (max - min));

  let grid = '';
  for (let k = 0; k <= 3; k++) {
    const v = min + ((max - min) * k) / 3;
    const yy = y(v).toFixed(1);
    const txt = v.toFixed(m.dec);
    const attr = m.isTemp ? ` data-temp="${v.toFixed(1)}"` : '';
    const label = m.isTemp ? `${txt}°C` : txt;
    grid += `<line class="grid" x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}"/>` +
            `<text class="axis" x="${L - 8}" y="${(+yy + 4).toFixed(1)}" text-anchor="end"${attr}>${label}</text>`;
  }
  const line = vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const baseY = (H - B).toFixed(1);
  const area = `M${x(0).toFixed(1)},${baseY} ` +
    vals.map((v, i) => `L${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ') +
    ` L${x(n - 1).toFixed(1)},${baseY} Z`;

  const dots = pointsAsc.map((p, i) => {
    const last = i === n - 1;
    return `<circle class="dot${last ? ' last' : ''}" cx="${x(i).toFixed(1)}" cy="${y(p[m.key]).toFixed(1)}" r="${last ? 5 : 3}">` +
           `<title>${fmtTime(p.recordedAt)}: ${p[m.key]} ${m.unit}</title></circle>`;
  }).join('');

  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${m.label} over time">` +
    grid +
    `<path class="area" d="${area}"/><polyline class="line" points="${line}"/>${dots}` +
    `<text class="axis" x="${L}" y="${H - 10}" text-anchor="start">${fmtTime(pointsAsc[0].recordedAt)}</text>` +
    `<text class="axis" x="${W - R}" y="${H - 10}" text-anchor="end">${fmtTime(pointsAsc[n - 1].recordedAt)}</text>` +
    `</svg>`;
}

const METRICS = [
  { key: 'temperature', label: 'Temperature', unit: '°C', dec: 1, isTemp: true },
  { key: 'humidity', label: 'Humidity', unit: '%', dec: 0 },
  { key: 'pressure', label: 'Pressure', unit: 'hPa', dec: 0 },
  { key: 'windSpeed', label: 'Wind', unit: 'km/h', dec: 0 }
];

module.exports = {
  fmtTime, byTimeDesc, describe, alertsFor, trendOf, latestReading,
  networkStats, summarize, sparkline, lineChart, METRICS
};