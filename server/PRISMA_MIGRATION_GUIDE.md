# Prisma Migration Guide - Madrasa Backend

এই guide আপনাকে দেখাবে কিভাবে আপনার existing PostgreSQL-based backend project কে Prisma ORM দিয়ে upgrade করতে পারেন।

## 🚀 Prisma-র সুবিধা

### Before (Raw SQL + pg):
```javascript
// Raw SQL queries
const text = `
  INSERT INTO users (name, email, password, role, phone, madrasa_id, age, is_active)
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
  RETURNING id, name, email, role, phone, madrasa_id, age, is_active, created_at, updated_at
`;
const values = [name, email, hashedPassword, role, phone, madrasa_id, age, true];
const result = await query(text, values);
```

### After (Prisma):
```javascript
// Clean, type-safe Prisma queries
const user = await prisma.user.create({
  data: {
    name,
    email,
    password: hashedPassword,
    role,
    phone,
    madrasa_id,
    age,
    is_active: true
  },
  select: {
    id: true,
    name: true,
    email: true,
    role: true,
    phone: true,
    madrasa_id: true,
    age: true,
    is_active: true,
    created_at: true,
    updated_at: true
  }
});
```

## 📋 Installation Steps

### 1. Install Prisma Dependencies
```bash
npm install @prisma/client
npm install -D prisma
```

### 2. Initialize Prisma
```bash
npx prisma init
```

### 3. Update package.json scripts
```json
{
  "scripts": {
    "db:migrate": "prisma migrate dev",
    "db:generate": "prisma generate",
    "db:studio": "prisma studio",
    "db:seed": "node prisma/seed.js"
  }
}
```

### 4. Environment Configuration
Add to your `.env` file:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/madrasa_db?schema=public"
```

## 🗄️ Database Schema

### Prisma Schema (`prisma/schema.prisma`)
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  student
  teacher
  kormochari
  madrasa_principal
  super_admin
}

enum SubscriptionPlan {
  basic
  premium
  enterprise
}

model Madrasa {
  id                    Int               @id @default(autoincrement())
  name                  String
  address               String?
  phone                 String?
  email                 String?
  website               String?
  principal_name        String?
  is_active             Boolean           @default(true)
  subscription_plan     SubscriptionPlan  @default(basic)
  subscription_expires_at DateTime?
  created_at            DateTime          @default(now())
  updated_at            DateTime          @updatedAt

  // Relations
  users                 User[]
  classes               Class[]
  subjects              Subject[]

  @@map("madrasas")
}

model User {
  id            Int       @id @default(autoincrement())
  name          String
  email         String    @unique
  password      String
  role          UserRole
  phone         String?
  madrasa_id    Int?
  age           Int?
  is_active     Boolean   @default(true)
  last_login_at DateTime?
  created_at    DateTime  @default(now())
  updated_at    DateTime  @updatedAt

  // Relations
  madrasa       Madrasa?  @relation(fields: [madrasa_id], references: [id], onDelete: SetNull)
  taught_classes Class[]  @relation("ClassTeacher")
  taught_subjects Subject[] @relation("SubjectTeacher")
  enrollments   Enrollment[]

  @@map("users")
}

model Class {
  id           Int      @id @default(autoincrement())
  name         String
  description  String?
  teacher_id   Int?
  madrasa_id   Int
  max_students Int      @default(30)
  is_active    Boolean  @default(true)
  created_at   DateTime @default(now())
  updated_at   DateTime @updatedAt

  // Relations
  teacher      User?       @relation("ClassTeacher", fields: [teacher_id], references: [id], onDelete: SetNull)
  madrasa      Madrasa     @relation(fields: [madrasa_id], references: [id], onDelete: Cascade)
  enrollments  Enrollment[]
  subjects     Subject[]

  @@map("classes")
}

model Enrollment {
  id         Int      @id @default(autoincrement())
  student_id Int
  class_id   Int
  enrolled_at DateTime @default(now())
  is_active  Boolean  @default(true)

  // Relations
  student    User  @relation(fields: [student_id], references: [id], onDelete: Cascade)
  class      Class @relation(fields: [class_id], references: [id], onDelete: Cascade)

  @@unique([student_id, class_id])
  @@map("enrollments")
}

model Subject {
  id          Int      @id @default(autoincrement())
  name        String
  description String?
  class_id    Int
  teacher_id  Int?
  madrasa_id  Int
  credits     Int      @default(3)
  is_active   Boolean  @default(true)
  created_at  DateTime @default(now())
  updated_at  DateTime @updatedAt

  // Relations
  class       Class  @relation(fields: [class_id], references: [id], onDelete: Cascade)
  teacher     User?  @relation("SubjectTeacher", fields: [teacher_id], references: [id], onDelete: SetNull)
  madrasa     Madrasa @relation(fields: [madrasa_id], references: [id], onDelete: Cascade)

  @@map("subjects")
}
```

