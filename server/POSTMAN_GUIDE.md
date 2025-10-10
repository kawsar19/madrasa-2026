# 📚 Madrasa Back API - Postman Testing Guide

## 🔐 Authentication Setup

### Step 1: Login করুন

প্রায় সব API-তেই authentication লাগে, তাই প্রথমে login করে token নিন।

#### প্রথমে একটি Madrasa এবং Principal তৈরি করুন (যদি না থাকে)

**Super Admin দিয়ে Login করুন (যদি থাকে):**
```
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}
```

**অথবা, নতুন Principal তৈরি করুন:**
```
POST http://localhost:3000/api/madrasas
Authorization: Bearer SUPER_ADMIN_TOKEN
Content-Type: application/json

{
  "name": "Al-Amin Madrasa",
  "address": "123 Main Street, Dhaka, Bangladesh",
  "phone": "+8801712345678",
  "email": "alamin@madrasa.com",
  "website": "https://alamin.edu.bd",
  "principal_name": "Maulana Abdul Karim",
  "subscription_plan": "basic",
  "principal_email": "principal@alamin.com",
  "principal_password": "principal123"
}
```

**Response থেকে `madrasa_id` এবং `principal` এর তথ্য save করুন।**

---

### Step 2: Principal হিসেবে Login করুন

```
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "principal@alamin.com",
  "password": "principal123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 2,
    "name": "Maulana Abdul Karim",
    "email": "principal@alamin.com",
    "role": "madrasa_principal",
    "madrasa_id": 1
  }
}
```

**এই `token` কপি করুন এবং সব request-এ ব্যবহার করুন।**

---

### Step 3: Postman-এ Token Setup

**Option 1: প্রতিটি Request-এ Headers যোগ করুন:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Option 2: Collection Level Authorization (Recommended):**
1. Postman-এ একটি নতুন Collection তৈরি করুন (নাম: "Madrasa API")
2. Collection-এ right-click করে "Edit" ক্লিক করুন
3. "Authorization" tab-এ যান
4. Type: "Bearer Token" সিলেক্ট করুন
5. Token field-এ আপনার token paste করুন
6. Save করুন

এখন এই collection-এর সব request automatically এই token ব্যবহার করবে।

---

## 📖 Classes API Endpoints (Principal Access)

### 1. **GET - সব Classes দেখুন**

Principal তার madrasa-র সব classes দেখতে পারবে।

```
GET http://localhost:3000/api/classes
Authorization: Bearer YOUR_TOKEN
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Class 1 - Arabic",
      "description": "Basic Arabic language class",
      "teacher_id": 3,
      "teacher_name": "Ustadh Ahmed",
      "teacher_email": "ahmed@alamin.com",
      "madrasa_id": 1,
      "max_students": 30,
      "enrolled_students": 15,
      "is_active": true,
      "created_at": "2025-10-01T10:00:00.000Z"
    }
  ],
  "count": 1
}
```

---

### 2. **POST - নতুন Class তৈরি করুন**

Principal নতুন class তৈরি করতে পারবে।

```
POST http://localhost:3000/api/classes
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "name": "Class 2 - Quran Recitation",
  "description": "Learn proper Quran recitation with Tajweed",
  "max_students": 25
}
```

**Teacher সহ Class তৈরি করতে চাইলে:**
```json
{
  "name": "Class 3 - Fiqh",
  "description": "Islamic Jurisprudence basics",
  "teacher_id": 3,
  "max_students": 30
}
```

**Response:**
```json
{
  "success": true,
  "message": "Class created successfully",
  "data": {
    "id": 2,
    "name": "Class 2 - Quran Recitation",
    "description": "Learn proper Quran recitation with Tajweed",
    "teacher_id": null,
    "madrasa_id": 1,
    "max_students": 25,
    "is_active": true,
    "created_at": "2025-10-01T11:00:00.000Z"
  }
}
```

---

### 3. **GET - নির্দিষ্ট Class দেখুন**

```
GET http://localhost:3000/api/classes/1
Authorization: Bearer YOUR_TOKEN
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Class 1 - Arabic",
    "description": "Basic Arabic language class",
    "teacher_id": 3,
    "teacher_name": "Ustadh Ahmed",
    "teacher_email": "ahmed@alamin.com",
    "madrasa_id": 1,
    "madrasa_name": "Al-Amin Madrasa",
    "max_students": 30,
    "is_active": true,
    "created_at": "2025-10-01T10:00:00.000Z"
  }
}
```

---

### 4. **GET - Class এর Students দেখুন**

```
GET http://localhost:3000/api/classes/1/students
Authorization: Bearer YOUR_TOKEN
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Class 1 - Arabic",
    "description": "Basic Arabic language class",
    "teacher_name": "Ustadh Ahmed",
    "enrolled_students": 2,
    "students": [
      {
        "id": 5,
        "name": "Student 1",
        "email": "student1@example.com",
        "enrolled_at": "2025-10-01T09:00:00.000Z"
      },
      {
        "id": 6,
        "name": "Student 2",
        "email": "student2@example.com",
        "enrolled_at": "2025-10-01T09:30:00.000Z"
      }
    ]
  }
}
```

