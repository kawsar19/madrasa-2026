# Teacher Leave Management System

## 📋 সম্পূর্ণ সিস্টেম সারাংশ

### ✅ সম্পন্ন কাজ

## 1. Database Schema & Migration
- ✅ `teacher_leaves` টেবিল তৈরি হয়েছে
- ✅ Prisma schema আপডেট হয়েছে
- ✅ Relations যুক্ত হয়েছে (teacher, reviewer)

### Database Fields:
- `id`: Primary key
- `teacher_id`: শিক্ষকের ID
- `leave_type`: ছুটির ধরন (casual, sick, annual, emergency, unpaid)
- `start_date`: শুরুর তারিখ
- `end_date`: শেষের তারিখ
- `total_days`: মোট দিন
- `reason`: কারণ
- `status`: স্ট্যাটাস (pending, approved, rejected, cancelled)
- `reviewed_by`: যিনি রিভিউ করেছেন
- `reviewed_at`: রিভিউ করার সময়
- `review_notes`: রিভিউ নোট
- `madrasa_id`: মাদরাসা ID
- `created_at`, `updated_at`: টাইমস্ট্যাম্প

---

## 2. Backend API Routes

### Base URL: `/api/teacher-leaves`

#### ✅ GET `/` - সব ছুটির তালিকা
**Query Parameters:**
- `status`: pending, approved, rejected, cancelled
- `teacher_id`: নির্দিষ্ট শিক্ষকের ছুটি
- `page`: পেজ নম্বর
- `limit`: লিমিট

**Access:** 
- Teachers: শুধু নিজের ছুটি দেখতে পারবে
- Principal: সব শিক্ষকের ছুটি দেখতে পারবে

#### ✅ GET `/:id` - একটি নির্দিষ্ট ছুটি দেখা

#### ✅ POST `/` - নতুন ছুটির আবেদন (Teachers Only)
**Body:**
```json
{
  "leave_type": "casual",
  "start_date": "2025-01-15",
  "end_date": "2025-01-17",
  "reason": "পারিবারিক কারণে"
}
```

**Features:**
- Auto-calculate total days
- Check for overlapping leaves
- Validate dates

#### ✅ PUT `/:id` - ছুটি আপডেট (Pending leaves only)

#### ✅ PATCH `/:id/cancel` - ছুটি বাতিল (Teachers)

#### ✅ PATCH `/:id/review` - ছুটি অনুমোদন/প্রত্যাখ্যান (Principal Only)
**Body:**
```json
{
  "status": "approved", // or "rejected"
  "review_notes": "অনুমোদিত"
}
```

#### ✅ GET `/stats/summary` - Statistics
**Returns:**
- pending, approved, rejected, cancelled counts
- total_approved_days

---

## 3. Frontend Pages

### ✅ Page 1: ছুটির আবেদন (Request Leave)
**Path:** `/dashboard/teacher-leaves/request`
**Access:** Teachers only

**Features:**
- 5 ধরনের ছুটি select করা যায়
- Beautiful card-based leave type selection
- Date range picker
- Auto-calculate total days
- Reason textarea
- Form validation
- Success/error alerts

### ✅ Page 2: ছুটির ইতিহাস (Leave History)
**Path:** `/dashboard/teacher-leaves/history`
**Access:** Teachers

**Features:**
- সব ছুটির তালিকা দেখা
- Statistics cards (pending, approved, rejected, cancelled, total days)
- Filter by status (tabs)
- Color-coded status badges
- Leave type badges
- Cancel pending leaves
- View review notes
- Responsive design

### ✅ Page 3: ছুটি অনুমোদন (Leave Approvals)
**Path:** `/dashboard/teacher-leaves/approvals`
**Access:** Principal only

**Features:**
- সব শিক্ষকদের ছুটির আবেদন দেখা
- Teacher information display
- Statistics dashboard
- Filter by status
- Review interface with notes
- Approve/Reject buttons
- View approved/rejected history

---

## 4. Permissions System

### Added Permissions:
- `manage_teacher_leaves` - ছুটির আবেদন করা (Teachers)
- `view_teacher_leaves` - ছুটির ইতিহাস দেখা (Teachers)
- `approve_teacher_leaves` - ছুটি অনুমোদন (Principal)

### Role Access:
**Teacher:**
- ✅ Request leave
- ✅ View own leave history
- ✅ Cancel own pending leaves
- ✅ Update pending leaves

**Principal:**
- ✅ View all teachers' leaves
- ✅ Approve/Reject leaves
- ✅ Add review notes
- ✅ View statistics

---

## 5. Sidebar Navigation

### নতুন মেনু যুক্ত হয়েছে:

**Teachers দেখবে:**
- 📅 ছুটির আবেদন (CalendarDaysIcon)
- 📋 ছুটির ইতিহাস (ClipboardDocumentCheckIcon)

