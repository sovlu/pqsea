package com.sharepoint.docmanager.service;

import java.time.LocalDateTime;
import java.util.concurrent.ConcurrentHashMap;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import com.sharepoint.docmanager.config.SharePointProperties;
import com.sharepoint.docmanager.model.SharePointToken;

import reactor.core.publisher.Mono;

/**
 * Service for handling SharePoint OAuth2 authentication
 */
@Service
public class SharePointAuthService {

    private static final Logger logger = LoggerFactory.getLogger(SharePointAuthService.class);

    private final SharePointProperties sharePointProperties;
    private final WebClient webClient;
    private final ConcurrentHashMap<String, SharePointToken> tokenCache = new ConcurrentHashMap<>();

    public SharePointAuthService(SharePointProperties sharePointProperties) {
        this.sharePointProperties = sharePointProperties;
        this.webClient = WebClient.builder()
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_FORM_URLENCODED_VALUE)
                .build();
    }

    /**
     * Get access token using authorization code
     */
    public Mono<SharePointToken> getAccessTokenWithAuthCode(String authCode) {
        logger.info("Requesting access token with authorization code");

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("grant_type", "authorization_code");
        formData.add("client_id", sharePointProperties.getFullClientId());
        formData.add("client_secret", sharePointProperties.getClientSecret());
        formData.add("resource", sharePointProperties.getFullResource());
        formData.add("redirect_uri", sharePointProperties.getRedirectUri());
        formData.add("code", authCode);

        return webClient.post()
                .uri(sharePointProperties.getTokenEndpoint())
                .body(BodyInserters.fromFormData(formData))
                .retrieve()
                .bodyToMono(SharePointToken.class)
                .doOnSuccess(token -> {
                    if (token != null) {
                        token.setExpiresAt(LocalDateTime.now().plusSeconds(token.getExpiresIn()));
                        tokenCache.put("current", token);
                        logger.info("Successfully obtained access token");
                    }
                })
                .doOnError(error -> logger.error("Error obtaining access token: {}", error.getMessage()));
    }

    /**
     * Get access token using refresh token
     */
    public Mono<SharePointToken> refreshAccessToken(String refreshToken) {
        logger.info("Refreshing access token");

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("grant_type", "refresh_token");
        formData.add("client_id", sharePointProperties.getFullClientId());
        formData.add("client_secret", sharePointProperties.getClientSecret());
        formData.add("resource", sharePointProperties.getFullResource());
        formData.add("refresh_token", refreshToken);

        return webClient.post()
                .uri(sharePointProperties.getTokenEndpoint())
                .body(BodyInserters.fromFormData(formData))
                .retrieve()
                .bodyToMono(SharePointToken.class)
                .doOnSuccess(token -> {
                    if (token != null) {
                        token.setExpiresAt(LocalDateTime.now().plusSeconds(token.getExpiresIn()));
                        tokenCache.put("current", token);
                        logger.info("Successfully refreshed access token");
                    }
                })
                .doOnError(error -> logger.error("Error refreshing access token: {}", error.getMessage()));
    }

    /**
     * Get access token using client credentials
     */
    public Mono<SharePointToken> getClientCredentialsToken() {
        logger.info("Requesting access token with client credentials");

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("grant_type", "client_credentials");
        formData.add("client_id", sharePointProperties.getFullClientId());
        formData.add("client_secret", sharePointProperties.getClientSecret());
        formData.add("resource", sharePointProperties.getFullResource());

        return webClient.post()
                .uri(sharePointProperties.getTokenEndpoint())
                .body(BodyInserters.fromFormData(formData))
                .retrieve()
                .bodyToMono(SharePointToken.class)
                .doOnSuccess(token -> {
                    if (token != null) {
                        token.setExpiresAt(LocalDateTime.now().plusSeconds(token.getExpiresIn()));
                        tokenCache.put("current", token);
                        logger.info("Successfully obtained client credentials token");
                    }
                })
                .doOnError(error -> logger.error("Error obtaining client credentials token: {}", error.getMessage()));
    }

    /**
     * Get current valid access token
     */
    public Mono<String> getValidAccessToken() {
        SharePointToken token = tokenCache.get("current");

        if (token == null) {
            logger.warn("No token found in cache, obtaining new client credentials token");
            return getClientCredentialsToken()
                    .map(SharePointToken::getAccessToken);
        }

        if (token.isExpired()) {
            logger.info("Token expired, refreshing...");
            if (token.getRefreshToken() != null) {
                return refreshAccessToken(token.getRefreshToken())
                        .map(SharePointToken::getAccessToken);
            } else {
                return getClientCredentialsToken()
                        .map(SharePointToken::getAccessToken);
            }
        }

        return Mono.just(token.getAccessToken());
    }

    /**
     * Clear token cache
     */
    public void clearTokenCache() {
        tokenCache.clear();
        logger.info("Token cache cleared");
    }

    /**
     * Get authorization URL for OAuth flow
     */
    public String getAuthorizationUrl() {
        return sharePointProperties.getAuthEndpoint() +
                "?client_id=" + sharePointProperties.getFullClientId() +
                "&response_type=code" +
                "&redirect_uri=" + sharePointProperties.getRedirectUri() +
                "&resource=" + sharePointProperties.getFullResource();
    }
}
