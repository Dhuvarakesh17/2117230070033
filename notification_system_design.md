# Campus Notifications Microservice - Stage 1

## Core Actions

The notification platform should support the following core actions:

1. **Fetch Notifications** - Retrieve user's notifications (with filtering and pagination)
2. **Mark as Read** - Update notification read status
3. **Delete Notification** - Remove a notification
4. **Get Notification Count** - Retrieve unread notification count
5. **Create Notification** - Backend service creates notification for users
6. **Real-time Notifications** - Push notifications to connected clients

---

## REST API Endpoints

### 1. Fetch User Notifications

**Endpoint:** `GET /api/notifications`

**Description:** Retrieve all notifications for the logged-in user with filtering and pagination options.

**Headers:**

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Query Parameters:**

- `page` (optional, default: 1) - Page number for pagination
- `limit` (optional, default: 20) - Number of notifications per page
- `status` (optional) - Filter by status: "unread", "read", "all"
- `type` (optional) - Filter by notification type: "placement", "event", "result"

**Request Example:**

```
GET /api/notifications?page=1&limit=20&status=unread
```

**Response (Status Code: 200):**

```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "notif_123abc",
        "title": "New Placement Opportunity",
        "message": "Amazon is recruiting for SDE internships",
        "type": "placement",
        "timestamp": "2026-05-06T10:30:00Z",
        "status": "unread",
        "read_at": null,
        "priority": "high",
        "related_entity_id": "placement_456",
        "related_entity_type": "placement"
      },
      {
        "id": "notif_124bcd",
        "title": "Upcoming Placement Drive",
        "message": "Microsoft Placement Drive on May 15, 2026",
        "type": "event",
        "timestamp": "2026-05-05T14:22:00Z",
        "status": "read",
        "read_at": "2026-05-05T15:00:00Z",
        "priority": "medium",
        "related_entity_id": "event_789",
        "related_entity_type": "event"
      }
    ],
    "pagination": {
      "current_page": 1,
      "total_pages": 5,
      "total_count": 95,
      "limit": 20
    }
  },
  "timestamp": "2026-05-06T11:00:00Z"
}
```

**Error Response (Status Code: 401):**

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid or expired token"
  },
  "timestamp": "2026-05-06T11:00:00Z"
}
```

---

### 2. Get Unread Notification Count

**Endpoint:** `GET /api/notifications/count`

**Description:** Retrieve the count of unread notifications for the logged-in user.

**Headers:**

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Example:**

```
GET /api/notifications/count
```

**Response (Status Code: 200):**

```json
{
  "success": true,
  "data": {
    "unread_count": 7,
    "total_count": 95
  },
  "timestamp": "2026-05-06T11:00:00Z"
}
```

---

### 3. Mark Notification as Read

**Endpoint:** `PUT /api/notifications/{notificationId}/read`

**Description:** Mark a single notification as read.

**Headers:**

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Path Parameters:**

- `notificationId` - ID of the notification to mark as read

**Request Example:**

```
PUT /api/notifications/notif_123abc/read
```

**Response (Status Code: 200):**

```json
{
  "success": true,
  "data": {
    "id": "notif_123abc",
    "status": "read",
    "read_at": "2026-05-06T11:05:30Z"
  },
  "timestamp": "2026-05-06T11:05:30Z"
}
```

---

### 4. Mark All Notifications as Read

**Endpoint:** `PUT /api/notifications/read-all`

**Description:** Mark all unread notifications as read for the logged-in user.

**Headers:**

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Example:**

```
PUT /api/notifications/read-all
```

**Response (Status Code: 200):**

```json
{
  "success": true,
  "data": {
    "updated_count": 7
  },
  "timestamp": "2026-05-06T11:05:30Z"
}
```

---

### 5. Delete a Notification

**Endpoint:** `DELETE /api/notifications/{notificationId}`

**Description:** Delete a specific notification for the logged-in user.

**Headers:**

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Path Parameters:**

- `notificationId` - ID of the notification to delete

**Request Example:**

```
DELETE /api/notifications/notif_123abc
```

**Response (Status Code: 204):**
No content

**Error Response (Status Code: 404):**

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Notification not found"
  },
  "timestamp": "2026-05-06T11:05:30Z"
}
```

