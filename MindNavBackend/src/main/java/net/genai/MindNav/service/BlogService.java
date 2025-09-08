package net.genai.MindNav.service;

import net.genai.MindNav.model.Blog;
import net.genai.MindNav.repository.BlogRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BlogService {

    private final BlogRepository repository;

    public BlogService(BlogRepository repository) {
        this.repository = repository;
    }

    public Blog createBlog(Blog blog) {
        return repository.save(blog);
    }

    public List<Blog> getAllBlogs() {
        return repository.findAll();
    }

    public Optional<Blog> getBlogById(Long id) {
        return repository.findById(id);
    }

    public Blog updateBlog(Long id, Blog updatedBlog) {
        return repository.findById(id).map(blog -> {
            blog.setTitle(updatedBlog.getTitle());
            blog.setContent(updatedBlog.getContent());
            blog.setCoverImage(updatedBlog.getCoverImage());
            blog.setCategory(updatedBlog.getCategory());
            return repository.save(blog);
        }).orElseThrow(() -> new RuntimeException("Blog not found with id: " + id));
    }

    public void deleteBlog(Long id) {
        repository.deleteById(id);
    }
}
