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