---

### 6. Delete All Notifications

**Endpoint:** `DELETE /api/notifications`

**Description:** Delete all notifications for the logged-in user.

**Headers:**

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Example:**

```
DELETE /api/notifications
```

**Response (Status Code: 200):**

```json
{
  "success": true,
  "data": {
    "deleted_count": 95
  },
  "timestamp": "2026-05-06T11:05:30Z"
}
```

---

### 7. Create Notification (Backend Service)

**Endpoint:** `POST /api/notifications`

**Description:** Create and send a notification to user(s). This is called by backend services to generate notifications.

**Headers:**

```
Authorization: Bearer <service-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "user_ids": ["user_001", "user_002"],
  "title": "New Placement Update",
  "message": "Google is now accepting applications for internship positions",
  "type": "placement",
  "priority": "high",
  "related_entity_id": "placement_789",
  "related_entity_type": "placement"
}
```

**Response (Status Code: 201):**

```json
{
  "success": true,
  "data": {
    "notification_ids": ["notif_201xyz", "notif_202xyz"],
    "created_at": "2026-05-06T11:10:00Z"
  },
  "timestamp": "2026-05-06T11:10:00Z"
}
```

---

## Notification JSON Schema

### Notification Object

```json
{
  "id": {
    "type": "string",
    "description": "Unique identifier for the notification",
    "pattern": "^notif_[a-zA-Z0-9]{6,}$"
  },
  "user_id": {
    "type": "string",
    "description": "ID of the user receiving the notification"
  },
  "title": {
    "type": "string",
    "minLength": 1,
    "maxLength": 100,
    "description": "Short title of the notification"
  },
  "message": {
    "type": "string",
    "minLength": 1,
    "maxLength": 500,
    "description": "Detailed message content"
  },
  "type": {
    "type": "string",
    "enum": ["placement", "event", "result", "announcement"],
    "description": "Category of notification"
  },
  "status": {
    "type": "string",
    "enum": ["unread", "read"],
    "description": "Current read status"
  },
  "priority": {
    "type": "string",
    "enum": ["low", "medium", "high"],
    "description": "Priority level of notification"
  },
  "timestamp": {
    "type": "string",
    "format": "date-time",
    "description": "When the notification was created"
  },
  "read_at": {
    "type": "string",
    "format": "date-time",
    "nullable": true,
    "description": "When the notification was marked as read"
  },
  "related_entity_id": {
    "type": "string",
    "description": "ID of related entity (placement, event, etc.)"
  },
  "related_entity_type": {
    "type": "string",
    "enum": ["placement", "event", "result"],
    "description": "Type of related entity"
  }
}
```

---

## Real-Time Notifications Mechanism

### WebSocket Connection for Real-Time Updates

**Protocol:** WebSocket over HTTPS (WSS)

**Endpoint:** `wss://api.campus.com/ws/notifications`

**Connection Headers:**

```
Authorization: Bearer <token>
X-User-ID: <user_id>
```

### 1. Connection Established

**Server sends:**

```json
{
  "type": "connection_established",
  "message": "Connected to notifications service",
  "user_id": "user_001",
  "timestamp": "2026-05-06T11:15:00Z"
}
```

### 2. Receive Real-Time Notification

**Server pushes:**

```json
{
  "type": "new_notification",
  "data": {
    "id": "notif_205xyz",
    "title": "New Placement Opportunity",
    "message": "Adobe is hiring for Software Engineer positions",
    "type": "placement",
    "status": "unread",
    "priority": "high",
    "timestamp": "2026-05-06T11:20:00Z"
  }
}
```

### 3. Notification Status Update

**Server pushes:**

```json
{
  "type": "notification_status_changed",
  "data": {
    "id": "notif_123abc",
    "status": "read",
    "read_at": "2026-05-06T11:22:00Z"
  }
}
```

