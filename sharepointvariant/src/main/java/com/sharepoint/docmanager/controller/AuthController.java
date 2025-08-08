package com.sharepoint.docmanager.controller;

import com.sharepoint.docmanager.model.SharePointToken;
import com.sharepoint.docmanager.service.SharePointAuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

/**
 * REST Controller for SharePoint authentication operations
 */
@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "SharePoint OAuth2 authentication endpoints")
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    private final SharePointAuthService authService;

    @Autowired
    public AuthController(SharePointAuthService authService) {
        this.authService = authService;
    }

    /**
     * Get authorization URL for OAuth flow
     */
    @GetMapping("/authorize-url")
    @Operation(summary = "Get OAuth authorization URL", description = "Returns the URL to redirect users for SharePoint OAuth authorization")
    public ResponseEntity<String> getAuthorizationUrl() {
        logger.info("Generating authorization URL");
        String authUrl = authService.getAuthorizationUrl();
        return ResponseEntity.ok(authUrl);
    }

    /**
     * Exchange authorization code for access token
     */
    @PostMapping("/token")
    @Operation(summary = "Get access token with authorization code", description = "Exchange OAuth authorization code for access token")
    public Mono<ResponseEntity<SharePointToken>> getAccessToken(
            @Parameter(description = "OAuth authorization code", required = true) @RequestParam String code) {

        logger.info("Exchanging authorization code for access token");

        return authService.getAccessTokenWithAuthCode(code)
                .map(token -> {
                    logger.info("Successfully obtained access token");
                    return ResponseEntity.ok(token);
                })
                .onErrorReturn(ResponseEntity.badRequest().build());
    }

    /**
     * Refresh access token using refresh token
     */
    @PostMapping("/refresh")
    @Operation(summary = "Refresh access token", description = "Refresh access token using refresh token")
    public Mono<ResponseEntity<SharePointToken>> refreshToken(
            @Parameter(description = "Refresh token", required = true) @RequestParam String refreshToken) {

        logger.info("Refreshing access token");

        return authService.refreshAccessToken(refreshToken)
                .map(token -> {
                    logger.info("Successfully refreshed access token");
                    return ResponseEntity.ok(token);
                })
                .onErrorReturn(ResponseEntity.badRequest().build());
    }

    /**
     * Get client credentials token
     */
    @PostMapping("/client-credentials")
    @Operation(summary = "Get client credentials token", description = "Get access token using client credentials flow")
    public Mono<ResponseEntity<SharePointToken>> getClientCredentialsToken() {

        logger.info("Getting client credentials token");

        return authService.getClientCredentialsToken()
                .map(token -> {
                    logger.info("Successfully obtained client credentials token");
                    return ResponseEntity.ok(token);
                })
                .onErrorReturn(ResponseEntity.badRequest().build());
    }

    /**
     * Clear token cache
     */
    @PostMapping("/logout")
    @Operation(summary = "Logout", description = "Clear token cache and logout")
    public ResponseEntity<String> logout() {
        logger.info("Clearing token cache");
        authService.clearTokenCache();
        return ResponseEntity.ok("Successfully logged out");
    }

    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    @Operation(summary = "Health check", description = "Check if authentication service is available")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Authentication service is healthy");
    }
}
