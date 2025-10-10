# Teacher Management API Guide

This guide provides comprehensive documentation for the Teacher Management APIs with proper permissions and profile picture upload functionality.

## Base URL
```
http://localhost:8000/api/teachers
```

## Authentication
All endpoints require a valid JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Permissions
- **Madrasa Principal**: Can create, view, edit, and delete teachers in their madrasa
- **Super Admin**: Can manage teachers across all madrasas
- **Teachers**: Can only view teachers in their own madrasa

---

## API Endpoints

### 1. Get All Teachers
**GET** `/api/teachers`

**Description**: Retrieve all teachers based on user permissions

**Headers**:
```
Authorization: Bearer <token>
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "teacher",
      "phone": "1234567890",
      "madrasa_id": 1,
      "age": 30,
      "profile_picture": "teacher-1234567890-123456789.jpg",
      "is_active": true,
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z",
      "madrasa": {
        "id": 1,
        "name": "Test Madrasa",
        "address": "Test Address"
      }
    }
  ],
  "count": 1
}
```

---

### 2. Get Teacher by ID
**GET** `/api/teachers/:id`

**Description**: Retrieve a specific teacher by ID

**Headers**:
```
Authorization: Bearer <token>
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "teacher",
    "phone": "1234567890",
    "madrasa_id": 1,
    "age": 30,
    "profile_picture": "teacher-1234567890-123456789.jpg",
    "is_active": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "madrasa": {
      "id": 1,
      "name": "Test Madrasa",
      "address": "Test Address"
    }
  }
}
```

---

### 3. Create New Teacher
**POST** `/api/teachers`

**Description**: Create a new teacher (Madrasa Principal and Super Admin only)

**Headers**:
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Body** (form-data):
```
name: John Doe
email: john@example.com
password: password123
phone: 1234567890
age: 30
profile_picture: [file upload - optional]
madrasa_id: 1 (only for Super Admin)
```

**Response**:
```json
{
  "success": true,
  "message": "Teacher created successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "teacher",
    "phone": "1234567890",
    "madrasa_id": 1,
    "age": 30,
    "profile_picture": "teacher-1234567890-123456789.jpg",
    "is_active": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "madrasa": {
      "id": 1,
      "name": "Test Madrasa",
      "address": "Test Address"
    }
  }
}
```

---

### 4. Update Teacher
**PUT** `/api/teachers/:id`

**Description**: Update teacher information (Madrasa Principal and Super Admin only)

**Headers**:
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Body** (form-data):
```
name: John Doe Updated
email: john.updated@example.com
phone: 0987654321
age: 31
is_active: true
profile_picture: [file upload - optional]
```

**Response**:
```json
{
  "success": true,
  "message": "Teacher updated successfully",
  "data": {
    "id": 1,
    "name": "John Doe Updated",
    "email": "john.updated@example.com",
    "role": "teacher",
    "phone": "0987654321",
    "madrasa_id": 1,
    "age": 31,
    "profile_picture": "teacher-1234567890-987654321.jpg",
    "is_active": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "madrasa": {
      "id": 1,
      "name": "Test Madrasa",
      "address": "Test Address"
    }
  }
}
```

---

### 5. Delete Teacher
**DELETE** `/api/teachers/:id`

**Description**: Delete a teacher (Madrasa Principal and Super Admin only)

**Headers**:
```
Authorization: Bearer <token>
```

**Response**:
```json
{
  "success": true,
  "message": "Teacher deleted successfully"
}
```

---

### 6. Upload Profile Picture Only
**POST** `/api/teachers/:id/upload-profile`

**Description**: Upload or update profile picture for a teacher

**Headers**:
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Body** (form-data):
```
profile_picture: [file upload - required]
```

