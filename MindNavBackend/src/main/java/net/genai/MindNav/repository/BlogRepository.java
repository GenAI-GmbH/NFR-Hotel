package net.genai.MindNav.repository;

import net.genai.MindNav.enums.BlogStatus;
import net.genai.MindNav.model.Blog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BlogRepository extends JpaRepository<Blog, Long> {
    List<Blog> findByStatus(BlogStatus status);
}
