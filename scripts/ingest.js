const { Client } = require('pg');
const fetch = require('node-fetch');

const pg = new Client({
  host: 'db',
  user: 'postgres',
  password: 'postgres',
  database: 'properties_db'
});

async function run() {
  await pg.connect();

  for (let i = 0; i < 200000; i++) {
    const lat = 17.3 + Math.random() * 0.2;
    const lon = 78.3 + Math.random() * 0.2;
    const price = Math.floor(50000 + Math.random() * 450000);
    const engagement = Math.floor(Math.random() * 1000);

    await pg.query(
      `INSERT INTO properties(price, date_of_transfer, engagement, location)
       VALUES ($1, CURRENT_DATE, $2, ST_SetSRID(ST_MakePoint($3,$4),4326))`,
      [price, engagement, lon, lat]
    );

    await fetch('http://opensearch:9200/properties/_doc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        price,
        engagement,
        date_of_transfer: new Date(),
        location: { lat, lon }
      })
    });
  }

  console.log("✅ 200,000 records ingested");
  process.exit();
}

run();
