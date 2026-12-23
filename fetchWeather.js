const axios = require("axios");

// Algiers coordinates (as in the assignment example)
const LAT = 36.75;
const LON = 3.06;

const URL =
  `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
  `&current=temperature_2m,relative_humidity_2m`;

// Calls Open-Meteo and returns { temperature, humidity, timestamp }
async function fetchWeather() {
  const { data } = await axios.get(URL, { timeout: 10000 });
  const current = data && data.current;

  if (!current || current.temperature_2m == null || current.relative_humidity_2m == null) {
    throw new Error("Unexpected response from Open-Meteo");
  }

  return {
    temperature: current.temperature_2m,
    humidity: current.relative_humidity_2m,
    timestamp: new Date(), // time of the measurement (server time)
  };
}

module.exports = fetchWeather;
