package com.sharepoint.docmanager.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Configuration properties for SharePoint integration
 */
@Component
@ConfigurationProperties(prefix = "sharepoint")
public class SharePointProperties {

    private String tenantId = "33335256-9b4c-4210-8450-1eeaf5916491";
    private String clientId = "97593ba1-1130-4f26-808b-7cc785394fc3";
    private String clientSecret = "nxoW8oqk7SwvIdyDsVKHzVVUPPzAIkeyrrliHLGxquo=";
    private String resource = "00000003-0000-0ff1-ce00-000000000000/v0484.sharepoint.com";
    private String redirectUri = "https://www.localhost.com";
    private String siteUrl = "https://v0484.sharepoint.com/sites/dv";
    private String scope = "https://v0484.sharepoint.com/.default";

    // OAuth endpoints
    private String tokenEndpoint = "https://accounts.accesscontrol.windows.net/{tenantId}/tokens/OAuth/2";
    private String authEndpoint = "https://accounts.accesscontrol.windows.net/{tenantId}/oauth2/authorize";

    // SharePoint API endpoints
    private String apiBaseUrl = "https://v0484.sharepoint.com/sites/dv/_api";
    private String listName = "Work progress Tracker";
    private String documentLibrary = "Shared Documents";
    private String uploadFolder = "SharePoint API";

    // Getters and Setters
    public String getTenantId() {
        return tenantId;
    }

    public void setTenantId(String tenantId) {
        this.tenantId = tenantId;
    }

    public String getClientId() {
        return clientId;
    }

    public void setClientId(String clientId) {
        this.clientId = clientId;
    }

    public String getClientSecret() {
        return clientSecret;
    }

    public void setClientSecret(String clientSecret) {
        this.clientSecret = clientSecret;
    }

    public String getResource() {
        return resource;
    }

    public void setResource(String resource) {
        this.resource = resource;
    }

    public String getRedirectUri() {
        return redirectUri;
    }

    public void setRedirectUri(String redirectUri) {
        this.redirectUri = redirectUri;
    }

    public String getSiteUrl() {
        return siteUrl;
    }

    public void setSiteUrl(String siteUrl) {
        this.siteUrl = siteUrl;
    }

    public String getScope() {
        return scope;
    }

    public void setScope(String scope) {
        this.scope = scope;
    }

    public String getTokenEndpoint() {
        return tokenEndpoint.replace("{tenantId}", tenantId);
    }

    public void setTokenEndpoint(String tokenEndpoint) {
        this.tokenEndpoint = tokenEndpoint;
    }

    public String getAuthEndpoint() {
        return authEndpoint.replace("{tenantId}", tenantId);
    }

    public void setAuthEndpoint(String authEndpoint) {
        this.authEndpoint = authEndpoint;
    }

    public String getApiBaseUrl() {
        return apiBaseUrl;
    }

    public void setApiBaseUrl(String apiBaseUrl) {
        this.apiBaseUrl = apiBaseUrl;
    }

    public String getListName() {
        return listName;
    }

    public void setListName(String listName) {
        this.listName = listName;
    }

    public String getDocumentLibrary() {
        return documentLibrary;
    }

    public void setDocumentLibrary(String documentLibrary) {
        this.documentLibrary = documentLibrary;
    }

    public String getUploadFolder() {
        return uploadFolder;
    }

    public void setUploadFolder(String uploadFolder) {
        this.uploadFolder = uploadFolder;
    }

    public String getFullClientId() {
        return clientId + "@" + tenantId;
    }

    public String getFullResource() {
        return resource + "@" + tenantId;
    }
}
