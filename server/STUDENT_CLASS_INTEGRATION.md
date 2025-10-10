# Student Class Integration Update

## Overview
Student API responses now include class information (enrollments) so you can track which classes each student is enrolled in.

## Updated API Responses

### 1. Get All Students
**GET** `/api/students`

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
  "count": 1
}
```

### 2. Get Student by ID
**GET** `/api/students/:id`

**Response:**
```json
{
  "success": true,
  "data": {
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
}
```

### 3. Search Students
**GET** `/api/students?search=ahmad`

**Response:** Same format as get all students, but filtered by search term

### 4. Get Students by Madrasa
**GET** `/api/students?madrasa_id=1`

**Response:** Same format as get all students, but filtered by madrasa

## Class Information Structure

Each student now includes an `enrollments` array with the following structure:

```json
"enrollments": [
  {
    "id": 1,                    // Enrollment ID
    "enrolled_at": "2024-01-04T09:38:56.000Z",  // When enrolled
    "is_active": true,          // Whether enrollment is active
    "class": {
      "id": 1,                  // Class ID
      "name": "Alim 1st Year",  // Class name
      "description": "First year Alim course for advanced Islamic studies"  // Class description
    }
  }
]
```

## Key Features

### ✅ Active Enrollments Only
- Only shows active enrollments (`is_active: true`)
- Inactive enrollments are filtered out

### ✅ Complete Class Information
- Class ID, name, and description
- Enrollment date and status

### ✅ Madrasa Information
- Each student includes their madrasa details
- Madrasa ID, name, and address

### ✅ Multiple Class Support
- Students can be enrolled in multiple classes
- Each enrollment is shown separately

## Updated Methods

The following Student model methods now include class information:

1. **`findAll()`** - Get all students with classes
2. **`findByMadrasa(madrasaId)`** - Get students by madrasa with classes
3. **`findById(id)`** - Get student by ID with classes
4. **`findByEmail(email)`** - Get student by email with classes
5. **`search(searchTerm, madrasaId)`** - Search students with classes

## Sample Data

After running the seed script, you'll have:

- **3 Students**: Ahmad Ali, Fatima Khatun, Ibrahim Hossain
- **1 Class**: Alim 1st Year
- **All students enrolled** in the same class

## Usage Examples

### 1. Get All Students with Classes
```bash
curl -X GET http://localhost:3000/api/students \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 2. Get Student by ID with Classes
```bash
curl -X GET http://localhost:3000/api/students/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 3. Search Students with Classes
```bash
curl -X GET "http://localhost:3000/api/students?search=ahmad" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 4. Get Students by Madrasa with Classes
```bash
curl -X GET "http://localhost:3000/api/students?madrasa_id=1" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Benefits

1. **Complete Student Profile**: Now you can see which classes each student is enrolled in
2. **Better Tracking**: Track student progress across multiple classes
3. **Efficient Queries**: Get all information in one API call instead of multiple calls
4. **Consistent Data**: All student endpoints now return the same complete information

## Database Relationships

The integration uses the existing Prisma relationships:

```prisma
model User {
  enrollments   Enrollment[]
}

model Enrollment {
  student    User  @relation(fields: [student_id], references: [id])
  class      Class @relation(fields: [class_id], references: [id])
}

model Class {
  enrollments  Enrollment[]
}
```

## Notes

- Only active enrollments are shown
- Students without enrollments will have an empty `enrollments` array
- All existing API endpoints work the same way, just with additional class information
- No breaking changes to existing API contracts
