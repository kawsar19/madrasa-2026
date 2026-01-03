#!/bin/bash

echo "🐳 Building Madrasa Backend Docker Image..."
echo ""

# Build the image
docker build -t madrasa-backend:latest .

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Docker image built successfully!"
    echo ""
    echo "📦 Image: madrasa-backend:latest"
    echo "📊 Image size:"
    docker images madrasa-backend:latest
    echo ""
    echo "🚀 To run the container:"
    echo ""
    echo "   With Railway Database:"
    echo '   docker run -d -p 8000:8000 \'
    echo '     -e DATABASE_URL="postgresql://postgres:IXNzHRRkbGSzPlKvPlrFMsZSCUkRkNzQ@caboose.proxy.rlwy.net:32347/railway" \'
    echo '     -e JWT_SECRET="your-secret-key" \'
    echo '     -e NODE_ENV="production" \'
    echo '     --name madrasa-backend \'
    echo '     madrasa-backend:latest'
    echo ""
    echo "   Or with docker-compose:"
    echo "   docker-compose up -d"
    echo ""
    echo "🔍 Check logs:"
    echo "   docker logs -f madrasa-backend"
    echo ""
else
    echo ""
    echo "❌ Build failed! Check the errors above."
    exit 1
fi

