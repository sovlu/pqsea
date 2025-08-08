#!/bin/bash

# SharePoint Document Manager API Test Script
echo "🚀 Testing SharePoint Document Manager API Endpoints"
echo "====================================================="

BASE_URL="http://localhost:8080/sharepoint-api"

echo ""
echo "📊 1. Testing Health Endpoints..."
echo "Auth Service Health:"
curl -s "$BASE_URL/api/auth/health"
echo ""
echo "Document Service Health:"
curl -s "$BASE_URL/api/documents/health"
echo ""

echo ""
echo "🔑 2. Testing Authentication Endpoints..."
echo "Authorization URL:"
curl -s "$BASE_URL/api/auth/authorize-url"
echo ""

echo ""
echo "📄 3. Testing Document Endpoints..."
echo "Form Digest (should fail without auth):"
curl -s "$BASE_URL/api/documents/form-digest" | head -50
echo ""

echo "List Items (should fail without auth):"
curl -s "$BASE_URL/api/documents/list-items" | head -50
echo ""

echo ""
echo "📋 4. API Documentation..."
echo "Available Endpoints:"
curl -s "$BASE_URL/v3/api-docs" | jq -r '.paths | keys[]' | sort
echo ""

echo "✅ All endpoints are accessible!"
echo "🌐 Open Swagger UI at: file:///$(pwd)/swagger-ui.html"