### 4. Notification Deleted

**Server pushes:**

```json
{
  "type": "notification_deleted",
  "data": {
    "id": "notif_124bcd"
  }
}
```

### 5. Client Message: Heartbeat (Optional)

**Client sends every 30 seconds:**

```json
{
  "type": "ping"
}
```

**Server responds:**

```json
{
  "type": "pong",
  "timestamp": "2026-05-06T11:25:00Z"
}
```

### 6. Connection Closed

**Server sends before closing:**

```json
{
  "type": "connection_closed",
  "message": "Connection terminated",
  "reason": "client_disconnect"
}
```

---

## HTTP Status Codes Reference

| Code | Meaning                                     |
| ---- | ------------------------------------------- |
| 200  | OK - Request successful                     |
| 201  | Created - Notification created successfully |
| 204  | No Content - Deletion successful            |
| 400  | Bad Request - Invalid parameters            |
| 401  | Unauthorized - Missing or invalid token     |
| 403  | Forbidden - User not authorized             |
| 404  | Not Found - Notification not found          |
| 409  | Conflict - Duplicate notification           |
| 500  | Internal Server Error - Server error        |

---

## Authentication & Security

- All endpoints (except health check) require **Bearer token** in Authorization header
- Tokens should be validated with JWT signature verification
- Implement rate limiting: 100 requests per minute per user
- Use HTTPS/WSS for all communications
- Validate and sanitize all input data

---

## Implementation Notes

1. **Pagination:** Use offset/limit pattern for better performance with large datasets
2. **Timestamps:** Use ISO 8601 format (UTC) for all timestamps
3. **Error Handling:** Include error codes and descriptive messages
4. **Idempotency:** Mark read operation should be idempotent
5. **Soft Delete:** Consider soft delete for notifications (keep audit trail)
6. **Notification Retention:** Implement policy to archive/delete old notifications (e.g., after 90 days)

---

# Stage 2: Database Design & Implementation

## Database Choice: PostgreSQL

### Why PostgreSQL?

| Criteria             | PostgreSQL                    | MongoDB                        |
| -------------------- | ----------------------------- | ------------------------------ |
| **Data Structure**   | Highly structured, relational | Semi-structured, flexible      |
| **ACID Compliance**  | Full ACID support             | Limited (single document)      |
| **Scalability**      | Vertical scaling (excellent)  | Horizontal scaling (excellent) |
| **Query Complexity** | Complex JOINs, aggregations   | Basic queries, map-reduce      |
| **Indexing**         | Excellent (B-tree, GiST, GIN) | Good (basic indexing)          |
| **Use Case**         | Our notifications system      | Document-heavy systems         |

**Decision:** PostgreSQL is ideal because:

- Notifications require structured data with multiple related tables
- Complex filtering and pagination queries
- Strong consistency (ACID) ensures no data loss
- Excellent full-text search for searching notifications
- Superior indexing for fast reads at scale

---

## Database Schema

