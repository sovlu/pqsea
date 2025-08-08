#!/bin/bash

# Interactive SharePoint Document Upload Test with OAuth Flow
echo "🔐 Interactive SharePoint Document Upload Test"
echo "==============================================="

BASE_URL="http://localhost:8080/sharepoint-api"
DOCUMENT_PATH="/Volumes/10TB_VID/development/workspace/java-2023-06/chessvaarantjs/robot/sharepointvariant/Document.docx"

echo "📄 Document to upload: $(basename $DOCUMENT_PATH)"
echo "📊 File size: $(ls -lh "$DOCUMENT_PATH" | awk '{print $5}')"
echo ""

echo "🔍 Step 1: Health Check"
echo "======================"
health_response=$(curl -s "$BASE_URL/api/documents/health")
echo "Document Service: $health_response"
echo ""

echo "🔑 Step 2: Get Authorization URL"
echo "================================"
auth_url=$(curl -s "$BASE_URL/api/auth/authorize-url")
echo "Visit this URL to authenticate:"
echo "$auth_url"
echo ""

echo "📋 Step 3: Manual Authentication Instructions"
echo "============================================="
echo "1. Copy the URL above and paste it in your browser"
echo "2. Sign in with your SharePoint credentials"
echo "3. After authentication, you'll be redirected to a localhost URL"
echo "4. Copy the 'code' parameter from the redirect URL"
echo "5. Use the code in the next step"
echo ""

echo "🔧 Step 4: Token Exchange (Manual)"
echo "=================================="
echo "Once you have the authorization code, run:"
echo ""
echo "# Replace YOUR_AUTHORIZATION_CODE with the actual code"
echo "curl -X POST \\"
echo "  -H \"Content-Type: application/x-www-form-urlencoded\" \\"
echo "  -d \"code=YOUR_AUTHORIZATION_CODE\" \\"
echo "  \"$BASE_URL/api/auth/token\""
echo ""

echo "📤 Step 5: Document Upload (Manual)"
echo "==================================="
echo "Once you have the access token, run:"
echo ""
echo "# Replace YOUR_ACCESS_TOKEN with the actual token"
echo "curl -X POST \\"
echo "  -H \"Authorization: Bearer YOUR_ACCESS_TOKEN\" \\"
echo "  -F \"file=@$DOCUMENT_PATH\" \\"
echo "  \"$BASE_URL/api/documents/upload\""
echo ""

echo "📁 Step 6: Upload to Specific Folder (Optional)"
echo "==============================================="
echo "To upload to a specific folder:"
echo ""
echo "curl -X POST \\"
echo "  -H \"Authorization: Bearer YOUR_ACCESS_TOKEN\" \\"
echo "  -F \"file=@$DOCUMENT_PATH\" \\"
echo "  -F \"folder=TestDocuments\" \\"
echo "  \"$BASE_URL/api/documents/upload\""
echo ""

echo "📊 Available Endpoints:"
echo "======================"
curl -s "$BASE_URL/v3/api-docs" | jq -r '.paths | keys[]' | sort
echo ""

echo "🌐 Interactive Testing:"
echo "======================"
echo "- Swagger UI: file://$(pwd)/swagger-ui.html"
echo "- API Docs: $BASE_URL/v3/api-docs"
echo ""

echo "✅ Test Setup Complete!"
echo "Follow the steps above to complete the authentication flow and upload your document."
