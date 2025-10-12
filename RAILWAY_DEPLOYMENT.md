# ✅ Railway Deployment - Ready!

## 🎉 Database Setup Complete!

Your Railway PostgreSQL database is ready with:
- ✅ Schema deployed
- ✅ Initial data seeded
- ✅ Test accounts created

---

## 🔐 Test Accounts (Already in Railway DB):

```
Super Admin:
Email: admin@system.com
Password: password123

Principal:
Email: principal@defaultmadrasa.com  
Password: password123

Teacher:
Email: teacher@defaultmadrasa.com
Password: password123

Employee:
Email: employee@defaultmadrasa.com
Password: password123

Student:
Email: ahmad.ali@student.com
Password: password123
```

---

## 🚀 Next Steps - Deploy Backend to Railway

### **1. Push Code to GitHub**

```bash
cd /Users/kawsarahmed/Desktop/untitled\ folder/madrasa-front

git add .
git commit -m "Ready for Railway deployment"
git push origin main
```

### **2. Deploy on Railway Dashboard**

1. Go to [Railway Dashboard](https://railway.app/dashboard)
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your repository
5. Select **"server"** folder as root directory

### **3. Environment Variables (Add in Railway)**

```
DATABASE_URL = ${{Postgres.DATABASE_URL}}
JWT_SECRET = your-random-secret-key-here-change-this
NODE_ENV = production
FRONTEND_URL = https://your-frontend.vercel.app
SMS_API_KEY = your-sms-api-key (if using)
```

Railway will auto-suggest `${{Postgres.DATABASE_URL}}` - that's perfect!

### **4. Deploy Settings**

Railway should auto-detect:
- ✅ Build Command: `npm install && npx prisma generate`
- ✅ Start Command: `node index.js`
- ✅ Root Directory: `server`

If not, manually set these in **Settings → Deploy**.

---

## 🌐 Deploy Frontend to Vercel

### **1. Install Vercel CLI**

```bash
npm install -g vercel
```

### **2. Deploy**

```bash
cd /Users/kawsarahmed/Desktop/untitled\ folder/madrasa-front
vercel
```

Follow prompts:
- Project name: `madrasa-front`
- Root directory: `./` (current folder)
- Build command: `npm run build`
- Output directory: `.next`

### **3. Environment Variables (Vercel Dashboard)**

```
NEXT_PUBLIC_API_URL = https://your-backend.railway.app/api
```

Get your Railway backend URL from Railway dashboard after deployment.

---

## 🔄 Update CORS After Vercel Deployment

Once you have your Vercel URL (e.g., `https://madrasa-front.vercel.app`):

1. Update `server/index.js` line 48:
```javascript
'https://your-actual-vercel-domain.vercel.app',
```

2. Commit and push:
```bash
git add server/index.js
git commit -m "Update CORS for production"
git push
```

Railway will auto-redeploy!

---

## ✅ Verify Deployment

### **Backend Health Check:**
```
https://your-backend.railway.app/health
```

Should return:
```json
{"status":"OK","message":"Server is healthy","uptime":123.45}
```

### **Frontend:**
```
https://your-frontend.vercel.app
```

Try logging in with test accounts!

---

## 💰 Current Status

**Railway:**
- ✅ PostgreSQL: Running
- ✅ Data: Seeded
- ⏳ Backend: Ready to deploy

**Vercel:**
- ⏳ Frontend: Ready to deploy

**Cost:**
- Railway: ~$5/month (after free credit)
- Vercel: Free for frontend
- **Total: ~$5/month**

---

## 🎯 Quick Deploy Checklist

- [x] Database schema pushed to Railway
- [x] Initial data seeded
- [x] CORS configured
- [x] Railway config files created
- [ ] Code pushed to GitHub
- [ ] Backend deployed on Railway
- [ ] Frontend deployed on Vercel  
- [ ] Environment variables configured
- [ ] Test login

---

## 📞 URLs After Deployment

**Backend API:**
```
https://[your-service-name].up.railway.app
```

**Frontend:**
```
https://[your-project-name].vercel.app
```

**Database:**
```
postgresql://postgres:IXNzHRRkbGSzPlKvPlrFMsZSCUkRkNzQ@caboose.proxy.rlwy.net:32347/railway
```

---

## 🚨 Important Notes

1. **File Uploads:** Railway ephemeral filesystem - files deleted on restart
   - Solution: Use Cloudinary/S3 for production
   
2. **Railway Sleep:** Free tier may sleep after inactivity
   - Solution: Upgrade to Hobby plan ($5/month)

3. **Database Backups:** Railway doesn't auto-backup on free tier
   - Solution: Manual backups or upgrade

---

## 🆘 Need Help?

Common issues:
- CORS errors → Check allowedOrigins in server/index.js
- Database errors → Verify DATABASE_URL in Railway env vars
- Build errors → Check Node version (use 18.x or 20.x)

**Your database is ready! Just deploy the code now!** 🚀