### Table 1: Users

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_name VARCHAR(255) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_user_name (user_name)
);
```

### Table 2: Notifications

```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('placement', 'event', 'result', 'announcement')),
  status VARCHAR(20) NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read')),
  priority VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP NULL,
  related_entity_id VARCHAR(255),
  related_entity_type VARCHAR(50),
  is_deleted BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id_created (user_id, created_at DESC),
  INDEX idx_user_id_status (user_id, status),
  INDEX idx_created_at (created_at DESC),
  INDEX idx_type (type),
  INDEX idx_priority (priority)
);
```

### Table 3: Notification Metadata

```sql
CREATE TABLE notification_metadata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID NOT NULL UNIQUE REFERENCES notifications(id) ON DELETE CASCADE,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notification_id (notification_id),
  INDEX idx_metadata (metadata)
);
```

---

## Scaling Challenges & Solutions

### Challenge 1: Query Performance Degradation with Large Data Volume

**Problem:** As notifications table grows (millions of records), queries slow down

- Unindexed scans become expensive
- Pagination queries take longer

**Solution:**

1. **Strategic Indexing:**
   - Composite index on `(user_id, created_at DESC)` for pagination
   - Index on `(user_id, status)` for filtering by read status
   - Index on `(created_at DESC)` for time-based queries

2. **Query Optimization:**

   ```sql
   CREATE INDEX idx_notifications_pagination ON notifications(user_id, created_at DESC) WHERE is_deleted = FALSE;
   ```

3. **Pagination Strategy:**
   - Use cursor-based pagination instead of offset/limit
   - Cursor = timestamp + ID (unique, sortable)

### Challenge 2: Storage Space Explosion

**Problem:** Database size grows rapidly with metadata and read status tracking

**Solution:**

1. **Archival Strategy:**

   ```sql
   CREATE TABLE notifications_archive (
     LIKE notifications INCLUDING ALL
   );

   -- Archive old notifications (older than 90 days)
   INSERT INTO notifications_archive
   SELECT * FROM notifications
   WHERE created_at < NOW() - INTERVAL '90 days' AND is_deleted = TRUE;

   DELETE FROM notifications WHERE created_at < NOW() - INTERVAL '90 days' AND is_deleted = TRUE;
   ```

2. **Partitioning by Time:**
   ```sql
   CREATE TABLE notifications (
     ...
   ) PARTITION BY RANGE (created_at) (
     PARTITION jan2026 VALUES FROM ('2026-01-01') TO ('2026-02-01'),
     PARTITION feb2026 VALUES FROM ('2026-02-01') TO ('2026-03-01')
   );
   ```

### Challenge 3: Write Throughput Bottleneck

**Problem:** High concurrent writes from notification creation service

**Solution:**

1. **Connection Pooling:**
   - Use PgBouncer with min 20, max 100 connections
   - Reduce connection overhead

2. **Batch Inserts:**

   ```sql
   INSERT INTO notifications (user_id, title, message, type, priority)
   VALUES
     (uuid1, 'Title1', 'Message1', 'placement', 'high'),
     (uuid2, 'Title2', 'Message2', 'event', 'medium'),
     ...
   ON CONFLICT DO NOTHING;
   ```

3. **Async Processing:**
   - Use message queue (Redis, RabbitMQ) for notification creation
   - Background worker writes to database

### Challenge 4: Read Performance Under Load

**Problem:** Fetching notifications for many users simultaneously

**Solution:**

1. **Caching Layer:**
   - Redis cache for unread count per user
   - Cache notification list for 5-10 minutes
   - Invalidate on write

2. **Query Optimization:**
   ```sql
   -- Fast unread count
   SELECT COUNT(*) FROM notifications
   WHERE user_id = $1 AND status = 'unread' AND is_deleted = FALSE;
   ```

---

## SQL Queries for REST APIs

### Query 1: Fetch User Notifications (GET /api/notifications)

```sql
SELECT
  id, title, message, type, status, priority,
  created_at, read_at, related_entity_id, related_entity_type
FROM notifications
WHERE
  user_id = $1
  AND is_deleted = FALSE
  AND ($2::VARCHAR IS NULL OR type = $2)
  AND ($3::VARCHAR IS NULL OR status = $3)
ORDER BY created_at DESC
LIMIT $4 OFFSET $5;
```

**Parameters:**

- `$1`: user_id
- `$2`: type (placement, event, result, or NULL for all)
- `$3`: status (unread, read, or NULL for all)
- `$4`: LIMIT (20)
- `$5`: OFFSET ((page-1) \* limit)

### Query 2: Get Unread Count (GET /api/notifications/count)

```sql
SELECT
  COUNT(*) as unread_count,
  (SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_deleted = FALSE) as total_count
