# SharePoint Document Manager

A professional Spring Boot application for uploading and managing documents in Microsoft SharePoint Online using OAuth2 authentication.

## Features

- 🔐 **OAuth2 Authentication** with SharePoint Online
- 📄 **Document Upload** to SharePoint document libraries
- 📋 **List Management** (CRUD operations on SharePoint lists)
- 🔄 **Reactive Programming** with Spring WebFlux
- 📚 **API Documentation** with OpenAPI 3 and Swagger UI
- 🛡️ **Security** with Spring Security
- 🏥 **Health Checks** with Spring Actuator
- 🐛 **Error Handling** with global exception handlers

## Technology Stack

- **Java 17**
- **Spring Boot 3.2.0**
- **Spring Security** with OAuth2 support
- **Spring WebFlux** for reactive HTTP clients
- **Maven** for dependency management
- **OpenAPI 3** for API documentation

## Prerequisites

- Java 17 or higher
- Maven 3.6 or higher
- SharePoint Online tenant with app registration

## SharePoint Configuration

The application is pre-configured to work with the following SharePoint environment:

- **Tenant ID**: `33335256-9b4c-4210-8450-1eeaf5916491`
- **Site URL**: `https://v0484.sharepoint.com/sites/dv`
- **Document Library**: `Shared Documents`
- **Default List**: `Work progress Tracker`

## Installation & Setup

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd sharepoint-document-manager
   ```

2. **Configure application properties**

   Update `src/main/resources/application.properties` with your SharePoint credentials:

   ```properties
   sharepoint.client-id=your-client-id
   sharepoint.client-secret=your-client-secret
   sharepoint.tenant-id=your-tenant-id
   ```

3. **Build the application**

   ```bash
   mvn clean install
   ```

4. **Run the application**
   ```bash
   mvn spring-boot:run
   ```

The application will start on `http://localhost:8080/sharepoint-api`

## API Endpoints

### Authentication Endpoints

- `GET /api/auth/authorize-url` - Get OAuth authorization URL
- `POST /api/auth/token` - Exchange authorization code for access token
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/client-credentials` - Get client credentials token
- `POST /api/auth/logout` - Clear token cache

### Document Management Endpoints

- `POST /api/documents/upload` - Upload file to SharePoint
- `POST /api/documents/form-digest` - Get form digest value
- `POST /api/documents/list-items` - Create new list item
- `GET /api/documents/list-items` - Get all list items
- `GET /api/documents/health` - Health check

## Usage Examples

### 1. Get Authorization URL

```bash
curl -X GET "http://localhost:8080/sharepoint-api/api/auth/authorize-url"
```

### 2. Upload Document

```bash
curl -X POST "http://localhost:8080/sharepoint-api/api/documents/upload" \
  -F "file=@/path/to/your/file.pdf" \
  -F "folder=MyFolder"
```

### 3. Create List Item

```bash
curl -X POST "http://localhost:8080/sharepoint-api/api/documents/list-items" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My New Item"
  }'
```

## API Documentation

Once the application is running, you can access the interactive API documentation at:

- **Swagger UI**: `http://localhost:8080/sharepoint-api/swagger-ui.html`
- **OpenAPI JSON**: `http://localhost:8080/sharepoint-api/v3/api-docs`

## Configuration

### Application Properties

| Property                      | Description                    | Default               |
| ----------------------------- | ------------------------------ | --------------------- |
| `sharepoint.tenant-id`        | SharePoint tenant ID           | -                     |
| `sharepoint.client-id`        | App registration client ID     | -                     |
| `sharepoint.client-secret`    | App registration client secret | -                     |
| `sharepoint.site-url`         | SharePoint site URL            | -                     |
| `sharepoint.list-name`        | Target SharePoint list name    | Work progress Tracker |
| `sharepoint.document-library` | Document library name          | Shared Documents      |
| `sharepoint.upload-folder`    | Default upload folder          | SharePoint API        |

### Security Configuration

The application is configured with:

- CORS enabled for cross-origin requests
- CSRF disabled for API usage
- Public access to authentication and health endpoints
- Authenticated access required for document operations

## Error Handling

The application includes comprehensive error handling:

- **SharePointAuthException**: Authentication-related errors
- **SharePointServiceException**: Service operation errors
- **MaxUploadSizeExceededException**: File size limit exceeded
- **Global Exception Handler**: Catches and formats all exceptions

## Health Monitoring

Health check endpoints are available:

- `/actuator/health` - Application health status
- `/api/documents/health` - Document service health

## Development

### Building

```bash
mvn clean compile
```

### Testing

```bash
mvn test
```

### Packaging

```bash
mvn clean package
```

The JAR file will be created in the `target/` directory.

## Deployment

### JAR Deployment

```bash
java -jar target/sharepoint-document-manager-1.0.0.jar
```

### Docker (Future Enhancement)

A Dockerfile can be added for containerized deployment.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please create an issue in the repository or contact the development team.

