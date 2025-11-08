package net.genai.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class StaticResourceConfig implements WebMvcConfigurer {
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Serve /images/** from assets/blogImagesandVideos/images/
        registry.addResourceHandler("/images/**")
                .addResourceLocations("file:assets/blogImagesandVideos/images/");
        // Serve /videos/** similarly
        registry.addResourceHandler("/videos/**")
                .addResourceLocations("file:assets/blogImagesandVideos/videos/");
    }
}

