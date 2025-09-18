package net.genai.MindNav.service;

import net.genai.MindNav.enums.BlogStatus;
import net.genai.MindNav.model.Blog;
import net.genai.MindNav.repository.BlogRepository;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;
import java.util.List;
import java.util.Optional;
import org.springframework.util.FileSystemUtils;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Paths;
import org.springframework.beans.factory.annotation.Value;


@Service
public class BlogService {

    private final BlogRepository repository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    public BlogService(BlogRepository repository) {
        this.repository = repository;
    }

    public Blog createBlog(Blog blog, MultipartFile imageFile) throws IOException {
        // First save blog to get ID
        Blog savedBlog = repository.save(blog);

        // Save files after blog has ID
        if (imageFile != null && !imageFile.isEmpty()) {
            String imagePath = saveBlogFile(savedBlog.getId(), imageFile, "images");
            savedBlog.setCoverImage(imagePath);
        }

        return repository.save(savedBlog);
    }

    public Blog updateBlog(Long id, Blog updatedBlog, MultipartFile imageFile) throws IOException {
        return repository.findById(id).map(blog -> {
            blog.setTitle(updatedBlog.getTitle());
            blog.setContent(updatedBlog.getContent());
            blog.setCategory(updatedBlog.getCategory());
            blog.setStatus(updatedBlog.getStatus());

            try {
                if (imageFile != null && !imageFile.isEmpty()) {
                    deleteFile(blog.getCoverImage());
                    blog.setCoverImage(saveBlogFile(id, imageFile, "images"));
                }

            } catch (IOException e) {
                throw new RuntimeException("Failed to save blog media", e);
            }

            return repository.save(blog);
        }).orElseThrow(() -> new RuntimeException("Blog not found with id: " + id));
    }

    public void deleteBlog(Long id) {
        repository.findById(id).ifPresent(blog -> {
            String folderPath = Paths.get(uploadDir, "blogs", String.valueOf(id)).toString();
            File folder = new File(folderPath);
            if (folder.exists()) {
                FileSystemUtils.deleteRecursively(folder);
            }
            repository.delete(blog);
        });
    }

    private String saveBlogFile(Long blogId, MultipartFile file, String type) throws IOException {
        // Make absolute folder path
        File folder = Paths.get(uploadDir, "blogs", String.valueOf(blogId), type)
                .toAbsolutePath()
                .toFile();

        // Ensure directory exists
        if (!folder.exists()) {
            boolean created = folder.mkdirs();
            if (!created) {
                throw new IOException("Failed to create directory: " + folder.getAbsolutePath());
            }
        }

        // Full file path
        File destFile = new File(folder, file.getOriginalFilename());
        file.transferTo(destFile);

        // Return relative path for frontend
        return "/uploads/blogs/" + blogId + "/" + type + "/" + file.getOriginalFilename();
    }


    private void deleteFile(String filePath) {
        if (filePath == null || filePath.isBlank()) return;
        File file = Paths.get(uploadDir, filePath.replace("/uploads/", "")).toFile();
        if (file.exists()) {
            file.delete();
        }
    }

    public List<Blog> getAllBlogs() {
        return repository.findAll();
    }

    public Optional<Blog> getBlogById(Long id) {
        return repository.findById(id);
    }

    public List<Blog> getBlogsByStatus(BlogStatus status) {
        return repository.findByStatus(status);
    }
}