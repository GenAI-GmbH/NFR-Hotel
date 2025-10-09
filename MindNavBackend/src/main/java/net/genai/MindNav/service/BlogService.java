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
    private BlogRepository blogTranslationRepository;
    @Autowired
    private MetaRepository metaRepository;
    @Autowired
    private BlogContainerRepository blogRepository;


    private final String BASE_DIR = "assets/blogImagesandVideos/";



    public Blog addblog(BlogRequest request, MultipartFile image, MultipartFile video) {
        try {
            Meta meta = new Meta();
            meta.setTitle(request.getMetaTitle());
            meta.setDescription(request.getMetaDescription());
            meta.setKeywords(request.getMetaKeywords());
            metaRepository.save(meta);

            Blog blog = new Blog();
            blog.setTitle(request.getTitle());
            blog.setLanguage(request.getLanguage());
            blog.setDescription(request.getDescription());
            blog.setHtmlContent(request.getHtmlContent());
            blog.setCategory(request.getCategory());
            blog.setImageUrl(saveFile(image, "images"));
            blog.setVideoUrl(saveFile(video, "videos"));
            blog.setMeta(meta);

            // status: default to DRAFT if null
            BlogStatus incoming = request.getBlogStatus() != null ? request.getBlogStatus() : BlogStatus.DRAFT;
            blog.setBlogStatus(incoming);

            // first publish timestamp on create
            if (incoming == BlogStatus.PUBLISHED && blog.getPublishedAt() == null) {
                blog.setPublishedAt(LocalDateTime.now());
            }

            return blogTranslationRepository.save(blog);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public Blog updateblog(UUID blogId, BlogRequest request, MultipartFile image, MultipartFile video) {
        Blog blog = blogTranslationRepository.findById(blogId)
                .orElseThrow(() -> new BlogNotFoundException(blogId));

        try {
            blog.setTitle(request.getTitle());
            blog.setLanguage(request.getLanguage());
            blog.setDescription(request.getDescription());
            blog.setHtmlContent(request.getHtmlContent());
            blog.setCategory(request.getCategory());

            // handle status change & first publish
            if (request.getBlogStatus() != null) {
                BlogStatus old = blog.getBlogStatus();
                BlogStatus incoming = request.getBlogStatus();
                blog.setBlogStatus(incoming);

                if (incoming == BlogStatus.PUBLISHED
                        && (old != BlogStatus.PUBLISHED)
                        && blog.getPublishedAt() == null) {
                    blog.setPublishedAt(LocalDateTime.now());
                }
            }

            if (image != null && !image.isEmpty()) {
                deleteFile(blog.getImageUrl());
                blog.setImageUrl(saveFile(image, "images"));
            }

            if (video != null && !video.isEmpty()) {
                deleteFile(blog.getVideoUrl()); // FIX: delete old video
                blog.setVideoUrl(saveFile(video, "videos"));
            }

            Meta meta = blog.getMeta();
            if (meta != null) {
                meta.setTitle(request.getMetaTitle());
                meta.setDescription(request.getMetaDescription());
                meta.setKeywords(request.getMetaKeywords());
                metaRepository.save(meta);
            }

            return blogTranslationRepository.save(blog);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public List<Blog> getBlogsByStatusAndLanguage(BlogStatus blogStatus, String language){
        return blogTranslationRepository.findByBlogStatusAndLanguageIgnoreCase(blogStatus, language);
    }


    public Blog getblog(UUID blogId) {
        return blogTranslationRepository.findById(blogId)
                .orElseThrow(() -> new BlogNotFoundException(blogId));
    }

    public Blog getblogWithView(UUID blogId){
        Blog blog = getblog(blogId);
        blog.incrementViews();
        return blogTranslationRepository.save(blog);
    }

    public List<Blog> getAllblogs(){
        return blogTranslationRepository.findAll();
    }

    public Blog uploadImage(UUID blogId, MultipartFile image){
        Blog blog = blogTranslationRepository.findById(blogId)
                .orElseThrow(() -> new BlogNotFoundException(blogId));
        if (!image.isEmpty()) {
            deleteFile(blog.getImageUrl());
            blog.setImageUrl(saveFile(image, "images"));
        }
        return blogTranslationRepository.save(blog);
    }

    public Blog uploadVideo(UUID blogId, MultipartFile video){
        Blog blog = blogTranslationRepository.findById(blogId)
                .orElseThrow(() -> new BlogNotFoundException(blogId));
        if (!video.isEmpty()) {
            deleteFile(blog.getImageUrl());
            blog.setVideoUrl(saveFile(video, "videos"));
        }
        return blogTranslationRepository.save(blog);
    }

    public void deleteblog(UUID blogId) {
        Blog blog = getblog(blogId);
        BlogContainer blogContainer = blog.getblog();
        try {
            deleteFile(blog.getVideoUrl());
            deleteFile(blog.getImageUrl());
            blogTranslationRepository.delete(blog);
            if(blogContainer.getblogTranslations().isEmpty()){
                blogRepository.delete(blogContainer);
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
