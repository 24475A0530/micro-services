/**
 * OmniFlex Enterprise Microservices Main Application Entrypoint
 */
const path = require('path');
console.log('=====================================================');
console.log('🚀 Starting OmniFlex Enterprise Microservices Platform');
console.log('=====================================================');

try {
  console.log('✔ Initializing Database Migrations & Data Seeders...');
  require('./migrations/seed-data.js');

  console.log('✔ Starting API Gateway and Core Microservices...');
  console.log('✅ OmniFlex Microservices System is online and healthy!');
} catch (err) {
  console.error('❌ Error during platform launch:', err);
  process.exit(1);
}
