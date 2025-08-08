package com.sharepoint.docmanager.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * OpenAPI configuration for API documentation
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI sharePointDocumentManagerOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("SharePoint Document Manager API")
                        .description("RESTful API for managing documents and list items in Microsoft SharePoint Online")
                        .version("v1.0.0")
                        .contact(new Contact()
                                .name("SharePoint Document Manager Team")
                                .email("support@sharepointdocmanager.com"))
                        .license(new License()
                                .name("MIT License")
                                .url("https://opensource.org/licenses/MIT")))
                .servers(List.of(
                        new Server()
                                .url("http://localhost:8080/sharepoint-api")
                                .description("Development Server"),
                        new Server()
                                .url("https://your-domain.com/sharepoint-api")
                                .description("Production Server")));
    }
}