---

### 5. **GET - Available Enrollment Slots দেখুন**

```
GET http://localhost:3000/api/classes/1/available-slots
Authorization: Bearer YOUR_TOKEN
```

**Response:**
```json
{
  "success": true,
  "data": {
    "max_students": 30,
    "enrolled_students": 15,
    "available_slots": 15
  }
}
```

---

### 6. **PUT - Class Update করুন**

Principal class এর তথ্য update করতে পারবে।

```
PUT http://localhost:3000/api/classes/1
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "name": "Class 1 - Advanced Arabic",
  "description": "Advanced Arabic language and grammar",
  "max_students": 35,
  "is_active": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Class updated successfully",
  "data": {
    "id": 1,
    "name": "Class 1 - Advanced Arabic",
    "description": "Advanced Arabic language and grammar",
    "teacher_id": 3,
    "madrasa_id": 1,
    "max_students": 35,
    "is_active": true,
    "updated_at": "2025-10-01T12:00:00.000Z"
  }
}
```

---

### 7. **PUT - Class-এ Teacher Assign করুন**

```
PUT http://localhost:3000/api/classes/1/assign-teacher
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "teacher_id": 3
}
```

**Response:**
```json
{
  "success": true,
  "message": "Teacher assigned successfully",
  "data": {
    "id": 1,
    "name": "Class 1 - Advanced Arabic",
    "teacher_id": 3,
    "madrasa_id": 1,
    "updated_at": "2025-10-01T13:00:00.000Z"
  }
}
```

---

### 8. **DELETE - Class Deactivate করুন**

Class delete না করে deactivate করা হয় (soft delete)।

```
DELETE http://localhost:3000/api/classes/1
Authorization: Bearer YOUR_TOKEN
```

**Response:**
```json
{
  "success": true,
  "message": "Class deactivated successfully",
  "data": {
    "id": 1,
    "name": "Class 1 - Advanced Arabic",
    "is_active": false,
    "updated_at": "2025-10-01T14:00:00.000Z"
  }
}
```

---

### 9. **PUT - Deactivated Class আবার Activate করুন**

```
PUT http://localhost:3000/api/classes/1/activate
Authorization: Bearer YOUR_TOKEN
```

**Response:**
```json
{
  "success": true,
  "message": "Class activated successfully",
  "data": {
    "id": 1,
    "name": "Class 1 - Advanced Arabic",
    "is_active": true,
    "updated_at": "2025-10-01T15:00:00.000Z"
  }
}
```

---

### 10. **GET - Class Search করুন**

```
GET http://localhost:3000/api/classes/search?q=Arabic
Authorization: Bearer YOUR_TOKEN
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Class 1 - Advanced Arabic",
      "description": "Advanced Arabic language and grammar",
      "teacher_name": "Ustadh Ahmed",
      "enrolled_students": 15
    }
  ],
  "count": 1,
  "query": "Arabic"
}
```

---

### 11. **GET - Class Statistics দেখুন**

Principal তার madrasa-র class statistics দেখতে পারবে।

```
GET http://localhost:3000/api/classes/stats
Authorization: Bearer YOUR_TOKEN
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total_classes": 5,
    "active_classes": 4,
    "avg_max_students": "28.5",
    "classes_with_teachers": 3
  }
}
```

---

## 🎯 Complete Postman Collection JSON

নিচের JSON কপি করে Postman-এ Import করতে পারবেন:

1. Postman খুলুন
2. "Import" বাটনে ক্লিক করুন
3. "Raw text" tab-এ যান
4. নিচের JSON paste করুন
5. "Import" ক্লিক করুন

