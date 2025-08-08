package com.sharepoint.docmanager.service;

import com.sharepoint.docmanager.config.SharePointProperties;
import com.sharepoint.docmanager.model.DocumentUploadResponse;
import com.sharepoint.docmanager.model.SharePointListItem;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.io.IOException;
import java.util.List;
import java.util.Map;

/**
 * Service for SharePoint document and list operations
 */
@Service
public class SharePointService {

    private static final Logger logger = LoggerFactory.getLogger(SharePointService.class);

    private final SharePointProperties sharePointProperties;
    private final SharePointAuthService authService;
    private final WebClient webClient;

    @Autowired
    public SharePointService(SharePointProperties sharePointProperties, SharePointAuthService authService) {
        this.sharePointProperties = sharePointProperties;
        this.authService = authService;
        this.webClient = WebClient.builder().build();
    }

    /**
     * Upload a file to SharePoint document library
     */
    public Mono<DocumentUploadResponse> uploadDocument(MultipartFile file, String targetFolder) {
        logger.info("Uploading document: {} to folder: {}", file.getOriginalFilename(), targetFolder);

        return authService.getValidAccessToken()
                .flatMap(token -> {
                    String folderPath = targetFolder != null ? targetFolder : sharePointProperties.getUploadFolder();
                    String uploadUrl = String.format(
                            "%s/web/GetFolderByServerRelativeUrl('/sites/dv/%s/%s')/Files/add(url='%s',overwrite=true)",
                            sharePointProperties.getApiBaseUrl(),
                            sharePointProperties.getDocumentLibrary(),
                            folderPath,
                            file.getOriginalFilename());

                    try {
                        return webClient.post()
                                .uri(uploadUrl)
                                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                                .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_OCTET_STREAM_VALUE)
                                .body(BodyInserters.fromValue(file.getBytes()))
                                .retrieve()
                                .bodyToMono(DocumentUploadResponse.class)
                                .doOnSuccess(response -> logger.info("Successfully uploaded document: {}",
                                        file.getOriginalFilename()))
                                .doOnError(error -> logger.error("Error uploading document: {}", error.getMessage()));
                    } catch (IOException e) {
                        logger.error("Error reading file bytes: {}", e.getMessage());
                        return Mono.error(new RuntimeException("Failed to read file", e));
                    }
                });
    }

    /**
     * Get form digest value for POST operations
     */
    public Mono<String> getFormDigestValue() {
        logger.debug("Getting form digest value");

        return authService.getValidAccessToken()
                .flatMap(token -> webClient.post()
                        .uri(sharePointProperties.getApiBaseUrl() + "/contextinfo")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                        .retrieve()
                        .bodyToMono(Map.class)
                        .map(response -> {
                            Map<String, Object> formDigestValue = (Map<String, Object>) response.get("d");
                            Map<String, Object> webContextInfo = (Map<String, Object>) formDigestValue
                                    .get("GetContextWebInformation");
                            return (String) webContextInfo.get("FormDigestValue");
                        })
                        .doOnSuccess(digest -> logger.debug("Successfully obtained form digest"))
                        .doOnError(error -> logger.error("Error getting form digest: {}", error.getMessage())));
    }

    /**
     * Create a new list item
     */
    public Mono<SharePointListItem> createListItem(SharePointListItem item) {
        logger.info("Creating list item with title: {}", item.getTitle());

        return authService.getValidAccessToken()
                .flatMap(token -> webClient.post()
                        .uri(sharePointProperties.getApiBaseUrl() + "/web/lists/GetByTitle('"
                                + sharePointProperties.getListName() + "')/items")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                        .header("Accept", MediaType.APPLICATION_JSON_VALUE)
                        .body(BodyInserters.fromValue(item))
                        .retrieve()
                        .bodyToMono(SharePointListItem.class)
                        .doOnSuccess(response -> logger.info("Successfully created list item"))
                        .doOnError(error -> logger.error("Error creating list item: {}", error.getMessage())));
    }

    /**
     * Get all list items
     */
    public Mono<List<SharePointListItem>> getListItems() {
        logger.info("Retrieving all list items");

        return authService.getValidAccessToken()
                .flatMap(token -> webClient.get()
                        .uri(sharePointProperties.getApiBaseUrl() + "/web/lists/GetByTitle('"
                                + sharePointProperties.getListName() + "')/items")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .header("Accept", MediaType.APPLICATION_JSON_VALUE)
                        .retrieve()
                        .bodyToMono(Map.class)
                        .map(response -> {
                            Map<String, Object> data = (Map<String, Object>) response.get("d");
                            return (List<SharePointListItem>) data.get("results");
                        })
                        .doOnSuccess(items -> logger.info("Successfully retrieved {} list items", items.size()))
                        .doOnError(error -> logger.error("Error retrieving list items: {}", error.getMessage())));
    }

    /**
     * Update a list item
     */
    public Mono<SharePointListItem> updateListItem(Long itemId, SharePointListItem item) {
        logger.info("Updating list item with ID: {}", itemId);

        return authService.getValidAccessToken()
                .flatMap(token -> webClient.post()
                        .uri(sharePointProperties.getApiBaseUrl() + "/web/lists/GetByTitle('"
                                + sharePointProperties.getListName() + "')/items(" + itemId + ")")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                        .header("Accept", MediaType.APPLICATION_JSON_VALUE)
                        .header("X-HTTP-Method", "MERGE")
                        .header("IF-MATCH", "*")
                        .body(BodyInserters.fromValue(item))
                        .retrieve()
                        .bodyToMono(SharePointListItem.class)
                        .doOnSuccess(response -> logger.info("Successfully updated list item"))
                        .doOnError(error -> logger.error("Error updating list item: {}", error.getMessage())));
    }

    /**
     * Delete a list item
     */
    public Mono<Void> deleteListItem(Long itemId) {
        logger.info("Deleting list item with ID: {}", itemId);

        return authService.getValidAccessToken()
                .flatMap(token -> webClient.post()
                        .uri(sharePointProperties.getApiBaseUrl() + "/web/lists/GetByTitle('"
                                + sharePointProperties.getListName() + "')/items(" + itemId + ")")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .header("X-HTTP-Method", "DELETE")
                        .header("IF-MATCH", "*")
                        .retrieve()
                        .bodyToMono(Void.class)
                        .doOnSuccess(response -> logger.info("Successfully deleted list item"))
                        .doOnError(error -> logger.error("Error deleting list item: {}", error.getMessage())));
    }

    /**
     * Get list internal name for metadata operations
     */
    public Mono<String> getListInternalName() {
        logger.debug("Getting list internal name");

        return authService.getValidAccessToken()
                .flatMap(token -> webClient.get()
                        .uri(sharePointProperties.getApiBaseUrl() + "/web/lists/GetByTitle('"
                                + sharePointProperties.getListName() + "')/ListItemEntityTypeFullName")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .header("Accept", MediaType.APPLICATION_JSON_VALUE)
                        .retrieve()
                        .bodyToMono(Map.class)
                        .map(response -> {
                            Map<String, Object> data = (Map<String, Object>) response.get("d");
                            return (String) data.get("ListItemEntityTypeFullName");
                        })
                        .doOnSuccess(name -> logger.debug("List internal name: {}", name))
                        .doOnError(error -> logger.error("Error getting list internal name: {}", error.getMessage())));
    }
}
