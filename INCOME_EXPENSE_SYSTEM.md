# আয়-ব্যয় ব্যবস্থাপনা সিস্টেম - সম্পূর্ণ গাইড

## ✅ সফলভাবে সম্পন্ন!

মাদরাসার জন্য একটি সম্পূর্ণ **আয়-ব্যয় ব্যবস্থাপনা সিস্টেম** তৈরি করা হয়েছে।

---

## 📋 Features (বৈশিষ্ট্যসমূহ)

### 1. **Dashboard (ড্যাশবোর্ড)**
- 💰 মোট আয় (Total Income)
- 💸 মোট ব্যয় (Total Expense)
- 📊 ব্যালেন্স (Balance)
- 📈 সাম্প্রতিক লেনদেন (Recent Transactions)

### 2. **আয়ের ক্যাটেগরি (Income Categories)**
- ছাত্র বেতন
- দান
- সরকারি অনুদান
- অন্যান্য আয়
- Custom categories তৈরি করা যাবে

### 3. **ব্যয়ের ক্যাটেগরি (Expense Categories)**
- শিক্ষক বেতন
- বিদ্যুৎ বিল
- পানি বিল
- রক্ষণাবেক্ষণ
- স্টেশনারি
- Custom categories তৈরি করা যাবে

### 4. **আয় Entry (Income Entry)**
- শিরোনাম
- বিবরণ
- পরিমাণ
- ক্যাটেগরি
- তারিখ
- পেমেন্ট পদ্ধতি
- রসিদ নম্বর

### 5. **ব্যয় Entry (Expense Entry)**
- শিরোনাম
- বিবরণ
- পরিমাণ
- ক্যাটেগরি
- তারিখ
- পেমেন্ট পদ্ধতি
- ভাউচার নম্বর
- বিক্রেতার নাম

### 6. **Category-wise দেখা**
- ক্যাটেগরি অনুযায়ী ফিল্টার করা যায়
- সব আয় এক জায়গায় দেখা যায়
- সব ব্যয় এক জায়গায় দেখা যায়

---

## 🗂️ Database Schema

### Income Categories Table
```sql
- id (auto increment)
- name (category name)
- description
- madrasa_id
- is_active
- created_by
- created_at
- updated_at
```

### Expense Categories Table
```sql
- id (auto increment)
- name (category name)
- description
- madrasa_id
- is_active
- created_by
- created_at
- updated_at
```

### Incomes Table
```sql
- id (auto increment)
- title
- description
- amount (decimal)
- category_id (foreign key)
- date
- payment_method
- receipt_number
- reference
- madrasa_id
- created_by
- is_verified
- verified_by
- verified_at
- created_at
- updated_at
```

### Expenses Table
```sql
- id (auto increment)
- title
- description
- amount (decimal)
- category_id (foreign key)
- date
- payment_method
- voucher_number
- vendor_name
- reference
- madrasa_id
- created_by
- is_approved
- approved_by
- approved_at
- created_at
- updated_at
```

---

## 🔗 API Endpoints

### Income Categories
- `GET /api/income-expense/income-categories` - সব ক্যাটেগরি দেখুন
- `POST /api/income-expense/income-categories` - নতুন ক্যাটেগরি তৈরি
- `PUT /api/income-expense/income-categories/:id` - ক্যাটেগরি আপডেট
- `DELETE /api/income-expense/income-categories/:id` - ক্যাটেগরি মুছুন

### Expense Categories
- `GET /api/income-expense/expense-categories` - সব ক্যাটেগরি দেখুন
- `POST /api/income-expense/expense-categories` - নতুন ক্যাটেগরি তৈরি
- `PUT /api/income-expense/expense-categories/:id` - ক্যাটেগরি আপডেট
- `DELETE /api/income-expense/expense-categories/:id` - ক্যাটেগরি মুছুন

### Incomes
- `GET /api/income-expense/incomes` - সব আয় দেখুন
  - Query params: `category_id`, `start_date`, `end_date`, `page`, `limit`
- `POST /api/income-expense/incomes` - নতুন আয় যুক্ত
- `PUT /api/income-expense/incomes/:id` - আয় আপডেট
- `DELETE /api/income-expense/incomes/:id` - আয় মুছুন

