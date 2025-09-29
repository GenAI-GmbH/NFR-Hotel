package net.genai.MindNav.model;

import java.time.LocalDateTime;
import java.util.UUID;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.*;
import net.genai.MindNav.enums.BlogStatus;

@Entity
public class Blog {
    @Id
    @GeneratedValue
    private UUID blogId;

    private String title;
    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String description;
    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String htmlContent;
    private String language;
    private String imageUrl;
    private String videoUrl;
    private String category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BlogStatus blogStatus = BlogStatus.DRAFT;

    private LocalDateTime publishedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedDate;

    @Transient
    private BlogStatus originalStatus;


    private int views = 0;

    @OneToOne(cascade = CascadeType.ALL)
    private Meta meta;

    @ManyToOne
    @JsonIgnore
    private BlogContainer blog;


    public UUID getblogId() {
        return blogId;
    }
    public void setblogId(UUID blogId) {
        this.blogId = blogId;
    }
    public String getTitle() {
        return title;
    }
    public void setTitle(String title) {
        this.title = title;
    }
    public String getLanguage() {
        return language;
    }
    public void setLanguage(String language) {
        this.language = language;
    }
    public int getViews() {
        return views;
    }
    public void setViews(int views) {
        this.views = views;
    }

    public void setBlogStatus(BlogStatus blogStatus) { this.blogStatus = blogStatus; }
    public BlogStatus getBlogStatus() { return blogStatus; }

    public LocalDateTime getPublishedAt() { return publishedAt;}


    public String getCategory() {
        return category;
    }
    public void setCategory(String category) {
        this.category = category;
    }
    public String getDescription() {
        return description;
    }
    public void setDescription(String description) {
        this.description = description;
    }
    public String getHtmlContent() {
        return htmlContent;
    }
    public void setHtmlContent(String htmlContent) {
        this.htmlContent = htmlContent;
    }
    public String getImageUrl() {
        return imageUrl;
    }
    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
    public String getVideoUrl() {
        return videoUrl;
    }
    public void setVideoUrl(String videoUrl) {
        this.videoUrl = videoUrl;
    }
    public Meta getMeta() {
        return meta;
    }
    public void setMeta(Meta meta) {
        this.meta = meta;
    }
    public BlogContainer getblog() {
        return blog;
    }
    public void setblog(BlogContainer blog) {
        this.blog = blog;
    }
    public int incrementViews(){
        return this.views++;
    }
    public LocalDateTime getcreatedAt() {
        return createdAt;
    }
    public void setcreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }



    @PostLoad
    private void onLoad() {
        originalStatus = blogStatus; // remember the pre-update status
    }

// net.genai.MindNav.model.Blog

    @PrePersist
    private void onCreate() {
        LocalDateTime now = LocalDateTime.now();

        if (createdAt == null) createdAt = now;
        if (updatedDate == null) updatedDate = createdAt;

        // If created as PUBLISHED, stamp publishedAt only if not provided
        if (blogStatus == BlogStatus.PUBLISHED && publishedAt == null) {
            publishedAt = createdAt;
        }
    }

    @PreUpdate
    private void onUpdate() {
        updatedDate = LocalDateTime.now();

        // first transition to PUBLISHED: stamp publishedAt only if not set
        if (blogStatus == BlogStatus.PUBLISHED
                && (originalStatus == null || originalStatus != BlogStatus.PUBLISHED)
                && publishedAt == null) {
            publishedAt = LocalDateTime.now();
        }

        originalStatus = blogStatus;
    }



    public void setPublishedAt(LocalDateTime publishedAt) {
        this.publishedAt = publishedAt;
    }

    public void setUpdatedDate(LocalDateTime updatedDate) {
        this.updatedDate = updatedDate;
    }

    public LocalDateTime getUpdatedDate() {
        return updatedDate;
    }
}
