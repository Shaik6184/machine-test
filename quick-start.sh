#!/bin/bash

echo "🚀 Admin Management System - MERN Stack Quick Start"
echo "=================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16 or higher first."
    exit 1
fi

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB is not running. Please start MongoDB first:"
    echo "   Ubuntu/Debian: sudo systemctl start mongod"
    echo "   macOS: brew services start mongodb-community"
    echo "   Windows: net start MongoDB"
    echo ""
fi

echo "📦 Installing dependencies..."
npm run install-all

echo "🔧 Setting up environment..."
cd backend
if [ ! -f .env ]; then
    cp env.example .env
    echo "✅ Created .env file. Please edit it with your configuration."
else
    echo "✅ .env file already exists."
fi
cd ..

echo "🌱 Seeding database..."
cd backend
node seed.js
cd ..

echo "🎉 Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Edit backend/.env with your MongoDB connection and JWT secret"
echo "2. Start the application: npm run dev"
echo "3. Open http://localhost:3000 in your browser"
echo "4. Login with: admin@example.com / admin123"
echo ""
echo "📁 Sample data file created: sample-data.csv"
echo "📚 Full documentation: README.md"
echo ""
echo "Good luck! 🚀"
