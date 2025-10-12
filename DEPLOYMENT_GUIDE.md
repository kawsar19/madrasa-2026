# 🚀 Railway Deployment Guide

## 📋 Prerequisites
- Railway account (GitHub signup)
- Your GitHub repository
- Current database backup

---

## 🎯 Step-by-Step Deployment

### **1. Get Railway PUBLIC Database URL**

1. Go to Railway Dashboard → Your PostgreSQL service
2. Click on "Connect" tab
3. Copy **"Public Network URL"** (not internal)
4. Example: `postgresql://postgres:PASSWORD@region.railway.app:PORT/railway`

---

### **2. Backup Current Data (Optional)**

```bash
cd server

# Export current data using Prisma
npx prisma db execute --file ./backup.sql --schema ./prisma/schema.prisma

# Or create JSON backup
node -e "
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const prisma = new PrismaClient();

async function backup() {
  const data = {
    madrasas: await prisma.madrasa.findMany({ include: { users: true, classes: true } }),
    // Add other models as needed
  };
  fs.writeFileSync('backup.json', JSON.stringify(data, null, 2));
  await prisma.\$disconnect();
}
backup();
"
```

---

### **3. Setup Railway Database**

```bash
cd server

# Set Railway DATABASE_URL temporarily for setup
export DATABASE_URL="postgresql://postgres:PASSWORD@region.railway.app:PORT/railway"

# Push schema to Railway database
npx prisma db push

# (Optional) Seed initial data
npm run db:seed
```

---

### **4. Deploy Backend to Railway**

#### Option A: GitHub Auto-Deploy (Recommended)

1. **Push to GitHub:**
```bash
cd /Users/kawsarahmed/Desktop/untitled\ folder/madrasa-front
git add .
git commit -m "Ready for deployment"
git push origin main
```

2. **Railway Setup:**
- Go to Railway Dashboard
- New Project → Deploy from GitHub repo
- Select repository → Select `server` directory
- Railway auto-detects Node.js

3. **Environment Variables (Railway Dashboard):**
```
DATABASE_URL = [Your Railway PostgreSQL Public URL]
JWT_SECRET = random-secret-key-here-change-this
NODE_ENV = production
PORT = 8000
SMS_API_KEY = your-sms-api-key
```

4. **Build Settings:**
- Build Command: `npm install && npx prisma generate`
- Start Command: `node index.js`
- Root Directory: `server`

#### Option B: Railway CLI

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link project
cd server
railway link

# Deploy
railway up
```

---

### **5. Deploy Frontend to Vercel**

```bash
cd /Users/kawsarahmed/Desktop/untitled\ folder/madrasa-front

# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Set environment variables in Vercel:
NEXT_PUBLIC_API_URL = https://your-backend.railway.app/api
```

---

### **6. Update CORS (server/index.js)**

```javascript
app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://your-frontend.vercel.app',
    'https://your-custom-domain.com'
  ],
  credentials: true
}));
```

---

## 🔄 Data Migration (If Keeping Existing Data)

### **Method 1: Prisma Migrate**
```bash
# From local
npx prisma migrate dev --name init

# Deploy to Railway
DATABASE_URL="[RAILWAY_PUBLIC_URL]" npx prisma migrate deploy
```

### **Method 2: pg_dump/restore**
```bash
# Export from local (get correct user from .env)
pg_dump -h localhost -U [YOUR_USER] madrasa_db > backup.sql

# Import to Railway
psql "[RAILWAY_PUBLIC_URL]" < backup.sql
```

### **Method 3: Fresh Start with Seed**
```bash
# On Railway database
DATABASE_URL="[RAILWAY_PUBLIC_URL]" npx prisma db push
DATABASE_URL="[RAILWAY_PUBLIC_URL]" npm run db:seed
```

---

## ⚙️ Railway Configuration Files

### `railway.json` (Create in server/)
```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "npm install && npx prisma generate"
  },
  "deploy": {
    "startCommand": "node index.js",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

### `.railwayignore` (Create in server/)
```
node_modules/
.env
.env.local
*.log
.DS_Store
backup.sql
backup.json
```

---

## 🔍 Important URLs After Deployment

**Backend (Railway):**
```
https://your-backend-name.railway.app
```

**Frontend (Vercel):**
```
https://your-frontend-name.vercel.app
```

**Database (Railway):**
```
PostgreSQL Public URL from Railway Dashboard
```

---

## ✅ Post-Deployment Checklist

- [ ] Backend health check works: `https://your-backend.railway.app/health`
- [ ] Frontend connects to backend
- [ ] Login works
- [ ] Database queries work
- [ ] File uploads work (configure storage)
- [ ] SMS API works (if using)
- [ ] CORS configured for frontend domain

---

## 💰 Cost Summary (Railway)

**Free Tier:**
- ✅ $5 credit/month (enough for small app)
- ✅ No credit card required initially
- ✅ PostgreSQL included in credit

**After Free Credit:**
- Backend: ~$5/month
- Database: ~$5/month
- Total: ~$10/month

---

## 🚨 Important Notes

1. **Internal URL** (`postgres.railway.internal`) only works INSIDE Railway
2. **Public URL** needed for local development
3. Get Public URL from Railway Dashboard → PostgreSQL → Connect
4. Railway auto-sleeps if no traffic (hobby plan)
5. Upgrade to prevent sleep: $5/month

---

## 🆘 Troubleshooting

**Issue:** Database connection failed
**Fix:** Use PUBLIC connection string, not internal

**Issue:** Prisma generate error
**Fix:** Add to build command: `npx prisma generate`

**Issue:** File uploads not working
**Fix:** Use S3/Cloudinary for production file storage

---

## 📞 Next Steps

1. Get Railway PUBLIC database URL
2. Test connection locally
3. Push schema to Railway
4. Deploy backend to Railway
5. Deploy frontend to Vercel
6. Update CORS and ENV variables

**Need help with any step? Just ask!** 🚀

