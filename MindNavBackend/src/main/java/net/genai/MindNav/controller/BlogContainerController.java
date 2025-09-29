package net.genai.MindNav.controller;

import java.util.List;
import java.util.UUID;

import net.genai.MindNav.model.BlogContainer;
import net.genai.MindNav.service.BlogContainerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/mindnav/blogs")
public class BlogContainerController {
    @Autowired
    private BlogContainerService blogService;

    @PostMapping("/dashboard/blog-container")
    public ResponseEntity<BlogContainer> addContainer(@RequestBody List<UUID> blogIds){
        return blogService.addblog(blogIds);
    }
    @DeleteMapping("/dashboard/blog-container/{id}")
    public ResponseEntity<Void> deleteContainer(@PathVariable UUID id){
        return blogService.deleteblog(id);
    }

    @GetMapping("/dashboard/blog-container/{id}")
    public ResponseEntity<BlogContainer> getblogById(@PathVariable UUID id){
        return blogService.getblogById(id);
    }
    @GetMapping("/api/blog-container/{id}")
    public ResponseEntity<BlogContainer> getContainerById(@PathVariable UUID id){
        return blogService.getContainerById(id);
    }
    @GetMapping("/dashboard/blog-containers")
    private ResponseEntity<List<BlogContainer>> getAllContainers(){
        return blogService.getAllblogs();
    }
}
