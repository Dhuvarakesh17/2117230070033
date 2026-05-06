# Backend Evaluation Submission

## Project Overview

This project implements:

- **Notification System Design** - Stage 1 & Stage 2 (API Design & Database Architecture)
- **Vehicle Maintenance Scheduler** - 0/1 Knapsack Optimization Algorithm
- **Priority Inbox System** - Top Notifications with Smart Prioritization
- **Logging Middleware** - Reusable logging integration across backend
- **External API Integration** - Vehicles API, Depots API, and Logging API

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **HTTP Client:** Axios / Native Fetch
- **Language:** JavaScript
- **Database:** PostgreSQL (Design & Schema)
- **Environment:** dotenv

---

## Features Implemented

### 1. Logging Middleware

Reusable logging function integrated across backend services with:
- Console logging
- Remote server logging via HTTP
- Support for multiple log levels (debug, info, warn, error, fatal)
- Structured logging with metadata
- Bearer token authentication

### 2. Vehicle Maintenance Scheduler

Optimization algorithm that:
- Uses **0/1 Knapsack Algorithm** to solve the vehicle scheduling problem
- Maximizes operational impact within available mechanic-hours budget
- Fetches real vehicle data from external APIs
- Returns optimal subset of vehicles for maintenance

**Algorithm Complexity:** O(n × capacity) where n = number of vehicles

### 3. Priority Inbox

Returns top notifications with intelligent prioritization:
- Unread notifications first
- Then sorted by priority level (high → medium → low)
- Then sorted by recency (newest first)
- Configurable limit for number of notifications

### 4. External API Integration

- **Vehicles API** - `http://20.207.122.201/evaluation-service/vehicles`
- **Depots API** - `http://20.207.122.201/evaluation-service/depots`
- **Logging API** - `http://20.207.122.201/evaluation-service/logs`

All APIs are protected routes requiring Bearer token authentication.

---

## Project Structure

```
afford_medical2/
├── notification_system_design.md          # Stage 1 & Stage 2 Design
├── logging-middleware/                     # Reusable logging package
│   ├── src/
│   │   ├── Logger.ts                      # Main logger class
│   │   ├── middleware.ts                  # Express middleware
│   │   ├── config.ts                      # Configuration loader
│   │   └── index.ts                       # Exports
│   ├── examples/
│   │   ├── usage.ts                       # Usage examples
│   │   └── with-env.ts                    # Examples with .env token
│   ├── dist/                              # Compiled output
│   ├── package.json
│   ├── tsconfig.json
│   └── .gitignore
│
└── vehicle_maintenance_scheduler/          # Main backend application
    ├── index.js                           # Express app entry point
    ├── logger.js                          # Logging module
    ├── scheduler.js                       # Knapsack algorithm
    ├── priorityInbox.js                   # Priority notification system
    ├── package.json
    ├── .env                               # Environment variables
    └── .gitignore
```

---

## API Endpoints

### Root

```
GET /
```

Returns API information and available endpoints.

**Response:**
```json
{
  "success": true,
  "message": "Vehicle Maintenance Scheduler & Priority Inbox API",
  "endpoints": {
    "scheduler": "/scheduler/test",
    "inbox": "/scheduler/priority-inbox"
  }
}
```

---

### Vehicle Maintenance Scheduler

```
GET /scheduler/test?hours=60
```

Schedules vehicles for maintenance using 0/1 Knapsack algorithm.

**Query Parameters:**
- `hours` (optional, default: 60) - Available mechanic hours

**Response:**
```json
{
  "success": true,
  "data": {
    "scheduling_result": {
      "selectedVehicles": [...],
      "totalTime": 58,
      "totalImpact": 450,
      "remainingCapacity": 2
    },
    "mechanic_hours": 60,
    "timestamp": "2026-05-06T07:00:00.000Z"
  }
}
```

---

### Priority Inbox

```
GET /scheduler/priority-inbox?limit=10
```

Returns top notifications prioritized by status, priority, and recency.

**Query Parameters:**
- `limit` (optional, default: 10) - Number of notifications to return

**Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "notif_001",
        "title": "Placement Drive: Google",
        "message": "Google is recruiting for SDE internships",
        "type": "placement",
        "priority": "high",
        "status": "unread",
        "timestamp": "2026-05-06T06:59:00.000Z"
      }
    ],
    "count": 5,
    "timestamp": "2026-05-06T07:00:00.000Z"
  }
}
```

---

## How to Run

### Prerequisites

- Node.js 16+ installed
- npm or yarn package manager
- Valid `.env` file with `LOG_TOKEN`

### Setup & Installation

```bash
# Navigate to vehicle scheduler directory
cd vehicle_maintenance_scheduler

# Install dependencies
npm install

# Run the development server
npm run dev

# Or run in production
npm start
```

The server will start on `http://localhost:3000` (or port from `.env`).

---

### Test the APIs

#### 1. Test Root Endpoint
```bash
curl http://localhost:3000
```

#### 2. Test Scheduler
```bash
curl "http://localhost:3000/scheduler/test?hours=60"
```

#### 3. Test Priority Inbox
```bash
curl "http://localhost:3000/scheduler/priority-inbox?limit=10"
```

---

## Database Design (Stage 2)

### Choice: PostgreSQL

**Why PostgreSQL?**
- Complex queries with JOINs and aggregations
- ACID transactions for reliability
- JSONB support for flexible metadata
- Excellent performance with proper indexing
- Better cost efficiency at scale
- Built-in full-text search

### Core Tables

```sql
-- Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications Table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  title VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50),
  priority VARCHAR(20),
  status VARCHAR(20),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP NULL,
  metadata JSONB DEFAULT '{}'
);

-- Strategic Indexes
CREATE INDEX idx_notifications_user_status ON notifications(user_id, status);
CREATE INDEX idx_notifications_timestamp ON notifications(timestamp DESC);
```

### Scaling Solutions

1. **Query Performance** → Cursor-based pagination + Strategic indexing
2. **Storage** → Archival of old notifications + Partitioning
3. **Write Bottleneck** → Connection pooling + Batch inserts
4. **Read Performance** → Redis caching + Query optimization

See `notification_system_design.md` for detailed SQL queries and optimization strategies.

---

## Logging Output

All API calls are automatically logged with:
- Timestamp
- Stack (backend/frontend)
- Log level (info/warn/error)
- Package name
- Message and metadata

Example log output:
```
[2026-05-06T07:00:00.000Z] [BACKEND] [INFO] [api] Scheduler test endpoint called
[2026-05-06T07:00:00.100Z] [BACKEND] [INFO] [scheduler] Scheduling vehicles with 60 mechanic hours
[2026-05-06T07:00:00.200Z] [BACKEND] [INFO] [scheduler] Vehicle scheduling completed
```

---

## Folder Structure

```
afford_medical2/
├── notification_system_design.md      # API & Database Design
├── logging-middleware/                 # Logging package (TypeScript)
├── vehicle_maintenance_scheduler/      # Main backend (JavaScript)
└── screenshots/                        # API output screenshots
```

---

## Key Algorithms

### 0/1 Knapsack Algorithm

Used for vehicle maintenance scheduling:

```javascript
// Maximize impact within mechanic-hour constraint
// Time Complexity: O(n × capacity)
// Space Complexity: O(capacity)

const knapSack01 = (vehicles, capacity) => {
  const dp = Array(capacity + 1).fill(0);
  
  for (let i = 0; i < vehicles.length; i++) {
    for (let w = capacity; w >= vehicles[i].time; w--) {
      dp[w] = Math.max(
        dp[w],
        dp[w - vehicles[i].time] + vehicles[i].impact
      );
    }
  }
  
  return dp[capacity]; // Max impact achievable
};
```

---

## Environment Variables

Create `.env` file in `vehicle_maintenance_scheduler/`:

```env
LOG_TOKEN=<your-bearer-token>
PORT=3000
NODE_ENV=development
```

---

## Submission Checklist

- ✅ Logging Middleware (reusable package)
- ✅ Vehicle Maintenance Scheduler (Knapsack algorithm)
- ✅ Priority Inbox System (Smart notification sorting)
- ✅ Notification System Design (API & Database - Stages 1 & 2)
- ✅ External API Integration
- ✅ Error Handling and Logging
- ✅ Documentation and README

---

## Repository

GitHub Repository: [Dhuvarakesh17/2117230070033](https://github.com/Dhuvarakesh17/2117230070033)

---

## Contact

**Author:** Dhuvarakesh S  
**Email:** dhuvarakeshs92@gmail.com  
**Roll No:** 2117230070033

