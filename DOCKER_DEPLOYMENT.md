# 🐳 Docker Deployment Guide

## 📋 Files Created:

✅ `server/Dockerfile` - Docker image definition  
✅ `server/.dockerignore` - Files to exclude from image  
✅ `server/docker-compose.yml` - Local development with PostgreSQL  
✅ `server/docker-compose.prod.yml` - Production deployment  

---

## 🚀 Quick Start

### **Option 1: Local Development with Docker**

```bash
cd /Users/kawsarahmed/Desktop/untitled\ folder/madrasa-front/server

# Start everything (backend + database)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop everything
docker-compose down
```

Access:
- Backend: `http://localhost:8000`
- Health: `http://localhost:8000/health`

---

### **Option 2: Build Docker Image Only**

```bash
cd /Users/kawsarahmed/Desktop/untitled\ folder/madrasa-front/server

# Build image
docker build -t madrasa-backend:latest .

# Run with Railway database
docker run -d \
  -p 8000:8000 \
  -e DATABASE_URL="postgresql://postgres:IXNzHRRkbGSzPlKvPlrFMsZSCUkRkNzQ@caboose.proxy.rlwy.net:32347/railway" \
  -e JWT_SECRET="your-secret-key" \
  -e NODE_ENV="production" \
  --name madrasa-backend \
  madrasa-backend:latest

# View logs
docker logs -f madrasa-backend

# Stop container
docker stop madrasa-backend
```

---

### **Option 3: Production with Railway Database**

```bash
cd /Users/kawsarahmed/Desktop/untitled\ folder/madrasa-front/server

# Create .env file for production
cat > .env.production << EOF
DATABASE_URL=postgresql://postgres:IXNzHRRkbGSzPlKvPlrFMsZSCUkRkNzQ@caboose.proxy.rlwy.net:32347/railway
JWT_SECRET=madrasa-jwt-secret-production-2024
NODE_ENV=production
PORT=8000
FRONTEND_URL=https://your-frontend.vercel.app
EOF

# Run production docker-compose
docker-compose -f docker-compose.prod.yml --env-file .env.production up -d
```

---

## 🏗️ Build & Push to Docker Hub

### **1. Build Image**

```bash
cd /Users/kawsarahmed/Desktop/untitled\ folder/madrasa-front/server

# Build for multiple architectures (arm64 + amd64)
docker buildx create --use
docker buildx build --platform linux/amd64,linux/arm64 -t your-dockerhub-username/madrasa-backend:latest --push .

# Or simple build
docker build -t your-dockerhub-username/madrasa-backend:latest .
```

### **2. Push to Docker Hub**

```bash
# Login to Docker Hub
docker login

# Push image
docker push your-dockerhub-username/madrasa-backend:latest
```

### **3. Pull and Run Anywhere**

```bash
# On any server
docker pull your-dockerhub-username/madrasa-backend:latest

docker run -d \
  -p 8000:8000 \
  -e DATABASE_URL="your-database-url" \
  -e JWT_SECRET="your-secret" \
  -e NODE_ENV="production" \
  --name madrasa-backend \
  your-dockerhub-username/madrasa-backend:latest
```

---

## 🎯 Deploy to Railway with Docker

### **Method 1: Dockerfile (Automatic)**

Railway automatically detects `Dockerfile` and builds it!

1. Push code to GitHub
2. Railway → New Project → Deploy from GitHub
3. Railway sees Dockerfile and builds automatically
4. Add environment variables (DATABASE_URL, JWT_SECRET, etc.)
5. Deploy! 🚀

### **Method 2: Docker Hub Image**

```bash
# 1. Build and push to Docker Hub
docker build -t your-username/madrasa-backend:latest .
docker push your-username/madrasa-backend:latest

# 2. Railway → New Project → Deploy Docker Image
# Enter: your-username/madrasa-backend:latest
```

---

## 🐳 Deploy to Any VPS (DigitalOcean, AWS, etc.)

### **Setup on VPS:**

```bash
# 1. SSH to your VPS
ssh user@your-server-ip

# 2. Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# 3. Clone repository
git clone https://github.com/your-repo/madrasa-backend.git
cd madrasa-backend/server

# 4. Create .env file
nano .env
# Paste your environment variables

# 5. Run with docker-compose
docker-compose -f docker-compose.prod.yml up -d

# 6. View logs
docker-compose logs -f

# 7. Setup Nginx reverse proxy (optional)
```

---

## 🔧 Useful Docker Commands

### **Development:**

```bash
# Build image
docker-compose build

# Start services
docker-compose up -d

# View logs
docker-compose logs -f backend
docker-compose logs -f postgres

# Restart backend only
docker-compose restart backend

# Stop all
docker-compose down

# Remove all (including volumes)
docker-compose down -v
```

### **Production:**

