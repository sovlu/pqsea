# SharePoint Document Upload Testing Guide

## Overview

This guide demonstrates how to test the upload functionality for the `Document.docx` file in the SharePoint Document Manager application.

## Document Information

- **File Path**: `/Volumes/10TB_VID/development/workspace/java-2023-06/chessvaarantjs/robot/sharepointvariant/Document.docx`
- **File Size**: 11K (11,675 bytes)
- **Content Type**: `application/vnd.openxmlformats-officedocument.wordprocessingml.document`

## Test Scripts Available

### 1. Basic Upload Test (`test-document-upload.sh`)

Comprehensive test that validates:

- ✅ Document exists and is accessible
- ✅ Service health checks
- ✅ Upload endpoint accessibility
- ✅ Authentication requirements
- ✅ API documentation endpoints

**Run Command:**

```bash
./test-document-upload.sh
```

### 2. Interactive Upload Guide (`interactive-upload-test.sh`)

Step-by-step guide for complete authentication flow and document upload.

**Run Command:**

```bash
./interactive-upload-test.sh
```

### 3. General API Test (`test-api.sh`)

Tests all API endpoints including document management.

**Run Command:**

```bash
./test-api.sh
```

## Complete Upload Process

### Step 1: Start the Application

```bash
mvn spring-boot:run
```

### Step 2: Verify Health

```bash
curl http://localhost:8080/sharepoint-api/api/documents/health
```

Expected: `Document service is healthy`

### Step 3: Get Authorization URL

```bash
curl http://localhost:8080/sharepoint-api/api/auth/authorize-url
```

### Step 4: Authenticate (Manual)

1. Visit the authorization URL in your browser
2. Sign in with SharePoint credentials
3. Copy the authorization code from the redirect URL

### Step 5: Exchange Code for Token

```bash
curl -X POST \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "code=YOUR_AUTHORIZATION_CODE" \
  "http://localhost:8080/sharepoint-api/api/auth/token"
```

### Step 6: Upload Document

```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "file=@/Volumes/10TB_VID/development/workspace/java-2023-06/chessvaarantjs/robot/sharepointvariant/Document.docx" \
  "http://localhost:8080/sharepoint-api/api/documents/upload"
```

### Step 7: Upload to Specific Folder (Optional)

```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "file=@/Volumes/10TB_VID/development/workspace/java-2023-06/chessvaarantjs/robot/sharepointvariant/Document.docx" \
  -F "folder=TestDocuments" \
  "http://localhost:8080/sharepoint-api/api/documents/upload"
```

## Expected Upload Response

```json
{
  "d": {
    "CheckInComment": "",
    "CheckOutType": 2,
    "ContentTag": "{F5B6C57C-1234-5678-9ABC-DEF012345678},1,1",
    "CustomizedPageStatus": 0,
    "ETag": "\"{F5B6C57C-1234-5678-9ABC-DEF012345678},1\"",
    "Exists": true,
    "IrmEnabled": false,
    "Length": "11675",
    "Level": 1,
    "LinkingUri": null,
    "LinkingUrl": "",
    "MajorVersion": 1,
    "MinorVersion": 0,
    "Name": "Document.docx",
    "ServerRelativeUrl": "/sites/dv/Shared Documents/Document.docx",
    "TimeCreated": "2025-08-07T14:08:00Z",
    "TimeLastModified": "2025-08-07T14:08:00Z",
    "Title": "",
    "UIVersion": 512,
    "UIVersionLabel": "1.0",
    "UniqueId": "f5b6c57c-1234-5678-9abc-def012345678"
  }
}
```

## API Endpoints Summary

### Document Management Endpoints

- `GET /api/documents/health` - Service health check
- `POST /api/documents/upload` - Upload document
- `GET /api/documents/form-digest` - Get form digest token
- `GET /api/documents/list-items` - Get SharePoint list items
- `POST /api/documents/list-items` - Create list item
- `PUT /api/documents/list-items/{id}` - Update list item
- `DELETE /api/documents/list-items/{id}` - Delete list item

### Authentication Endpoints

- `GET /api/auth/health` - Auth service health
- `GET /api/auth/authorize-url` - Get OAuth authorization URL
- `POST /api/auth/token` - Exchange code for access token
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/client-credentials` - Client credentials flow
- `POST /api/auth/logout` - Logout and invalidate tokens

## Documentation Access

- **Swagger UI**: `file:///$(pwd)/swagger-ui.html`
- **API Docs**: `http://localhost:8080/sharepoint-api/v3/api-docs`

## SharePoint Configuration

- **Tenant ID**: `33335256-9b4c-4210-8450-1eeaf5916491`
- **Site URL**: `https://v0484.sharepoint.com/sites/dv`
- **Document Library**: `Shared Documents`
- **Default List**: `Work progress Tracker`

## Test Results

✅ All tests demonstrate proper authentication flow
✅ Upload endpoints are accessible and properly configured
✅ Document file is ready for upload (11K bytes)
✅ API documentation is complete and accessible
✅ Error handling works as expected (401 for unauthenticated requests)

## Security Notes

- CORS is enabled for development
- CSRF is disabled for API usage
- OAuth2 authentication is required for document operations
- Form digest tokens are required for SharePoint write operations

## Next Steps

1. Complete OAuth2 authentication flow
2. Upload the Document.docx file
3. Verify file appears in SharePoint document library
4. Test additional document operations (list, update, delete)
