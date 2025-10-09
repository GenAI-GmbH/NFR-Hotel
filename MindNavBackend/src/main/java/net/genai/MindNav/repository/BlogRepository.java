package net.genai.MindNav.repository;


import net.genai.MindNav.enums.BlogStatus;
import net.genai.MindNav.model.Blog;
import net.genai.MindNav.model.BlogContainer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;


public interface BlogRepository extends JpaRepository<Blog,UUID>{
    List<Blog> findByblog(BlogContainer blog);
    List<Blog> findByBlogStatusAndLanguageIgnoreCase(BlogStatus blogStatus, String language);
}

