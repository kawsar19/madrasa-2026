#!/bin/bash

echo "🚀 Starting Madrasa Backend Docker Container..."
echo ""

# Stop existing container if running
docker stop madrasa-backend 2>/dev/null
docker rm madrasa-backend 2>/dev/null

# Run container with Railway database
docker run -d \
  -p 8000:8000 \
  -e DATABASE_URL="postgresql://postgres:IXNzHRRkbGSzPlKvPlrFMsZSCUkRkNzQ@caboose.proxy.rlwy.net:32347/railway" \
  -e JWT_SECRET="madrasa-jwt-secret-production-2024" \
  -e NODE_ENV="production" \
  -e PORT="8000" \
  -v "$(pwd)/uploads:/app/uploads" \
  --name madrasa-backend \
  madrasa-backend:latest

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Container started successfully!"
    echo ""
    echo "📊 Container info:"
    docker ps | grep madrasa-backend
    echo ""
    echo "🔍 Viewing logs (Ctrl+C to exit)..."
    echo ""
    sleep 2
    docker logs -f madrasa-backend
else
    echo ""
    echo "❌ Failed to start container!"
    exit 1
fi