### Expenses
- `GET /api/income-expense/expenses` - সব ব্যয় দেখুন
  - Query params: `category_id`, `start_date`, `end_date`, `page`, `limit`
- `POST /api/income-expense/expenses` - নতুন ব্যয় যুক্ত
- `PUT /api/income-expense/expenses/:id` - ব্যয় আপডেট
- `DELETE /api/income-expense/expenses/:id` - ব্যয় মুছুন

### Statistics
- `GET /api/income-expense/stats` - পরিসংখ্যান দেখুন
  - Query params: `start_date`, `end_date`
  - Returns: `total_income`, `total_expense`, `balance`, `income_by_category`, `expense_by_category`

---

## 🎨 Frontend Features

### 4টি Tab আছে:

#### 1. **Dashboard Tab**
- তিনটি স্ট্যাট কার্ড (আয়, ব্যয়, ব্যালেন্স)
- সাম্প্রতিক ৫টি আয়
- সাম্প্রতিক ৫টি ব্যয়
- সুন্দর gradient design

#### 2. **Income Tab (আয়)**
- Category-wise filter
- সব আয়ের তালিকা
- "নতুন আয়" বাটন
- টেবিলে দেখানো হয়:
  - শিরোনাম
  - ক্যাটেগরি
  - পরিমাণ
  - তারিখ
  - রসিদ নম্বর

#### 3. **Expense Tab (ব্যয়)**
- Category-wise filter
- সব ব্যয়ের তালিকা
- "নতুন ব্যয়" বাটন
- টেবিলে দেখানো হয়:
  - শিরোনাম
  - ক্যাটেগরি
  - পরিমাণ
  - তারিখ
  - বিক্রেতার নাম

#### 4. **Categories Tab (ক্যাটেগরি)**
- আয়ের ক্যাটেগরি তালিকা
- ব্যয়ের ক্যাটেগরি তালিকা
- দুইটা আলাদা section
- "আয়ের ক্যাটেগরি" যুক্ত করার বাটন
- "ব্যয়ের ক্যাটেগরি" যুক্ত করার বাটন

---

## 📁 File Structure

### Backend:
```
server/
├── prisma/
│   ├── schema.prisma (Income/Expense models যুক্ত)
│   └── migrations/
│       └── 20251010_add_income_expense/
│           └── migration.sql
├── routes/
│   └── income-expense.js (নতুন route file)
└── index.js (route registered)
```

### Frontend:
```
app/
└── dashboard/
    └── income-expense/
        └── page.tsx (সম্পূর্ণ dashboard)
```

---

## 🚀 How to Use (কিভাবে ব্যবহার করবেন)

### 1. **Server চালু করুন:**
```bash
cd server
npm start
```
Server চলবে: http://localhost:8000

### 2. **Frontend চালু করুন:**
```bash
npm run dev
```
Frontend চলবে: http://localhost:3000

### 3. **ব্যবহার শুরু করুন:**

#### Step 1: ক্যাটেগরি তৈরি করুন
1. `/dashboard/income-expense` পেজে যান
2. "ক্যাটেগরি" tab এ ক্লিক করুন
3. "আয়ের ক্যাটেগরি" বাটনে ক্লিক করুন
4. ক্যাটেগরির নাম দিন (যেমন: "ছাত্র বেতন")
5. বিবরণ দিন (optional)
6. সংরক্ষণ করুন

একইভাবে "ব্যয়ের ক্যাটেগরি" তৈরি করুন।

#### Step 2: আয় যুক্ত করুন
1. "আয়" tab এ যান
2. "নতুন আয়" বাটনে ক্লিক করুন
3. ফর্ম পূরণ করুন:
   - শিরোনাম: "জানুয়ারি মাসের বেতন"
   - ক্যাটেগরি: "ছাত্র বেতন" select করুন
   - পরিমাণ: 50000
   - তারিখ select করুন
   - পেমেন্ট পদ্ধতি: "নগদ"
   - রসিদ নম্বর: "001" (optional)
4. সংরক্ষণ করুন

#### Step 3: ব্যয় যুক্ত করুন
1. "ব্যয়" tab এ যান
2. "নতুন ব্যয়" বাটনে ক্লিক করুন
3. ফর্ম পূরণ করুন:
   - শিরোনাম: "জানুয়ারি মাসের বিদ্যুৎ বিল"
   - ক্যাটেগরি: "বিদ্যুৎ বিল" select করুন
   - পরিমাণ: 5000
   - তারিখ select করুন
   - পেমেন্ট পদ্ধতি: "ব্যাংক"
   - বিক্রেতার নাম: "DESCO" (optional)
