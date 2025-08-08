package com.sharepoint.docmanager;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * SharePoint Document Manager Application
 * 
 * A Spring Boot application for managing document uploads and operations
 * with Microsoft SharePoint Online using OAuth2 authentication.
 */
@SpringBootApplication
@EnableAsync
public class SharePointDocumentManagerApplication {

    public static void main(String[] args) {
        SpringApplication.run(SharePointDocumentManagerApplication.class, args);
    }
}
