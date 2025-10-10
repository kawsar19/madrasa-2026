# Student Enrollment API Guide

## Overview
Student enrollment API allows teachers, principals, and administrators to manage student records and enrollments. Only authorized users (teacher, madrasa_principal, kormochari, super_admin) can access these endpoints.

## Authentication
All endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Base URL
```
http://localhost:3000/api/students
```

## Endpoints

### 1. Get All Students
**GET** `/api/students`

**Query Parameters:**
- `madrasa_id` (optional): Filter by madrasa ID (super_admin only)
- `search` (optional): Search by name, email, phone, father_name, etc.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Ahmad Ali",
      "email": "ahmad@example.com",
      "phone": "01712345678",
      "father_name": "Abdul Karim",
      "mother_name": "Fatima Begum",
      "village": "Village Name",
      "union": "Union Name",
      "upozilla": "Upazila Name",
      "district": "District Name",
      "gender": "male",
      "birth_certificate_number": "123456789",
      "age": 15,
      "madrasa_id": 1,
      "is_active": true,
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "count": 1
}
```

### 2. Get Student Statistics
**GET** `/api/students/stats`

**Query Parameters:**
- `madrasa_id` (optional): Filter by madrasa ID (super_admin only)

**Response:**
```json
{
  "success": true,
  "data": {
    "total_students": 25,
    "by_gender": [
      { "gender": "male", "_count": { "id": 15 } },
      { "gender": "female", "_count": { "id": 10 } }
    ],
    "by_district": [
      { "district": "Dhaka", "_count": { "id": 20 } },
      { "district": "Chittagong", "_count": { "id": 5 } }
    ],
    "madrasa_id": 1
  }
}
```

### 3. Get Student by ID
**GET** `/api/students/:id`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Ahmad Ali",
    "email": "ahmad@example.com",
    "phone": "01712345678",
    "father_name": "Abdul Karim",
    "mother_name": "Fatima Begum",
    "village": "Village Name",
    "union": "Union Name",
    "upozilla": "Upazila Name",
    "district": "District Name",
    "gender": "male",
    "birth_certificate_number": "123456789",
    "age": 15,
    "madrasa_id": 1,
    "is_active": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "enrollments": [
      {
        "id": 1,
        "enrolled_at": "2024-01-01T00:00:00.000Z",
        "is_active": true,
        "class": {
          "id": 1,
          "name": "Alim 1st Year",
          "description": "First year Alim class"
        }
      }
    ]
  }
}
```

### 4. Get Student Enrollments
**GET** `/api/students/:id/enrollments`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "class_id": 1,
      "enrolled_at": "2024-01-01T00:00:00.000Z",
      "is_active": true,
      "class": {
        "id": 1,
        "name": "Alim 1st Year",
        "description": "First year Alim class",
        "max_students": 30,
        "madrasa": {
          "id": 1,
          "name": "Default Madrasa"
        }
      }
    }
  ],
  "count": 1
}
```

### 5. Create New Student
**POST** `/api/students`

**Request Body:**
```json
{
  "name": "Ahmad Ali",
  "email": "ahmad@example.com",
  "password": "password123",
  "phone": "01712345678",
  "age": 15,
  "father_name": "Abdul Karim",
  "mother_name": "Fatima Begum",
  "village": "Village Name",
  "union": "Union Name",
  "upozilla": "Upazila Name",
  "district": "District Name",
  "gender": "male",
  "birth_certificate_number": "123456789",
  "madrasa_id": 1
}
```

**Required Fields:**
- `name`: Student's full name
- `email`: Valid email address (must be unique)
- `password`: Password (minimum 6 characters)

**Optional Fields:**
- `phone`: Phone number
- `age`: Age (1-100)
- `father_name`: Father's name
- `mother_name`: Mother's name
- `village`: Village name
- `union`: Union name
- `upozilla`: Upazila name
- `district`: District name
- `gender`: "male", "female", or "other"
- `birth_certificate_number`: Birth certificate number
- `madrasa_id`: Madrasa ID (auto-set for non-super_admin users)

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Ahmad Ali",
    "email": "ahmad@example.com",
    "role": "student",
    "phone": "01712345678",
    "father_name": "Abdul Karim",
    "mother_name": "Fatima Begum",
    "village": "Village Name",
    "union": "Union Name",
    "upozilla": "Upazila Name",
    "district": "District Name",
    "gender": "male",
    "birth_certificate_number": "123456789",
    "age": 15,
    "madrasa_id": 1,
    "is_active": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Student created successfully"
}
```

### 6. Enroll Student in Class
**POST** `/api/students/:id/enroll`

**Request Body:**
```json
{
  "class_id": 1
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "student_id": 1,
    "class_id": 1,
    "enrolled_at": "2024-01-01T00:00:00.000Z",
    "is_active": true,
    "student": {
      "id": 1,
      "name": "Ahmad Ali",
      "email": "ahmad@example.com"
    },
    "class": {
      "id": 1,
      "name": "Alim 1st Year",
      "description": "First year Alim class"
    }
  },
  "message": "Student enrolled successfully"
}
```

### 7. Update Student
**PUT** `/api/students/:id`

**Request Body:** (Same as create, but all fields optional except validation)

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Ahmad Ali Updated",
    "email": "ahmad@example.com",
    "role": "student",
    "phone": "01712345678",
    "father_name": "Abdul Karim",
    "mother_name": "Fatima Begum",
    "village": "Village Name",
    "union": "Union Name",
    "upozilla": "Upazila Name",
    "district": "District Name",
    "gender": "male",
    "birth_certificate_number": "123456789",
    "age": 16,
    "madrasa_id": 1,
    "is_active": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Student updated successfully"
}
```

### 8. Activate Student
**PATCH** `/api/students/:id/activate`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Ahmad Ali",
    "email": "ahmad@example.com",
    "role": "student",
    "is_active": true,
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Student activated successfully"
}
```

### 9. Deactivate Student
**PATCH** `/api/students/:id/deactivate`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Ahmad Ali",
    "email": "ahmad@example.com",
    "role": "student",
    "is_active": false,
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Student deactivated successfully"
}
```

### 10. Delete Student
**DELETE** `/api/students/:id`

**Response:**
```json
{
  "success": true,
  "message": "Student deleted successfully"
}
```

## Error Responses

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
  "required_roles": ["teacher", "madrasa_principal", "kormochari", "super_admin"],
  "user_role": "student"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Student not found"
}
```

### 409 Conflict
```json
{
  "success": false,
  "message": "Email already exists"
}
```

### 400 Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "msg": "Name is required",
      "param": "name",
      "location": "body"
    }
  ]
}
```

## Authorization Rules

1. **Super Admin**: Can access all students from all madrasas
2. **Madrasa Principal**: Can only access students from their own madrasa
3. **Kormochari**: Can only access students from their own madrasa
4. **Teacher**: Can only access students from their own madrasa
5. **Student**: Cannot access any student management endpoints

## Notes

- All timestamps are in ISO 8601 format
- Phone numbers should be in Bangladeshi format
- Gender must be one of: "male", "female", "other"
- Age must be between 1 and 100
- Email addresses must be unique across all users
- Passwords are automatically hashed before storage
- Madrasa ID is automatically set for non-super_admin users
