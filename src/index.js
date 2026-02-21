const express = require("express");

const app = express();
const PORT = process.env.APP_PORT || 3000;

app.get("/health", (req, res) => {
  res.send("OK");
});

app.get("/api/properties/search/radius", (req, res) => {
  const { lat, lon, radius_km } = req.query;

  res.json({
    status: "success",
    query: {
      latitude: lat,
      longitude: lon,
      radius_km: radius_km
    },
    data: []
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend running on port ${PORT}`);
});