```json
{
  "info": {
    "name": "Madrasa Back - Classes API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Login as Principal",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"principal@alamin.com\",\n  \"password\": \"principal123\"\n}"
            },
            "url": {
              "raw": "http://localhost:3000/api/auth/login",
              "protocol": "http",
              "host": ["localhost"],
              "port": "3000",
              "path": ["api", "auth", "login"]
            }
          }
        }
      ]
    },
    {
      "name": "Classes",
      "item": [
        {
          "name": "Get All Classes",
          "request": {
            "method": "GET",
            "header": [],
            "url": {
              "raw": "http://localhost:3000/api/classes",
              "protocol": "http",
              "host": ["localhost"],
              "port": "3000",
              "path": ["api", "classes"]
            }
          }
        },
        {
          "name": "Create New Class",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Class 1 - Arabic\",\n  \"description\": \"Basic Arabic language class\",\n  \"max_students\": 30\n}"
            },
            "url": {
              "raw": "http://localhost:3000/api/classes",
              "protocol": "http",
              "host": ["localhost"],
              "port": "3000",
              "path": ["api", "classes"]
            }
          }
        },
        {
          "name": "Get Class by ID",
          "request": {
            "method": "GET",
            "header": [],
            "url": {
              "raw": "http://localhost:3000/api/classes/1",
              "protocol": "http",
              "host": ["localhost"],
              "port": "3000",
              "path": ["api", "classes", "1"]
            }
          }
        },
        {
          "name": "Get Class with Students",
          "request": {
            "method": "GET",
            "header": [],
            "url": {
              "raw": "http://localhost:3000/api/classes/1/students",
              "protocol": "http",
              "host": ["localhost"],
              "port": "3000",
              "path": ["api", "classes", "1", "students"]
            }
          }
        },
        {
          "name": "Get Available Slots",
          "request": {
            "method": "GET",
            "header": [],
            "url": {
              "raw": "http://localhost:3000/api/classes/1/available-slots",
              "protocol": "http",
              "host": ["localhost"],
              "port": "3000",
              "path": ["api", "classes", "1", "available-slots"]
            }
          }
        },
        {
          "name": "Update Class",
          "request": {
            "method": "PUT",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Class 1 - Advanced Arabic\",\n  \"description\": \"Advanced Arabic language and grammar\",\n  \"max_students\": 35\n}"
            },
            "url": {
              "raw": "http://localhost:3000/api/classes/1",
              "protocol": "http",
              "host": ["localhost"],
              "port": "3000",
              "path": ["api", "classes", "1"]
            }
          }
        },
        {
          "name": "Assign Teacher",
          "request": {
            "method": "PUT",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"teacher_id\": 3\n}"
            },
            "url": {
              "raw": "http://localhost:3000/api/classes/1/assign-teacher",
              "protocol": "http",
              "host": ["localhost"],
              "port": "3000",
              "path": ["api", "classes", "1", "assign-teacher"]
            }
          }
        },
        {
          "name": "Deactivate Class",
          "request": {
            "method": "DELETE",
            "header": [],
            "url": {
              "raw": "http://localhost:3000/api/classes/1",
              "protocol": "http",
              "host": ["localhost"],
              "port": "3000",
              "path": ["api", "classes", "1"]
            }
          }
        },
        {
          "name": "Activate Class",
          "request": {
            "method": "PUT",
            "header": [],
            "url": {
              "raw": "http://localhost:3000/api/classes/1/activate",
              "protocol": "http",
              "host": ["localhost"],
              "port": "3000",
              "path": ["api", "classes", "1", "activate"]
            }
          }
        },
        {
          "name": "Search Classes",
          "request": {
            "method": "GET",
            "header": [],
            "url": {
              "raw": "http://localhost:3000/api/classes/search?q=Arabic",
              "protocol": "http",
              "host": ["localhost"],
              "port": "3000",
              "path": ["api", "classes", "search"],
              "query": [
                {
                  "key": "q",
                  "value": "Arabic"
                }
              ]
            }
          }
        },
        {
          "name": "Get Class Stats",
          "request": {
            "method": "GET",
            "header": [],
            "url": {
              "raw": "http://localhost:3000/api/classes/stats",
              "protocol": "http",
              "host": ["localhost"],
              "port": "3000",
              "path": ["api", "classes", "stats"]
            }
          }
        }
      ]
    }
  ],
  "auth": {
    "type": "bearer",
    "bearer": [
      {
        "key": "token",
        "value": "{{authToken}}",
        "type": "string"
      }
    ]
  }
}
```

---

## 🔑 Important Notes

### Role-based Access Control

1. **Super Admin** - সব madrasa-র classes access করতে পারে
2. **Madrasa Principal** - শুধু নিজের madrasa-র classes CRUD করতে পারে
3. **Teacher** - শুধু নিজের assigned classes দেখতে পারে (read-only)
4. **Student** - শুধু enrolled classes দেখতে পারে (read-only)

### Security Features

- ✅ JWT Token-based authentication
- ✅ Role-based authorization
- ✅ Madrasa context validation (principal শুধু নিজের madrasa access করতে পারে)
- ✅ Teacher validation (teacher same madrasa-র হতে হবে)
- ✅ Input validation using express-validator

### Testing Workflow

1. **Login** করে token নিন
2. **Create Class** - নতুন class তৈরি করুন
3. **Get Classes** - সব classes list দেখুন
4. **Update Class** - class info update করুন
5. **Assign Teacher** - class-এ teacher assign করুন
6. **Get Students** - class-এর enrolled students দেখুন
7. **Deactivate/Activate** - class deactivate/activate করুন

---

## 🐛 Troubleshooting

### Error: "Access token required"
- নিশ্চিত করুন যে Authorization header সঠিকভাবে set করা আছে
- Format: `Authorization: Bearer YOUR_TOKEN`

### Error: "Access denied - different madrasa context"
- আপনি অন্য madrasa-র class access করার চেষ্টা করছেন
- নিশ্চিত করুন যে class আপনার madrasa-র

### Error: "Teacher belongs to a different madrasa"
- Teacher এবং Class একই madrasa-র হতে হবে
- সঠিক teacher_id ব্যবহার করুন

### Error: "Validation failed"
- Request body check করুন
- Required fields: `name` (minimum 2 characters)
- Optional fields: `description`, `teacher_id`, `max_students`

---

## 📞 Support

কোনো সমস্যা হলে:
1. Server চালু আছে কিনা check করুন: `npm start`
2. Database connected আছে কিনা verify করুন
3. Token expired হয়ে গেলে আবার login করুন

Happy Testing! 🚀

