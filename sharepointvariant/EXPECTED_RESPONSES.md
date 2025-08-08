# Document Upload Flow - Expected Responses

## What You'll Get From Each Step

### Step 1: Authorization URL Response

**Command:**

```bash
curl http://localhost:8080/sharepoint-api/api/auth/authorize-url
```

**Response:**

```
https://accounts.accesscontrol.windows.net/33335256-9b4c-4210-8450-1eeaf5916491/oauth2/authorize?client_id=97593ba1-1130-4f26-808b-7cc785394fc3@33335256-9b4c-4210-8450-1eeaf5916491&response_type=code&redirect_uri=https://www.localhost.com&resource=00000003-0000-0ff1-ce00-000000000000/v0484.sharepoint.com@33335256-9b4c-4210-8450-1eeaf5916491
```

### Step 2: Browser Authentication

**Action:** Visit the URL in your browser

**What happens:**

1. You'll be redirected to Microsoft/SharePoint login
2. Enter your SharePoint credentials
3. After successful login, you'll be redirected to:
   ```
   https://www.localhost.com/?code=ABC123XYZ...&state=random_state
   ```
4. **Copy the code parameter value** (everything after `code=` and before `&`)

### Step 3: Token Exchange Response

**Command:**

```bash
curl -X POST \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "code=YOUR_AUTHORIZATION_CODE" \
  "http://localhost:8080/sharepoint-api/api/auth/token"
```

**Expected Response:**

```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "Web.Read Web.Write",
  "refresh_token": "AQABAAAAAAD--DLA3VO7QrddgJg7WevrA..."
}
```

### Step 4: Document Upload Response

**Command:**

```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "file=@/path/to/Document.docx" \
  "http://localhost:8080/sharepoint-api/api/documents/upload"
```

**Expected Success Response:**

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

### Step 5: Upload to Folder Response

**Command:**

```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "file=@/path/to/Document.docx" \
  -F "folder=TestDocuments" \
  "http://localhost:8080/sharepoint-api/api/documents/upload"
```

**Expected Success Response:**

```json
{
  "d": {
    "CheckInComment": "",
    "CheckOutType": 2,
    "ContentTag": "{A1B2C3D4-5678-9ABC-DEF0-123456789ABC},1,1",
    "CustomizedPageStatus": 0,
    "ETag": "\"{A1B2C3D4-5678-9ABC-DEF0-123456789ABC},1\"",
    "Exists": true,
    "IrmEnabled": false,
    "Length": "11675",
    "Level": 1,
    "LinkingUri": null,
    "LinkingUrl": "",
    "MajorVersion": 1,
    "MinorVersion": 0,
    "Name": "Document.docx",
    "ServerRelativeUrl": "/sites/dv/Shared Documents/TestDocuments/Document.docx",
    "TimeCreated": "2025-08-07T14:08:00Z",
    "TimeLastModified": "2025-08-07T14:08:00Z",
    "Title": "",
    "UIVersion": 512,
    "UIVersionLabel": "1.0",
    "UniqueId": "a1b2c3d4-5678-9abc-def0-123456789abc"
  }
}
```

## Error Responses

### Authentication Required (Before OAuth)

**Response:** HTTP 401 or 400

```json
{
  "error": "unauthorized",
  "error_description": "Authentication required"
}
```

### Invalid Token

**Response:** HTTP 401

```json
{
  "error": "invalid_token",
  "error_description": "The access token is invalid"
}
```

### File Upload Error

**Response:** HTTP 400

```json
{
  "error": "upload_failed",
  "error_description": "File upload failed: Invalid file format"
}
```

## SharePoint Integration Details

### Target SharePoint Site

- **Tenant**: v0484.sharepoint.com
- **Site**: /sites/dv
- **Document Library**: Shared Documents
- **Upload URL Pattern**: `/sites/dv/Shared Documents/[folder/]filename`

### OAuth2 Configuration

- **Tenant ID**: 33335256-9b4c-4210-8450-1eeaf5916491
- **Client ID**: 97593ba1-1130-4f26-808b-7cc785394fc3
- **Resource**: 00000003-0000-0ff1-ce00-000000000000/v0484.sharepoint.com
- **Redirect URI**: https://www.localhost.com

### File Information

- **Source File**: Document.docx
- **Size**: 11,675 bytes (11K)
- **Type**: Microsoft Word Document (.docx)
- **Content-Type**: application/vnd.openxmlformats-officedocument.wordprocessingml.document
