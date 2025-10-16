#!/bin/bash

echo "🧪 Testing Login API"
echo "================================"
echo ""
echo "📧 Email: akram.hasan.mobi@gmail.com"
echo "🔐 Password: Anwari@68"
echo ""
echo "📡 Making POST request..."
echo "================================"
echo ""

curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "akram.hasan.mobi@gmail.com",
    "password": "Anwari@68"
  }' \
  -w "\n\nStatus: %{http_code}\n" \
  -s | jq '.' 2>/dev/null || cat

echo ""
echo "================================"
echo "✅ Check if login was successful!"