## Changelog

### Version 1.0.0

- Initial release
- OAuth2 authentication with SharePoint
- Document upload functionality
- List item CRUD operations
- API documentation with Swagger
- Comprehensive error handling

/Volumes/10TB_VID/development/workspace/java-2023-06/chessvaarantjs/robot/sharepointvariant on kubernates!
± /Volumes/10TB_VID/development/backup/tools/apache-maven-3.9.9/bin/mvn
test -Dtest=DocumentControllerUploadTest

We need spring boot java app too upload documents to Microsoft SharePoint please create professional springboot project and upload documents to POST
Get Tokens w Auth Code
https://accounts.accesscontrol.windows.net/33335256-9b4c-4210-8450-1eeaf5916491/tokens/OAuth/2
This request doesn't have a description.﻿
Body
form-data
grant_type
client_credentials
client_id
97593ba1-1130-4f26-808b-7cc785394fc3@33335256-9b4c-4210-8450-1eeaf5916491
client_secret
nxoW8oqk7SwvIdyDsVKHzVVUPPzAIkeyrrliHLGxquo=
resource
00000003-0000-0ff1-ce00-000000000000/v0484.sharepoint.com@33335256-9b4c-4210-8450-1eeaf5916491
redirect_uri
https://www.localhost.com
code
PAQABAAEAAAD--DLA3VO7QrddgJg7Wevrzq37ty6O60DtJg5zXTjbHEheb98bxs_HtBlFxtbJH_kLQOaU-EPxx5ImIzUrVSFiUaC7JM9dweaX90XysunjcxfBS5boeD6u-Ssm1gHX0fTJ51r59nnKfCWX30pIqAyTmBt92USRPqHvdtkBtiegQMYkPECon7QOpDc5KDrLa1DjhLzKrRb9pUvb6AmVlC31qokfAfcZFoYMGtqodKQQCzaX_W_ndir5CdkmMdvHMCFLalXGisz-ezi-WUPv0ILzQ7HRfAi2HPoHqEWT5JuYpom95fEVwVFcEPKRV8DUvZsNw0JnNN5QaX3r7tCKjObCIAA
POST
Get Access Token w Refresh Token
https://accounts.accesscontrol.windows.net/33335256-9b4c-4210-8450-1eeaf5916491/tokens/OAuth/2
This request doesn't have a description.﻿
Body
form-data
grant_type
refresh_token
client_id
97593ba1-1130-4f26-808b-7cc785394fc3@33335256-9b4c-4210-8450-1eeaf5916491
client_secret
nxoW8oqk7SwvIdyDsVKHzVVUPPzAIkeyrrliHLGxquo=
resource
00000003-0000-0ff1-ce00-000000000000/v0484.sharepoint.com@33335256-9b4c-4210-8450-1eeaf5916491
refresh_token
GET
Get Internal List Name
https://v0484.sharepoint.com/sites/dv/_api/web/lists/GetByTitle('Work progress Tracker')/ListItemEntityTypeFullName
This request doesn't have a description.﻿
Authorization
Bearer Token
Token
POST
CRUD: Create list item
https://v0484.sharepoint.com/sites/dv/_api/web/lists/GetByTitle('Work progress Tracker')/items
This request doesn't have a description.﻿
Authorization
Bearer Token
Token
<token>
Body
raw (json)
json
{
"**metadata": {
"type": "SP.Data.Work_x0020_progress_x0020_trackerListItem"
},
"Title": "MyItem"
}
GET
CRUD: Read list items
https://v0484.sharepoint.com/sites/dv/_api/web/lists/GetByTitle('Work progress Tracker')/items
This request doesn't have a description.﻿
Authorization
Bearer Token
Token
<token>
POST
CRUD: Update list item
https://v0484.sharepoint.com/sites/dv/_api/web/lists/GetByTitle('Work progress Tracker')/items(7)
This request doesn't have a description.﻿
Authorization
Bearer Token
Token
<token>
Body
raw (json)
json
{
"**metadata": {
"type": "SP.Data.Work_x0020_progress_x0020_trackerListItem"
},
"Title": "UpdatedItem"
}
POST
CRUD: Delete list item
https://v0484.sharepoint.com/sites/dv/_api/web/lists/GetByTitle('Work progress Tracker')/items(6)
This request doesn't have a description.﻿
Authorization
Bearer Token
Token
<token>
POST
Get Form Digest Value
https://v0484.sharepoint.com/sites/dv/_api/contextinfo
This request doesn't have a description.﻿
Authorization
Bearer Token
Token
<token>
POST
CRUD: Upload file
https://v0484.sharepoint.com/sites/dv/_api/web/GetFolderByServerRelativeUrl('/sites/dv/Shared Documents/SharePoint API')/Files/add(url='Face.png',overwrite=true)
This request doesn't have a description.﻿
Authorization
Bearer Token
Token
<token>
Body
file
