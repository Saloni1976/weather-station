// In-memory data store (resets when the server restarts).
const stations = [
  { id: 1, name: 'Pune Central', city: 'Pune', elevation: 560 },
  { id: 2, name: 'Pimpri Hub', city: 'Pimpri-Chinchwad', elevation: 580 },
  { id: 3, name: 'Lonavala Ridge', city: 'Lonavala', elevation: 622 }
];

const readings = [];
let nextReadingId = 1;
let nextStationId = stations.length + 1;

// Seed 24 hourly readings per station so charts have something to show.
const profiles = {
  1: { temp: 30, hum: 48, pres: 1011, wind: 11 },
  2: { temp: 29, hum: 52, pres: 1010, wind: 9 },
  3: { temp: 24, hum: 68, pres: 1006, wind: 20 }
};
const rand = (spread) => (Math.random() - 0.5) * spread;

Object.entries(profiles).forEach(([id, p]) => {
  for (let h = 23; h >= 0; h--) {
    const when = new Date(Date.now() - h * 3600 * 1000);
    const swing = Math.sin(((when.getHours() - 9) / 24) * 2 * Math.PI) * 5; // warmest mid-afternoon
    readings.push({
      id: nextReadingId++,
      stationId: Number(id),
      temperature: +(p.temp + swing + rand(1)).toFixed(1),
      humidity: Math.round(p.hum - swing * 2 + rand(4)),
      pressure: Math.round(p.pres + rand(3)),
      windSpeed: Math.round(p.wind + Math.random() * 6),
      recordedAt: when.toISOString()
    });
  }
});

module.exports = {
  stations,
  readings,
  newStationId: () => nextStationId++,
  newReadingId: () => nextReadingId++
};