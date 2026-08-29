# OmniFlex Enterprise Microservices Platform

[![License: UNLICENSED](https://img.shields.io/badge/License-Proprietary-red.svg)](https://omniflex.io)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![Microservices Architecture](https://img.shields.io/badge/Architecture-Microservices-green.svg)](#architecture)

OmniFlex is a production-grade, enterprise full-stack microservices platform demonstrating real-world distributed architecture patterns, including the **Saga Pattern for Distributed Transactions**, **Double-Entry Accounting Financial Ledgers**, **API Gateway Routing & Rate Limiting**, **Multi-Channel WebSocket Notifications**, and **Real-Time Timeseries Analytics Aggregation**.

---

## 🏗️ Architecture Overview

The system consists of **7 core domain microservices**, an **API Gateway**, a **Modern React Single Page Application**, and **Shared Libraries**:

- **Auth Service (`:3001`)**: Identity & Access Management (IAM), OAuth2, OIDC, JWT verification, RBAC permissions, and security audit logs.
- **Catalog Service (`:3002`)**: Product taxonomies, variants, full-text search index, and Redis-like caching.
- **Order Service (`:3003`)**: Central ordering engine utilizing the **Saga Pattern State Machine** to coordinate cross-service transactions with compensating rollbacks.
- **Inventory Service (`:3004`)**: Warehouse rack management, stock allocation, safety stock locks, and depletion alerts.
- **Payment Service (`:3005`)**: Double-entry accounting ledger (Debits & Credits), Stripe mock gateway, and refund engine.
- **Notification Service (`:3006`)**: WebSocket gateway for real-time order updates, HTML email rendering, and event listeners.
- **Analytics Service (`:3007`)**: Real-time sales telemetry, cohort retention, and revenue forecast data cubes.
- **API Gateway (`:8000`)**: Reverse proxy, rate limiting, request correlation tracing (`x-correlation-id`), and circuit breakers.
- **React Frontend (`:3000`)**: Storefront catalog, cart drawer, live visual Saga order tracker, and Admin Operator Control Center.

---

## 📋 Prerequisites & Dependencies

Before building and running the project, ensure you have the following installed:

- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Docker & Docker Compose**: (Optional, for containerized multi-service launch)
- **Git**: v2.30.0 or higher

---

## 🚀 Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/omniflex/microservices-platform.git
   cd microservices-platform
   ```

2. **Install Workspace Dependencies**:
   ```bash
   npm install
   ```

3. **Execute Database Migrations & Data Seeders**:
   ```bash
   npm run seed
   ```

---

## 🛠️ Build & Compilation

To compile all TypeScript packages and microservices across workspaces:
```bash
npm run build
```

---

## 🚦 Running the Application

### Option A: Local Development Server
Start all microservices, API gateway, and frontend concurrently:
```bash
npm start
```
Alternatively, start individual components:
```bash
# Start API Gateway on Port 8000
npm run start:gateway

# Start Frontend App on Port 3000
npm run start:frontend
```

### Option B: Docker Compose (Full Stack)
Launch PostgreSQL, Redis, Kafka, Zookeeper, Nginx, and all 7 microservices:
```bash
npm run docker:up
```
Stop the Docker stack:
```bash
npm run docker:down
```

---

## 🧪 Testing & Quality Assurance

### Run Unit Tests & Coverage
Execute Jest test suites across all microservices:
```bash
npm test
```
Generate test coverage report (`lcov`/`html`):
```bash
npm run test:coverage
```

### Run End-to-End Integration Tests
Verify cross-service HTTP health and Saga transaction workflows:
```bash
npm run test:integration
```

### Run k6 Performance Load Tests
Benchmark throughput and latency:
```bash
k6 run tests/k6-load-test.js
```

---

## 🔒 Security & License
Copyright © 2026 OmniFlex Platform. All Rights Reserved.  
This project is **PROPRIETARY and CONFIDENTIAL**. Unauthorized copying, modification, or distribution is strictly prohibited.
