package net.genai.MindNav.controller;

import net.genai.MindNav.model.Blog;
import net.genai.MindNav.service.BlogService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/mindnav/blogs")
public class BlogController {

    private final BlogService service;

    public BlogController(BlogService service) {
        this.service = service;
    }

    @PostMapping
    public Blog createBlog(@RequestBody Blog blog) {
        return service.createBlog(blog);
    }

    @GetMapping
    public List<Blog> getAllBlogs() {
        return service.getAllBlogs();
    }

    @GetMapping("/{id}")
    public Blog getBlogById(@PathVariable Long id) {
        return service.getBlogById(id).orElse(null);
    }

    @PutMapping("/{id}")
    public Blog updateBlog(@PathVariable Long id, @RequestBody Blog blog) {
        return service.updateBlog(id, blog);
    }

    @DeleteMapping("/{id}")
    public void deleteBlog(@PathVariable Long id) {
        service.deleteBlog(id);
    }
}
