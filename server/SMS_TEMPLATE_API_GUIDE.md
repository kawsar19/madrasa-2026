# SMS Template API Guide

## Overview
Madrasa principals can create, update, get, and manage SMS templates for sending messages to parents and students.

## Authentication
All SMS template APIs require authentication with JWT token. Only `madrasa_principal` and `super_admin` roles can access these endpoints.

**Headers Required:**
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

## API Endpoints

### 1. Get All SMS Templates
**GET** `/api/sms-templates`

**Query Parameters:**
- `category` (optional): Filter by category (attendance, exam, fee, general, emergency, meeting, result, admission)
- `search` (optional): Search in template name or content
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Example Request:**
```bash
GET /api/sms-templates?category=attendance&search=absent&page=1&limit=5
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Attendance Alert",
      "content": "Dear parent, your child was absent today. Please contact the madrasa for more information.",
      "category": "attendance",
      "madrasa_id": 1,
      "created_by": 2,
      "is_active": true,
      "created_at": "2024-01-04T09:38:56.000Z",
      "updated_at": "2024-01-04T09:38:56.000Z",
      "creator": {
        "id": 2,
        "name": "Maulana Abdul Rahman",
        "email": "principal@defaultmadrasa.com"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 5,
    "total": 8,
    "pages": 2
  }
}
```

### 2. Get SMS Template by ID
**GET** `/api/sms-templates/:id`

**Example Request:**
```bash
GET /api/sms-templates/1
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Attendance Alert",
    "content": "Dear parent, your child was absent today. Please contact the madrasa for more information.",
    "category": "attendance",
    "madrasa_id": 1,
    "created_by": 2,
    "is_active": true,
    "created_at": "2024-01-04T09:38:56.000Z",
    "updated_at": "2024-01-04T09:38:56.000Z",
    "creator": {
      "id": 2,
      "name": "Maulana Abdul Rahman",
      "email": "principal@defaultmadrasa.com"
    }
  }
}
```

### 3. Create New SMS Template
**POST** `/api/sms-templates`

**Request Body:**
```json
{
  "name": "Custom Template",
  "content": "Your custom SMS message here (max 160 characters)",
  "category": "general"
}
```

**Example Request:**
```bash
POST /api/sms-templates
Content-Type: application/json

{
  "name": "Welcome Message",
  "content": "Welcome to our madrasa! Classes start tomorrow at 8 AM.",
  "category": "general"
}
```

**Response:**
```json
{
  "success": true,
  "message": "SMS template created successfully",
  "data": {
    "id": 9,
    "name": "Welcome Message",
    "content": "Welcome to our madrasa! Classes start tomorrow at 8 AM.",
    "category": "general",
    "madrasa_id": 1,
    "created_by": 2,
    "is_active": true,
    "created_at": "2024-01-04T10:00:00.000Z",
    "updated_at": "2024-01-04T10:00:00.000Z",
    "creator": {
      "id": 2,
      "name": "Maulana Abdul Rahman",
      "email": "principal@defaultmadrasa.com"
    }
  }
}
```

### 4. Update SMS Template
**PUT** `/api/sms-templates/:id`

**Request Body:**
```json
{
  "name": "Updated Template Name",
  "content": "Updated SMS content (max 160 characters)",
  "category": "attendance"
}
```

**Example Request:**
```bash
PUT /api/sms-templates/1
Content-Type: application/json

{
  "name": "Updated Attendance Alert",
  "content": "Dear parent, your child was absent today. Please contact us for details.",
  "category": "attendance"
}
```

**Response:**
```json
{
  "success": true,
  "message": "SMS template updated successfully",
  "data": {
    "id": 1,
    "name": "Updated Attendance Alert",
    "content": "Dear parent, your child was absent today. Please contact us for details.",
    "category": "attendance",
    "madrasa_id": 1,
    "created_by": 2,
    "is_active": true,
    "created_at": "2024-01-04T09:38:56.000Z",
    "updated_at": "2024-01-04T10:05:00.000Z",
    "creator": {
      "id": 2,
      "name": "Maulana Abdul Rahman",
      "email": "principal@defaultmadrasa.com"
    }
  }
}
```

### 5. Delete SMS Template
**DELETE** `/api/sms-templates/:id`

**Example Request:**
```bash
DELETE /api/sms-templates/1
```

**Response:**
```json
{
  "success": true,
  "message": "SMS template deleted successfully"
}
```

### 6. Get All Categories
**GET** `/api/sms-templates/categories`

**Example Request:**
```bash
GET /api/sms-templates/categories
```

**Response:**
```json
{
  "success": true,
  "data": [
    "attendance",
    "exam",
    "fee",
    "general",
    "emergency",
    "meeting",
    "result",
    "admission"
  ]
}
```

### 7. Duplicate SMS Template
**POST** `/api/sms-templates/:id/duplicate`

**Request Body:**
```json
{
  "name": "Duplicated Template Name"
}
```

**Example Request:**
```bash
POST /api/sms-templates/1/duplicate
Content-Type: application/json

{
  "name": "Attendance Alert Copy"
}
```

**Response:**
```json
{
  "success": true,
  "message": "SMS template duplicated successfully",
  "data": {
    "id": 10,
    "name": "Attendance Alert Copy",
    "content": "Dear parent, your child was absent today. Please contact the madrasa for more information.",
    "category": "attendance",
    "madrasa_id": 1,
    "created_by": 2,
    "is_active": true,
    "created_at": "2024-01-04T10:10:00.000Z",
    "updated_at": "2024-01-04T10:10:00.000Z",
    "creator": {
      "id": 2,
      "name": "Maulana Abdul Rahman",
      "email": "principal@defaultmadrasa.com"
    }
  }
}
```

## Sample Data Available

After running the seed script, you'll have these sample SMS templates:

1. **Attendance Alert** (attendance category)
2. **Exam Reminder** (exam category)
3. **Fee Payment Reminder** (fee category)
4. **Holiday Notice** (general category)
5. **Emergency Notice** (emergency category)
6. **Parent Meeting** (meeting category)
7. **Result Published** (result category)
8. **New Admission** (admission category)

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Name and content are required"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Access token required"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Insufficient permissions",
  "required_roles": ["madrasa_principal", "super_admin"],
  "user_role": "teacher"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "SMS template not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Failed to create SMS template",
  "error": "Database connection error"
}
```

## Testing the APIs

You can test these APIs using:

1. **Postman** - Import the endpoints and test with proper authentication
2. **curl** commands - Use the examples above with your JWT token
3. **Test script** - Run `node test-sms-templates.js` (update the JWT token first)

## Getting JWT Token

To get a JWT token for testing:

1. Login as principal: `POST /api/auth/login`
2. Use the returned token in Authorization header

**Login Request:**
```json
{
  "email": "principal@defaultmadrasa.com",
  "password": "admin123"
}
```

## Features

✅ **CRUD Operations**: Create, Read, Update, Delete SMS templates
✅ **Category Management**: Organize templates by categories
✅ **Search & Filter**: Search by name/content, filter by category
✅ **Pagination**: Handle large numbers of templates
✅ **Duplicate Templates**: Copy existing templates
✅ **Multi-tenant**: Each madrasa has its own templates
✅ **Role-based Access**: Only principals and super admins can manage
✅ **Validation**: Content length limit (160 characters for SMS)
✅ **Soft Delete**: Templates are marked as inactive, not permanently deleted
