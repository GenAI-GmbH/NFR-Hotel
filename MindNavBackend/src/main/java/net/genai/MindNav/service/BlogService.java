package net.genai.MindNav.service;


import net.genai.MindNav.enums.BlogStatus;
import net.genai.MindNav.exceptions.notFoundExceptions.BlogNotFoundException;
import net.genai.MindNav.model.Blog;
import net.genai.MindNav.model.BlogContainer;
import net.genai.MindNav.model.Meta;
import net.genai.MindNav.repository.BlogContainerRepository;
import net.genai.MindNav.repository.BlogRepository;
import net.genai.MindNav.repository.MetaRepository;
import net.genai.MindNav.request.BlogRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;


import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.time.LocalDateTime;


@Service
public class BlogService {

    @Autowired
    private BlogRepository blogRepository;
    @Autowired
    private MetaRepository metaRepository;
    @Autowired
    private BlogContainerRepository blogContainerRepository;


    private final String BASE_DIR = "assets/blogImagesandVideos/";



    public Blog addblog(BlogRequest request, MultipartFile image, MultipartFile video) {
        try {
            // 1) Meta (flat strings)
            Meta meta = new Meta();
            meta.setTitle(request.getMetaTitle());
            meta.setDescription(request.getMetaDescription());
            meta.setKeywords(request.getMetaKeywords());
            metaRepository.save(meta);

            // 2) Blog
            Blog blog = new Blog();
            blog.setTitle(request.getTitle());
            blog.setLanguage(request.getLanguage());
            blog.setDescription(request.getDescription());
            blog.setHtmlContent(request.getHtmlContent());
            blog.setCategory(request.getCategory());
            blog.setImageUrl(saveFile(image, "images"));
            blog.setVideoUrl(saveFile(video, "videos"));
            blog.setMeta(meta);

            BlogStatus incoming = request.getBlogStatus() != null ? request.getBlogStatus() : BlogStatus.DRAFT;
            blog.setBlogStatus(incoming);
            if (incoming == BlogStatus.PUBLISHED && blog.getPublishedAt() == null) {
                blog.setPublishedAt(LocalDateTime.now());
            }

            // 3) Container linking
            BlogContainer container;
            if (request.getBlogContainerId() != null) {
                container = blogContainerRepository.findById(request.getBlogContainerId())
                        .orElseThrow(() -> new IllegalArgumentException("BlogContainer not found: " + request.getBlogContainerId()));
            } else {
                container = new BlogContainer();
                blogContainerRepository.save(container);
            }

            // set owning side
            blog.setblog(container);

            // keep inverse side consistent (if you use it in-memory)
            if (container.getblogTranslations() != null) {
                container.getblogTranslations().add(blog);
            }

            return blogRepository.save(blog);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public Blog updateblog(UUID blogId, BlogRequest request, MultipartFile image, MultipartFile video) {
        Blog blog = blogRepository.findById(blogId)
                .orElseThrow(() -> new BlogNotFoundException(blogId));

        try {
            blog.setTitle(request.getTitle());
            blog.setLanguage(request.getLanguage());
            blog.setDescription(request.getDescription());
            blog.setHtmlContent(request.getHtmlContent());
            blog.setCategory(request.getCategory());

            if (request.getBlogStatus() != null) {
                BlogStatus old = blog.getBlogStatus();
                BlogStatus incoming = request.getBlogStatus();
                blog.setBlogStatus(incoming);
                if (incoming == BlogStatus.PUBLISHED && old != BlogStatus.PUBLISHED && blog.getPublishedAt() == null) {
                    blog.setPublishedAt(LocalDateTime.now());
                }
            }

            if (image != null && !image.isEmpty()) {
                deleteFile(blog.getImageUrl());
                blog.setImageUrl(saveFile(image, "images"));
            }
            if (video != null && !video.isEmpty()) {
                deleteFile(blog.getVideoUrl());
                blog.setVideoUrl(saveFile(video, "videos"));
            }

            // upsert meta
            Meta meta = blog.getMeta();
            if (meta == null) {
                meta = new Meta();
                blog.setMeta(meta);
            }
            meta.setTitle(request.getMetaTitle());
            meta.setDescription(request.getMetaDescription());
            meta.setKeywords(request.getMetaKeywords());
            metaRepository.save(meta);

            // (optional) re-link container if provided
            if (request.getBlogContainerId() != null) {
                BlogContainer current = blog.getblog();
                UUID targetId = request.getBlogContainerId();
                if (current == null || !current.getblogContainerId().equals(targetId)) {
                    BlogContainer target = blogContainerRepository.findById(targetId)
                            .orElseThrow(() -> new IllegalArgumentException("BlogContainer not found: " + targetId));

                    // update inverse collection if you maintain it
                    if (current != null && current.getblogTranslations() != null) {
                        current.getblogTranslations().remove(blog);
                    }
                    blog.setblog(target);
                    if (target.getblogTranslations() != null) {
                        target.getblogTranslations().add(blog);
                    }
                }
            }

            return blogRepository.save(blog);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public List<Blog> getBlogsByStatusAndLanguage(BlogStatus blogStatus, String language){
        return blogRepository.findByBlogStatusAndLanguageIgnoreCase(blogStatus, language);
    }


    public Blog getblog(UUID blogId) {
        return blogRepository.findById(blogId)
                .orElseThrow(() -> new BlogNotFoundException(blogId));
    }

    public Blog getblogWithView(UUID blogId){
        Blog blog = getblog(blogId);
        blog.incrementViews();
        return blogRepository.save(blog);
    }

    public List<Blog> getAllblogs(){
        return blogRepository.findAll();
    }

    public Blog uploadImage(UUID blogId, MultipartFile image){
        Blog blog = blogRepository.findById(blogId)
                .orElseThrow(() -> new BlogNotFoundException(blogId));
        if (!image.isEmpty()) {
            deleteFile(blog.getImageUrl());
            blog.setImageUrl(saveFile(image, "images"));
        }
        return blogRepository.save(blog);
    }

    public Blog uploadVideo(UUID blogId, MultipartFile video){
        Blog blog = blogRepository.findById(blogId)
                .orElseThrow(() -> new BlogNotFoundException(blogId));
        if (!video.isEmpty()) {
            deleteFile(blog.getImageUrl());
            blog.setVideoUrl(saveFile(video, "videos"));
        }
        return blogRepository.save(blog);
    }

    public void deleteblog(UUID blogId) {
        Blog blog = getblog(blogId);
        BlogContainer container = blog.getblog();
        try {
            deleteFile(blog.getVideoUrl());
            deleteFile(blog.getImageUrl());
            blogRepository.delete(blog);

            if (container != null) {
                List<Blog> list = container.getblogTranslations();
                if (list == null || list.isEmpty()) {
                    blogContainerRepository.delete(container);
                }
            }
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }


    private String saveFile(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) return null;

        try {
            Path dir = Paths.get(BASE_DIR, folder).toAbsolutePath().normalize();
            Files.createDirectories(dir);

            String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path filePath = dir.resolve(filename);
            file.transferTo(filePath.toFile());

            return BASE_DIR + folder + "/" + filename;
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }
    private void deleteFile(String filePath) {
        if (filePath == null || filePath.isBlank()) return;

        try {
            Path path = Paths.get(filePath);
            File file = path.toFile();

            if (file.exists() && file.isFile()) {
                Files.delete(path);
                System.out.println("Deleted file: " + filePath);
            }
        } catch (Exception e) {
            System.err.println("Failed to delete file: " + filePath + " — " + e.getMessage());
        }
    }
}