**Response**:
```json
{
  "success": true,
  "message": "Profile picture uploaded successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "teacher",
    "phone": "1234567890",
    "madrasa_id": 1,
    "age": 30,
    "profile_picture": "teacher-1234567890-123456789.jpg",
    "is_active": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 7. Get Profile Picture
**GET** `/api/teachers/:id/profile-picture`

**Description**: Retrieve teacher's profile picture

**Response**: Returns the image file directly

---

### 8. Get Teachers by Madrasa
**GET** `/api/teachers/madrasa/:madrasaId`

**Description**: Get all teachers for a specific madrasa

**Headers**:
```
Authorization: Bearer <token>
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "teacher",
      "phone": "1234567890",
      "madrasa_id": 1,
      "age": 30,
      "profile_picture": "teacher-1234567890-123456789.jpg",
      "is_active": true,
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "count": 1
}
```

---

### 9. Get Teacher Statistics
**GET** `/api/teachers/stats/:madrasaId`

**Description**: Get teacher statistics for a madrasa

**Headers**:
```
Authorization: Bearer <token>
```

**Response**:
```json
{
  "success": true,
  "data": {
    "total_teachers": 5,
    "active_teachers": 5,
    "teachers_with_profile_pictures": 3,
    "madrasa_id": 1
  }
}
```

---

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
  "message": "Access denied - different madrasa"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Teacher not found"
}
```

### 409 Conflict
```json
{
  "success": false,
  "message": "Email already exists"
}
```

### 400 Bad Request
```json
{
  "success": false,
  "message": "Name, email, and password are required"
}
```

---

## File Upload Specifications

### Profile Picture Requirements:
- **File Types**: Only image files (JPEG, PNG, GIF, etc.)
- **File Size**: Maximum 5MB
- **Storage**: Files are stored in `uploads/profiles/` directory
- **Naming**: Files are renamed with format `teacher-{timestamp}-{random}.{extension}`

### Accessing Profile Pictures:
Profile pictures can be accessed via:
```
http://localhost:8000/uploads/profiles/{filename}
```

---

## Testing in Postman

### 1. Authentication Setup
First, login to get a JWT token:
```
POST http://localhost:8000/api/auth/login
Body: {
  "email": "principal@example.com",
  "password": "password123"
}
```

### 2. Set Authorization Header
In Postman, go to the Authorization tab and select "Bearer Token", then paste your JWT token.

### 3. Test Teacher Creation
```
POST http://localhost:8000/api/teachers
Content-Type: multipart/form-data
Body:
- name: Test Teacher
- email: teacher@example.com
- password: password123
- phone: 1234567890
- age: 30
- profile_picture: [select image file]
```

### 4. Test File Upload
```
POST http://localhost:8000/api/teachers/1/upload-profile
Content-Type: multipart/form-data
Body:
- profile_picture: [select image file]
```

---

## Permission Matrix

| Role | Create | Read | Update | Delete | Upload Picture |
|------|--------|------|--------|--------|----------------|
| Super Admin | ✅ All Madrasas | ✅ All Madrasas | ✅ All Madrasas | ✅ All Madrasas | ✅ All Madrasas |
| Madrasa Principal | ✅ Own Madrasa | ✅ Own Madrasa | ✅ Own Madrasa | ✅ Own Madrasa | ✅ Own Madrasa |
| Teacher | ❌ | ✅ Own Madrasa | ❌ | ❌ | ❌ |
| Student | ❌ | ❌ | ❌ | ❌ | ❌ |
| Staff | ❌ | ❌ | ❌ | ❌ | ❌ |

---

## Notes

1. **Profile Picture Handling**: When updating a teacher, if a new profile picture is uploaded, the old one is automatically deleted.

2. **Madrasa Context**: Teachers can only be managed within the context of their assigned madrasa (except for Super Admin).

3. **File Cleanup**: When a teacher is deleted, their profile picture file is also deleted from the server.

4. **Validation**: Email addresses must be unique across all users in the system.

5. **Password Security**: Passwords are hashed using bcrypt with 12 salt rounds.

6. **Subscription Check**: All endpoints respect the subscription expiry system - users from expired madrasas will be automatically logged out.