4. সংরক্ষণ করুন

#### Step 4: Dashboard দেখুন
1. "ড্যাশবোর্ড" tab এ যান
2. দেখবেন:
   - মোট আয়: ৳50,000
   - মোট ব্যয়: ৳5,000
   - ব্যালেন্স: ৳45,000

---

## 🎯 Key Features Highlights

### ✅ যা যা করা যাবে:

1. **✨ ক্যাটেগরি ম্যানেজমেন্ট**
   - আয়ের ক্যাটেগরি তৈরি
   - ব্যয়ের ক্যাটেগরি তৈরি
   - ক্যাটেগরি দেখা

2. **💰 আয় ম্যানেজমেন্ট**
   - নতুন আয় যুক্ত করা
   - আয়ের তালিকা দেখা
   - Category-wise filter করা
   - রসিদ নম্বর সহ record রাখা

3. **💸 ব্যয় ম্যানেজমেন্ট**
   - নতুন ব্যয় যুক্ত করা
   - ব্যয়ের তালিকা দেখা
   - Category-wise filter করা
   - ভাউচার ও বিক্রেতার তথ্য রাখা

4. **📊 পরিসংখ্যান**
   - মোট আয় দেখা
   - মোট ব্যয় দেখা
   - ব্যালেন্স calculation
   - Category-wise breakdown

5. **🔒 নিরাপত্তা**
   - শুধুমাত্র authenticated users
   - Madrasa-wise data isolation
   - Principal/Admin permission for categories

---

## 🎨 UI/UX Features

### Color Coding:
- 🟢 **সবুজ**: আয় সম্পর্কিত (Income)
- 🔴 **লাল**: ব্যয় সম্পর্কিত (Expense)
- 🔵 **নীল**: ব্যালেন্স (যদি positive)
- 🟠 **কমলা**: ব্যালেন্স (যদি negative)

### Design Elements:
- Gradient backgrounds
- Hero Icons
- Responsive tables
- Modal dialogs
- Beautiful stat cards
- Tab-based navigation

---

## 📝 Example Data

### আয়ের ক্যাটেগরি উদাহরণ:
- ছাত্র বেতন
- দান
- সরকারি অনুদান
- ভাড়া আয়
- অন্যান্য আয়

### ব্যয়ের ক্যাটেগরি উদাহরণ:
- শিক্ষক বেতন
- কর্মচারী বেতন
- বিদ্যুৎ বিল
- পানি বিল
- ইন্টারনেট বিল
- রক্ষণাবেক্ষণ
- স্টেশনারি
- পরিবহন
- খাবার
- অন্যান্য ব্যয়

---

## 🔐 Permissions

### Who can do what:

**Super Admin & Principal:**
- ✅ ক্যাটেগরি তৈরি করা
- ✅ ক্যাটেগরি মুছা/আপডেট করা
- ✅ আয় যুক্ত করা
- ✅ ব্যয় যুক্ত করা
- ✅ সব data দেখা
- ✅ Statistics দেখা

**Other Staff:**
- ✅ আয় যুক্ত করা (create permission থাকলে)
- ✅ ব্যয় যুক্ত করা (create permission থাকলে)
- ✅ Data দেখা
- ❌ ক্যাটেগরি তৈরি/মুছা করতে পারবে না

---

## 🎉 সম্পন্ন!

আপনার মাদরাসার জন্য একটি সম্পূর্ণ **আয়-ব্যয় ব্যবস্থাপনা সিস্টেম** প্রস্তুত!

এখন আপনি:
- ✅ আয়ের ক্যাটেগরি তৈরি করতে পারবেন
- ✅ ব্যয়ের ক্যাটেগরি তৈরি করতে পারবেন
- ✅ আয় entry দিতে পারবেন
- ✅ ব্যয় entry দিতে পারবেন
- ✅ Category-wise দেখতে পারবেন
- ✅ পরিসংখ্যান দেখতে পারবেন

সব কিছু বাংলায় এবং user-friendly! 🚀

