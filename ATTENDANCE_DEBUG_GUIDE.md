# Attendance Dashboard Debugging Guide

## 🔍 সমস্যা: Class 10 এর Attendance Dashboard এ দেখাচ্ছে না

### ✅ চেক করার Steps:

---

## Step 1: Browser Console Check

### 1.1 Browser খুলুন:
```
http://localhost:3000/dashboard
```

### 1.2 Console Open করুন:
- **Chrome/Edge**: F12 বা Right-click → Inspect → Console tab
- **Firefox**: F12 → Console tab
- **Safari**: Cmd+Option+C

### 1.3 Console এ দেখুন:
```
Class Class 10 (ID: 10) attendance: {...}
```

**যদি দেখায়:**
```javascript
{
  success: true,
  data: [ ... ]  // কিছু data আছে
}
```
✅ API কাজ করছে, data পাচ্ছে

**যদি দেখায়:**
```javascript
{
  success: true,
  data: []  // খালি array
}
```
❌ Database এ attendance নেই বা date mismatch

---

## Step 2: Database Check

### 2.1 Prisma Studio Open করুন:
```bash
cd server
npx prisma studio
```
Browser এ খুলবে: `http://localhost:5555`

### 2.2 `attendance` Table Check করুন:
1. Left sidebar এ `attendance` click করুন
2. দেখুন কোন records আছে কিনা
3. Filter করুন:
   - `class_id = 10`
   - `date = আজকের date`

**যদি records না থাকে:**
❌ Attendance সঠিকভাবে save হয়নি

**যদি records থাকে:**
✅ Data আছে, তাহলে date format issue হতে পারে

---

## Step 3: Date Format Check

### 3.1 Console এ Check করুন:
```javascript
console.log('Selected Date:', selectedDate);
// Output: 2025-10-11
```

### 3.2 Database এ Date Check করুন:
Prisma Studio তে `attendance` table এ `date` column দেখুন:
```
2025-10-11T00:00:00.000Z
```

**যদি date match না করে:**
❌ Date format মিলছে না

---

## Step 4: API Response Check

### 4.1 Network Tab Check করুন:
1. Browser DevTools → Network tab
2. Dashboard reload করুন
3. Filter করুন: `attendance`
4. `class/10?date=2025-10-11` এই request খুঁজুন
5. Click করে Response দেখুন

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "class_id": 10,
      "student_id": 5,
      "status": "present",
      "date": "2025-10-11T00:00:00.000Z",
      "student": {
        "name": "...",
        "email": "..."
      }
    }
  ]
}
```

---

## 🔧 Quick Fixes:

### Fix 1: Attendance আবার নিন
```
1. Go to: /dashboard/attendance/take
2. Select "Class 10"
3. Mark attendance for students
4. Submit
5. Go back to dashboard
6. Refresh page
```

### Fix 2: Date Check করুন
```
1. Dashboard এ date picker check করুন
2. Ensure আজকের date select করা আছে
3. Date change করে দেখুন
```

### Fix 3: Browser Cache Clear করুন
```
1. Ctrl+Shift+Delete (Chrome)
2. Clear cache
3. Reload page (Ctrl+F5)
```

### Fix 4: Server Restart করুন
```bash
# Terminal 1: Stop server
lsof -ti:8000 | xargs kill -9

# Terminal 2: Start server
cd server
npm start
```

---

## 🐛 Common Issues & Solutions:

### Issue 1: Console shows empty data array
**Problem:** Database এ attendance নেই  
**Solution:**
```
1. Prisma Studio check করুন
2. Attendance table এ records আছে কিনা দেখুন
3. যদি না থাকে, attendance আবার নিন
```

### Issue 2: Date mismatch
**Problem:** Frontend date এবং Database date match করছে না  
**Solution:**
```javascript
// Check timezone
console.log(new Date().toISOString());
// Should be: 2025-10-11T...

// Database date should match
```

### Issue 3: API returns 404
**Problem:** Endpoint ঠিক নেই  
**Solution:**
```
Check URL: 
http://localhost:8000/api/attendance/class/10?date=2025-10-11

Should return data, not 404
```

### Issue 4: Authentication Error
**Problem:** Token expired বা invalid  
**Solution:**
```
1. Logout
2. Login again
3. Token refresh হবে
4. Dashboard reload করুন
```

---

## 📊 Manual Test করুন:

### Test 1: Direct API Call
```bash
# Get a valid token first (from browser localStorage)
# Then test:

curl "http://localhost:8000/api/attendance/class/10?date=2025-10-11" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected:**
```json
{
  "success": true,
  "data": [...]
}
```

### Test 2: Check All Classes
```javascript
// Browser console এ run করুন:
fetch('http://localhost:8000/api/classes', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
})
.then(r => r.json())
.then(d => console.log('Classes:', d.data));

// Class 10 আছে কিনা দেখুন
```

### Test 3: Check Today's Attendance for Class 10
```javascript
// Browser console এ run করুন:
const today = new Date().toISOString().split('T')[0];
fetch(`http://localhost:8000/api/attendance/class/10?date=${today}`, {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
})
.then(r => r.json())
.then(d => console.log('Class 10 Attendance:', d));
```

---

## ✅ Checklist:

- [ ] Server running (Port 8000)
- [ ] Frontend running (Port 3000)
- [ ] Logged in as Principal/Teacher
- [ ] Attendance নেওয়া হয়েছে Class 10 এর জন্য
- [ ] Database এ attendance records আছে
- [ ] Browser console এ errors নেই
- [ ] Network tab এ API call successful
- [ ] Date picker সঠিক date দেখাচ্ছে

---

## 🔍 Final Check:

### Console Commands:
```javascript
// 1. Check selected date
console.log('Selected Date:', selectedDate);

// 2. Check API URL
console.log('API URL:', process.env.NEXT_PUBLIC_API_URL);

// 3. Check auth token
console.log('Token:', localStorage.getItem('token') ? 'Present' : 'Missing');

// 4. Fetch class 10 attendance manually
const today = new Date().toISOString().split('T')[0];
fetch(`http://localhost:8000/api/attendance/class/10?date=${today}`, {
  headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
})
.then(r => r.json())
.then(d => {
  console.log('Manual fetch result:', d);
  if (d.success && d.data.length > 0) {
    console.log('✅ Data found:', d.data.length, 'records');
  } else {
    console.log('❌ No data or error');
  }
});
```

---

## 📱 Contact Information:

যদি এখনও সমস্যা হয়, console log এর screenshot পাঠান:
1. Browser console
2. Network tab (API response)
3. Dashboard screenshot

---

**Note:** আমি console.log যোগ করেছি dashboard page এ। এখন browser console এ দেখুন কি output আসছে। সেটা দেখলেই বুঝতে পারব সমস্যা কোথায়।

