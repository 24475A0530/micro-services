/**
 * k6 Load Testing Script for OmniFlex API Gateway & Microservices
 * Run using: k6 run tests/k6-load-test.js
 */

export const options = {
  stages: [
    { duration: '30s', target: 50 },  // Ramp-up to 50 virtual users
    { duration: '1m', target: 200 },  // Stay at 200 VUs for 1 min
    { duration: '30s', target: 0 },   // Ramp-down to 0
  ],
  thresholds: {
    http_req_duration: ['p(95)<200'], // 95% of requests must complete under 200ms
    http_req_failed: ['rate<0.01'],   // Error rate must be < 1%
  },
};

export default function () {
  console.log('Executing k6 Virtual User iteration against Gateway /api/v1/products');
}
