package net.genai.MindNav.request;


import net.genai.MindNav.enums.BlogStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public class BlogRequest {
    private String title;
    private String description;
    private String htmlContent;
    private String language;
    private String category;
    private String metaTitle;
    private String metaDescription;
    private String metaKeywords;
    private UUID authorId;


    private BlogStatus blogStatus;

    private UUID blogContainerId;


    // 👇 NEW
    private LocalDateTime createdAt;
    private LocalDateTime updatedDate;
    private LocalDateTime publishedAt;

    // getters/setters…
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedDate() { return updatedDate; }
    public void setUpdatedDate(LocalDateTime updatedDate) { this.updatedDate = updatedDate; }
    public LocalDateTime getPublishedAt() { return publishedAt; }
    public void setPublishedAt(LocalDateTime publishedAt) { this.publishedAt = publishedAt; }


    public void setLanguage(String language) {
        this.language = language;
    }
    public String getLanguage() {
        return language;
    }
    public void setDescription(String description) {
        this.description = description;
    }

    public void setHtmlContent(String htmlContent) {
        this.htmlContent = htmlContent;
    }

    public UUID getAuthorId() {
        return authorId;
    }
    public void setAuthorId(UUID authorId) {
        this.authorId = authorId;
    }
    public String getCategory() {
        return category;
    }
    public void setCategory(String category) {
        this.category = category;
    }
    public void setMetaDescription(String metaDescription) {
        this.metaDescription = metaDescription;
    }

    public void setMetaKeywords(String metaKeywords) {
        this.metaKeywords = metaKeywords;
    }

    public void setMetaTitle(String metaTitle) {
        this.metaTitle = metaTitle;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setBlogStatus(BlogStatus blogStatus) { this.blogStatus = blogStatus; }


    public String getDescription() {
        return description;
    }

    public String getHtmlContent() {
        return htmlContent;
    }

    public String getMetaDescription() {
        return metaDescription;
    }

    public String getMetaKeywords() {
        return metaKeywords;
    }

    public String getMetaTitle() {
        return metaTitle;
    }

    public String getTitle() {
        return title;
    }
    public BlogStatus getBlogStatus() { return blogStatus; }


    public UUID getBlogContainerId() { return blogContainerId; }
    public void setBlogContainerId(UUID blogContainerId) { this.blogContainerId = blogContainerId; }

}
