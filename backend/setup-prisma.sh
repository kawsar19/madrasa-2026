#!/bin/bash

echo "🚀 Setting up Prisma for Madrasa Backend..."
echo "============================================="

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from env.example..."
    cp env.example .env
    echo "✅ .env file created. Please update DATABASE_URL with your database credentials."
fi

# Install dependencies
echo "📦 Installing Prisma dependencies..."
npm install @prisma/client
npm install -D prisma

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npx prisma generate

# Create initial migration
echo "🗄️  Creating initial migration..."
npx prisma migrate dev --name init

# Seed database
echo "🌱 Seeding database with sample data..."
npm run db:seed

echo ""
echo "🎉 Prisma setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Update your .env file with correct DATABASE_URL"
echo "2. Test the connection: npm run dev"
echo "3. Open Prisma Studio: npm run db:studio"
echo "4. Start using Prisma models in your routes"
echo ""
echo "📚 Documentation:"
echo "- Migration Guide: PRISMA_MIGRATION_GUIDE.md"
echo "- Comparison: PRISMA_COMPARISON.md"
echo "- Prisma Docs: https://www.prisma.io/docs/"
echo ""
echo "✨ Happy coding with Prisma!"