FROM notifications
WHERE user_id = $1 AND status = 'unread' AND is_deleted = FALSE;
```

### Query 3: Mark as Read (PUT /api/notifications/{id}/read)

```sql
UPDATE notifications
SET status = 'read', read_at = CURRENT_TIMESTAMP
WHERE id = $1 AND user_id = $2 AND is_deleted = FALSE
RETURNING id, status, read_at;
```

### Query 4: Mark All as Read (PUT /api/notifications/read-all)

```sql
UPDATE notifications
SET status = 'read', read_at = CURRENT_TIMESTAMP
WHERE user_id = $1 AND status = 'unread' AND is_deleted = FALSE
RETURNING id;
```

### Query 5: Delete Notification (DELETE /api/notifications/{id})

```sql
UPDATE notifications
SET is_deleted = TRUE
WHERE id = $1 AND user_id = $2
RETURNING id;
```

### Query 6: Create Notification (POST /api/notifications)

```sql
INSERT INTO notifications
(user_id, title, message, type, priority, related_entity_id, related_entity_type)
VALUES ($1, $2, $3, $4, $5, $6, $7)
RETURNING id, created_at;

-- If metadata exists
INSERT INTO notification_metadata (notification_id, metadata)
VALUES ($8, $9::JSONB);
```

### Query 7: Get Notifications by Type with Aggregation

```sql
SELECT
  type,
  COUNT(*) as total,
  SUM(CASE WHEN status = 'unread' THEN 1 ELSE 0 END) as unread_count,
  SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END) as high_priority
FROM notifications
WHERE user_id = $1 AND is_deleted = FALSE
GROUP BY type
ORDER BY total DESC;
```

### Query 8: Find High Priority Unread Notifications

```sql
SELECT
  id, title, message, type, priority, created_at
FROM notifications
WHERE
  user_id = $1
  AND status = 'unread'
  AND priority = 'high'
  AND is_deleted = FALSE
ORDER BY created_at DESC
LIMIT 10;
```

### Query 9: Search Notifications by Keyword

```sql
SELECT
  id, title, message, type, status, created_at
FROM notifications
WHERE
  user_id = $1
  AND is_deleted = FALSE
  AND (title ILIKE '%' || $2 || '%' OR message ILIKE '%' || $2 || '%')
ORDER BY created_at DESC
LIMIT 20;
```

### Query 10: Cleanup Soft Deleted Notifications

```sql
-- Permanently delete after 30 days
DELETE FROM notifications
WHERE is_deleted = TRUE AND updated_at < NOW() - INTERVAL '30 days';

-- Or move to archive
INSERT INTO notifications_archive
SELECT * FROM notifications
WHERE is_deleted = TRUE AND updated_at < NOW() - INTERVAL '30 days';

DELETE FROM notifications
WHERE is_deleted = TRUE AND updated_at < NOW() - INTERVAL '30 days';
```

---

## Performance Optimization Strategies

### 1. Index Strategy

```sql
-- Check unused indexes
SELECT * FROM pg_stat_user_indexes WHERE idx_scan = 0;

-- Analyze query plans
EXPLAIN ANALYZE SELECT * FROM notifications WHERE user_id = $1 LIMIT 20;
```

### 2. Connection Pooling Configuration

```
pool_mode = transaction
min_pool_size = 20
max_client_conn = 500
default_pool_size = 100
```

### 3. Vacuum and Analyze

```sql
-- Regular maintenance
VACUUM ANALYZE notifications;

-- Auto-vacuum settings
ALTER TABLE notifications SET (autovacuum_vacuum_scale_factor = 0.01);
```

### 4. Monitoring Queries

```sql
-- Find slow queries
SELECT query, mean_exec_time, calls FROM pg_stat_statements
ORDER BY mean_exec_time DESC LIMIT 10;

-- Check table size
SELECT pg_size_pretty(pg_total_relation_size('notifications'));

-- Check index effectiveness
SELECT schemaname, tablename, indexname, idx_scan
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;
```

---

## Backup & Disaster Recovery

```bash
# Full backup
pg_dump -U postgres -h localhost notifications_db > backup_$(date +%Y%m%d).sql

# Restore from backup
psql -U postgres -h localhost notifications_db < backup_20260506.sql

# Incremental backups with WAL
pg_basebackup -D /var/lib/postgresql/wal_backup -Fp -Pv
```
