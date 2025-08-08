package com.sharepoint.docmanager.model;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Model representing SharePoint list item
 */
public class SharePointListItem {

    @JsonProperty("__metadata")
    private Metadata metadata;

    @JsonProperty("Title")
    private String title;

    @JsonProperty("Id")
    private Long id;

    @JsonProperty("Created")
    private String created;

    @JsonProperty("Modified")
    private String modified;

    @JsonProperty("AuthorId")
    private Integer authorId;

    @JsonProperty("EditorId")
    private Integer editorId;

    // Default constructor
    public SharePointListItem() {
        this.metadata = new Metadata();
        this.metadata.setType("SP.Data.Work_x0020_progress_x0020_trackerListItem");
    }

    // Constructor with title
    public SharePointListItem(String title) {
        this();
        this.title = title;
    }

    // Getters and Setters
    public Metadata getMetadata() {
        return metadata;
    }

    public void setMetadata(Metadata metadata) {
        this.metadata = metadata;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCreated() {
        return created;
    }

    public void setCreated(String created) {
        this.created = created;
    }

    public String getModified() {
        return modified;
    }

    public void setModified(String modified) {
        this.modified = modified;
    }

    public Integer getAuthorId() {
        return authorId;
    }

    public void setAuthorId(Integer authorId) {
        this.authorId = authorId;
    }

    public Integer getEditorId() {
        return editorId;
    }

    public void setEditorId(Integer editorId) {
        this.editorId = editorId;
    }

    /**
     * Metadata class for SharePoint list items
     */
    public static class Metadata {
        @JsonProperty("type")
        private String type;

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        @Override
        public String toString() {
            return "Metadata{" +
                    "type='" + type + '\'' +
                    '}';
        }
    }

    @Override
    public String toString() {
        return "SharePointListItem{" +
                "title='" + title + '\'' +
                ", id=" + id +
                ", created='" + created + '\'' +
                ", modified='" + modified + '\'' +
                '}';
    }
}
