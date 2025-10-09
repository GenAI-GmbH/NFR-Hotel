package net.genai.MindNav.controller;


import net.genai.MindNav.enums.BlogStatus;
import net.genai.MindNav.model.Blog;
import net.genai.MindNav.request.BlogRequest;
import net.genai.MindNav.service.BlogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.databind.ObjectMapper;


import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/mindnav/blogs")
public class BlogController {
    @Autowired
    private BlogService blogService;

    @Autowired
    private ObjectMapper objectMapper;

    @PostMapping("/dashboard/blog")
    public ResponseEntity<Blog> createblog(
            @RequestPart("blog") String blogJson,
            @RequestPart(required = false) MultipartFile image,
            @RequestPart(required = false) MultipartFile video
    ) throws IOException {
        System.out.println("blogJson = " + blogJson);
        if (image != null) System.out.println("image name = " + image.getOriginalFilename());
        if (video != null) System.out.println("video name = " + video.getOriginalFilename());

        BlogRequest request = objectMapper.readValue(blogJson, BlogRequest.class);
        return ResponseEntity.ok(blogService.addblog(request, image, video));
    }


    @PutMapping("/dashboard/blog/{id}")
    public ResponseEntity<Blog> updateblog(
            @PathVariable UUID id,
            @RequestPart("blog") String blogJson,
            @RequestPart(required = false) MultipartFile image,
            @RequestPart(required = false) MultipartFile video

    ) throws IOException {
        BlogRequest request = objectMapper.readValue(blogJson, BlogRequest.class);

        return ResponseEntity.ok(blogService.updateblog(id, request,image,video));
    }

    @GetMapping("/dashboard/blog/{id}")
    public ResponseEntity<Blog> getblog(@PathVariable String id) {
        UUID uid = UUID.fromString(id);
        return ResponseEntity.ok(blogService.getblog(uid));
    }
    @GetMapping("/api/blog/{id}")
    public ResponseEntity<Blog> getblogWithView(@PathVariable UUID id) {
        return ResponseEntity.ok(blogService.getblogWithView(id));
    }
    @GetMapping("/dashboard/blogs")
    public ResponseEntity<List<Blog>> getAllblogs(){
        return ResponseEntity.ok(blogService.getAllblogs());
    }

    @GetMapping("/api/blogs")
    public ResponseEntity<List<Blog>> gettAllblogs(){
        return ResponseEntity.ok(blogService.getAllblogs());
    }

    @DeleteMapping("/dashboard/blog/{id}")
    public ResponseEntity<Void> deleteblog(@PathVariable UUID id) {
        blogService.deleteblog(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/dashboard/blog/{id}/uploadImage")
    public ResponseEntity<?> uploadImage(@PathVariable UUID id,@RequestParam MultipartFile image){
        return ResponseEntity.ok(blogService.uploadImage(id,image));

    }
    @PostMapping("/dashboard/blog/{id}/uploadVideo")
    public ResponseEntity<?> uploadVideo(@PathVariable UUID id,@RequestParam MultipartFile video){
        return ResponseEntity.ok(blogService.uploadVideo(id,video));

    }

    @GetMapping("status/{status}")
    public ResponseEntity<List<Blog>> getAllBlogsByStatus(
            @PathVariable BlogStatus status,
            @RequestParam(required = false)  String language
    ) {
        return  ResponseEntity.ok(blogService.getBlogsByStatusAndLanguage(status, language));
    }
}
