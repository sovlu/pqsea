package com.sharepoint.docmanager.model;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Model representing SharePoint document upload response
 */
public class DocumentUploadResponse {

    @JsonProperty("d")
    private DocumentData data;

    public DocumentUploadResponse() {
    }

    public DocumentData getData() {
        return data;
    }

    public void setData(DocumentData data) {
        this.data = data;
    }

    public static class DocumentData {
        @JsonProperty("CheckInComment")
        private String checkInComment;

        @JsonProperty("CheckOutType")
        private Integer checkOutType;

        @JsonProperty("ContentTag")
        private String contentTag;

        @JsonProperty("CustomizedPageStatus")
        private Integer customizedPageStatus;

        @JsonProperty("ETag")
        private String eTag;

        @JsonProperty("Exists")
        private Boolean exists;

        @JsonProperty("IrmEnabled")
        private Boolean irmEnabled;

        @JsonProperty("Length")
        private String length;

        @JsonProperty("Level")
        private Integer level;

        @JsonProperty("LinkingUri")
        private String linkingUri;

        @JsonProperty("LinkingUrl")
        private String linkingUrl;

        @JsonProperty("MajorVersion")
        private Integer majorVersion;

        @JsonProperty("MinorVersion")
        private Integer minorVersion;

        @JsonProperty("Name")
        private String name;

        @JsonProperty("ServerRelativeUrl")
        private String serverRelativeUrl;

        @JsonProperty("TimeCreated")
        private String timeCreated;

        @JsonProperty("TimeLastModified")
        private String timeLastModified;

        @JsonProperty("Title")
        private String title;

        @JsonProperty("UIVersion")
        private Integer uiVersion;

        @JsonProperty("UIVersionLabel")
        private String uiVersionLabel;

        @JsonProperty("UniqueId")
        private String uniqueId;

        // Getters and Setters
        public String getCheckInComment() {
            return checkInComment;
        }

        public void setCheckInComment(String checkInComment) {
            this.checkInComment = checkInComment;
        }

        public Integer getCheckOutType() {
            return checkOutType;
        }

        public void setCheckOutType(Integer checkOutType) {
            this.checkOutType = checkOutType;
        }

        public String getContentTag() {
            return contentTag;
        }

        public void setContentTag(String contentTag) {
            this.contentTag = contentTag;
        }

        public Integer getCustomizedPageStatus() {
            return customizedPageStatus;
        }

        public void setCustomizedPageStatus(Integer customizedPageStatus) {
            this.customizedPageStatus = customizedPageStatus;
        }

        public String getETag() {
            return eTag;
        }

        public void setETag(String eTag) {
            this.eTag = eTag;
        }

        public Boolean getExists() {
            return exists;
        }

        public void setExists(Boolean exists) {
            this.exists = exists;
        }

        public Boolean getIrmEnabled() {
            return irmEnabled;
        }

        public void setIrmEnabled(Boolean irmEnabled) {
            this.irmEnabled = irmEnabled;
        }

        public String getLength() {
            return length;
        }

        public void setLength(String length) {
            this.length = length;
        }

        public Integer getLevel() {
            return level;
        }

        public void setLevel(Integer level) {
            this.level = level;
        }

        public String getLinkingUri() {
            return linkingUri;
        }

        public void setLinkingUri(String linkingUri) {
            this.linkingUri = linkingUri;
        }

        public String getLinkingUrl() {
            return linkingUrl;
        }

        public void setLinkingUrl(String linkingUrl) {
            this.linkingUrl = linkingUrl;
        }

        public Integer getMajorVersion() {
            return majorVersion;
        }

        public void setMajorVersion(Integer majorVersion) {
            this.majorVersion = majorVersion;
        }

        public Integer getMinorVersion() {
            return minorVersion;
        }

        public void setMinorVersion(Integer minorVersion) {
            this.minorVersion = minorVersion;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getServerRelativeUrl() {
            return serverRelativeUrl;
        }

        public void setServerRelativeUrl(String serverRelativeUrl) {
            this.serverRelativeUrl = serverRelativeUrl;
        }

        public String getTimeCreated() {
            return timeCreated;
        }

        public void setTimeCreated(String timeCreated) {
            this.timeCreated = timeCreated;
        }

        public String getTimeLastModified() {
            return timeLastModified;
        }

        public void setTimeLastModified(String timeLastModified) {
            this.timeLastModified = timeLastModified;
        }

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public Integer getUiVersion() {
            return uiVersion;
        }

        public void setUiVersion(Integer uiVersion) {
            this.uiVersion = uiVersion;
        }

        public String getUiVersionLabel() {
            return uiVersionLabel;
        }

        public void setUiVersionLabel(String uiVersionLabel) {
            this.uiVersionLabel = uiVersionLabel;
        }

        public String getUniqueId() {
            return uniqueId;
        }

        public void setUniqueId(String uniqueId) {
            this.uniqueId = uniqueId;
        }

        @Override
        public String toString() {
            return "DocumentData{" +
                    "name='" + name + '\'' +
                    ", serverRelativeUrl='" + serverRelativeUrl + '\'' +
                    ", uniqueId='" + uniqueId + '\'' +
                    ", exists=" + exists +
                    '}';
        }
    }

    @Override
    public String toString() {
        return "DocumentUploadResponse{" +
                "data=" + data +
                '}';
    }
}
