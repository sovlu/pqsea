package com.sharepoint.docmanager.controller;

import com.sharepoint.docmanager.model.DocumentUploadResponse;
import com.sharepoint.docmanager.model.SharePointListItem;
import com.sharepoint.docmanager.service.SharePointService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import reactor.core.publisher.Mono;

import java.util.List;

/**
 * REST Controller for SharePoint document management operations
 */
@RestController
@RequestMapping("/api/documents")
@Tag(name = "Document Management", description = "SharePoint document and list management endpoints")
public class DocumentController {

    private final SharePointService sharePointService;

    public DocumentController(SharePointService sharePointService) {
        this.sharePointService = sharePointService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload file to SharePoint", description = "Upload a file to SharePoint document library with optional folder specification")
    @ApiResponse(responseCode = "200", description = "File uploaded successfully", content = @Content(schema = @Schema(implementation = DocumentUploadResponse.class)))
    @ApiResponse(responseCode = "400", description = "Invalid file or upload parameters")
    @ApiResponse(responseCode = "401", description = "Authentication required")
    @ApiResponse(responseCode = "500", description = "Upload failed")
    public Mono<ResponseEntity<DocumentUploadResponse>> uploadDocument(
            @Parameter(description = "File to upload", required = true) @RequestParam("file") MultipartFile file,
            @Parameter(description = "Target folder in SharePoint (optional)") @RequestParam(value = "folder", required = false) String folder) {

        // Validate file
        if (file.isEmpty()) {
            return Mono.just(ResponseEntity.badRequest().build());
        }

        return sharePointService.uploadDocument(file, folder)
                .map(ResponseEntity::ok)
                .onErrorReturn(ResponseEntity.badRequest().build());
    }

    @GetMapping("/form-digest")
    @Operation(summary = "Get form digest token", description = "Retrieve SharePoint form digest value required for POST operations")
    @ApiResponse(responseCode = "200", description = "Form digest retrieved successfully")
    @ApiResponse(responseCode = "401", description = "Authentication required")
    @ApiResponse(responseCode = "500", description = "Failed to retrieve form digest")
    public Mono<ResponseEntity<String>> getFormDigest() {
        return sharePointService.getFormDigestValue()
                .map(ResponseEntity::ok)
                .onErrorReturn(ResponseEntity.badRequest().build());
    }

    @GetMapping("/list-items")
    @Operation(summary = "Get SharePoint list items", description = "Retrieve all items from the configured SharePoint list")
    @ApiResponse(responseCode = "200", description = "List items retrieved successfully", content = @Content(schema = @Schema(implementation = SharePointListItem.class)))
    @ApiResponse(responseCode = "401", description = "Authentication required")
    @ApiResponse(responseCode = "404", description = "List not found")
    @ApiResponse(responseCode = "500", description = "Failed to retrieve list items")
    public Mono<ResponseEntity<List<SharePointListItem>>> getListItems() {
        return sharePointService.getListItems()
                .map(ResponseEntity::ok)
                .onErrorReturn(ResponseEntity.badRequest().build());
    }

    @PostMapping("/list-items")
    @Operation(summary = "Create new SharePoint list item", description = "Create a new item in the configured SharePoint list")
    @ApiResponse(responseCode = "201", description = "List item created successfully", content = @Content(schema = @Schema(implementation = SharePointListItem.class)))
    @ApiResponse(responseCode = "400", description = "Invalid list item data")
    @ApiResponse(responseCode = "401", description = "Authentication required")
    @ApiResponse(responseCode = "500", description = "Failed to create list item")
    public Mono<ResponseEntity<SharePointListItem>> createListItem(
            @Parameter(description = "List item data", required = true) @RequestBody SharePointListItem itemData) {

        return sharePointService.createListItem(itemData)
                .map(item -> ResponseEntity.status(201).body(item))
                .onErrorReturn(ResponseEntity.badRequest().build());
    }

    @PutMapping("/list-items/{id}")
    @Operation(summary = "Update SharePoint list item", description = "Update an existing item in the SharePoint list by ID")
    @ApiResponse(responseCode = "200", description = "List item updated successfully", content = @Content(schema = @Schema(implementation = SharePointListItem.class)))
    @ApiResponse(responseCode = "400", description = "Invalid list item data")
    @ApiResponse(responseCode = "401", description = "Authentication required")
    @ApiResponse(responseCode = "404", description = "List item not found")
    @ApiResponse(responseCode = "500", description = "Failed to update list item")
    public Mono<ResponseEntity<SharePointListItem>> updateListItem(
            @Parameter(description = "List item ID", required = true) @PathVariable("id") Long itemId,
            @Parameter(description = "Updated list item data", required = true) @RequestBody SharePointListItem itemData) {

        return sharePointService.updateListItem(itemId, itemData)
                .map(ResponseEntity::ok)
                .onErrorReturn(ResponseEntity.badRequest().build());
    }

    @DeleteMapping("/list-items/{id}")
    @Operation(summary = "Delete SharePoint list item", description = "Delete an existing item from the SharePoint list by ID")
    @ApiResponse(responseCode = "204", description = "List item deleted successfully")
    @ApiResponse(responseCode = "401", description = "Authentication required")
    @ApiResponse(responseCode = "404", description = "List item not found")
    @ApiResponse(responseCode = "500", description = "Failed to delete list item")
    public Mono<ResponseEntity<Void>> deleteListItem(
            @Parameter(description = "List item ID", required = true) @PathVariable("id") Long itemId) {

        return sharePointService.deleteListItem(itemId)
                .then(Mono.just(ResponseEntity.noContent().<Void>build()))
                .onErrorReturn(ResponseEntity.badRequest().build());
    }

    @GetMapping("/health")
    @Operation(summary = "Document service health check", description = "Check if the document management service is operational")
    @ApiResponse(responseCode = "200", description = "Service is healthy")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Document service is healthy");
    }
}