package com.ctrlf.api.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import  org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.ctrlf.api.dto.BlogRequest;
import com.ctrlf.api.dto.BlogResponse;
import com.ctrlf.api.dto.CommentResponse;
import com.ctrlf.api.repository.BlogRepository;
import com.ctrlf.api.service.BlogService;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/blogs")
public class BlogController {
    private final BlogService service;
    private final BlogRepository blogRepository;

    public BlogController(BlogService service, BlogRepository blogRepository) {
        this.service = service;
        this.blogRepository = blogRepository;
    }

    @GetMapping
    public List<BlogResponse> findAll() { return service.findAll(); }

    // Blogs written by the logged-in user, newest first (used on the Profile page)
    @GetMapping("/mine")
    public List<Map<String, Object>> mine(HttpServletRequest request) {
        return blogRepository.findByUserIdOrderByBlogIdDesc(currentUser(request))
            .stream()
            .map(blog -> Map.<String, Object>of(
                "blogId", blog.getBlogId(),
                "blogTitle", blog.getBlogTitle(),
                "tags", blog.getTags(),
                "blogContent", blog.getBlogContent(),
                "views", blog.getViews(),
                "datePosted", blog.getDatePosted(),
                "userId", blog.getUserId()))
            .toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<BlogResponse> findById(@PathVariable Long id) {
        return ResponseEntity.of(service.findById(id));
    }

    @GetMapping("/{id}/comments")
    public List<CommentResponse> getComments(@PathVariable long id) { 
        return service.getComments(id);
    }

    // Same session check as the jobs and resources APIs
    private Long currentUser(HttpServletRequest request) {
        var session = request.getSession(false);
        if (session == null || !(session.getAttribute("userId") instanceof Long userId)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in again.");
        }
        return userId;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BlogResponse create(@RequestBody BlogRequest body, HttpServletRequest request) {
        return service.create(currentUser(request), body);
    }

    @PostMapping("/{id}/view")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void addView(@PathVariable Long id,
            HttpServletRequest request) {
        service.addView(id, currentUser(request));
    }

    @PutMapping("/{id}")
    public BlogResponse update(@PathVariable Long id, @RequestBody BlogRequest body,
            HttpServletRequest request) {
        return service.update(id, currentUser(request), body);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, HttpServletRequest request) {
        service.delete(id, currentUser(request));
    }
}