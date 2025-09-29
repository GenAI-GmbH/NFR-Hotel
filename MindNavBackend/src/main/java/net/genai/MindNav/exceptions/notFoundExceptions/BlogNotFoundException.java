package net.genai.MindNav.exceptions.notFoundExceptions;

import java.util.UUID;

public class BlogNotFoundException extends RuntimeException {
    public BlogNotFoundException(UUID id){
        super("blog with id "+ id +" not found!");
    }
    public BlogNotFoundException(String name){
        super("blog with name "+ name +" not found!");
    }
    public BlogNotFoundException(UUID id, boolean container){
        super("blog container with id "+ id +" not found!");
    }
}
