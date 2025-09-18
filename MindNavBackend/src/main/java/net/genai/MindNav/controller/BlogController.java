package net.genai.MindNav.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import net.genai.MindNav.enums.BlogStatus;
import net.genai.MindNav.model.Blog;
import net.genai.MindNav.service.BlogService;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/mindnav/blogs")
public class BlogController {

    private final BlogService service;

    public BlogController(BlogService service) {
        this.service = service;
    }

    // ✅ Create a blog with optional image
    @PostMapping(consumes = {"multipart/form-data"})
    public Blog createBlog(
            @RequestPart("blog") String blogJson,
            @RequestPart(value = "image", required = false) MultipartFile imageFile
    ) throws IOException {
        ObjectMapper mapper = new ObjectMapper();
        Blog blog = mapper.readValue(blogJson, Blog.class);
        return service.createBlog(blog, imageFile);
    }

    // ✅ Get all blogs
    @GetMapping
    public List<Blog> getAllBlogs() {
        return service.getAllBlogs();
    }

    // ✅ Get blog by ID
    @GetMapping("/{id}")
    public Blog getBlogById(@PathVariable Long id) {
        return service.getBlogById(id).orElse(null);
    }

    // ✅ Update blog with optional new image
    @PutMapping(value = "/{id}", consumes = {"multipart/form-data"})
    public Blog updateBlog(
            @PathVariable Long id,
            @RequestPart("blog") String blogJson,
            @RequestPart(value = "image", required = false) MultipartFile imageFile
    ) throws IOException {
        ObjectMapper mapper = new ObjectMapper();
        Blog updatedBlog = mapper.readValue(blogJson, Blog.class);
        return service.updateBlog(id, updatedBlog, imageFile);
    }

    // ✅ Delete blog and its folder
    @DeleteMapping("/{id}")
    public void deleteBlog(@PathVariable Long id) {
        service.deleteBlog(id);
    }

    // ✅ Get blogs by status
    @GetMapping("/status/{status}")
    public List<Blog> getBlogsByStatus(@PathVariable BlogStatus status) {
        return service.getBlogsByStatus(status);
    }

    // Optional: Upload only image for an existing blog
    @PostMapping("/{id}/image")
    public Blog uploadImage(
            @PathVariable Long id,
            @RequestPart("image") MultipartFile imageFile
    ) throws IOException {
        Blog blog = service.getBlogById(id).orElseThrow(() -> new RuntimeException("Blog not found"));
        return service.updateBlog(id, blog, imageFile);
    }

    // Optional: Upload video later (you can expand saveBlogFile in service)
}