**Principal দেখবে:**
- 📅 ছুটির আবেদন (যদি teacher হয়)
- 📋 ছুটির ইতিহাস
- ✅ ছুটি অনুমোদন (CheckCircleIcon)

---

## 6. API Integration (Frontend)

### Added to `lib/api.ts`:

```typescript
export const teacherLeavesAPI = {
  getAll: (params?) => {...},
  getById: (id) => {...},
  create: (data) => {...},
  update: (id, data) => {...},
  cancel: (id) => {...},
  review: (id, data) => {...},
  getStats: () => {...},
};
```

---

## 🎨 UI/UX Features

### Design Highlights:
1. **Beautiful Cards** - Gradient backgrounds, shadows, transitions
2. **Color Coding:**
   - 🟡 Pending - Yellow
   - 🟢 Approved - Green
   - 🔴 Rejected - Red
   - ⚫ Cancelled - Gray
3. **Responsive** - Mobile, tablet, desktop সবে কাজ করবে
4. **Bengali Text** - সম্পূর্ণ বাংলা ইন্টারফেস
5. **Icons** - Heroicons ব্যবহার করা হয়েছে
6. **Loading States** - Spinners, disabled buttons
7. **Kalpurush Font** - সুন্দর বাংলা font

---

## 📊 Leave Types

1. **নৈমিত্তিক ছুটি (Casual Leave)** - Blue
2. **অসুস্থতার ছুটি (Sick Leave)** - Red
3. **বার্ষিক ছুটি (Annual Leave)** - Green
4. **জরুরি ছুটি (Emergency Leave)** - Orange
5. **বেতন ছাড়া ছুটি (Unpaid Leave)** - Gray

---

## 🔐 Security Features

1. **Role-based access control**
2. **Teachers can only see/manage their own leaves**
3. **Principals can see all leaves**
4. **Overlapping leave validation**
5. **Status validation** (can't update approved/rejected)
6. **Authentication required**

---

## 🚀 How to Use

### For Teachers:

1. **ছুটির আবেদন জমা দিন:**
   - Sidebar থেকে "ছুটির আবেদন" click করুন
   - ছুটির ধরন select করুন
   - তারিখ দিন
   - কারণ লিখুন
   - "আবেদন জমা দিন" click করুন

2. **ইতিহাস দেখুন:**
   - Sidebar থেকে "ছুটির ইতিহাস" click করুন
   - সব আবেদন দেখুন
   - Filter by status
   - Pending আবেদন বাতিল করতে পারবেন

### For Principal:

1. **অনুমোদন দিন:**
   - Sidebar থেকে "ছুটি অনুমোদন" click করুন
   - "অপেক্ষমাণ" filter select করুন
   - "পর্যালোচনা করুন" button click করুন
   - মন্তব্য লিখুন (optional)
   - "অনুমোদন করুন" অথবা "প্রত্যাখ্যান করুন" click করুন

---

## 📁 File Structure

```
server/
├── routes/teacher-leaves.js          ✅ Backend API routes
├── prisma/
│   ├── schema.prisma                 ✅ Updated with TeacherLeave model
│   └── migrations/
│       └── 20251013_add_teacher_leaves/
│           └── migration.sql         ✅ Migration file

app/
├── dashboard/
│   └── teacher-leaves/
│       ├── request/page.tsx          ✅ Request leave page
│       ├── history/page.tsx          ✅ Leave history page
│       └── approvals/page.tsx        ✅ Leave approvals page (Principal)

lib/
├── api.ts                            ✅ Added teacherLeavesAPI
└── permissions.ts                    ✅ Added leave permissions

components/
└── Sidebar.tsx                       ✅ Added CheckCircleIcon
```

---

## ✨ Complete Feature List

✅ Database schema with relations  
✅ Backend API with all CRUD operations  
✅ Leave request form with validation  
✅ Leave history with filters  
✅ Leave approval system  
✅ Statistics dashboard  
✅ Role-based permissions  
✅ Overlapping leave detection  
✅ Review system with notes  
✅ Cancel functionality  
✅ Beautiful UI/UX  
✅ Responsive design  
✅ Bengali language support  
✅ Kalpurush font integration  
✅ Navigation menu integration  

---

## 🎉 System Ready!

The Teacher Leave Management System is **fully functional** and ready to use!

**Backend:** Running on port 8000  
**Frontend:** http://localhost:3000  

**Login Credentials:**
- **Principal:** principal@alameen.edu.bd / principal123
- **Teacher:** (any teacher email from seed data) / teacher123

---

## 📞 Support

যদি কোন সমস্যা হয়:
1. Backend server চালু আছে কিনা check করুন
2. Frontend dev server চালু আছে কিনা check করুন
3. Database connection check করুন
4. Browser console এ error দেখুন

**Enjoy the new Teacher Leave Management System!** 🎊

