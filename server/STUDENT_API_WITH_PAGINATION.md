# Student API with Pagination, Search & Filters

## Overview
Student API এখন pagination, search, এবং multiple filters support করে। সব features একই API endpoint দিয়ে করা যায়।

## Main API Endpoint

### GET /api/students
**Description**: Get all students with pagination, search, and filters

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `search` (optional): Search term (searches in name, email, phone, father_name, mother_name, village, union, upozilla, district, birth_certificate_number)
- `class_id` (optional): Filter by class ID
- `gender` (optional): Filter by gender (male, female, other)
- `district` (optional): Filter by district
- `madrasa_id` (optional): Filter by madrasa ID (super admin only)

## API Examples

### 1. Get All Students (Basic)
```bash
GET /api/students
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Ahmad Ali",
      "email": "ahmad.ali@student.com",
      "role": "student",
      "phone": "01700000005",
      "madrasa_id": 1,
      "age": 15,
      "father_name": null,
      "mother_name": null,
      "village": null,
      "union": null,
      "upozilla": null,
      "district": null,
      "gender": null,
      "birth_certificate_number": null,
      "is_active": true,
      "created_at": "2024-01-04T09:38:56.000Z",
      "updated_at": "2024-01-04T09:38:56.000Z",
      "madrasa": {
        "id": 1,
        "name": "Default Madrasa",
        "address": "123 Islamic Street, Dhaka"
      },
      "enrollments": [
        {
          "id": 1,
          "enrolled_at": "2024-01-04T09:38:56.000Z",
          "is_active": true,
          "class": {
            "id": 1,
            "name": "Alim 1st Year",
            "description": "First year Alim course for advanced Islamic studies"
          }
        }
      ]
    }
  ],
  "count": 1,
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "pages": 1
  }
}
```

### 2. Pagination
```bash
GET /api/students?page=2&limit=5
```

### 3. Search Students
```bash
GET /api/students?search=ahmad
```

### 4. Filter by Class
```bash
GET /api/students?class_id=1
```

### 5. Filter by Gender
```bash
GET /api/students?gender=male
```

### 6. Filter by District
```bash
GET /api/students?district=Dhaka
```

### 7. Combined Filters
```bash
GET /api/students?search=ahmad&class_id=1&gender=male&page=1&limit=5
```

### 8. Filter by Madrasa (Super Admin only)
```bash
GET /api/students?madrasa_id=1
```

## Class-Specific Endpoint

### GET /api/students/class/:classId
**Description**: Get students enrolled in a specific class

**Path Parameters:**
- `classId`: Class ID

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `search` (optional): Search term
- `gender` (optional): Filter by gender
- `district` (optional): Filter by district

**Example:**
```bash
GET /api/students/class/1?page=1&limit=10&search=ahmad
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Ahmad Ali",
      "email": "ahmad.ali@student.com",
      // ... other student fields
      "enrollments": [
        {
          "id": 1,
          "enrolled_at": "2024-01-04T09:38:56.000Z",
          "is_active": true,
          "class": {
            "id": 1,
            "name": "Alim 1st Year",
            "description": "First year Alim course for advanced Islamic studies"
          }
        }
      ]
    }
  ],
  "count": 1,
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "pages": 1
  },
  "class_id": 1
}
```

## Other Endpoints

### GET /api/students/:id
**Description**: Get student by ID (includes class information)

### GET /api/students/:id/enrollments
**Description**: Get student's enrollments

### GET /api/students/stats
**Description**: Get student statistics

## Search Capabilities

The search functionality searches in the following fields:
- `name` - Student name
- `email` - Student email
- `phone` - Student phone
- `father_name` - Father's name
- `mother_name` - Mother's name
- `village` - Village name
- `union` - Union name
- `upozilla` - Upazila name
- `district` - District name
- `birth_certificate_number` - Birth certificate number

## Filter Options

### Class Filter
- Filter students by specific class ID
- Only shows students enrolled in that class
- Works with active enrollments only

### Gender Filter
- `male` - Male students
- `female` - Female students
- `other` - Other gender

### District Filter
- Filter by district name
- Case-insensitive matching

### Madrasa Filter
- Only available for super admin
- Filter students by madrasa ID

## Pagination Details

### Pagination Object
```json
{
  "pagination": {
    "page": 1,        // Current page number
    "limit": 10,      // Items per page
    "total": 25,      // Total number of students
    "pages": 3        // Total number of pages
  }
}
```

### Default Values
- `page`: 1
- `limit`: 10

### Maximum Limit
- No hard limit set, but recommended to keep under 100 for performance

## Performance Considerations

1. **Database Indexing**: Ensure proper indexes on:
   - `users.role` and `users.is_active`
   - `users.madrasa_id`
   - `users.gender`
   - `users.district`
   - `enrollments.student_id` and `enrollments.class_id`

2. **Query Optimization**: 
   - Uses Prisma's `select` to only fetch needed fields
   - Uses `Promise.all` for parallel queries
   - Filters active enrollments only

3. **Caching**: Consider implementing caching for frequently accessed data

## Error Handling

### Common Error Responses

**400 Bad Request:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [...]
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "Access token required"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "message": "Access denied - different madrasa"
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "message": "Error fetching students",
  "error": "Database connection error"
}
```

## Usage Examples

### Frontend Integration

```javascript
// Get students with pagination
const getStudents = async (page = 1, limit = 10, filters = {}) => {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
    ...filters
  });
  
  const response = await fetch(`/api/students?${params}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  return response.json();
};

// Usage examples
const students = await getStudents(1, 10, { search: 'ahmad' });
const classStudents = await getStudents(1, 10, { class_id: '1' });
const maleStudents = await getStudents(1, 10, { gender: 'male' });
```

### cURL Examples

```bash
# Basic pagination
curl -X GET "http://localhost:3000/api/students?page=1&limit=5" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Search with filters
curl -X GET "http://localhost:3000/api/students?search=ahmad&class_id=1&gender=male" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Class-specific students
curl -X GET "http://localhost:3000/api/students/class/1?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Benefits

1. **Single API Endpoint**: All functionality in one endpoint
2. **Flexible Filtering**: Multiple filter combinations
3. **Efficient Pagination**: Handles large datasets
4. **Class Integration**: Shows student-class relationships
5. **Search Capability**: Comprehensive search across multiple fields
6. **Performance Optimized**: Uses efficient database queries
7. **Consistent Response Format**: Same structure across all endpoints

## Migration Notes

- All existing API calls will continue to work
- New parameters are optional
- Response format includes additional pagination information
- Class information is now included in all student responses
