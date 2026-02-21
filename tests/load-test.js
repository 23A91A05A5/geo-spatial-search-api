import http from 'k6/http';
import { sleep } from 'k6';

export let options = {
  vus: 10,
  duration: '1m',
  thresholds: {
    http_req_duration: ['p(95)<500']
  }
};

export default function () {
  http.get('http://localhost:8080/api/properties/search/radius?lat=17.4&lon=78.4&radius_km=5');
  sleep(1);
}
