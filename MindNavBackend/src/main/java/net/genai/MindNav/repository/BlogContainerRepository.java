package net.genai.MindNav.repository;

import net.genai.MindNav.model.BlogContainer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;


public interface BlogContainerRepository extends JpaRepository<BlogContainer,UUID>{
    
}
