<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# SharePoint Document Manager - Copilot Instructions

This is a Spring Boot application for managing document uploads and operations with Microsoft SharePoint Online using OAuth2 authentication.

## Project Structure

- **Controller Layer**: REST endpoints for document operations and authentication
- **Service Layer**: Business logic for SharePoint operations and OAuth2 authentication
- **Model Layer**: Data models for SharePoint entities (tokens, list items, documents)
- **Configuration Layer**: Security, OAuth2, and OpenAPI configuration

## Key Technologies

- Spring Boot 3.2.0
- Spring Security with OAuth2
- Spring WebFlux for reactive HTTP client
- OpenAPI 3 with Swagger UI
- Maven for dependency management

## Important Notes

1. **Authentication Flow**: Uses OAuth2 with SharePoint Online using client credentials and authorization code flows
2. **Document Upload**: Supports multipart file uploads to SharePoint document libraries
3. **List Operations**: CRUD operations on SharePoint lists
4. **Error Handling**: Global exception handling with custom SharePoint-specific exceptions
5. **Security**: CORS enabled, CSRF disabled for API usage

## SharePoint Integration Details

- **Tenant ID**: 33335256-9b4c-4210-8450-1eeaf5916491
- **Client ID**: 97593ba1-1130-4f26-808b-7cc785394fc3
- **Resource**: 00000003-0000-0ff1-ce00-000000000000/v0484.sharepoint.com
- **Site URL**: https://v0484.sharepoint.com/sites/dv
- **Default List**: Work progress Tracker
- **Document Library**: Shared Documents

## API Endpoints

- `/api/auth/*` - Authentication endpoints
- `/api/documents/*` - Document management endpoints
- `/swagger-ui.html` - API documentation
- `/actuator/health` - Health check

When working with this project, ensure proper error handling for SharePoint API calls and maintain the reactive programming model using Mono/Flux.
