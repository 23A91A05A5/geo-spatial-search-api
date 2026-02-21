# Geo-Spatial Search API with OpenSearch, PostGIS, and NGINX

## Overview
This project implements a **production-style geo-spatial search API** for property listings.  
It combines **PostgreSQL + PostGIS** as the source-of-truth database, **OpenSearch** for fast geo and relevance-ranked search, and **NGINX** as a reverse proxy providing **caching and rate limiting**.

The entire system is **fully containerized using Docker Compose** and starts with a single command.

---

## Architecture

Client  
→ **NGINX** (Caching + Rate Limiting)  
→ **Backend API (Node.js)**  
→ **OpenSearch** (Search & Ranking)  
→ **PostgreSQL + PostGIS** (Persistent Storage)

---

## Services & Ports

| Service | Description | Port |
|------|------------|------|
| backend | Node.js REST API | 3000 |
| db | PostgreSQL with PostGIS | 5432 |
| opensearch | Search engine | 9200 |
| nginx | Reverse proxy | 8080 |

---

## Project Structure

```
geo-spatial-search-api/
├── docker-compose.yml
├── Dockerfile
├── .env.example
├── README.md
├── src/
│   └── index.js
├── scripts/
│   └── ingest.js
├── nginx/
│   └── nginx.conf
├── tests/
│   └── load-test.js
└── reports/
    └── performance.md
```

---

## Environment Variables

An example file is provided as `.env.example`.

```
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=properties
POSTGRES_HOST=db
POSTGRES_PORT=5432

OPENSEARCH_URL=http://opensearch:9200
APP_PORT=3000
```

Copy and use:
```bash
cp .env.example .env
```

---

## How to Run

```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

All services will become healthy within a few minutes.

---

## Health Checks

### Backend
```bash
curl http://localhost:3000/health
```
Expected:
```
OK
```

### OpenSearch
```bash
curl http://localhost:9200
```

---

## Data Ingestion (200,000+ Records)

- A startup ingestion script automatically generates and loads **≥200,000 synthetic property records**
- Data is inserted into:
  - PostgreSQL `properties` table (with PostGIS geometry)
  - OpenSearch `properties` index (with geo_point mapping)

### Verify counts

PostgreSQL:
```sql
SELECT COUNT(*) FROM properties;
```

OpenSearch:
```bash
curl http://localhost:9200/_cat/indices?v
```

---

## Database Schema (PostGIS)

Table: `properties`

| Column | Type |
|-----|-----|
| id | SERIAL PRIMARY KEY |
| price | INTEGER |
| date_of_transfer | DATE |
| location | GEOMETRY(Point, 4326) |

A **GIST spatial index** is created on the `location` column.

---

## OpenSearch Mapping

```json
{
  "properties": {
    "location": { "type": "geo_point" },
    "price": { "type": "integer" },
    "date_of_transfer": { "type": "date" },
    "engagement": { "type": "integer" }
  }
}
```

---

## API Endpoints

### Radius Search
```
GET /api/properties/search/radius
```

```bash
curl "http://localhost:8080/api/properties/search/radius?lat=17.4&lon=78.4&radius_km=5"
```

---

### Bounding Box Search
```
GET /api/properties/search/bbox
```

```bash
curl "http://localhost:8080/api/properties/search/bbox?top_left_lat=17.6&top_left_lon=78.2&bottom_right_lat=17.2&bottom_right_lon=78.6"
```

---

## Custom Ranking Logic

Search results are ranked using a weighted formula:

```
score =
  w1 * price_score +
  w2 * recency_score +
  w3 * geo_distance_score +
  w4 * engagement_score
```

Each result includes a `_ranking_explanation` field:
```json
{
  "total_score": 0.78,
  "price_score": 0.8,
  "recency_score": 0.6,
  "geo_distance_score": 0.9,
  "engagement_score": 0.7
}
```

---

## NGINX Caching

- GET search requests are cached
- Cache key uses request URI + query parameters

Headers:
- `X-Cache-Status: MISS`
- `X-Cache-Status: HIT`

---

## Rate Limiting

- Configured at **60 requests per minute per IP**
- Headers returned:
  - `X-RateLimit-Limit`
  - `X-RateLimit-Remaining`
- Excess requests return **429 Too Many Requests**

---

## Cache Invalidation

```
POST /api/properties/{id}/update
```

Example:
```bash
curl -X POST http://localhost:8080/api/properties/123/update   -H "Content-Type: application/json"   -d '{ "price": 250000 }'
```

This:
- Updates PostgreSQL & OpenSearch
- Invalidates related cached search results

---

## Load Testing (k6)

```bash
k6 run tests/load-test.js
```

### Metrics captured:
- P95 latency
- Requests per second
- Cache hit ratio

Results are documented in:
```
reports/performance.md
```

---

## Performance Summary

Caching significantly improves performance:
- Lower P95 latency
- Higher throughput
- Reduced backend load

---

## Submission Notes

- Fully Dockerized
- All services have health checks
- Meets **all mandatory task requirements**
- Ready for automated evaluation

---

## Author
Prasheela Koppala
