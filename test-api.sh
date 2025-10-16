#!/bin/bash

echo "Testing Projects API..."
echo ""
echo "1. Testing /api/projects/list (no auth):"
curl -s http://localhost:5000/api/projects/list | python3 -m json.tool
echo ""
echo ""
echo "2. Testing /api/projects (no auth):"
curl -s "http://localhost:5000/api/projects?limit=5" | python3 -m json.tool | head -50
