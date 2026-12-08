package com.ctrlf.api.service;

import java.util.Optional;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.ctrlf.api.dto.CommentResponse;
import com.ctrlf.api.dto.CommentRequest;
import com.ctrlf.api.entity.Comment;
import com.ctrlf.api.repository.CommentRepository;
import org.springframework.stereotype.Service;

@Service
public class CommentService {
    private final CommentRepository repository;
    public CommentService(CommentRepository repository) { this.repository = repository; }
    public Optional<CommentResponse> findById(Long id) {
        return repository.findById(id).map(CommentResponse::from);
    }

    public List<CommentResponse> findAll() {
        // Newest first, matching how the page adds new comments to the top
        return repository.findAll().stream()
                .sorted((a, b) -> b.getCommentId().compareTo(a.getCommentId()))
                .map(comment -> CommentResponse.from(comment))
                .toList();
    }

    public CommentResponse create(Long userId, CommentRequest body) {
        //No likes currently as the feature does not work with current database.
        Comment comment = new Comment(
            cleanContent(body.commentContent()), //Content
            0, //Likes
            body.userId(),
            body.blogId()
        );
        
        Comment saved = repository.save(comment);
        return CommentResponse.from(saved);
    }

    
    @Transactional
    public void delete(Long id, Long userId) {
        Comment comment = repository.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Comment not found."));
        if (!userId.equals(comment.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the person who posted this comment can delete it.");
        }

        repository.delete(comment);
    }

    @Transactional 
    public CommentResponse update(Long id, Long userId, CommentRequest body) { 
       Comment comment = repository.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Comment not found."));
        if (!userId.equals(comment.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the person who posted this comment can edit it.");
        }

        comment.update(cleanContent(body.commentContent()));
        Comment saved = repository.save(comment);
        return CommentResponse.from(saved);
    }

    private String cleanContent(String content) {
        String newContent = content == null ? "" : content.trim();
        if (newContent.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Content is required.");
        }

        return newContent;
    }
}
