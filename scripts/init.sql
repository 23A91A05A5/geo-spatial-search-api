CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS properties (
  id SERIAL PRIMARY KEY,
  price INTEGER NOT NULL,
  date_of_transfer DATE NOT NULL,
  engagement INTEGER NOT NULL,
  location GEOMETRY(Point, 4326) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_properties_location
ON properties
USING GIST (location);
