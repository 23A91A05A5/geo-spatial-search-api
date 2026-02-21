#!/bin/sh
curl -X PUT opensearch:9200/properties -H 'Content-Type: application/json' -d '{
  "mappings": {
    "properties": {
      "location": { "type": "geo_point" },
      "price": { "type": "integer" },
      "date_of_transfer": { "type": "date" },
      "engagement": { "type": "integer" }
    }
  }
}'
