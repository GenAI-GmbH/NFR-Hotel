package net.genai.MindNav.model;

import java.util.List;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;

@Entity
public class BlogContainer {
    @Id
    @GeneratedValue
    @Column(name = "blog_container_id")
    private UUID blogContainerId;

    @OneToMany(mappedBy = "blog",cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Blog> blogTranslations;

    public UUID getblogContainerId() {
        return blogContainerId;
    }

    public void setblogContainerId(UUID blogId) {
        this.blogContainerId = blogId;
    }

    public List<Blog> getblogTranslations() {
        return blogTranslations;
    }

    public void setblogTranslations(List<Blog> blogTranslations) {
        this.blogTranslations = blogTranslations;
    }
}
