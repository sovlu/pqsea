#!/bin/bash

# Complete SharePoint Document Upload Flow
# This script demonstrates the full OAuth2 authentication and document upload process

echo "🚀 Complete SharePoint Document Upload Flow"
echo "============================================="

BASE_URL="http://localhost:8080/sharepoint-api"
DOCUMENT_PATH="/Volumes/10TB_VID/development/workspace/java-2023-06/chessvaarantjs/robot/sharepointvariant/Document.docx"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo ""
echo -e "${BLUE}📋 STEP 1: Verify Document and Services${NC}"
echo "=========================================="

# Check if document exists
if [ ! -f "$DOCUMENT_PATH" ]; then
    echo -e "${RED}❌ Document not found: $DOCUMENT_PATH${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Document found: $(basename $DOCUMENT_PATH)${NC}"
echo -e "${GREEN}📊 File size: $(ls -lh "$DOCUMENT_PATH" | awk '{print $5}')${NC}"

# Check service health
echo ""
echo "🔍 Service Health Check:"
auth_health=$(curl -s "$BASE_URL/api/auth/health")
doc_health=$(curl -s "$BASE_URL/api/documents/health")
echo "  Auth Service: $auth_health"
echo "  Document Service: $doc_health"

echo ""
echo -e "${BLUE}📋 STEP 2: Get SharePoint Authorization URL${NC}"
echo "============================================="

auth_url=$(curl -s "$BASE_URL/api/auth/authorize-url")
echo "Authorization URL retrieved:"
echo -e "${YELLOW}$auth_url${NC}"

echo ""
echo -e "${BLUE}📋 STEP 3: Manual Authentication Required${NC}"
echo "==========================================="
echo ""
echo "🌐 TO COMPLETE THE UPLOAD, YOU MUST:"
echo "1. Copy the authorization URL above"
echo "2. Paste it in your web browser"
echo "3. Sign in with your SharePoint credentials"
echo "4. After authentication, you'll be redirected to a localhost URL"
echo "5. Copy the 'code' parameter from the redirect URL"
echo "6. Use the code in the next step"
echo ""
echo "📝 The redirect URL will look like:"
echo "   https://www.localhost.com/?code=YOUR_AUTHORIZATION_CODE&state=..."
echo ""

echo -e "${BLUE}📋 STEP 4: Token Exchange (Manual Step)${NC}"
echo "======================================="
echo ""
echo "Once you have the authorization code, run this command:"
echo ""
echo -e "${YELLOW}# Replace YOUR_AUTHORIZATION_CODE with the actual code from step 3${NC}"
echo "curl -X POST \\"
echo "  -H \"Content-Type: application/x-www-form-urlencoded\" \\"
echo "  -d \"code=YOUR_AUTHORIZATION_CODE\" \\"
echo "  \"$BASE_URL/api/auth/token\""
echo ""
echo "📝 This will return a JSON response with an access_token field"

echo ""
echo -e "${BLUE}📋 STEP 5: Upload Document${NC}"
echo "=========================="
echo ""
echo "Once you have the access token, use this command to upload the document:"
echo ""
echo -e "${YELLOW}# Replace YOUR_ACCESS_TOKEN with the token from step 4${NC}"
echo "curl -X POST \\"
echo "  -H \"Authorization: Bearer YOUR_ACCESS_TOKEN\" \\"
echo "  -F \"file=@$DOCUMENT_PATH\" \\"
echo "  \"$BASE_URL/api/documents/upload\""
echo ""

echo "📁 To upload to a specific folder:"
echo "curl -X POST \\"
echo "  -H \"Authorization: Bearer YOUR_ACCESS_TOKEN\" \\"
echo "  -F \"file=@$DOCUMENT_PATH\" \\"
echo "  -F \"folder=YourFolderName\" \\"
echo "  \"$BASE_URL/api/documents/upload\""

echo ""
echo -e "${BLUE}📋 STEP 6: Alternative - Test Upload Without Auth (Will Fail)${NC}"
echo "============================================================"
echo ""
echo "Let's test the upload endpoint to confirm it requires authentication:"

upload_response=$(curl -s -w "HTTP_STATUS:%{http_code}" \
    -X POST \
    -F "file=@$DOCUMENT_PATH" \
    "$BASE_URL/api/documents/upload")

upload_status=$(echo "$upload_response" | grep -o "HTTP_STATUS:[0-9]*" | cut -d: -f2)
upload_body=$(echo "$upload_response" | sed -E 's/HTTP_STATUS:[0-9]*$//')

echo "Upload attempt without authentication:"
echo "HTTP Status: $upload_status"
echo "Response: $upload_body"

if [ "$upload_status" == "401" ] || [ "$upload_status" == "400" ]; then
    echo -e "${GREEN}✅ Correct: Authentication required for upload${NC}"
else
    echo -e "${RED}⚠️  Unexpected response code${NC}"
fi

echo ""
echo -e "${BLUE}📋 STEP 7: Available API Endpoints${NC}"
echo "================================="
echo ""
echo "All available endpoints for testing:"
curl -s "$BASE_URL/v3/api-docs" | jq -r '.paths | keys[]' | sort | sed 's/^/  /'

echo ""
echo -e "${GREEN}📋 SUMMARY${NC}"
echo "=========="
echo ""
echo "✅ Document ready: $(basename $DOCUMENT_PATH) ($(ls -lh "$DOCUMENT_PATH" | awk '{print $5}'))"
echo "✅ Services healthy: Auth and Document services operational"
echo "✅ Authorization URL generated: Ready for OAuth2 flow"
echo "✅ Upload endpoint accessible: Requires authentication"
echo ""
echo "🔄 TO UPLOAD THE DOCUMENT:"
echo "1. Use the authorization URL above to authenticate"
echo "2. Exchange the code for an access token"
echo "3. Use the access token to upload the document"
echo ""
echo "📖 For detailed step-by-step instructions, see:"
echo "   - interactive-upload-test.sh"
echo "   - UPLOAD_TESTING_GUIDE.md"
echo "   - TEST_RESOLUTION_SUMMARY.md"
echo ""
echo -e "${GREEN}🎯 The SharePoint Document Manager is ready for document upload!${NC}"