## 🔄 Migration Commands

### 1. Generate Prisma Client
```bash
npm run db:generate
```

### 2. Create and Run Migration
```bash
npm run db:migrate
```

### 3. Seed Database
```bash
npm run db:seed
```

### 4. Open Prisma Studio
```bash
npm run db:studio
```

## 📊 Model Comparison

### User Model - Before vs After

#### Before (Raw SQL):
```javascript
class User {
  static async create(userData) {
    const { name, email, password, role, phone, madrasa_id, age } = userData;
    
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    const text = `
      INSERT INTO users (name, email, password, role, phone, madrasa_id, age, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, name, email, role, phone, madrasa_id, age, is_active, created_at, updated_at
    `;
    const values = [name, email, hashedPassword, role, phone, madrasa_id, age, true];
    const result = await query(text, values);
    return result.rows[0];
  }

  static async findById(id) {
    const text = 'SELECT * FROM users WHERE id = $1';
    const values = [id];
    const result = await query(text, values);
    return result.rows[0];
  }
}
```

#### After (Prisma):
```javascript
class UserPrisma {
  static async create(userData) {
    const { name, email, password, role, phone, madrasa_id, age } = userData;
    
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        phone,
        madrasa_id,
        age,
        is_active: true
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        is_active: true,
        created_at: true,
        updated_at: true
      }
    });
    
    return user;
  }

  static async findById(id) {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      include: {
        madrasa: {
          select: {
            id: true,
            name: true,
            address: true
          }
        }
      }
    });
    
    return user;
  }
}
```

## 🛠️ Route Updates

### Before (Raw SQL):
```javascript
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: error.message
    });
  }
});
```

### After (Prisma):
```javascript
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const user = await UserPrisma.findById(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    
    // Prisma-specific error handling
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: error.message
    });
  }
});
```

## 🔧 Configuration Updates

### Database Connection (`config/prisma.js`)
```javascript
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

const testConnection = async () => {
  try {
    await prisma.$connect();
    console.log('✅ Prisma Database connected successfully');
    return true;
  } catch (err) {
    console.error('❌ Prisma Database connection error:', err.message);
    return false;
  }
};

const closePrisma = async () => {
  try {
    await prisma.$disconnect();
    console.log('✅ Prisma connection closed');
  } catch (err) {
    console.error('❌ Error closing Prisma connection:', err.message);
  }
};

module.exports = {
  prisma,
  testConnection,
  closePrisma
};
```

## 📈 Benefits of Prisma

### 1. **Type Safety**
- Auto-generated TypeScript types
- Compile-time error checking
- Better IDE support

### 2. **Developer Experience**
- IntelliSense and auto-completion
- Built-in query logging
- Prisma Studio for database management

### 3. **Database Migrations**
- Version-controlled schema changes
- Automatic migration generation
- Rollback capabilities

### 4. **Query Builder**
- Intuitive syntax
- Relationship handling
- Optimized queries

### 5. **Error Handling**
- Structured error codes
- Better error messages
- Consistent error handling

## 🚀 Next Steps

1. **Install Dependencies**: `npm install`
2. **Generate Client**: `npm run db:generate`
3. **Run Migration**: `npm run db:migrate`
4. **Seed Database**: `npm run db:seed`
5. **Update Routes**: Replace old models with Prisma models
6. **Test**: Verify all endpoints work correctly
7. **Deploy**: Update production environment

## 📚 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs/)
- [Prisma Client API Reference](https://www.prisma.io/docs/reference/api-reference/prisma-client-reference)
- [Database Migrations Guide](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [Prisma Studio](https://www.prisma.io/docs/concepts/components/prisma-studio)

## ⚠️ Important Notes

1. **Backup**: Always backup your database before migration
2. **Testing**: Test thoroughly in development environment
3. **Gradual Migration**: Consider migrating one model at a time
4. **Error Handling**: Update error handling for Prisma-specific errors
5. **Performance**: Monitor query performance after migration

---

এই migration guide অনুসরণ করে আপনি সহজেই আপনার Madrasa Backend project কে Prisma ORM দিয়ে upgrade করতে পারবেন। Prisma আপনার development experience কে অনেক উন্নত করবে এবং code maintainability বাড়াবে।
