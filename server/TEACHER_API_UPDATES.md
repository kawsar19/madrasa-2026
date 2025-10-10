# Teacher API Updates

## New Fields Added

### 1. has_edit_permission (Boolean)
- **Type**: Boolean
- **Default**: false
- **Description**: Determines if the teacher has permission to edit certain data
- **Usage**: Can be used to control teacher access to sensitive operations

### 2. Address Fields (Same as Student)
- **father_name** (String): Father's name
- **mother_name** (String): Mother's name  
- **village** (String): Village name
- **union** (String): Union name
- **upozilla** (String): Upazila name
- **district** (String): District name
- **gender** (String): Gender (Male/Female)

## Updated API Endpoints

### 1. Create Teacher
**POST** `/api/teachers`

**Request Body:**
```json
{
  "name": "Maulana Muhammad Ali",
  "email": "teacher@example.com",
  "password": "password123",
  "phone": "01700000003",
  "age": 40,
  "has_edit_permission": true,
  "father_name": "Abdul Karim",
  "mother_name": "Fatima Begum",
  "village": "Dhanmondi",
  "union": "Dhanmondi Union",
  "upozilla": "Dhanmondi",
  "district": "Dhaka",
  "gender": "Male"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Teacher created successfully",
  "data": {
    "id": 1,
    "name": "Maulana Muhammad Ali",
    "email": "teacher@example.com",
    "role": "teacher",
    "phone": "01700000003",
    "madrasa_id": 1,
    "age": 40,
    "profile_picture": null,
    "is_active": true,
    "has_edit_permission": true,
    "father_name": "Abdul Karim",
    "mother_name": "Fatima Begum",
    "village": "Dhanmondi",
    "union": "Dhanmondi Union",
    "upozilla": "Dhanmondi",
    "district": "Dhaka",
    "gender": "Male",
    "created_at": "2024-01-04T15:37:31.000Z",
    "updated_at": "2024-01-04T15:37:31.000Z",
    "madrasa": {
      "id": 1,
      "name": "Default Madrasa",
      "address": "123 Islamic Street, Dhaka"
    }
  }
}
```

### 2. Update Teacher
**PUT** `/api/teachers/:id`

**Request Body:**
```json
{
  "name": "Updated Teacher Name",
  "email": "updated@example.com",
  "phone": "01700000004",
  "age": 42,
  "has_edit_permission": false,
  "father_name": "Updated Father Name",
  "mother_name": "Updated Mother Name",
  "village": "Updated Village",
  "union": "Updated Union",
  "upozilla": "Updated Upazila",
  "district": "Updated District",
  "gender": "Male"
}
```

### 3. Get All Teachers
**GET** `/api/teachers`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Maulana Muhammad Ali",
      "email": "teacher@defaultmadrasa.com",
      "role": "teacher",
      "phone": "01700000003",
      "madrasa_id": 1,
      "age": 40,
      "profile_picture": null,
      "is_active": true,
      "has_edit_permission": true,
      "father_name": "Abdul Karim",
      "mother_name": "Fatima Begum",
      "village": "Dhanmondi",
      "union": "Dhanmondi Union",
      "upozilla": "Dhanmondi",
      "district": "Dhaka",
      "gender": "Male",
      "created_at": "2024-01-04T15:37:31.000Z",
      "updated_at": "2024-01-04T15:37:31.000Z",
      "madrasa": {
        "id": 1,
        "name": "Default Madrasa",
        "address": "123 Islamic Street, Dhaka"
      }
    }
  ],
  "count": 1
}
```

### 4. Get Teacher by ID
**GET** `/api/teachers/:id`

**Response:** Same format as individual teacher object above

### 5. Get Teachers by Madrasa
**GET** `/api/teachers/madrasa/:madrasaId`

**Response:** Same format as get all teachers

## Sample Data

After running the seed script, you'll have a teacher with the following data:

```json
{
  "name": "Maulana Muhammad Ali",
  "email": "teacher@defaultmadrasa.com",
  "phone": "01700000003",
  "age": 40,
  "has_edit_permission": true,
  "father_name": "Abdul Karim",
  "mother_name": "Fatima Begum",
  "village": "Dhanmondi",
  "union": "Dhanmondi Union",
  "upozilla": "Dhanmondi",
  "district": "Dhaka",
  "gender": "Male"
}
```

## Usage Examples

### 1. Create Teacher with Edit Permission
```bash
curl -X POST http://localhost:3000/api/teachers \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Teacher",
    "email": "newteacher@example.com",
    "password": "password123",
    "phone": "01700000008",
    "age": 35,
    "has_edit_permission": true,
    "father_name": "Father Name",
    "mother_name": "Mother Name",
    "village": "Village Name",
    "union": "Union Name",
    "upozilla": "Upazila Name",
    "district": "District Name",
    "gender": "Male"
  }'
```

### 2. Update Teacher's Edit Permission
```bash
curl -X PUT http://localhost:3000/api/teachers/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "has_edit_permission": false
  }'
```

### 3. Get Teachers with Edit Permission
```bash
curl -X GET http://localhost:3000/api/teachers \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Database Schema Changes

The following fields were added to the `users` table:

```sql
-- Teacher specific fields
has_edit_permission   Boolean?  DEFAULT false

-- Address fields (same as student)
father_name           String?
mother_name           String?
village               String?
union                 String?
upozilla              String?
district              String?
gender                String?
```

## Migration Applied

Migration `20251004153731_add_teacher_fields` has been applied to add these new fields to the database.

## Notes

1. **has_edit_permission**: This field can be used to control which teachers can perform certain administrative tasks
2. **Address Fields**: These are the same fields used for students, providing consistency across the system
3. **Backward Compatibility**: All new fields are optional, so existing API calls will continue to work
4. **Default Values**: has_edit_permission defaults to false for security
5. **Validation**: All existing validation rules still apply for required fields

## Testing

You can test these updates using:
1. Postman with the provided examples
2. The existing test files (update them to include new fields)
3. Direct API calls using curl or similar tools

Make sure to use a valid JWT token from a principal or super admin account for testing.
