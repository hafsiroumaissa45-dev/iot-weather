const express = require("express");
const mongoose = require("mongoose");
const readingRoutes = require("./routes/readingRoutes");
const Reading = require("./models/Reading");
const fetchWeather = require("./utils/fetchWeather");

const app = express();

// On the hosting platform these come from environment variables.
// Locally, the defaults below are used.
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/WeatherDB";

app.use(express.json());
app.use(express.static("public"));
app.use("/api", readingRoutes);

// Fetch a reading from the weather API and store it in MongoDB
async function fetchAndStore() {
  try {
    const data = await fetchWeather();
    const reading = await Reading.create(data);
    console.log(`[${new Date().toISOString()}] Automatic reading stored: ${reading.temperature}°C, ${reading.humidity}%`);
  } catch (err) {
    console.error("Automatic collection failed:", err.message);
  }
}

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

    fetchAndStore();                           // first reading at startup
    setInterval(fetchAndStore, 60 * 60 * 1000); // then every hour
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });
