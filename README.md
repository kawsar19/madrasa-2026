# Madrasa Management System - Frontend

Next.js এবং Tailwind CSS দিয়ে তৈরি একটি সম্পূর্ণ Madrasa Management System এর Frontend Application।

## 🚀 Features

- ✅ **Authentication** - JWT token-based login/logout
- ✅ **Dashboard** - Real-time statistics এবং quick actions
- ✅ **Class Management** - Classes এর CRUD operations
- ✅ **Subject Management** - Subjects এর CRUD operations (Class এর under-এ)
- ✅ **Responsive Design** - Mobile-friendly UI
- ✅ **Beautiful UI** - Tailwind CSS এবং Heroicons দিয়ে modern design

## 🛠️ Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Heroicons
- **HTTP Client:** Axios
- **State Management:** React Context API

## 📦 Installation

### Prerequisites

- Node.js 18+ installed
- Backend API running on `http://localhost:3000`

### Setup Steps

1. **Navigate to the project:**
   ```bash
   cd /Users/kawsarahmed/Desktop/projects/madrasa-front
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   
   `.env.local` ফাইল already তৈরি আছে:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:3000/api
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   ```
   http://localhost:3001
   ```

## 📁 Project Structure

```
madrasa-front/
├── app/
│   ├── dashboard/
│   │   ├── classes/          # Classes management page
│   │   ├── subjects/         # Subjects management page
│   │   ├── users/            # Users management page
│   │   ├── settings/         # Settings page
│   │   ├── layout.tsx        # Dashboard layout with sidebar
│   │   └── page.tsx          # Dashboard home page
│   ├── login/
│   │   └── page.tsx          # Login page
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Home page (redirects)
│   └── globals.css           # Global styles
├── components/
│   └── Sidebar.tsx           # Sidebar navigation component
├── context/
│   └── AuthContext.tsx       # Authentication context
├── lib/
│   ├── api.ts                # API client and endpoints
│   └── types.ts              # TypeScript interfaces
└── public/                   # Static files
```

## 🎨 Features Overview

### 1. Login Page
- Email এবং Password দিয়ে login
- Error handling
- Demo credentials displayed

### 2. Dashboard
- Statistics cards (Classes, Subjects, Teachers, Students)
- Quick action links
- Welcome message

### 3. Classes Management
- View all classes
- Create new class
- Edit existing class
- Delete/deactivate class
- Search functionality
- Shows teacher name, max students, enrolled students

### 4. Subjects Management
- View all subjects
- Create new subject (with class selection)
- Edit existing subject
- Delete/deactivate subject
- Search functionality
- Filter by class
- Shows class name, teacher, credits

## 🔑 Demo Login Credentials

```
Email: principal@alamin.com
Password: principal123
```

## 🎯 API Integration

সব API calls `/lib/api.ts` ফাইলে centralized করা আছে:

- **authAPI** - Login, Register, Profile
- **classAPI** - Classes CRUD
- **subjectAPI** - Subjects CRUD
- **userAPI** - Users management
- **madrasaAPI** - Madrasa management

Axios interceptors automatically JWT token add করে এবং 401 errors handle করে।

## 🎨 UI Components

### Reusable Components:
- **Sidebar** - Navigation menu with user info
- **Modal** - Create/Edit forms
- **Cards** - Statistics and data display
- **Forms** - Input fields with validation

### Design Features:
- 🎨 Modern gradient backgrounds
- 🌈 Color-coded status badges
- 📱 Fully responsive layout
- ✨ Smooth transitions and hover effects
- 🔍 Search and filter capabilities

## 📝 Available Scripts

```bash
# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## 🔧 Configuration

### API URL

Environment variable দিয়ে API URL configure করা:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

Production এ deploy করার সময় এটা change করতে হবে।

## 🚀 Deployment

### Vercel (Recommended)

1. GitHub repository তে push করুন
2. Vercel-এ import করুন
3. Environment variables set করুন
4. Deploy করুন

### Other Platforms

```bash
npm run build
npm start
```

## 📱 Screenshots

### Login Page
- Clean, modern design
- Bangla interface
- Demo credentials displayed

### Dashboard
- Statistics overview
- Quick actions
- User-friendly navigation

### Classes Management
- Grid layout with cards
- Edit and delete buttons
- Search functionality

### Subjects Management
- Filter by class
- Credits display
- Teacher assignment

## 🛡️ Security

- ✅ JWT token stored in localStorage
- ✅ Automatic token refresh
- ✅ Protected routes (redirect to login if not authenticated)
- ✅ API interceptors for error handling

## 📈 Future Enhancements

- [ ] Users management page
- [ ] Settings page
- [ ] Student enrollment
- [ ] Teacher assignment
- [ ] Attendance tracking
- [ ] Gradebook
- [ ] Reports and analytics
- [ ] Notifications
- [ ] Dark mode

## 🤝 Contributing

এই project এ contribution করতে চাইলে:

1. Fork করুন
2. Feature branch তৈরি করুন
3. Changes commit করুন
4. Push করুন
5. Pull Request তৈরি করুন

## 📄 License

MIT License

## 👨‍💻 Developer

Developed with ❤️ for Madrasa Management

---

**Happy Coding! 🎉**
