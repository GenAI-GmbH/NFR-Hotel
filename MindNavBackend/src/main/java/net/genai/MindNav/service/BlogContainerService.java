package net.genai.MindNav.service;


import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import net.genai.MindNav.exceptions.notFoundExceptions.BlogNotFoundException;
import net.genai.MindNav.model.Blog;
import net.genai.MindNav.model.BlogContainer;
import net.genai.MindNav.repository.BlogContainerRepository;
import net.genai.MindNav.repository.BlogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;



@Service
public class BlogContainerService {

    @Autowired
    private BlogContainerRepository blogRepository;
    @Autowired
    private BlogService blogTranslationService;
    @Autowired
    private BlogRepository blogTranslationRepository;

    public ResponseEntity<BlogContainer> addblog(List<UUID> blogIds){
        List<Blog> blogs = new ArrayList<>();
        BlogContainer container = new BlogContainer();
        for(UUID blogId : blogIds){
            Blog blog = blogTranslationRepository.findById(blogId)
                    .orElseThrow(()-> new BlogNotFoundException(blogId));
            blog.setblog(container);
            blogs.add(blog);
        }
        container.setblogTranslations(blogs);
        return ResponseEntity.ok(blogRepository.save(container));
    }

    public ResponseEntity<Void> deleteblog(UUID containerId){
        BlogContainer container = blogRepository.findById(containerId)
                .orElseThrow(()-> new BlogNotFoundException(containerId, true));

        List<Blog> blogs = container.getblogTranslations();
        for(Blog blog : blogs){
            blogTranslationService.deleteblog(blog.getblogId());
        }
        blogRepository.delete(container);
        return ResponseEntity.noContent().build();
    }
    public ResponseEntity<BlogContainer> getblogById(UUID id){
        return ResponseEntity.ok(blogRepository.findById(id)
                .orElseThrow(()-> new BlogNotFoundException(id, true)));
    }
    public ResponseEntity<BlogContainer> getContainerById(UUID id){
        BlogContainer blog = blogRepository.findById(id)
                .orElseThrow(()-> new BlogNotFoundException(id, true));
        List<Blog> blogTranslations = blogTranslationRepository.findByblog(blog);
        for(Blog translation : blogTranslations){
            translation.incrementViews();
            blogTranslationRepository.save(translation);
        }
        return getblogById(id);
    }
    public ResponseEntity<List<BlogContainer>> getAllblogs(){
        return ResponseEntity.ok(blogRepository.findAll());
    }
}
