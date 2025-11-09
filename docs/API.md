# API Documentation

Base URL: `http://localhost:3001` (development) or `https://your-api-domain.com` (production)

All API endpoints require authentication via JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Authentication

Authentication is handled by Supabase Auth. Obtain a JWT token by signing in through the frontend or directly via Supabase API.

## Ice Measurements

### Create Ice Measurement

**POST** `/api/ice-measurements`

Create a new ice depth measurement record.

**Request Body:**
```json
{
  "organization_id": "uuid",
  "measured_by": "uuid",
  "measurements": [
    { "row": 0, "col": 0, "depth": 1.25 },
    { "row": 0, "col": 1, "depth": 1.30 }
  ],
  "notes": "Optional notes",
  "avg_depth": 1.27,
  "min_depth": 1.25,
  "max_depth": 1.30
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "organization_id": "uuid",
  "measured_by": "uuid",
  "measured_at": "2024-01-15T10:30:00Z",
  "avg_depth": 1.27,
  "min_depth": 1.25,
  "max_depth": 1.30,
  "measurements": [...],
  "notes": "Optional notes",
  "created_at": "2024-01-15T10:30:00Z"
}
```

### Get All Measurements

**GET** `/api/ice-measurements?organizationId=uuid&limit=30&sort=measured_at:desc`

**Query Parameters:**
- `organizationId` (required): Organization UUID
- `limit` (optional): Number of records to return (default: 30)
- `sort` (optional): Sort field and order (default: `measured_at:desc`)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "uuid",
      "measured_by_name": "John Smith",
      "measured_at": "2024-01-15T10:30:00Z",
      ...
    }
  ]
}
```

### Get Single Measurement

**GET** `/api/ice-measurements/:id`

**Response:** `200 OK`

### Delete Measurement

**DELETE** `/api/ice-measurements/:id`

**Response:** `200 OK`
```json
{
  "message": "Measurement deleted successfully"
}
```

## Incidents

### Create Incident

**POST** `/api/incidents`

**Request Body:**
```json
{
  "organization_id": "uuid",
  "reported_by": "uuid",
  "incident_type": "Slip/Fall",
  "severity": "minor",
  "incident_datetime": "2024-01-15T14:30:00Z",
  "location": "Main Rink - Northeast Corner",
  "description": "Skater fell and injured wrist",
  "injured_party_name": "Jane Doe",
  "injured_party_age": "28",
  "injured_party_contact": "jane@example.com",
  "first_aid_provided": true,
  "first_aid_details": "Ice pack applied",
  "emergency_services_called": false,
  "immediate_actions_taken": "Assisted skater off ice"
}
```

**Response:** `201 Created`

### Get All Incidents

**GET** `/api/incidents?organizationId=uuid&status=open&sort=incident_datetime:desc`

**Query Parameters:**
- `organizationId` (required): Organization UUID
- `status` (optional): Filter by status (open, investigating, resolved, closed, all)
- `sort` (optional): Sort field and order

**Response:** `200 OK`

### Get Single Incident

**GET** `/api/incidents/:id`

**Response:** `200 OK`

### Update Incident

**PUT** `/api/incidents/:id`

**Request Body:** Partial incident object

**Response:** `200 OK`

### Update Incident Status

**PATCH** `/api/incidents/:id/status`

**Request Body:**
```json
{
  "status": "resolved"
}
```

**Response:** `200 OK`

## Checklists

### Templates

#### Get All Templates

**GET** `/api/checklists/templates?organizationId=uuid`

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "organization_id": "uuid",
    "name": "Morning Opening Checklist",
    "type": "opening",
    "description": "Complete before opening",
    "items": [
      {
        "id": "1",
        "text": "Turn on lights",
        "requires_photo": false,
        "requires_signature": false,
        "order_index": 0
      }
    ],
    "created_at": "2024-01-15T10:00:00Z"
  }
]
```

#### Create Template

**POST** `/api/checklists/templates`

**Request Body:**
```json
{
  "organization_id": "uuid",
  "name": "Evening Closing",
  "type": "closing",
  "description": "Complete before closing",
  "items": [...]
}
```

**Response:** `201 Created`

#### Update Template

**PUT** `/api/checklists/templates/:id`

**Response:** `200 OK`

#### Delete Template

**DELETE** `/api/checklists/templates/:id`

**Response:** `200 OK`

### Executions

#### Get All Executions

**GET** `/api/checklists/executions?organizationId=uuid&status=in_progress&limit=20&sort=started_at:desc`

**Query Parameters:**
- `organizationId` (required): Organization UUID
- `status` (optional): Filter by status
- `limit` (optional): Number of records
- `sort` (optional): Sort order

**Response:** `200 OK`

#### Get Single Execution

**GET** `/api/checklists/executions/:id`

**Response:** `200 OK`

#### Create Execution (Start Checklist)

**POST** `/api/checklists/executions`

**Request Body:**
```json
{
  "organization_id": "uuid",
  "template_id": "uuid",
  "started_by": "uuid"
}
```

**Response:** `201 Created`

#### Update Execution

**PUT** `/api/checklists/executions/:id`

**Request Body:**
```json
{
  "items": [
    {
      "id": "1",
      "text": "Turn on lights",
      "completed": true,
      "notes": "All lights working",
      "requires_photo": false,
      "requires_signature": false,
      "order_index": 0
    }
  ]
}
```

**Response:** `200 OK`

#### Complete Execution

**POST** `/api/checklists/executions/:id/complete`

**Request Body:**
```json
{
  "signature": "base64-encoded-signature-or-url"
}
```

**Response:** `200 OK`

## Users

### Get User Profile

**GET** `/api/users/profile`

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "full_name": "John Smith",
  "role": "ice_technician",
  "organization_id": "uuid",
  "organization_name": "University Recreation Center",
  "created_at": "2024-01-01T00:00:00Z"
}
```

### Update User Profile

**PUT** `/api/users/profile`

**Request Body:**
```json
{
  "full_name": "John A. Smith"
}
```

**Response:** `200 OK`

## Error Responses

All endpoints may return the following error responses:

**401 Unauthorized**
```json
{
  "error": "No authorization token provided"
}
```

**403 Forbidden**
```json
{
  "error": "Unauthorized"
}
```

**404 Not Found**
```json
{
  "error": "Resource not found"
}
```

**500 Internal Server Error**
```json
{
  "error": "Internal server error",
  "stack": "..." // Only in development
}
```

## Rate Limiting

Currently no rate limiting is implemented. Consider adding rate limiting in production using packages like `express-rate-limit`.

## Pagination

For endpoints returning lists, consider implementing cursor-based pagination for large datasets:

```
GET /api/incidents?cursor=uuid&limit=20
```

This is not yet implemented but recommended for Phase 2.