```bash
# Build and start
docker-compose -f docker-compose.prod.yml up -d --build

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Stop
docker-compose -f docker-compose.prod.yml down

# Update (pull new code, rebuild)
git pull
docker-compose -f docker-compose.prod.yml up -d --build
```

### **Debugging:**

```bash
# Enter container shell
docker exec -it madrasa-backend sh

# Check Prisma
docker exec -it madrasa-backend npx prisma studio

# Run seed manually
docker exec -it madrasa-backend npm run db:seed

# Check environment variables
docker exec -it madrasa-backend env
```

---

## 📦 Image Optimization

### **Current Image Size:** ~200-300MB

### **Multi-stage Build (Smaller Image):**

```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci
RUN npx prisma generate
COPY . .

# Production stage
FROM node:20-alpine
RUN apk add --no-cache openssl
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY . .
EXPOSE 8000
CMD ["sh", "-c", "npx prisma db push --accept-data-loss && node index.js"]
```

---

## 🌐 Deploy to Railway with Docker

### **railway.toml** (Optional - For custom Docker settings)

```toml
[build]
builder = "DOCKERFILE"
dockerfilePath = "Dockerfile"

[deploy]
startCommand = "node index.js"
healthcheckPath = "/health"
healthcheckTimeout = 100
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 10
```

---

## 🔒 Environment Variables

### **Development (.env):**
```env
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/madrasa_db
JWT_SECRET=dev-secret-key
NODE_ENV=development
PORT=8000
```

### **Production (Railway/VPS):**
```env
DATABASE_URL=postgresql://postgres:PASSWORD@host:port/railway
JWT_SECRET=random-strong-secret-key-here
NODE_ENV=production
PORT=8000
FRONTEND_URL=https://your-frontend.vercel.app
```

---

## ✅ Deployment Checklist

- [x] Dockerfile created
- [x] .dockerignore created
- [x] docker-compose.yml created
- [x] Health check configured
- [ ] Test local Docker build
- [ ] Push to Docker Hub (optional)
- [ ] Deploy to Railway/VPS

---

## 🧪 Test Docker Locally

```bash
cd /Users/kawsarahmed/Desktop/untitled\ folder/madrasa-front/server

# Test build
docker build -t madrasa-backend:test .

# Test run (with Railway DB)
docker run -d \
  -p 8000:8000 \
  -e DATABASE_URL="postgresql://postgres:IXNzHRRkbGSzPlKvPlrFMsZSCUkRkNzQ@caboose.proxy.rlwy.net:32347/railway" \
  -e JWT_SECRET="test-secret" \
  -e NODE_ENV="development" \
  --name test-backend \
  madrasa-backend:test

# Check logs
docker logs -f test-backend

# Test API
curl http://localhost:8000/health

# Cleanup
docker stop test-backend
docker rm test-backend
```

---

## 🚀 Quick Deploy Commands

### **Local Development:**
```bash
docker-compose up -d
```

### **Production (Railway DB):**
```bash
docker run -d \
  -p 8000:8000 \
  -e DATABASE_URL="postgresql://postgres:IXNzHRRkbGSzPlKvPlrFMsZSCUkRkNzQ@caboose.proxy.rlwy.net:32347/railway" \
  -e JWT_SECRET="your-secret" \
  -e NODE_ENV="production" \
  madrasa-backend:latest
```

### **Update & Redeploy:**
```bash
git pull
docker-compose up -d --build
```

---

## 📊 Monitoring

### **View Logs:**
```bash
docker logs -f madrasa-backend
```

### **Resource Usage:**
```bash
docker stats madrasa-backend
```

### **Health Check:**
```bash
docker inspect madrasa-backend | grep -A 5 Health
```

---

## 🆘 Troubleshooting

**Issue:** Container exits immediately  
**Fix:** Check logs: `docker logs madrasa-backend`

**Issue:** Database connection failed  
**Fix:** Verify DATABASE_URL and network connectivity

**Issue:** Port already in use  
**Fix:** `lsof -ti:8000 | xargs kill` or change port mapping

**Issue:** Prisma generate fails  
**Fix:** Ensure `prisma/schema.prisma` exists in image

---

## 💡 Pro Tips

1. **Use volumes for uploads:** Data persists across restarts
2. **Health checks:** Automatic restart on failure
3. **Multi-stage builds:** Smaller image size
4. **Docker Hub:** Easy deployment anywhere
5. **docker-compose:** Easy local development

---

## 🎯 Your Docker Image is Ready!

**Image includes:**
- ✅ Node.js 20 (Alpine - lightweight)
- ✅ All dependencies installed
- ✅ Prisma Client generated
- ✅ Health check configured
- ✅ Auto migration on start
- ✅ Uploads directory

**Build and test it now!** 🚀

```bash
cd /Users/kawsarahmed/Desktop/untitled\ folder/madrasa-front/server
docker build -t madrasa-backend .
```

